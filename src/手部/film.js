(()=>{"use strict";
async function makeEngine(){
const canvas=can(3840,2160),gl=canvas.getContext('webgl2',{antialias:false,alpha:false,preserveDrawingBuffer:true});
const buf=await (await fetch("assets/geometry/joints.bin")).arrayBuffer(),[nv,ni,count,first,last,rate]=new Uint32Array(buf,0,6);
const verts=new Float32Array(buf,24,nv*8),indices=new Uint32Array(buf,24+nv*32,ni);
const motion=new Float32Array(buf,24+nv*32+ni*4),pose=new Float32Array(count*16);
// 共享原始网格。相机走弧线时按源动作每秒 96 个姿态的采样值更新关节。
const vertex=`#version 300 es
precision highp float;
layout(location=0) in vec3 point;
layout(location=1) in vec3 normal;
layout(location=2) in vec2 info;
layout(std140) uniform Bones{mat4 pose[76];};
uniform vec3 eye,front,side,up;
uniform float focal,frameOffset;
uniform int pass,island;
out vec3 vWorld,vN,vShadow,local,localN;
out float wear;
flat out int tag;flat out int joint;
const vec3 L=normalize(vec3(-.4,1.,.64)),S=normalize(cross(vec3(0.,1.,0.),L)),B=cross(L,S);
void main(){
 int packedData=int(info.x+.1);
 // 仅向渲染管线发送本轮要观察的关节，阴影深度图遵守同一掩码。
 int j=packedData/64;
 bool armA=j==6||j==8||j==10||j==16||j==72||(j>=24&&j<=38);
 bool armB=j==7||j==9||j==11||j==17||(j>=40&&j<=54);
 bool litBench=j==0||j==1||j==16||j==72||j==6;
 if((island==1&&!armA)||(island==2&&!armA&&!armB)||(island==3&&!litBench)||(island==4&&j!=1)||(island==5&&!armB)||(island==6&&j!=6&&j!=8&&j!=10&&!(j>=24&&j<=38))){gl_Position=vec4(0.,0.,-3.,1.);return;}
 mat4 m=pose[packedData/64];
 vec3 p=(m*vec4(point,1.)).xyz;
 local=point;localN=normal;vWorld=p;vN=mat3(m)*normal;
 joint=packedData/64;tag=packedData%64;wear=info.y;
 vec3 local=p-vec3(-2.,27.,68.);
 vec3 light=vec3(dot(local,S)/36.,dot(local,B)/36.,-dot(local,L)/75.);
 vShadow=light*.5+.5;
 if(pass==1)gl_Position=vec4(light,1.);
 else{
 vec3 d=p-eye;float z=dot(d,front);
 gl_Position=vec4(focal*dot(d,side)*.5625,focal*dot(d,up),z*1.005-.6008,z);
 gl_Position.x+=frameOffset*gl_Position.w;
 }
}`;
const frag=`#version 300 es
precision highp float;
uniform vec3 eye;
uniform highp sampler2D map;
in vec3 vWorld,vN,vShadow,local,localN;
in float wear;
flat in int tag;flat in int joint;
uniform float labKey,labLevel;
uniform float wet;uniform float tint,problem,wire,night,shade,scan;
uniform int edgePass;
out vec4 pixel;
// 按装甲局部表面映射细水珠，镜头移动时反光随视角变化。
vec2 hashDrop(vec2 p){
 vec3 q=fract(vec3(p.xyx)*vec3(.1813,.1077,.1771));
 q+=dot(q,q.yzx+33.33);
 return fract((q.xx+q.yz)*q.zy);
}
vec3 droplets(vec2 uv,float scale){
 vec2 p=uv*scale;
 vec2 cell=floor(p);
 vec2 st=hashDrop(cell);
 vec2 v=fract(p)-.28-st*.44;
 v.x*=1.28+.24*st.x;
 float rr=.027+.175*st.y*st.y;
 float w=dot(v,v)/max(.00001,rr*rr);
 float s=1.-smoothstep(.57,1.143,w);
 return vec3(v*s/rr,s);
}
vec3 film(vec3 N,vec3 V,vec3 c){
 vec3 n=abs(localN);
 vec2 uv=n.x>n.y&&n.x>n.z?local.zy:n.y>n.z?local.xz:local.xy;
 vec2 dx=dFdx(uv),dy=dFdy(uv);float size=max(length(dx),length(dy));
 vec3 drip=droplets(uv,4.7)+droplets(uv+13.4,11.)*(1.-smoothstep(.009,.036,size));
 float col=floor(uv.x*3.);
 vec2 id=hashDrop(vec2(col,27.));
 float y=uv.y*8.+id.x*29.;
 float x=fract(uv.x*3.)-.15-.7*id.x+.039*sin(y)+.013*sin(2.91*y);
 float fall=(1.-smoothstep(.008,.04,abs(x)))*smoothstep(.21,.63,id.y)*smoothstep(-.61,.43,sin(y*.32));
 vec2 slope=drip.xy+fall*vec2(sign(x)*.55,.02);
 vec3 T=normalize(dFdx(vWorld)*dy.y-dFdy(vWorld)*dx.y);
 vec3 B=normalize(-dFdx(vWorld)*dy.x+dFdy(vWorld)*dx.x);
 vec3 water=normalize(N+(slope.x*T+slope.y*B)*.84);
 vec3 R=reflect(-V,water),normalR=reflect(-V,N);
 float energy=clamp(drip.z+fall,0.,1.);
 float sky=pow(max(dot(R,normalize(vec3(-.52,.91,.24))),0.),19.);
 float studio=exp(-pow(abs(R.y-.21)*8.,2.))*smoothstep(-.65,.24,R.z);
 float rim=pow(1.-abs(dot(water,V)),3.);
 float sheen=pow(max(dot(normalR,normalize(vec3(-.56,1.,.21))),0.),8.);
 vec3 cool=vec3(.53,.87,1.0);
 float crown=smoothstep(.45,.95,dot(N,normalize(vec3(.5,.92,-.08))));
 c*=1.-.25*energy;
 c+=cool*(.09*sheen+.125*crown+energy*(.87*sky+.38*studio+.21*rim+.106));
 c+=vec3(1.,.57,.28)*max(fall,drip.z)*pow(max(dot(R,normalize(vec3(.75,.53,.64))),0.),31.)*.96;
 return c;
}

const vec3 L=normalize(vec3(-.4,1.,.64));
void main(){
 vec3 N=normalize(vN),V=normalize(eye-vWorld);
 float ir=0.,k=max(0.,dot(N,L));
 vec3 sm=vShadow-vec3(0.,0.,.00024+.00046*(1.-k));
 for(int j=0;j<12;j++){
   float t=float(j)+.5,a=t*2.39996;
   ir+=step(sm.z,texture(map,sm.xy+vec2(cos(a),sin(a))*sqrt(t)*.00028).r);
 }
 ir/=12.;
 if(abs(sm.x-.5)>.498||abs(sm.y-.5)>.498)ir=1.;
 float edge=pow(1.-max(0.,dot(N,V)),3.);
 float b=max(0.,dot(N,normalize(vec3(.5,.45,-.84))));
 vec3 base=vec3(.95,.947,.904);
 if(tag==3||tag==4||tag==2||tag==19||tag==17||tag==42)base=vec3(.445,.472,.51);
 if(tag==5||tag==7||tag==6||tag==41)base=vec3(.72,.78,.79);
 if(tag==11)base=vec3(.14,.20,.22);
 vec3 c=base*(vec3(.354,.411,.47)*(.86+.25*N.y)+vec3(.78,.77,.746)*k*(.19+.81*ir)+vec3(.13,.21,.25)*max(0.,dot(N,normalize(vec3(1.,-.45,.2)))));
 c+=vec3(1.,.85,.69)*pow(max(0.,dot(N,normalize(V+L))),27.)*.39*ir;
 c+=vec3(.91,.72,.43)*pow(b,4.)*(.23+.97*edge)+edge*vec3(.16,.237,.27);
 c+=vec3(.096,.14,.144)*wear*k;
 if(tag==12||tag==13||tag==14||tag==15||tag==16||tag==20||tag==21||tag==29)c=vec3(1.85,.654,.092);
 c=mix(c,vec3(.68,.775,.78),.15*smoothstep(10.,64.,length(eye-vWorld)));

 vec3 spec=normalize(vec3(-.43,.91,.38));float steelPower=.46+wear*.26;
 vec3 deep=tag==0||tag==18?vec3(.056,.167,.303):tag==7||tag==10?vec3(.85,.416,.116):tag==1?vec3(.105,.184,.265):tag==5||tag==6?vec3(.29,.34,.372):vec3(.08,.1,.13);
 vec3 finish=deep*(.44+k*ir*1.12)+vec3(.92,.72,.49)*.76*pow(b,5.)+vec3(.78,.89,1.)*(pow(max(0.,dot(N,normalize(V+spec))),46.)*ir*steelPower+edge*.24+.055*wear);
 if(tag==12||tag==13||tag==14||tag==15||tag==16||tag==20||tag==21||tag==29)finish=vec3(1.16,.41,.062);
 if(wet>0.)finish=mix(finish,film(N,V,finish),wet);c=mix(c,finish,shade);
 bool left=joint==11||joint==7||joint==9||joint==17||(joint>=40&&joint<55);
 bool tip=joint==54||joint==42;
 vec3 material=left?vec3(.882,.401,.106):vec3(.067,.508,.733);
 if(problem>0.)material=mix(material,joint==54?vec3(1.,.217,.095):joint==42?vec3(.111,.81,.85):vec3(.175,.26,.355),problem);
 vec3 stylized=material*(.42+.3*b+k*(.4+.46*ir))+edge*vec3(.24,.31,.37);
 stylized+=pow(max(0.,dot(N,normalize(V+L))),39.)*.29*ir;
 if(tip)stylized+=problem*material*.135;
 c=mix(c,stylized,tint);
 // 条形布光扫过零件，与摄影棚的主光保持一致。
 vec3 rr=reflect(-V,N),turq=vec3(.222,.69,1.),orange=vec3(1.,.408,.131);
 float fi=pow(1.-clamp(dot(N,V),0.,1.),2.);
 float glint=exp2(-abs(rr.x-.39+.34*rr.y)*14.)*.78+exp2(-abs(rr.y-.77)*24.)*.45;
 float amber=exp2(-abs(rr.x+.67-.227*rr.y)*29.);
 float rimLight=pow(max(0.,dot(N,normalize(vec3(.756,.523,-.91)))),4.);
 c+=turq*glint*(.48+.52*fi)+orange*amber*(.41+.4*fi)+(.31*rimLight+.13*fi)*turq;
 c+=(.22*fi+.164*rimLight)*vec3(.348,.713,1.)+shade*vec3(.063,.054,.059)*(.7+ir);
 // 试灯模式下改变遮扉截面的开口，冷光离开肩部，面镜照度保持恒定。
 if(labKey>-.001){
   vec3 q=vWorld;
   vec3 lamp=vec3(-7.,47.5,69.);
   vec3 light=normalize(lamp-q);
   float aperture=mix(1.197,.431,labKey);
   float beam=1.-smoothstep(aperture*.646,aperture,length(normalize(q-lamp)-normalize(vec3(6.6,-12.1,-8.1))));
   float grip=max(.0,dot(N,light));
   float edgeS=pow(max(0.,dot(N,normalize(V+light))),29.);
   float value=beam*(.268+.824*grip+edgeS*.712);
   float sh=1.-smoothstep(-9.82,-5.32,q.x);
   float ash=exp(-dot((q-vec3(-13.37,31.414,65.5))*vec3(.108,.126,.149),(q-vec3(-13.37,31.414,65.5))*vec3(.108,.126,.149)));
   float head=float(joint==1);
   float grey=dot(c,vec3(.229,.694,.077));
   vec3 chip=mix(c,vec3(grey),.948)*vec3(.91,1.,1.028);
   float metallic=pow(max(0.,dot(N,normalize(V+vec3(-.41,.492,.773)))),13.);
   float ledge=exp(-abs(rr.y-.513-.12*rr.z)*17.);
   c=chip*(.184+.438*head)+vec3(.114,.179,.238)*edge;
   vec3 key=vec3(.87,.946,1.)*value*(.429+2.141*sh);
   key*=.192+ash*1.836+head*.271;
   c+=(.16+chip)*key*labLevel;
   c+=chip*(1.-sh)*.124;
   c+=vec3(.114,.126,.166)*metallic+vec3(.61,.786,.923)*ledge*(.042+.233*head);
   float back=pow(max(0.,dot(N,normalize(vec3(.936,-.114,-.761)))),6.);
   c+=vec3(.679,.227,.045)*back*(.372+edge);
   if(joint==0&&q.y<30.)c*=.068+.932*smoothstep(26.,30.,q.y);
   if(joint==1&&(tag==11||tag==12||tag==13||tag==16||tag==20||tag==21||tag==29)){
     c+=vec3(1.,.426,.043)*(.735+.214*labKey);
   }
 }
  // 试片采用同一张装甲表面参数。水珠按物距衰减，收窄主光时仍保留来自侧后方的细边光。
 if(labKey>-.001){
   vec3 q=vWorld;
   float zone=(1.-smoothstep(-11.3,-6.85,q.x))*smoothstep(26.6,30.,q.y);
   vec2 uv=vec2(.897*q.x+.442*q.z,q.y-.035*q.z);
   // 在曲面的切面上投影水膜。雨痕随装甲转向，越过陡直折角时收细。
   float facing=abs(dot(vec3(-.442,0.,.897),N));
   vec2 deriv=fwidth(uv);
   float size=max(deriv.y,deriv.x);
   float wob=.43*sin(uv.y*1.773+uv.x*2.367)+.239*sin(3.587*uv.y+1.761*uv.x)+.074*cos(10.49*uv.y+.17*uv.x);
   float pos=uv.x*1.741+.088*wob;
   float cell=floor(pos);
   vec2 r=hashDrop(vec2(cell,137.7));
   float phase=uv.y*(2.86+2.28*r.y)+33.18*r.x;
   float x=fract(pos)-.18-.649*r.x+.054*sin(phase)+.027*sin(phase*2.27+r.y)+.011*sin(7.32*phase)+.0024*cos(18.7*phase+cell);
   float alive=smoothstep(.051,.415,r.y)*smoothstep(-.63,.37,sin((.205+.227*r.x)*phase+5.52*r.y));
   float w=max(.009,.016+.035*r.y*r.y+.009*sin(1.67*phase)+.011*cos(phase*.946+cell));
   float sm=max(deriv.x*1.748,.0026);
   float trail=(1.-smoothstep(.53*w,w+sm,abs(x)))*alive;
   // 打乱局部法线和珠滴大小，减少平行分布造成的丝网感。
   vec2 beadUV=uv+vec2(wob,.36*sin(4.31*uv.x)+.13*sin(7.534*uv.x+4.1*uv.y))*.048;
   vec3 dd=vec3(0.);
   for(int i=0;i<3;i++){
     float z=float(i);
     mat2 rot=mat2(cos(.89+z*1.76),sin(.89+z*1.76),-sin(.89+z*1.76),cos(.89+z*1.76));
     float scale=3.65+z*z*2.223;
     vec2 p=rot*beadUV*scale+z*1.617;
     vec2 point=floor(p),jitter=hashDrop(point+vec2(z*35.,21.2));
     vec2 rnd=hashDrop(point+vec2(12.53,8.628+z*11.7));
     vec2 v=transpose(rot)*(fract(p)-.189-jitter*.622);
     v.y*=.68+.32*rnd.y;
     float radius=.028+.097*rnd.x*rnd.x;
     float a=length(v)/radius;
     float soften=max(.001,size*scale*.538/radius);
     float gate=smoothstep(.243,.421,rnd.y)*(1.-smoothstep(.16,.43,size*scale));
     float body=(1.-smoothstep(.87-soften*.58,1.08+soften*.59,a))*gate;
     dd+=vec3(v*body/radius,body)*pow(.794,z);
   }
   vec2 slope=vec2(clamp(x/max(w,.001),-1.,1.),.186*cos(phase)*sin(3.6*phase))*trail+dd.xy;
   float water=clamp(.981*dd.z+trail,0.,1.)*smoothstep(.082,.49,facing);
   vec3 filmN=normalize(N+vec3(slope.x,.86*slope.y,.463*slope.x)*.989);
   vec3 reflection=reflect(-V,filmN);
   float sparkle=pow(max(0.,dot(reflection,normalize(vec3(-.31,.686,.642)))),17.);
   float side=exp(-abs(x+w*.47)*1.596/(.008+sm))*alive;
   float sheen=.44+.56*pow(max(0.,1.-abs(dot(N,V))),2.);
   float streak=water*(.149+1.73*sparkle+.362*abs(slope.x)+.561*max(0.,-slope.y))+.575*side*(.11+.72*facing);
   vec3 sky=vec3(.368,.698,1.0);
   // 漆层有粗糙度差异，漆下的金属拉丝只在斜照的区域可辨。
   float fiber=hashDrop(floor(vec2(uv.y*582.,uv.x*2.1))).y-.5;
   float grain=hashDrop(floor(uv*263.42)).x-.5;
   float glow=pow(max(0.,dot(N,normalize(V+vec3(.47,.54,.87)))),17.);
   float roll=exp(-abs(rr.x-.395+.207*rr.y-.04*wob)*12.);
   float wash=(.024+.097*glow+.043*sheen+.086*roll)*(.384+.616*facing);
   float detail=(fiber*.012+grain*.017)*(1.-smoothstep(.001,.008,size));
   c*=1.-zone*.366*water;
   c+=zone*sky*(wash+streak*(.549+.69*sheen));
   c+=vec3(zone*detail);
   c+=zone*water*vec3(1.,.476,.162)*pow(max(0.,dot(reflection,normalize(vec3(.657,.41,.622)))),17.)*1.16;
 }

 if(scan>0.){
   float d=abs(gl_FragCoord.x/4416.-scan);
   c+=vec3(.48,.73,.90)*exp(-d*90.);
 }
 if(edgePass==1)c=mix(c,vec3(.52,.883,1.)*(.45+.45*ir+.1*k),wire);
 else c=mix(c,c*.19+vec3(.01,.045,.095),wire);
 pixel=vec4(c,1.);
}`;
function program(v,f){
   let p=gl.createProgram();
   for(const [kind,code] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){
    let s=gl.createShader(kind);gl.shaderSource(s,code);gl.compileShader(s);
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
    gl.attachShader(p,s)
   }
   gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));return p
 }
 const backdrop=setStudioBackdrop(gl,program),inspect=window.inspection10(gl,program);
 const scene=program(vertex,frag), U=(p,x)=>gl.getUniformLocation(p,x);
 const vao=gl.createVertexArray();gl.bindVertexArray(vao);
 function bind(kind,data){let v=gl.createBuffer();gl.bindBuffer(kind,v);gl.bufferData(kind,data,gl.STATIC_DRAW);return v}
 bind(gl.ARRAY_BUFFER,verts);
 for(const [slot,k,offset] of [[0,3,0],[1,3,12],[2,2,24]]){gl.enableVertexAttribArray(slot);gl.vertexAttribPointer(slot,k,gl.FLOAT,false,32,offset)}


// 完整双手、左手、食指拇指及双末节共用同一份三角网格及关节数据。
const sizes=Array(5).fill(0),groups=new Uint8Array(ni/3);
for(let i=0;i<ni;i+=3){
 const a=verts[indices[i]*8+6]>>6;
 const k=a===42||a===54?0:a===40||a===41||a===52||a===53?1:a===11||a>=40&&a<=54?2:a===10||a>=24&&a<=38?3:4;
 sizes[k]+=3;groups[i/3]=k;
}
const countTo=sizes.map((_,i)=>sizes.slice(0,i+1).reduce((a,b)=>a+b));
const cursors=[0,...countTo.slice(0,-1)],sorted=new Uint32Array(ni);
for(let i=0;i<ni;i+=3){
 let j=cursors[groups[i/3]];sorted[j]=indices[i];sorted[j+1]=indices[i+1];sorted[j+2]=indices[i+2];cursors[groups[i/3]]+=3;
}
let edges=new Uint32Array(ni*2);
for(let i=0;i<ni;i+=3){
 let j=i*2;edges[j]=sorted[i];edges[j+1]=sorted[i+1];edges[j+2]=sorted[i+1];edges[j+3]=sorted[i+2];edges[j+4]=sorted[i+2];edges[j+5]=sorted[i];
}
const lines=bind(gl.ELEMENT_ARRAY_BUFFER,edges),tris=bind(gl.ELEMENT_ARRAY_BUFFER,sorted);edges=null;
const deep=program(vertex,`#version 300 es
 precision highp float;
 void main(){}
`);
const ub=gl.createBuffer();
gl.bindBuffer(gl.UNIFORM_BUFFER,ub);gl.bufferData(gl.UNIFORM_BUFFER,pose.byteLength,gl.DYNAMIC_DRAW);gl.bindBufferBase(gl.UNIFORM_BUFFER,0,ub);
for(const p of [deep,scene])gl.uniformBlockBinding(p,gl.getUniformBlockIndex(p,'Bones'),0);
// 光照深度图与画面共享同一套姿态。以几何深度做环境遮蔽和景深。
const post=program(`#version 300 es
 out vec2 uv;
 void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);uv=p;gl_Position=vec4(p*2.-1.,0.,1.);}`,
 `#version 300 es
 precision highp float;
 uniform highp sampler2D dtex;
 uniform sampler2D colorTex;
 uniform vec2 px;
 uniform float focus,night,wire;
 in vec2 uv;
 out vec4 outputColor;
 float z(vec2 p){return .3004/(1.0025-texture(dtex,p).r);}
 vec3 base(vec2 p){

  return texture(colorTex,p).rgb;
 }
 void main(){
  float d=z(uv);vec2 q=uv-.5;
  float grain=fract(sin(dot(gl_FragCoord.xy,vec2(52.33,24.79)))*41461.213);
  float blur=clamp(abs(d-focus)/max(d,6.)*7.-1.02,1.05,6.);
  vec3 c=base(uv);float occ=0.,cnt=1.;
  for(int j=0;j<24;j++){
    float fi=float(j)+.5;float a=fi*2.39996;vec2 dir=vec2(cos(a),sin(a));
    vec2 stepV=px*dir*(1.+fi*fi*.149)*clamp(26./d,.3,1.6);
    float diff=d-z(uv+stepV);
    occ+=smoothstep(.013,.159,diff)*(1.-smoothstep(.45,2.6,diff));
    if(j<12){
      vec2 coord=uv+dir*px*blur*sqrt(fi/12.);
      float valid=blur>1.3?1.-smoothstep(.14,2.,z(coord)-d):1.;
      c+=base(coord)*valid;cnt+=valid;
    }
  }
  c/=cnt;
  c*=clamp(1.-occ/17.,.34,1.);
  c*=1.-.49*dot(q,q);
  c=pow(c,vec3(.83));c=smoothstep(vec3(.0),vec3(1.12),c)*.74+c*.29;
  outputColor=vec4(c+.011*(grain-.5),1.);
 }`);
function target(w,h,isShadow){
 let fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
 function attachment(flag,internal,format,t){
  const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,internal,w,h,0,format,t,null);
  for(let a of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,a,gl.NEAREST);
  for(let a of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,a,gl.CLAMP_TO_EDGE);
  gl.framebufferTexture2D(gl.FRAMEBUFFER,flag,gl.TEXTURE_2D,tex,0);return tex
 }
 let c=isShadow?null:attachment(gl.COLOR_ATTACHMENT0,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE);
 let d=attachment(gl.DEPTH_ATTACHMENT,gl.DEPTH_COMPONENT24,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT);
 if(isShadow){gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE)}
 if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error("无法生成深度");
 return [fb,c,d]
}
const w=4416,h=2484,sw=4096;
const [shadowFb,nul,shadow]=target(sw,sw,true),[fb,col,dep]=target(w,h,false);
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b)),lerp=(a,b,t)=>a+(b-a)*t,ease=v=>v*v*(3-2*v);
function along(a,t){
 if(t<=a[0][0])return a[0].slice(1);
 if(t>=a.at(-1)[0])return a.at(-1).slice(1);
 const i=a.findLastIndex(k=>t>=k[0]),p=a[i],q=a[i+1],dt=q[0]-p[0],v=(t-p[0])/dt;
 return p.slice(1).map((x,k)=>{
   const d=k+1;
   const slope=j=>(a[j+1][d]-a[j][d])/(a[j+1][0]-a[j][0]);
   function rate(j){
      if(!j||j===a.length-1)return 0;
      const m=slope(j-1),n=slope(j);
      return m*n>0?2*m*n/(m+n):0
   }
   return lerp(x,q[d],ease(v))+dt*v*(1-v)*((1-v)*rate(i)-v*rate(i+1));
 });
}

