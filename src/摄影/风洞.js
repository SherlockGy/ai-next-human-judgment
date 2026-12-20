import {T,put,group,mesh,block,cyl,tor,bar,tube,sleeve,mat,flat,merge,room,motion,label,imageMap,vector,PI,TAU,cos,sin,e,lerp,r,rand,max,pow} from './器材.js'
// 体积雾只沿相机到首次表面命中的路径积分。在同一坐标中安置聚光灯、着色灯锥和地面的湿反射。
const dispersion=`
varying vec2 uv0;
uniform mat4 projectionMatrix;
uniform float minute,fogMix,angle,span;
uniform sampler2D zMap,wind;
float sampleAir(vec3 x){
 vec3 ip=floor(x),a=fract(x); a=a*a*(3.-2.*a);
 vec2 uv=ip.xy+ip.z*vec2(37.,17.)+a.xy;
 vec2 v=texture2D(wind,(uv+.5)/256.).rg;
 return mix(v.x,v.y,a.z);
}
float gaussian(float x){return exp(-x*x);}
void main(){
 vec2 p=2.*uv0-1.;
 float z=9.6/(120.-119.92*texture2D(zMap,uv0).x);
 vec3 dir=vec3(p.x/projectionMatrix[0][0],p.y/projectionMatrix[1][1],-1.);
 float reach=min(38.,z*length(dir));
 vec3 ray=normalize(transpose(mat3(viewMatrix))*dir);
 vec3 axis=normalize(vec3(angle,-1.,.538));
 vec3 acc=vec3(0);
 float stepL=reach/54.;
 float seed=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
 float facing=max(0.,dot(-ray,axis));
 float forward=.36+2.24*pow(facing,5.);
 for(int i=0;i<54;i++){
   float along=(float(i)+seed)*stepL;
   vec3 pos=cameraPosition+ray*along;
   float dy=10.4-pos.y;
   if(dy<-.1||dy>10.5)continue;
   vec3 q=pos-vec3(.1,10.4,-2.94);
   q.x-=5.2*(clamp(floor((q.x-dy*angle)/5.2),-2.,1.)+.5);
   float h=dot(q,axis);
   vec3 delta=q-axis*h;
   float d2=dot(delta,delta);
   float radius=.255+span*h;
   float cut=d2/max(.005,radius*radius);
   // 背景侧窗的暖光经过风机外面的条形百叶。
   vec3 amber=pos-vec3(-6.84,6.4,-9.);
   float l=amber.z;
   amber.xy-=l*vec2(.378,-.279);
   float box=exp(-dot(amber.xy,amber.xy)*.084);
   float mask=.48+.52*smoothstep(-.4,.6,sin(amber.y*10.+.02));
   float atm=(.55+.92*exp(-pos.y*.421));
   if(cut>6.5&&box<.012){
      acc+=vec3(.001,.0025,.0049)*atm*stepL;
      continue;
   }
   vec3 y=pos*vec3(.391,.827,.438)+vec3(-.639,.206,.19)*minute;
   float a=sampleAir(y*.681);
   float b=sampleAir(y*1.672+a*1.675);
   float c=sampleAir(y*3.72-b*.865+minute*.42);
   float vapour=.171+1.377*smoothstep(.206,.776,.48*a+.36*b+.16*c);
   float gobo=.908+.092*sin(12.566*delta.x/radius+.123);
   float cone=(exp(-2.1*cut)*1.161+.551*(1.-smoothstep(.478,1.224,cut))+.073*exp(-cut*.44))*gobo;
   float fall=1./(1.+.082*h*h);
   float spot=cone*step(.0,h)*fall*forward;
   vec3 white=vec3(.64,.842,1.07)*spot*1.237;
   vec3 side=vec3(1.,.399,.089)*box*mask*max(0.,1.-l*.047)*.105;
   acc+=(white+side+vec3(.001,.0025,.0049)*atm)*vapour*exp(-.036*along)*stepL;
 }
 gl_FragColor=vec4(acc*fogMix,z);
}`
function windLUT(){
 const data=new Uint8Array(256*256*4)
 for(let i=0;i<65536;i++)data[i*4]=rand(i+.61)*256
 for(let i=0;i<65536;i++){
  const u=i%256,v=(i-u)>>8
  data[i*4+1]=data[4*(((v+17)%256)*256+(u+37)%256)]
  data[i*4+3]=255
 }
 let tex=new T.DataTexture(data,256,256)
 tex.wrapS=tex.wrapT=T.RepeatWrapping
 tex.minFilter=tex.magFilter=T.LinearFilter;tex.needsUpdate=true
 return tex
}
// 同一排灯在地面形成倒影。雨水波纹只扰动法线，光源的空间位置保持不变。
const floorCode=`
uniform float angle,minute,slab,sampleOn;
uniform sampler2D wind;
varying vec3 P;
float sq(float x){return x*x;}
float crest(float x,float w){return exp(-sq(x/w));}
float n(vec2 p){return texture2D(wind,p/256.).x;}
void main(){
 vec2 p=P.xz;
 vec3 view=normalize(cameraPosition-P);
 vec2 st=p*vec2(4.7,23.8);
 float a=n(st),b=n(st*.314+minute*.06),c=n(p*94.+.041*minute);
 float cells=n(p*1.07);
 float seam=min(abs(fract(p.x*.25)-.5),abs(fract(p.y*.25)-.5));
 float r=step(.003,seam);
 float band=abs(abs(p.x)-6.68);
 vec3 base=vec3(.009,.021,.034)*(.389+.433*a+.251*c+.167*b);
 if(band<.109&&r>.05)base=vec3(.148,.079,.026)*(.413+.578*b);
 vec3 norm=normalize(vec3(.036*(a-.5)+.027*(c-.5),1.,(.062+.243*cells)*(b-.5)+.051*(a-.5)));
 vec3 R=reflect(-view,norm);
 float y=max(.05,R.y);
 vec3 hit=P+R*(10.4/y);
 float f=.147+pow(1.-max(0.,dot(norm,view)),2.6)*.86;
 float d=10.4;
 vec2 beams=P.xz-vec2(angle*d+.1,.538*d-2.94);
 beams.x-=5.2*(clamp(floor(beams.x/5.2),-2.,1.)+.5);
 vec3 L=normalize(vec3(-angle,1.,-.538));
 float spot=exp(-.204*dot(beams,beams));
 vec3 surface=vec3(.29,.493,.784)*spot*(base*1.84+.048+.343*pow(max(0.,dot(R,L)),9.));
 float fog=(.688+.466*cells+.425*a);
 float spec=0.;
 for(int i=0;i<4;i++){
    vec3 dir=normalize(vec3(-7.7+float(i)*5.2,10.4,-2.94)-P);
    float sc=max(.0,dot(dir,R));
    spec+=.22*pow(sc,23.)+4.96*pow(sc,387.)+11.*pow(sc,2521.);
 }
 float side=.14*crest(R.x+.46,.2)+.49*crest(R.x+.66,.062)+.52*crest(R.x-.79,.072);
 vec3 wet=f*(vec3(.58,.794,1.)*spec+vec3(.96,.286,.047)*side)*fog;
 vec3 color=(base+surface+wet)*(.109+.885*r);
 if(slab>.5){
   vec2 center=vec2(2.21,1.701);
   vec2 local=p-center;
   vec3 blueSteel=vec3(.024,.091,.178)*(.41+.47*a+.32*b);
   float m=abs(local.x-.086*local.y+1.283);
   float etch=step(.039,m);
   float strip=1.-smoothstep(.012,.026,abs(local.y+.902+.171*local.x));
   float ripple=n(p*42.31);
   float traces=(smoothstep(.72,.97,ripple)+smoothstep(.73,.94,n(p*116.03))*.42)*b;
   float splash=.0;
   for(int j=0;j<4;j++){
      float seq=float(j)*3.168+minute*1.461;
      vec2 xy=center+(vec2(n(vec2(floor(seq)*11.,119.)),n(vec2(114.,floor(seq)*13.)))-.5)*vec2(3.531,1.58);
      float ring=length(p-xy);
      splash+=crest(ring-fract(seq)*.312,.012)*(1.-fract(seq))*.844;
   }
   color=blueSteel+surface*2.316+wet*(.571+.672*b)+traces*(.4+spot*.487)+splash*vec3(.49,.566,.713);
   color*=1.-strip*.717-(1.-etch)*.773;
   color+=vec3(.436,.619,.747)*crest(m-.044,.006);
   color+=vec3(1.52,2.677,3.4)*crest(local.x-.497*local.y+4.91*angle-.32,.382+.27*b)*(.38+.57*a)*(.43+.81*c);
   color+=vec3(.916,.489,.076)*step(abs(local.x-2.22),.078);
 }
 color+=vec3(.22,.3,.36)*crest(seam-.004,.0017)*b;
 if(slab<.5&&sampleOn>.5){
   vec2 local=abs(p-vec2(2.21,1.74))-vec2(2.678,1.56);
   float distance=length(max(vec2(0.),local))+min(max(local.x,local.y),0.);
   float shade=1.-smoothstep(-.09,.69,distance);
   color*=1.-.948*shade;
 }
 gl_FragColor=vec4(color,1.);
}`
function axialFan(root,M,x,y,z,r){
 const holder=group(root,x,y,z)
 sleeve(holder,M.titanium,0,0,.01,r,r+.24,.627,.037)
 sleeve(holder,M.brass,0,0,.333,r+.019,r+.048,.03)
 cyl(holder,flat(0xf48134,1.733),0,0,-.398,r,.02)
 const blades=group(holder)
 for(let j=0;j<9;j++){
    const a=group(blades);a.rotation.z=TAU*j/9
    block(a,M.carbon,0,r*.526,0,r*.252,r*.913,.085,.035,1).rotation.y=-.54
 }
 cyl(blades,M.gun,0,0,.083,.625,.413)
 cyl(blades,M.carbon,0,0,.283,.383,.18)
 for(let i=-8;i<=8;i++){
    let q=r*i/8.4
    block(holder,M.ink,0,q,.349,2*Math.sqrt(r*r-q*q),.065,.16)
 }
 for(let i=0;i<4;i++){
   const a=i*PI/2+.8
   bar(holder,M.gun,[0,0,.468],[r*cos(a),r*sin(a),.468],.053)
 }
 merge(blades)
 return blades
}
function lattice(p,M,x,y,z,w,div){
 let o=group(p,x,y,z)
 for(let s of [-1,1])block(o,M.titanium,0,.361*s,0,w,.106,.191)
 for(let j=0;j<div;j++){
   const x=-w*.5+w*j/div,h=(j%2===0?-1:1)*.35
   bar(o,M.gun,[x,h,0],[x+w/div,-h,0],.074,6)
 }
}
export function fog(house){
 const {scene,root,tools:M,main}=room(house,'night',{shadow:false,key:.348,rim:.147,base:.102,fill:.16,ibl:.164})
 const steel=mat(0x314352,.69,.546)
 const wind=windLUT()
 const base=group(root),lamp=flat(0xd6f4ff,13),lamps=[]
 const env={slab:{value:0},sampleOn:{value:0},minute:{value:0},angle:{value:0},wind:{value:wind}}
 const floor=mesh(root,new T.PlaneGeometry(66,66),new T.ShaderMaterial({vertexShader:`varying vec3 P;void main(){P=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`,fragmentShader:floorCode,uniforms:env}))
 floor.rotation.x=-PI/2
 block(base,M.ink,0,5.6,-9.77,42,13,.41)
 block(base,steel,0,12.45,0,42,.2,28)
 for(let i=-9;i<=9;i++){
  let x=i*2.267
  block(base,M.ink,x,6.14,-9.486,2.244,12.1,.123)
  for(let n=0;n<5;n++)block(base,steel,x-.85+.417*n,6.18,-9.312,.142,11.85,.168)
  if(i%2===0){
    block(base,steel,x,6.09,-8.896,.403,12.082,.938)
    for(let y of [1.39,4.4,8.82,11.23])block(base,M.titanium,x,y,-8.874,.581,.281,1.074)
    block(base,M.oxide,x,2.,-8.384,.168,1.587,.044)
    block(base,M.gun,x,5.475,-8.13,.31,3.859,.174)
    block(base,i%4===0?M.emitter:M.warm,x,6.95,-8.032,.092,.968,.069)
  }
  block(base,M.gun,x,12.095,0,.193,.38,28)
  if(i%3===0){
    const plate=group(base,x,1.054,-7.91)
    for(let j=0;j<11;j++)block(plate,M.ink,0,j*.093,0,1.68,.044,.213)
    block(base,M.warm,x,2.36,-7.91,.896,.033,.1)
  }
 }
 for(let z of [-6.74,-2.94,3.75,8.955])lattice(base,M,0,11.83,z,40,37)
 for(let d of [-1,1]){
  block(base,M.carbon,d*18,6,0,.832,13,26)
  for(let i=0;i<9;i++){
    block(base,M.gun,d*17.44,6,-8+i*2.54,.631,12,.411)
    block(base,i%3?M.warm:M.emitter,d*17.07,5.1,-8+i*2.54,.044,1.27,.161)
  }
 }
 for(let j=0;j<4;j++){
   const x=-7.7+5.2*j
   const head=group(root,x,10.4,-2.94)
   cyl(base,steel,x,11.397,-2.94,.172,1.31,'y',16)
   block(base,M.ink,x,10.967,-2.94,1.423,.32,.817)
   cyl(head,M.ink,0,0,-.438,.588,.89)
   sleeve(head,M.titanium,0,0,.04,.492,.581,.118)
   sleeve(head,M.oxide,0,0,-.16,.582,.6,.127)
   cyl(head,lamp,0,0,.052,.5,.068)
   for(let k=0;k<6;k++)cyl(head,M.ink,0,0,-.833+k*.08,.642,.03,'z',32)
   for(let k=0;k<4;k++){
    const a=group(head);a.rotation.z=k*PI/2
    block(a,M.titanium,0,.638,.306,1.107,.089,.736,.037,1).rotation.x=-.232
   }
   const light=put(scene,new T.PointLight(0xafdeff,17.9,5.61),x,10.03,-2.71)
   merge(head);lamps.push(head)
 }
 // 吊装平台和检修猫道围在试灯区之外。镜头路径始终留在护栏内侧。
 for(let z of [-7.472]){
   block(base,steel,0,3.468,z,38,.302,1.413)
   block(base,M.brass,0,3.46,z+.73,38,.137,.062)
   for(let i=-17;i<18;i++)bar(base,M.titanium,[i,3.52,z+.624],[i,4.57,z+.624],.024,8)
   for(let y of [4.09,4.568])bar(base,M.steel,[-18,y,z+.624],[18,y,z+.624],.032)
   for(let i=-17;i<18;i+=3){
     bar(base,M.ink,[i,2.474,z-1.153],[i,3.421,z+.537],.089)
     block(base,M.warm,i,3.214,z+.317,.656,.058,.116)
   }
 }
 for(let y of [9.144,9.694,10.374])cyl(base,M.gun,0,y,-7.632,.21,38,'x',22)
 for(let i=0;i<5;i++){
   const x=i*5.42-9.6
   tube(base,M.carbon,[[x,11.52,-6.81],[x-.612,10.92,-5.3],[x,11.52,-3.48]],.044,24)
 }
 merge(base)
 let fans=[axialFan(root,M,-6.821,6.929,-8.475,1.834),axialFan(root,M,6.785,6.929,-8.475,1.834)]
 for(let [i,f] of fans.entries())put(scene,new T.PointLight(0xff853e,29.76,9.45),i?6.78:-6.82,6.937,-7.231)
 const sample=group(root,2.21,.521,1.701)
 const sampleMat=new T.ShaderMaterial({vertexShader:floor.material.vertexShader,fragmentShader:floorCode,uniforms:{...env,slab:{value:1}}})
 block(sample,mat(0x24476c,.736,.241),0,-.212,0,5.64,.411,3.488,.114,3)
 const face=mesh(sample,new T.PlaneGeometry(5.462,3.269),sampleMat);face.rotation.x=-PI/2
 for(let side of [-1,1]){
    block(sample,M.steel,side*2.278,-.451,0,.27,.131,3.2,.053,2)
    block(sample,M.ink,0,-.448,side*1.09,5.121,.139,.13,.054,2)
    for(let j=0;j<6;j++){
      let x=-2.473+j*.976
      cyl(sample,M.carbon,x,.005,side*1.436,.069,.009,'y',33)
      cyl(sample,M.titanium,x,.013,side*1.436,.054,.013,'y',12)
      cyl(sample,M.ink,x,.021,side*1.436,.025,.005,'y',6)
    }
    for(let j=0;j<4;j++){
      let z=j*.688-1
      cyl(sample,M.carbon,-1.283+side*.153+.086*z,.006,z,.061,.011,'y',30)
      cyl(sample,M.titanium,-1.283+side*.153+.086*z,.016,z,.046,.017,'y',18)
      cyl(sample,M.carbon,-1.283+side*.153+.086*z,.024,z,.024,.003,'y',6)
    }
 }
 const strips=group(sample)
 for(let j=0;j<3;j++)block(strips,M.oxide,.21+.27*j,-.231,1.743,.106,.216,.006).rotation.z=-.477
 const camera=[
  [0,.761,7.57,1.041,-2.596,10.436,-2.981,25.24,.107,5.52,22],
  [1.972,2.831,5.561,4.567,-1.978,8.619,-1.99,31.27,.065,8.168,17],
  [3.279,4.308,3.664,8.388,-1.396,6.882,-1.072,38.77,-.013,12.948,8],
  [4.877,7.291,2.551,12.731,-.933,5.88,-1.106,41.53,-.074,15.69,6],
  [6.052,9.293,2.187,13.855,-.412,5.108,-.915,42.37,-.069,16.466,7]
 ]
 const tracking=[
   [0,-6.836,6.619,4.248,.829,1.674,1.118,40.31,.147,9.478,13],
   [1.91,-4.62,4.294,6.914,1.408,.894,1.429,32.491,.068,8.392,11],
   [2.74,-2.614,3.205,6.284,1.399,.604,1.723,29.542,-.061,7.184,13],
   [5.38,.741,1.691,3.414,2.401,.519,1.484,25.621,-.156,2.771,19]
 ]
 return (t,shot=0)=>{
    const angle=(shot?.357:.672)-(.558*e(t,.34,4.98))
    const span=.151+.038*e(t,2.069,5.963)
    sample.visible=shot>0;env.sampleOn.value=shot
    env.angle.value=angle;env.minute.value=t
    for(const m of lamps)m.lookAt(m.position.x+angle,m.position.y-1,m.position.z+.538)
    for(const [j,o] of fans.entries())o.rotation.z=t*(j?-.874:1.048)
    const energy=shot?.387-.221*e(t,1.2,3.02):.063+e(t,.381,3.764)*.891
    const volume={fog:energy*.031,source:dispersion,args:{wind,minute:t+(shot?11:0),fogMix:energy,angle,span}}
    return house.shoot(scene,{...motion(shot?tracking:camera,t),gain:1.047,chroma:1.017,bloom:.385,vig:.74,volume})
 }
}
