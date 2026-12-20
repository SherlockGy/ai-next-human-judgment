// 测试台统一以米建立局部坐标。镜头、材质和后期在实际三维投影上运行。
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
export {T}
export const {PI,sin,cos,abs,atan2,hypot,floor,max,min,pow,exp,sqrt}=Math,TAU=2*PI
export const sat=x=>max(0,min(1,x)),lerp=(a,b,x)=>a+(b-a)*x,S=x=>x*x*(3-2*x),e=(x,a,b)=>S(sat((x-a)/(b-a))),r=(x,a,b)=>sat((x-a)/(b-a)),frac=x=>x-floor(x)
export const rand=x=>frac(sin(123.79*x+14.653)*144916.531)
export const vector=(...q)=>new T.Vector3(...q)
export function put(p,m,x=0,y=0,z=0){p.add(m);m.position.set(x,y,z);return m}
export const group=(p,...xyz)=>put(p,new T.Group(),...xyz)
export function mesh(p,g,m,...pos){
 const o=put(p,new T.Mesh(g,m),...pos)
 o.castShadow=o.receiveShadow=!m.transparent&&!m.isMeshBasicMaterial&&!m.isShaderMaterial
 return o
}
export const block=(p,m,x,y,z,w,h,d,r=0,N=3)=>mesh(p,r?new RoundedBoxGeometry(w,h,d,N,r):new T.BoxGeometry(w,h,d),m,x,y,z)
export function cyl(p,m,x,y,z,r,h,axis='z',n=80,r2=r){
 const o=mesh(p,new T.CylinderGeometry(r,r2,h,n),m,x,y,z)
 if(axis==='z')o.rotation.x=PI/2
 if(axis==='x')o.rotation.z=-PI/2
 return o
}
export function tor(p,m,x,y,z,r,tube=.01,axis='z',len=TAU){
 const o=mesh(p,new T.TorusGeometry(r,tube,12,128,len),m,x,y,z)
 if(axis==='y')o.rotation.x=PI/2
 if(axis==='x')o.rotation.y=PI/2
 return o
}
export function tube(p,m,points,radius,s=48){
 const curve=new T.CatmullRomCurve3(points.map(v=>vector(...v)))
 return mesh(p,new T.TubeGeometry(curve,s,radius,12,false),m)
}
export function bar(p,m,a,b,width,segments=12){
 const v=vector(...a),d=vector(...b).sub(v)
 v.addScaledVector(d,.5)
 const o=cyl(p,m,...v.toArray(),width,d.length(),'y',segments)
 o.quaternion.setFromUnitVectors(vector(0,1,0),d.normalize())
 return o
}
// 带实际通孔的环件，内外分开切削。没有重合的封盖。
export function sleeve(p,m,x,y,z,inner,outer,depth,bevel=.012,count=120,axis='z',arc=TAU,start=0){
 const a=inner,b=outer,h=depth/2,d=min((b-a)*.32,h*.41,bevel)
 const pts=[[a,-h+d],[a,h-d],[a+d,h],[b-d,h],[b,h-d],[b,-h+d],[b-d,-h],[a+d,-h],[a,-h+d]]
 const geom=new T.LatheGeometry(pts.reverse().map(v=>new T.Vector2(...v)),count,start,arc)
 const o=mesh(p,geom,m,x,y,z)
 if(axis==='z')o.rotation.x=PI/2
 if(axis==='x')o.rotation.z=-PI/2
 return o
}
export function profile(p,m,pts,z,d,b=.02,holes=[]){
 const path=new T.Shape()
 pts.forEach(([x,y],j)=>j?path.lineTo(x,y):path.moveTo(x,y))
 path.closePath()
 for(const [x,y,r] of holes){const s=new T.Path();s.absarc(x,y,r,0,TAU,true);path.holes.push(s)}
 const geom=new T.ExtrudeGeometry(path,{depth:d-2*b,steps:1,curveSegments:36,bevelEnabled:b>0,bevelThickness:b,bevelSize:b,bevelSegments:3})
 return mesh(p,geom,m,0,0,z-d/2+b)
}
export const mat=(color,metalness=.72,roughness=.28,extra={})=>new T.MeshStandardMaterial({color,metalness,roughness,...extra})
export const enamel=(color,r=.24,k=.8)=>new T.MeshPhysicalMaterial({color,metalness:.291,roughness:r,clearcoat:k,clearcoatRoughness:.188})
export const flat=(color,k=1,args={})=>new T.MeshBasicMaterial({color:new T.Color(color).multiplyScalar(k),toneMapped:false,...args})
export function imageMap(w,h,draw){
 const c=document.createElement('canvas');c.width=w;c.height=h
 draw(c.getContext('2d'),w,h)
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;return tex
}
export function label(p,text,x,y,z,w,h,col='#e4ebf4',type='600',font='Helvetica Neue',ratio=.8){
 const tex=imageMap(1024,Math.max(64,Math.round(1024*h/w)),(g,W,H)=>{
   g.fillStyle=col;g.textAlign='center';g.textBaseline='middle';g.font=type+' '+Math.round(H*ratio)+'px "'+font+'","PingFang SC",sans-serif';g.fillText(text,W*.5,H*.54,W*.992)
 })
 return mesh(p,new T.PlaneGeometry(w,h),flat(0xffffff,1,{map:tex,depthWrite:false,transparent:true}),x,y,z)
}
export function merge(parent){
 parent.updateWorldMatrix(true,true)
 let bins=new Map(),inverse=parent.matrixWorld.clone().invert()
 parent.traverse(o=>{
   if(!o.isMesh)return
   let geom=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()
   geom.applyMatrix4(inverse.clone().multiply(o.matrixWorld))
   if(!bins.has(o.material))bins.set(o.material,[])
   bins.get(o.material).push(geom)
 })
 parent.clear()
 for(const [m,items] of bins){
   if(!items.length)continue
   mesh(parent,mergeGeometries(items),m)
   items.forEach(g=>g.dispose())
 }
 return parent
}
export function diffuseShadow(p,x,y,z,w,d,opacity=.61){
 let tex=imageMap(256,256,(g,W,H)=>{
  const f=g.createRadialGradient(128,128,0,128,128,128)
  for(let [k,c] of [[0,'#020811ff'],[.34,'#020811bf'],[.72,'#03131e32'],[1,'#08172c00']])f.addColorStop(k,c)
  g.fillStyle=f;g.fillRect(0,0,W,H)
 })
 let o=mesh(p,new T.PlaneGeometry(w,d),flat(0xffffff,1,{map:tex,transparent:true,opacity,depthWrite:false}),x,y,z)
 o.rotation.x=-PI/2;return o
}
export function chromeSet(){
 return {ink:mat(0x101b26,.86,.296),carbon:mat(0x080c14,.33,.37),titanium:mat(0x627487,.941,.273),steel:mat(0xa7b4bc,.96,.207),ivory:enamel(0xc9d8df,.31,.32),gun:mat(0x274662,.809,.28),platinum:mat(0xd2d8de,.92,.21),brass:mat(0xe89c4f,.89,.242),oxide:enamel(0xc54916,.28),azure:enamel(0x0953aa,.243),emitter:flat(0x91eaff,3.7),orange:flat(0xff9226,3.44),warm:flat(0xffbf64,1.91),ghost:flat(0x5aaffe,1.54,{transparent:true,opacity:.58,depthWrite:false,blending:T.AdditiveBlending})}
}
export function environment(gpu,high){
 // 分布在实际角度的柔光箱及反光板。亮部纹理以线性浮点保留。
 let width=1024,height=512
 const data=new Float32Array(width*height*4)
 for(let j=0;j<height;j++)for(let i=0;i<width;i++){
   const x=i/width,y=j/height,h=(j*width+i)*4
   const a=.012+.102*pow(y,5)+.033*exp(-17*abs(y-.46))
   data[h]=a*.52;data[h+1]=a*.72;data[h+2]=a
   data[h+3]=1
 }
 for(let [x,y,w,h,q,c] of [[.16,.721,.116,.276,4.6,0xc7dfff],[.043,.47,.022,.64,2.4,0x96d0ff],[.778,.633,.122,.184,3.67,0xe6efff],[.531,.539,.013,.53,2.13,0xafcfe7],[.595,.356,.141,.016,2.9,0x94d1ff],[.861,.604,.014,.326,4.66,0xffb16e],[.376,.648,.06,.25,6.12,0xfff0de],[.593,.858,.53,.046,2.6,0xe0edff],[.278,.4,.027,.373,1.98,0xc3edf9],[.753,.148,.33,.056,.88,0x739ab6],[.23,.537,.115,.023,4.1,0x98daff]]){
   let color=new T.Color(c)
   for(let j=floor((y-h*.5)*height);j<(y+h*.5)*height;j++)for(let i=floor((x-w*.5)*width);i<(x+w*.5)*width;i++){
     const f=4*(i+j*width),v=q*(.5+.5*e(j/height,y-h*.5,y+h*.5))
     data[f]+=v*color.r;data[f+1]+=v*color.g;data[f+2]+=v*color.b
   }
 }
 const tex=new T.DataTexture(data,width,height,T.RGBAFormat,T.FloatType)
 tex.mapping=T.EquirectangularReflectionMapping;tex.needsUpdate=true
 const unit=new T.PMREMGenerator(gpu),target=unit.fromEquirectangular(tex)
 unit.dispose();tex.dispose()
 return target.texture
}
export function setLight(scene,color,intensity,xyz,target=[0,0,0]){
 const lamp=put(scene,new T.DirectionalLight(color,intensity),...xyz)
 put(scene,lamp.target,...target);return lamp
}
export function room(house,tone='night',opts={}){
 const scene=new T.Scene()
 const light=tone==='white'||tone==='paper'||tone==='toy'
 const bg=opts.bg??(light?0xa5bacb:0x030814)
 scene.background=new T.Color(bg)
 scene.environment=house.env;scene.environmentIntensity=opts.ibl??(light?.69:.865)
 const main=setLight(scene,opts.color??0xfff1da,opts.key??(light?2.18:2.56),opts.dir||[-5.9,8.3,4.9],opts.target||[0,0,0])
 if(opts.shadow!==false){
   main.castShadow=true
   const radius=opts.radius||7,z=opts.map??2048
   main.shadow.mapSize.set(z,z);main.shadow.bias=-.000176;main.shadow.normalBias=.0076
   main.shadow.radius=2.87
   Object.assign(main.shadow.camera,{left:-radius,right:radius,top:radius,bottom:-radius,near:.09,far:48})
   main.shadow.camera.updateProjectionMatrix()
 }
 const rim=setLight(scene,opts.rimColor??0x96cdff,opts.rim??(light?2.45:3.22),[5,4.65,-3.98])
 const fill=setLight(scene,opts.fillColor??0x9dd1ff,opts.fill??(light?.784:.63),[2.39,-1.37,5.17])
 const sky=put(scene,new T.HemisphereLight(light?0xd2eaff:0x99b7ea,light?0x8997aa:0x141e38,opts.base??(light?.57:.2)))
 const root=group(scene)
 return {scene,main,rim,fill,sky,root,tools:chromeSet()}
}
// 反射的色带来自摄影棚自身的穹顶。真实光照物体可投射在弯曲地面上。
export function cyc(scene,colors=['#0a101c','#142f47','#295476','#080f1c'],level=-3,dist=10,bright=.92,floorColor=0x293b46){
 const wall=group(scene)
 const m=imageMap(1600,800,(g,w,h)=>{
   const s=g.createLinearGradient(0,h,0,0);colors.forEach((c,j)=>s.addColorStop(j/(colors.length-1),c))
   g.fillStyle=s;g.fillRect(0,0,w,h)
   const v=g.createRadialGradient(w*.46,h*.53,40,w*.46,h*.53,h*.69)
   v.addColorStop(0,'#effaff0d');v.addColorStop(.79,'#070b150f');v.addColorStop(1,'#050814a6')
   g.fillStyle=v;g.fillRect(0,0,w,h)
 })
 let panel=mesh(wall,new T.PlaneGeometry(92,28),flat(0xffffff,bright,{map:m}),0,level+10,-dist)
 const deck=mesh(wall,new T.PlaneGeometry(150,150),mat(floorColor,.4,.49),0,level,0);deck.rotation.x=-PI/2
 return {wall,panel,deck}
}
export function skyDome(scene,colors=['#020716','#193958','#080e1d'],speed=1){
 const tex=imageMap(2048,1024,(g,w,h)=>{
    let grad=g.createLinearGradient(0,0,0,h)
    colors.forEach((c,i)=>grad.addColorStop(i/(colors.length-1),c))
    g.fillStyle=grad;g.fillRect(0,0,w,h)
    for(let [k,c] of [[.093,'#598fad2a'],[.86,'#90d4ff37'],[.58,'#000b184f'],[.184,'#aecaff40'],[.327,'#ffa4511f']]){
      let q=g.createRadialGradient(k*w,h*.52,0,k*w,h*.52,h*.25)
      q.addColorStop(0,c);q.addColorStop(1,'#08121a00')
      g.fillStyle=q;g.fillRect(0,0,w,h)
    }
 })
 return mesh(scene,new T.SphereGeometry(76,64,32),flat(0xffffff,speed,{map:tex,side:T.BackSide,depthWrite:false}))
}
export function cameraPoint(camera,origin=[0,0,0]){
 const a=vector(...origin).project(camera);return [960+960*a.x,540-540*a.y]
}
export function createHouse(){
 const width=f.width,height=f.height
 const canvas=can(width,height)
 const gpu=new T.WebGLRenderer({canvas,powerPreference:'high-performance',preserveDrawingBuffer:true,alpha:false,antialias:false})
 gpu.setSize(width,height,false)
 gpu.shadowMap.enabled=true;gpu.shadowMap.type=T.PCFShadowMap
 const env=environment(gpu,width>2000)
 const depth=new T.DepthTexture(width,height,T.UnsignedIntType)
 const mainRT=new T.WebGLRenderTarget(width,height,{type:T.HalfFloatType,depthTexture:depth,depthBuffer:true,samples:width>2000?2:4})
 let low=new T.WebGLRenderTarget(floor(width/4),floor(height/4),{type:T.HalfFloatType,depthBuffer:false})
 let scratch=low.clone()
 const cam=new T.PerspectiveCamera(33,16/9,.08,120)
 const vertexShader='varying vec2 uv0; void main(){uv0=uv;gl_Position=vec4(position.xy,0.,1.);}'
 const pass=fs=>{
  const m=new T.ShaderMaterial({vertexShader,fragmentShader:fs,depthWrite:false,depthTest:false,
   uniforms:Object.fromEntries(['tex','glow','zMap','inv','shapes','speed','direction','params','brightOnly'].map(k=>[k,{value:0}]))})
  const quad=new T.Mesh(new T.PlaneGeometry(2,2),m);quad.frustumCulled=false;return quad
 }
 const blur=pass(`varying vec2 uv0;uniform sampler2D tex;uniform vec2 direction;uniform float brightOnly;
 vec3 fetchV(vec2 p){
  vec3 c=texture2D(tex,p).rgb;
  return mix(c,c*smoothstep(.62,2.5,max(c.r,max(c.g,c.b))),brightOnly);
 }
 void main(){
  vec3 c=fetchV(uv0)*.19648255;
  for(int j=0;j<2;j++){
   float d=j==0?1.0:-1.0;
   c+=fetchV(uv0+d*direction*1.4117647)*.29690696;
   c+=fetchV(uv0+d*direction*3.2941176)*.09447039;
   c+=fetchV(uv0+d*direction*5.1764705)*.01038136;
  }
  gl_FragColor=vec4(c,1.);
 }`)
 const post=pass(`varying vec2 uv0;
 uniform sampler2D tex,glow,zMap;
 uniform vec2 inv;
 uniform vec4 shapes,params;
 uniform float speed;
 float lum(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
 float depth(vec2 p){float z=texture2D(zMap,p).r;return 9.6/(120.-119.92*z);}
 float noise(vec2 pos){return fract(52.982*fract(dot(pos,vec2(.06711056,.00583715))));}
 vec3 film(vec3 v){
  // 保留彩色反射边缘和小面积高光的滚降。
  return clamp((v*(2.51*v+.03))/(v*(2.43*v+.59)+.14),0.,1.);
 }
 void main(){
    vec2 p=uv0,cp=p-.5;
    float D=depth(p),sz=abs(1.-shapes.x/D)*shapes.y;
    float h=noise(gl_FragCoord.xy);
    float scale=clamp(sz,0.,26.);
    vec3 col=texture2D(tex,p).rgb;float wt=1.;
    if(scale>.5){
      int it=scale<4.?7:15;
      vec2 dir=vec2(cos(h*6.283),sin(h*6.283));
      for(int i=0;i<15;i++){
         if(i>=it)break;
         float r=sqrt((float(i)+.5)/float(it));
         dir=mat2(-.73737,.67549,-.67549,-.73737)*dir;
         vec2 pt=clamp(p+vec2(.5625,1.)*dir*r*scale/1080.,inv,1.-inv);
         float od=depth(pt);
         float ratio=abs(1.-shapes.x/od)*shapes.y;
         float w=smoothstep(.005,1.,ratio/scale/(r+.12))*.86+.14;
         col+=texture2D(tex,pt).rgb*w;wt+=w;
      }
    }
    col/=wt;
    vec3 glowV=texture2D(glow,p).rgb;
    col+=glowV*shapes.w;
    col*=1.-shapes.z*dot(cp,cp);
    col=film(max(vec3(0.),col*params.x));
    col=mix(vec3(lum(col)),col,params.y);
    vec3 screen=pow(max(col,0.),vec3(1./2.2));
    screen+=(h-.5)*params.z;
    gl_FragColor=vec4(screen,1.);
 }`)
 function run(obj,to,vals){
   for(let [k,x] of Object.entries(vals))obj.material.uniforms[k].value=x
   gpu.setRenderTarget(to);gpu.render(obj,cam)
 }
 let scatter,resolve,aerial,outdoor,shaderKey
 function shoot(scene,{eye=[0,0,10],aim=[0,0,0],roll=0,fov=34,focus,iris=11,gain=.91,bloom=.206,vig=.63,chroma=1.03,grain=.0071,volume=null}={}){
   cam.position.set(...eye);cam.up.set(0,1,0);cam.lookAt(...aim);cam.rotateZ(roll);cam.fov=fov;cam.updateProjectionMatrix()
   cam.updateMatrixWorld()
   gpu.setRenderTarget(mainRT);gpu.render(scene,cam)
   let plate=mainRT.texture
   // 半分辨率积分介质。合成时对比两端深度，灯架轮廓不应透出背后的亮雾。
   if(volume){
     if(shaderKey!==volume.source){
       if(scatter)scatter.material.dispose()
       shaderKey=volume.source
       scatter=pass(volume.source)
       for(const k of Object.keys(volume.args))scatter.material.uniforms[k]={value:0}
     }
     if(!aerial){
       aerial=new T.WebGLRenderTarget(floor(width/2),floor(height/2),{type:T.HalfFloatType,depthBuffer:false})
       outdoor=new T.WebGLRenderTarget(width,height,{type:T.HalfFloatType,depthBuffer:false})
       resolve=pass(`varying vec2 uv0;
       uniform sampler2D glow,tex,zMap;
       uniform vec2 inv;
       uniform float speed;
       void main(){
         vec3 plate=texture2D(tex,uv0).rgb;
         float z=9.6/(120.-119.92*texture2D(zMap,uv0).x);
         float wt=0.;
         vec3 mist=vec3(0.);
         vec2 p=floor(uv0/inv)+.5;
         for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
            vec2 u=(p+vec2(i,j))*inv;
            vec4 res=texture2D(glow,u);
            float dz=abs(res.a-z)/max(z,1.);
            vec2 delta=(u-uv0)/inv;
            float w=exp(-dot(delta,delta)*.78)*(.001+exp(-dz*18.));
            mist+=res.rgb*w;wt+=w;
         }
         gl_FragColor=vec4(plate*exp(-min(z,65.)*speed)+mist/max(.000001,wt),1.);
       }`)
     }
     run(scatter,aerial,{zMap:depth,...volume.args})
     run(resolve,outdoor,{tex:mainRT.texture,zMap:depth,glow:aerial.texture,inv:[2/width,2/height],speed:volume.fog})
     plate=outdoor.texture
   }
   run(blur,low,{tex:plate,direction:[3.2/width,0],brightOnly:1})
   run(blur,scratch,{tex:low.texture,direction:[0,5.89/height],brightOnly:0})
   run(blur,low,{tex:scratch.texture,direction:[7.04/width,0],brightOnly:0})
   run(post,null,{tex:plate,zMap:depth,glow:low.texture,inv:[1/width,1/height],shapes:[focus??cam.position.distanceTo(vector(...aim)),iris,vig,bloom],params:[gain,chroma,grain,0]})
   return canvas
 }
 return {gpu,env,shoot,canvas,width,height,cam}
}
export function motion(keys,t){
 const c=path9(keys,t)
 return {eye:c.slice(0,3),aim:c.slice(3,6),fov:c[6],roll:c[7]||0,focus:c[8],iris:c[9]??10}
}
