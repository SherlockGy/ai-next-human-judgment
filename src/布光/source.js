import * as T from "three";
import {RoundedBoxGeometry} from "three/addons/geometries/RoundedBoxGeometry.js";
import {mergeGeometries} from "three/addons/utils/BufferGeometryUtils.js";
// 场景采用右手系，镜头在正 Z 轴，灯具保持指向甲片中心。
window.createLightRig = canvas => {
 const r=new T.WebGLRenderer({canvas,antialias:true,alpha:false,preserveDrawingBuffer:true,powerPreference:'high-performance'});
 const W=canvas.width,H=canvas.height;
 r.setSize(W,H,false);
 r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.07;
 const V=(...p)=>new T.Vector3(...p), {PI,sin,cos}=Math, turn=2*PI;
 const s=new T.Scene(),camera=new T.PerspectiveCamera(25,W/H,.1,90);
 const obj=(p,o,x=0,y=0,z=0)=>{p.add(o);o.position.set(x,y,z);return o};
 const grp=(p,...a)=>obj(p,new T.Group(),...a);
 const metal=(color,metalness=.68,roughness=.34,options={})=>new T.MeshStandardMaterial({color,metalness,roughness,...options}),
 unlit=color=>new T.MeshBasicMaterial({color,toneMapped:false}),
 mesh=(p,g,m,...a)=>obj(p,new T.Mesh(g,m),...a),
 box=(p,m,x,y,z,w,h,d,b=0)=>mesh(p,b?new RoundedBoxGeometry(w,h,d,1,b):new T.BoxGeometry(w,h,d),m,x,y,z),
 cyl=(p,m,x,y,z,r,h,n=40,r2=r)=>mesh(p,new T.CylinderGeometry(r,r2,h,n),m,x,y,z),
 tube=(p,m,a,b,t,n=16)=>{let d=b.clone().sub(a),o=cyl(p,m,...a.clone().lerp(b,.5).toArray(),t,d.length(),n);o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return o},
 steel=metal(0x9da8ac,.88,.26),ink=metal(0x172332,.68,.34),black=metal(0x090d14,.12,.53),gray=metal(0x64737e),brass=metal(0xf99c44,.58,.32),white=unlit(0xfff3df),warm=unlit(0xffb364),cool=unlit(0x9bc9e9);
 // 将静态五金件按材质合并，控制逐帧绘制开销。
 function pack(p){
  p.updateMatrixWorld(true);const groups=new Map();
  p.traverse(o=>{if(o.isMesh){
    let t=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();
    t.applyMatrix4(new T.Matrix4().copy(p.matrixWorld).invert().multiply(o.matrixWorld));
    if(!groups.has(o.material))groups.set(o.material,[]);groups.get(o.material).push(t);
  }});
  p.clear();for(let [m,l] of groups)mesh(p,mergeGeometries(l),m)
 }
 let seed=348184;const rnd=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
 function tex(w,h,draw){let c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);let a=new T.CanvasTexture(c);a.anisotropy=8;return a}
 // 环形摄影棚的冷色天窗为金属边缘提供分区反射。
 let env=tex(1024,512,g=>{
   let sky=g.createLinearGradient(0,0,0,512);for(let [y,c] of [[0,'#284262'],[.4,'#455e78'],[.52,'#080e15'],[.85,'#223343']])sky.addColorStop(y,c);
   g.fillStyle=sky;g.fillRect(0,0,1024,512);
   for(let [x,y,w,h,c] of [[40,99,170,72,'#ceeaff'],[392,0,177,38,'#f5edda'],[546,127,108,15,'#b9dfff'],[691,146,32,100,'#959eab'],[770,161,207,45,'#94bafa']]){
     g.fillStyle=c;g.fillRect(x,y,w,h)}
 });
 env.mapping=T.EquirectangularReflectionMapping;env.colorSpace=T.SRGBColorSpace;s.environment=env;s.environmentIntensity=1.35;
 s.background=new T.Color(0x101d2c);s.fog=new T.FogExp2(0x132235,.031);
 obj(s,new T.HemisphereLight(0xabccee,0x3b5066,.52));obj(s,new T.DirectionalLight(0xd1eaff,2.2),1,5,-4);
 const rim=obj(s,new T.PointLight(0x8dc5ff,37,10),-3,4,-2);
 // 地面使用磨砂混凝土，保留分缝、刻度及自然接触阴影。
 const stage=grp(s),concrete=tex(768,768,(g,w,h)=>{
   let d=g.createImageData(w,h);for(let i=0;i<w*h*4;i+=4){let a=75+15*rnd()+7*rnd();d.data.set([a*.78,a*.9,a,255],i)}
   g.putImageData(d,0,0);g.fillStyle='#2b3442';g.fillRect(0,0,768,2);g.fillRect(0,0,2,768);
   for(let x of [10,758])for(let y of [10,758]){g.beginPath();g.arc(x,y,2,0,turn);g.fill()}
 });
 concrete.wrapS=concrete.wrapT=T.RepeatWrapping;concrete.repeat.set(30,30);concrete.colorSpace=T.SRGBColorSpace;
 mesh(s,new T.PlaneGeometry(90,90),metal(0xffffff,.25,.68,{map:concrete})).rotation.x=-PI/2;
 function shadow(x,z,a,b,opacity){
 const t=tex(256,256,g=>{let q=g.createRadialGradient(128,128,0,128,128,128);q.addColorStop(0,'#000');q.addColorStop(.41,'#000b');q.addColorStop(1,'#0000');g.fillStyle=q;g.fillRect(0,0,256,256)});
 mesh(s,new T.PlaneGeometry(a,b),new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,opacity}),x,.007,z).rotation.x=-PI/2;
 }
 shadow(0,.08,8,5,.94);shadow(0,5,4.5,4,.67)
 function ring(p,m,r,y,a,b,t=.01){let o=mesh(p,new T.RingGeometry(r-t/2,r+t/2,Math.max(4,Math.ceil((b-a)*52)),1,a-PI/2,b-a),m,0,y,0);o.rotation.x=-PI/2;return o}
 ring(stage,gray,2.7,.01,0,turn,.018);ring(stage,ink,2.75,.012,0,turn,.028);
 const mark=unlit(0x97a6ac); for(let i=0;i<108;i++){
 const a=(i-10)*PI/180; ring(stage,i%10===0?brass:gray,6.3,.014,a,a+.004,i%10===0?.23:.08);
 if(i%4===0)ring(stage,mark,5.99,.013,a,a+.038,.026)
 }
 ring(stage,steel,6.14,.01,-.2,1.76,.014);
 for(let x of [-1,1])for(let z of [-.3,.28])tube(stage,black,V(x*1.42,.03,z),V(x*1.42,1.68,z),.078);
 box(stage,ink,0,.13,0,3.82,.23,1.35,.06);box(stage,gray,0,.27,0,3.44,.07,1.02,.02);
 for(let i=-1;i<=1;i++)box(stage,brass,i*.19,.13,.678,.102,.09,.006).rotation.z=-.36;
 // 按弧面参数生成层叠钴蓝甲板和独立铆钉。
 let grain=tex(1024,1024,(g,w,h)=>{
  let d=g.createImageData(w,h);for(let i=0;i<w*h*4;i+=4){let v=125+rnd()*32;d.data.set([v,v,v,255],i)}g.putImageData(d,0,0);
  for(let i=0;i<500;i++){let x=rnd()*w,y=rnd()*h;g.lineWidth=.45+rnd();g.strokeStyle='#eee9';g.beginPath();g.moveTo(x,y);g.lineTo(x+50*(rnd()-.5),y+20*(rnd()-.5));g.stroke()}
  for(let i=0;i<44;i++){let x=rnd()*w,y=rnd()*h;g.lineWidth=1+3*rnd();g.strokeStyle='#eeeb';g.beginPath();g.moveTo(x,y);for(let i=0;i<14;i++){x+=rnd()*2-1;y+=rnd()*27;g.lineTo(x,y)}g.stroke()}
 });
 let blue=metal(0x285b8a,.48,.355,{bumpMap:grain,bumpScale:.003});
 const at=(x,y,d)=>V(x,1.89+y,d+.94-.125*x*x-.125*y*y);
 function skin(m,x1,y1,x2,y2,d){
  let geo=new T.PlaneGeometry(1,1,36,24),v=geo.attributes.position;
  for(let i=0;i<v.count;i++){let x=x1+(v.getX(i)+.5)*(x2-x1),y=y1+(v.getY(i)+.5)*(y2-y1);v.setXYZ(i,...at(x,y,d).toArray())}
  geo.computeVertexNormals();mesh(stage,geo,m)
 }
 blue.side=T.DoubleSide;ink.side=T.DoubleSide;
 skin(ink,-1.98,-1.34,1.98,1.34,-.035);
 for(let [x1,x2] of [[-1.97,-1.21],[-1.174,1.174],[1.21,1.97]])for(let [y1,y2] of [[-1.32,-.86],[-.83,.69],[.72,1.32]]){
 skin(blue,x1,y1,x2,y2,.015);
 for(let x of [x1+.108,x2-.108])for(let y of [y1+.105,y2-.105]){
 let pt=at(x,y,.017),n=V(.25*x,.25*y,1).normalize();
 for(let [a,m,d,h] of [[.065,ink,0,.013],[.047,steel,.013,.021],[.021,black,.032,.003]])tube(stage,m,pt.clone().addScaledVector(n,d),pt.clone().addScaledVector(n,d+h),a,h<.01?6:16)
 }
 }
 for(let i=0;i<5;i++)skin(brass,1.35,-.4+i*.136,1.65,-.32+i*.136,.03);
 for(let x of [-1.97,1.97])for(let i=0;i<20;i++)tube(stage,gray,at(x,-1.32+i*.132,-.02),at(x,-1.32+(i+1)*.132,-.02),.044);

 for(let x of [-1,1]){
   box(stage,gray,x*1.42,1.57,.068,.19,.192,.762,.021);
   box(stage,ink,x*1.42,1.571,-.345,.22,.243,.084,.022);
   box(stage,ink,x*1.42,1.571,.45,.27,.254,.083,.018);
   box(stage,steel,x*1.42,1.571,-.391,.145,.153,.036,.012);
 }

 // 固定附着在甲板上的水珠和细长流痕，在灯位改变时产生不同的反光。
 const droplets=new T.MeshPhysicalMaterial({color:0x31547a,roughness:.31,metalness:.6,clearcoat:.39,clearcoatRoughness:.11});
 for(let i=0;i<540;i++){
   let x=rnd()*3.8-1.9,y=1.21-rnd()*2.43,
       radius=.003+.014*rnd()**3;
   if(Math.abs(Math.abs(x)-1.19)<.11||Math.abs(y-.7)<.085||Math.abs(y+.84)<.085) continue;
   let pt=at(x,y,.016);
   let bead=mesh(stage,new T.SphereGeometry(radius,6,4),droplets,...pt.toArray());
   bead.scale.set(.91,1.14+rnd()*.57,.795);
 }
 for(let i=0;i<14;i++){
   let x=rnd()*2-1,y=.51-rnd()*.37,u=rnd()*.95+.065;
   let path=new T.CatmullRomCurve3(Array.from({length:9},(_,j)=>at(x+.012*sin(2.33*i+j*.92),y-j*u/8,.017)));
   mesh(stage,new T.TubeGeometry(path,10,.006+rnd()*.008,6,false),droplets);
 }
 pack(stage);
 // 按小水珠与长水痕的相对位置记录不同的反射系数。
 const waterField=stage.children.find(m=>m.material===droplets);
 const vertices=waterField.geometry.attributes.position;
 let shades=new Float32Array(vertices.count*3);
 for(let i=0;i<vertices.count;i++){
    let x=vertices.getX(i),y=vertices.getY(i);
    let level=(.33+.67*Math.max(0,1-(x-.53)**2*.42))*(.55+.45*sin(8.8*y+3.3*x+1.4*sin(3.52*y+7.49*x)));
    shades.set([level,level,level],3*i)
 }
 waterField.geometry.setAttribute("color",new T.BufferAttribute(shades,3));droplets.vertexColors=true;
 droplets.onBeforeCompile=shader=>{shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance *= vColor.rgb;')};
 // 摄影机、遮光斗、跟焦器和双管脚架。
 const cam=grp(s,0,0,5);
 for(let a of [0,turn/3,turn*2/3]){
  const leg=grp(cam);leg.rotation.y=a;
  for(let x of [-.062,.062]){
   tube(leg,black,V(x,1.35,.145),V(x,.52,.76),.032);
   tube(leg,steel,V(x,1.05,.37),V(x,.46,.8),.016);
  }
  tube(leg,gray,V(0,.71,.62),V(0,.05,1.1),.043);tube(leg,gray,V(0,.26,0),V(0,.14,1),.024);
  for(let [m,y,z,w,h] of [[ink,.57,.733,.21,.12],[brass,.51,.78,.18,.027],[ink,.097,1.07,.15,.096],[black,.038,1.11,.19,.058]])box(leg,m,0,y,z,w,h,.13,.018);
  shadow(1.11*sin(a),5+1.11*cos(a),.58,.48,.84);
 }
 for(let [m,y,a,h] of [[black,1.32,.24,.13],[brass,1.407,.199,.043],[ink,1.48,.203,.125],[black,.26,.088,.07]])cyl(cam,m,0,y,0,a,h);
 box(cam,gray,0,1.58,0,.38,.106,.77,.024);
 for(let x of [-.125,.125])tube(cam,steel,V(x,1.663,-.95),V(x,1.663,.5),.022);
 box(cam,black,0,1.958,.12,.52,.56,.86,.043);box(cam,ink,0,1.963,.025,.56,.49,.726,.045);
 box(cam,black,0,1.956,.682,.44,.51,.27,.048);
 box(cam,steel,0,2.26,.08,.17,.04,.72,.008);box(cam,black,0,2.38,-.13,.116,.221,.12,.025);
 box(cam,ink,0,2.48,.059,.136,.075,.503,.022);
 for(let x of [-1,1]){
 box(cam,gray,x*.28,1.998,-.088,.035,.24,.33,.013);box(cam,black,x*.302,1.998,-.088,.013,.18,.27);
 for(let j=0;j<7;j++)box(cam,gray,x*.284,1.994,.127+.034*j,.025,.235,.013);
 for(let j=0;j<5;j++)tube(cam,j===0?warm:steel,V(x*.28,1.803,-.18+.089*j),V(x*.299,1.803,-.18+.089*j),.018)
 }
 tube(cam,ink,V(-.16,2.26,.13),V(-.465,2.36,.17),.025);
 const monitor=grp(cam,-.48,2.48,.23);monitor.rotation.x=-.283;monitor.rotation.y=-.49;
 box(monitor,ink,0,0,0,.546,.35,.075,.019);
 const feed=new T.WebGLRenderTarget(192,108), broadcast=new T.PerspectiveCamera(37,16/9,.1,10);
 broadcast.position.set(0,1.954,4.03);broadcast.lookAt(0,1.954,0);
 box(monitor,new T.MeshBasicMaterial({map:feed.texture, toneMapped:false}),0,0,.043,.488,.286,.008);
 for(let x of [-1,1])box(monitor,cool,x*.16,0,.048,.005,.227,.003);
 for(let [z,m,a,l] of [[-.377,steel,.199,.17],[-.43,black,.202,.07],[-.608,ink,.173,.348],[-.49,brass,.183,.024],[-.73,black,.207,.164],[-.81,steel,.21,.013],[-.85,black,.208,.081],[-.91,ink,.232,.042]])tube(cam,m,V(0,1.954,z-l/2),V(0,1.954,z+l/2),a,48);
 box(cam,black,0,1.954,-.975,.67,.462,.116,.036);box(cam,ink,0,2.192,-1.081,.739,.024,.33,.009).rotation.x=.39;
 for(let x of [-1,1])box(cam,ink,x*.358,1.954,-1.083,.02,.47,.28).rotation.y=-x*.221;
 tube(cam,ink,V(-.094,1.72,-.49),V(-.35,1.72,-.49),.093);tube(cam,steel,V(-.363,1.72,-.49),V(-.43,1.72,-.49),.08);
 tube(cam,black,V(.134,1.476,.164),V(.34,1.283,1.193),.032);tube(cam,ink,V(.286,1.33,.963),V(.351,1.275,1.201),.056);
 pack(cam);
 // 长条软箱使用两层边框和遮光扉。实际照明与光束共用目标及灯位。
 const carrier=grp(s),lamp=grp(carrier);
 box(lamp,ink,0,0,-.155,3.29,.82,.284,.047);
 box(lamp,black,0,0,-.297,2.543,.563,.29,.038);
 box(lamp,white,0,0,.005,3.237,.772,.073,.017);
 for(let x of [-1,1]){
  box(lamp,gray,x*1.62,0,-.146,.05,.866,.417,.013);
  box(lamp,gray,x*1.712,0,-.346,.046,.143,.81,.016);tube(lamp,brass,V(1.62*x,0,-.17),V(1.771*x,0,-.17),.084);
  box(lamp,steel,0,x*.41,-.136,3.21,.049,.31,.009);
  box(lamp,white,0,x*.422,-.049,3.1,.036,.047,.008);
  box(lamp,ink,0,x*.47,.075,3.245,.016,.186).rotation.x=-x*.655;
  for(let j=0;j<14;j++)box(lamp,gray,x*(.41+j*.054),0,-.447,.016,.33,.021)
 }
 box(lamp,gray,0,0,-.719,3.46,.137,.082,.016);box(lamp,warm,0,0,-.761,1.96,.022,.008);
 cyl(lamp,ink,0,0,-.79,.176,.47);
 pack(lamp);
 const point=V(0,1.812,.69),bulb=obj(s,new T.SpotLight(0xffebcf,203,14,.625,.7,1.95));obj(s,bulb.target,...point.toArray());
 const stand=grp(s);
 cyl(stand,black,0,0,0,.085,4.1);cyl(stand,steel,0,-1.16,0,.097,.13);cyl(stand,brass,0,-1.248,0,.099,.038);
 const trace=grp(s);ring(trace,warm,6.135,.024,-.072,.071,.036);
 for(let x of [-1,1])box(trace,warm,.447*x,.015,6.14,.018,.013,.27);
 // 大气散射采用软边四棱柱，逐片元按视线长度积分雾密度。
 let air=new T.ShaderMaterial({
  uniforms:{len:{value:6}},transparent:true,blending:T.AdditiveBlending,side:T.FrontSide,depthWrite:false,
  vertexShader:`varying vec3 pt;
  void main(){pt=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec3 pt;uniform mat4 modelMatrix;uniform float len;
  void main(){
    vec3 eye=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz;
    vec3 ray=normalize(pt-eye);
    float t=0.;
    for(int i=0;i<28;i++){
      vec3 v=pt+ray*(float(i)+.4)*.27;
      float u=v.z/len;
      vec2 q=abs(v.xy)/(vec2(1.62,.373)+vec2(1.95,1.89)*clamp(u,0.,1.));
      float w=(1.-smoothstep(.36,1.,q.x))*(1.-smoothstep(.32,1.,q.y))*(1.-smoothstep(.76,1.06,u))*step(0.,u);
      t+=w/(1.+6.7*u*u);
    }
    gl_FragColor=vec4(vec3(1.,.885,.68)*t*.081,1.);
  }`
 });
 let volume=mesh(carrier,new T.BoxGeometry(7.6,4.9,7.5).translate(0,0,3.75),air);
 // 柔光溢出。
 let glow=tex(256,128,g=>{let q=g.createRadialGradient(128,64,2,128,64,64);q.addColorStop(0,'#fffbd5df');q.addColorStop(.34,'#ffca7888');q.addColorStop(1,'#ffbd5200');g.scale(2,1);g.translate(-64,0);g.fillStyle=q;g.fillRect(64,0,128,128)});
 for(let j=-1;j<=1;j++){let t=obj(carrier,new T.Sprite(new T.SpriteMaterial({map:glow,opacity:.28,transparent:true,blending:T.AdditiveBlending,depthWrite:false})),j,.0,.12);t.scale.set(4,2,1)}
 // 侧逆光打到水面的轮廓时，对微小亮斑进行曝光补偿，避免在缩小后丢失。
 const rimColor=new T.Color(0xdcefff);
 return function draw(seconds,progress){
   let f=Math.max(0,Math.min(1,seconds/15)),k=progress*1.336;
   let position=V(5.87*sin(k),4.7-1.86*progress,5.87*cos(k));
   droplets.emissive.copy(rimColor).multiplyScalar(.065+.67*progress**3);
   carrier.position.copy(position);carrier.lookAt(point);bulb.position.copy(position);
   trace.rotation.y=k;
   air.uniforms.len.value=position.distanceTo(point);
   stand.position.copy(V(0,0,-.785).applyQuaternion(carrier.quaternion).add(position));stand.position.y+=2.08;
   let theta=1.045+.016*f,d=15.5-.88*f;
   let focal=V(.61+.37*f,1.9-.18*f,2.5-.21*f);
   camera.position.copy(focal).add(V(-sin(theta)*d,8.38-1.73*f,d*cos(theta)));
   camera.lookAt(focal);
   cam.visible=false;r.setRenderTarget(feed);r.render(s,broadcast);
   r.setRenderTarget(null);cam.visible=true;r.render(s,camera);
 }
}