const tracks=[
[0,724, -11.8,28.1,90.3, -17.4,29.1,75.5,2.65,15],
[1.20,734,-13.8,25.8,92.6,-10.2,27.2,75.6,2.58,18.6],
[2.04,742,-19.5,21.9,95.8,-5.2,28,68.8,2.47,29],
[2.6,744,-21.4,21.2,94.65,-4.4,28.6,67.8,2.42,28],
[3.48,747.6,-23.2,20.7,92.7,-5.6,28.1,67.5,2.33,28],
[5.1,755,-25.6,23.6,91.7,-5.8,28.2,67.2,2.38,28],
[6.1,764,-24.9,26.5,91.2,-5.6,28.3,68.2,2.45,28],
[7.35,780,-19.2,30.4,94.0,-4.7,27.1,73.9,2.55,22],
[8.8,800,-10.75,31.6,92.9,-3.35,25.3,77.95,2.62,17.5],
[10,807,-7.55,31.3,91.8,-3.25,25.3,77.95,2.72,16]
];const sub=(a,b)=>a.map((v,i)=>v-b[i]),unit=a=>{let d=Math.hypot(...a);return a.map(v=>v/d)},cross=(a,b)=>a.map((v,i)=>a[(i+1)%3]*b[(i+2)%3]-a[(i+2)%3]*b[(i+1)%3]);


const read=async name=>new Float32Array(await (await fetch(name)).arrayBuffer());
const [stream,check]=await Promise.all([read("assets/geometry/chassis.bin"),read("assets/geometry/contact.bin")]);
const counts=new Uint32Array(check.buffer);
const tests=Array.from({length:15},(_,i)=>[counts[i*514+512],counts[i*514+513]]);
for(let a=0;a<15;a++)if(tests[a][0]!==0||tests[a][1]!==+(a>=10))throw Error("第 744 帧手部检测值不一致");
const finger=i=>i%16===15?10+(i>>4):24+i;
const plus=(a,b)=>a.map((v,k)=>v+b[k]),scale=(a,t)=>a.map(v=>v*t),dot=(a,b)=>a.reduce((x,v,k)=>x+v*b[k],0),mixv=(a,b,t)=>a.map((v,k)=>mix(v,b[k],t));
const pointing=(j,k,m=pose)=>Array.from(m.subarray(16*j+4*k,16*j+4*k+3));
const point=j=>pointing(j,3);
const axis=(yaw,pitch)=>[Math.cos(pitch)*Math.sin(yaw),Math.sin(pitch),Math.cos(pitch)*Math.cos(yaw)];
const sample=(q,s,j=31,k=3)=>{let at=q*1026+2+512*s+16*j+4*k;return Array.from(stream.subarray(at,at+3))};
const dist=(q,s)=>stream[1026*q+s];
const peaks=[0,1].map(s=>{let k=0;for(let j=1;j<256;j++)if(dist(j,s)>dist(k,s))k=j;return k});
if(peaks[0]!==22||dist(22,0)<1.815||dist(22,0)>1.82||dist(peaks[1],1)>.001)throw Error("掌部位移样本复核失败");
// 沿三条真实相机轨迹运动。各机位共用相同的姿态时钟。
const aTrack=[
 [0,724, -11.8,28.1,90.3, -17.4,29.1,75.5,2.65,15],
 [1.2,734, -10.8,28.15,92., -11.9,27.2,77.4,2.62,15.4],
 [2.04,742, -7.2,28.5,92.85,-4.8,26.25,78,2.6,14.7],
 [2.6,744, -6.5,28.75,92.3,-3.4,26.1,77.6,2.61,14.3],
 [3.48,747.6,-7.4,29.05,92.3,-4.25,25.94,77.7,2.62,14.4],
 [5.1,755,-8.2,29.5,91.9,-4.43,25.84,77.45,2.68,14.54],
 [6.1,764,-7.6,30.4,91.42,-3.57,25.68,77.51,2.75,14.46],
 [7.35,780,-6.77,31.15,91.02,-3.38,25.81,77.67,2.78,14.4],
 [8.8,800,-6.43,31.95,90.87,-3.39,25.77,77.78,2.78,14.32],
 [10,807,-6.19,32.46,90.63,-3.35,25.73,77.89,2.78,14.3]
];
const bTrack=[...tracks.slice(0,6),[6.1,764,-26.1,24.63,91.64,-5.76,28.18,67.39,2.41,28],[7.35,780,-26.41,25.36,91.31,-5.85,28.24,67.43,2.42,28],[8.8,800,-26.43,26.1,90.88,-5.94,28.29,67.5,2.445,28],[10,807,-26.25,26.64,90.47,-6.01,28.28,67.59,2.47,28]];
const rails={close:aTrack,pull:bTrack,return:tracks};
const timecode=t=>along(tracks,t)[0];
function fromFrame(f){
 let l=0,h=10;
 for(let j=0;j<18;j++){let mid=(l+h)/2;if(timecode(mid)<=f)l=mid;else h=mid}
 return (l+h)/2;
}
function cameraAt(mode,t){let a=along(rails[mode],t);return {frame:a[0],eye:a.slice(1,4),focus:a.slice(4,7),focal:a[7],plane:a[8]}}
function draw(o={}){
 let {mode='world',frame=744,cut=0,angle=0,wire=0,shade=0,wet=0,tint=0,problem=0,scan=0,palm=mode==='palm'?1:0,slip=0}=o;
 const full=mode==='body'||!!rails[mode],night=o.night??(full?Math.max(shade*.94,wire):1);
 if(rails[mode]){let shot=cameraAt(mode,o.time??fromFrame(frame));o={...shot,...o};frame=shot.frame}
 if(mode==='fault')frame=744;
 frame=clamp(frame,mode==='palm'?744:724,807.75);
 const f=(frame-first)*rate,at=Math.floor(f),fr=f-at;
 for(let i=0;i<pose.length;i++){
   let j=i+at*pose.length;pose[i]=fr===0?motion[j]:lerp(motion[j],motion[j+pose.length],fr)
 }
 const q=(frame-744)*4;
 if(mode==='fault'||(!full&&q>=0)){
    const tick=Math.floor(q),a=Math.floor(angle),target=mode==='fault'?check:stream;
    const pos=mode==='fault'?514*a:1026*tick+2,split=mode==='fault'?angle-a:q-tick,step=mode==='fault'?514:1026;
    for(let i=0;i<32;i++)for(let j=0;j<16;j++){
      let off=pos+16*i+j,k=16*finger(i)+j;
      let v=split?mix(target[off],target[off+step],split):target[off];
      if(palm&&mode!=='fault')v=mix(v,split?mix(target[off+512],target[off+step+512],split):target[off+512],palm);
      pose[k]=v
    }
 }
 // 仅在故障示意中，固定原始手型，将左拳从掌边向外滑开。
 if(slip)for(let j=16;j<32;j++)for(let k=0;k<3;k++)pose[16*finger(j)+12+k]+=[1,-2.74385,-1.833381][k]*slip;
 const hands=frame<744?mixv(point(10),point(11),.5):[-3.46,25.45,78];
 const {yaw=full?-.68:3.65,pitch=full?-.20:.18,distance=full?32:16,focal=2.65}=o;
 const center=o.focus||(full?[-4,28.5,67]:hands);
 const eye=o.eye||plus(center,scale(axis(yaw,pitch),distance));
 const front=unit(sub(center,eye)),side=unit(cross(front,[0,1,0])),up=cross(side,front);
 const focus=o.plane??Math.hypot(...sub(center,eye)),size=countTo[full?4:3-cut];
 function project(p){
   let d=sub(p,eye),z=dot(d,front),k=focal*540/Math.max(.05,z);return [960*(1+(o.frameOffset||0))+k*dot(d,side),540-k*dot(d,up),z]
 }
 gl.bindBuffer(gl.UNIFORM_BUFFER,ub);gl.bufferSubData(gl.UNIFORM_BUFFER,0,pose);
 gl.bindVertexArray(vao);gl.enable(gl.DEPTH_TEST);
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,tris);
 gl.bindFramebuffer(gl.FRAMEBUFFER,shadowFb);gl.viewport(0,0,sw,sw);gl.clear(gl.DEPTH_BUFFER_BIT);
 gl.useProgram(deep);gl.uniform1i(U(deep,'island'),o.island||0);gl.uniform1i(U(deep,'pass'),1);gl.drawElements(gl.TRIANGLES,size,gl.UNSIGNED_INT,0);
 gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,w,h);gl.clearColor(.5,.6,.66,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 if(o.inspection!==undefined){inspect(eye,front,side,up,focal,o.inspection,o.frameOffset||0,o.second||0)}else if(o.stageColor){
    gl.clearColor(...o.stageColor,1);gl.clear(gl.COLOR_BUFFER_BIT)
 }else backdrop(eye,front,side,up,focal,frame*.017,2,0,.44*wire);
 gl.useProgram(scene);gl.uniform1i(U(scene,'island'),o.island||0);gl.uniform1i(U(scene,'pass'),0);
 for(let [key,value] of Object.entries({eye,front,side,up}))gl.uniform3fv(U(scene,key),value);
 for(let [key,value] of Object.entries({focal,frameOffset:o.frameOffset||0,scan,tint,problem,wire,shade,wet,labKey:o.labKey??-1,labLevel:o.labLevel??1}))gl.uniform1f(U(scene,key),value);
 gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,shadow);gl.uniform1i(U(scene,'map'),0);
 gl.uniform1i(U(scene,'edgePass'),0);
 if(wire>0){gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1,1)}
 gl.drawElements(gl.TRIANGLES,size,gl.UNSIGNED_INT,0);
 if(wire>0){
   gl.disable(gl.POLYGON_OFFSET_FILL);gl.uniform1i(U(scene,'edgePass'),1);
   gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,lines);gl.drawElements(gl.LINES,size*2,gl.UNSIGNED_INT,0);
 }
 gl.bindVertexArray(null);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.disable(gl.DEPTH_TEST);
 gl.viewport(0,0,canvas.width,canvas.height);gl.useProgram(post);
 for(const [slot,key,tex] of [[0,'colorTex',col],[1,'dtex',dep]]){
  gl.activeTexture(gl.TEXTURE0+slot);gl.bindTexture(gl.TEXTURE_2D,tex);gl.uniform1i(U(post,key),slot)
 }
 gl.uniform2fv(U(post,'px'),[1/w,1/h]);gl.uniform1f(U(post,'focus'),focus);
 gl.uniform1f(U(post,'night'),night);gl.drawArrays(gl.TRIANGLES,0,3);
 return {canvas,project,point,pointing,eye,front,side,up,tests,frame};
}
return {draw,plus,scale,dot,mixv,pointing,point,axis,sample,dist,peaks,tests,fromFrame,cameraAt,sub,unit,cross,gl,timecode,along};
}
let pending;
function get(){return pending??=makeEngine()}
window.lens=async o=>(await get()).draw(o);
window.handStudy=async o=>(await get()).draw(o).canvas;


})();
