import {T,put,group,mesh,block,cyl,tor,flat,mat,enamel,room,merge,skyDome,PI,TAU,cos,sin,sqrt,pow,max,min,abs,lerp,e,r,rand,vector,cameraPoint,motion} from './器材.js'
// 雨滴和透明薄层共用一组长条柔光源。折射光线在涂漆平面上求交，反射随相机方向与入射角变化。
const waterVS=`
varying vec3 P;
varying vec3 N;
void main(){
  vec4 wp=modelMatrix*vec4(position,1.);
  P=wp.xyz;
  N=transpose(mat3(viewMatrix))*normalMatrix*normal;
  gl_Position=projectionMatrix*viewMatrix*wp;
}`
const lightFunction=`
uniform float moment;
uniform float stage;
uniform float angle;
varying vec3 P;
varying vec3 N;
float hash(vec2 s){
 vec3 t=fract(vec3(s.xyx)*vec3(.1031,.103,.1932));
 t+=dot(t,t.yxz+33.33);
 return fract((t.x+t.y)*t.z);
}
float softNoise(vec2 p){
 vec2 a=floor(p),b=fract(p);
 b=b*b*(3.-2.*b);
 return mix(mix(hash(a),hash(a+vec2(1,0)),b.x),mix(hash(a+vec2(0,1)),hash(a+1.),b.x),b.y);
}
float sq(float a){return a*a;}
float peak(float x,float s){return exp(-sq(x/s));}
vec3 env(vec3 p,vec3 R,float rough){
 float a=angle;
 R.xz=mat2(cos(a),sin(a),-sin(a),cos(a))*R.xz;
 float q=atan(R.x,-R.z);
 float y=R.y;
 vec3 c=mix(vec3(.0055,.019,.056),vec3(.119,.231,.386),smoothstep(.011,.979,y));
 c+=vec3(.143,.508,1.2)*1.9*peak(y-.018,.12)*peak(q+.56,.86);
 float k=rough*.31;
 float rect=1.-smoothstep(.108+k*.1,.112+k,abs(q-.164+.06*p.x));
 c+=vec3(5.6,9.4,12.44)*rect*peak(y-.48+.084*p.z,.242+k);
 float box=1.-smoothstep(.031,.036+k*.47,abs(y-.614+q*.077-p.y*.083));
 c+=vec3(2.4,4.6,7.1)*box*peak(q,.943+k);
 c+=vec3(9.8,4.21,1.63)*peak(q+.879-.127*y,.036+k)*peak(y-.282,.59);
 c+=vec3(.62,2.461,4.031)*peak(q-.989+y*.023,.059+k)*peak(y-.381,.451);
 c+=vec3(3.17,5.46,6.2)*peak(y-.918,.021+k)*peak(q,.56+.24*k);
 c+=vec3(2.66,3.7,4.911)*peak(q-2.166,.761)*peak(y-.329,.159+k);
 return c;
}
vec3 coat(vec3 p,vec3 V,vec3 n,float rough){
 vec2 c=p.xz;
 float n1=softNoise(c*193.);
 float n2=softNoise(c*68.);
 float n3=softNoise(c*14.);
 vec3 B=vec3(.012,.068,.153)*(.653+.76*n2+.32*n3);
 vec3 h=normalize(vec3(-.26,.84,-.218)+V);
 float scratch=smoothstep(.74,.95,softNoise(c*vec2(3.,490.)))*softNoise(c*vec2(6.,4.));
 n=normalize(n+vec3(n1-.5,0.,scratch-.5)*vec3(.052,.0,.025));
 float Nv=max(0.,dot(n,V));
 float gloss=pow(1.-Nv,4.);
 float f=.052+.689*gloss;
 float seam=abs(c.y+.497+.065*c.x);
 B+=vec3(.018,.033,.052)*n1;
 if(stage>.5){
  float edge=1.-smoothstep(.004,.026,seam);
  B=mix(B,vec3(.001,.004,.008),edge);
  n.z+=.135*peak(seam-.036,.015);
  if(abs(c.x-1.779)<.114)B=vec3(.786,.259,.035);
 }
 vec3 colors=env(p,reflect(-V,n),rough);
 vec3 rgb=B*(.424+.58*n3)+colors*f*(.774+.26*n1);
 return rgb+scratch*.07+(.041+smoothstep(.62,.91,n1)*.178)*B;
}`
const wetFrag=lightFunction+`
uniform float thickness;
uniform vec3 dye;
void main(){
  vec3 I=normalize(P-cameraPosition);
  vec3 n=normalize(N);
  if(dot(n,-I)<0.)n=-n;
  vec3 R=reflect(I,n),T=refract(I,n,.7502);
  float f=.0204+.9796*pow(1.-max(0.,dot(-I,n)),5.);
  float q=clamp(P.y/max(.038,-T.y),0.,4.);
  vec3 hit=P+q*T;
  vec3 c=coat(hit,-T,vec3(0,1,0),.147)*dye;
  float depth=thickness*(1.07+.11*sin(moment*2.7));
  c*=exp(-vec3(.478,.167,.052)*depth);
  c+=env(P,T,.042)*.038;
  c+=vec3(.05,.13,.235)*pow(1.-clamp(dot(-I,n),0.,1.),1.82);
  vec3 air=env(P,R,.023);
  vec3 back=env(P,reflect(R,n*.89),.045);
  vec3 reflection=mix(c,air,.109+.846*f)+.024*back;
  gl_FragColor=vec4(max(vec3(0.),reflection),1.);
}`
const plateFrag=lightFunction+`
uniform float beat;
uniform vec3 bead;
void main(){
 vec3 V=normalize(cameraPosition-P);
 vec3 n=normalize(N);vec2 q=P.xz;
 float dist=length(q);
 float elapsed=max(0.,moment-beat);
 float ripple=(.091*sin(dist*27.-elapsed*8.37)+.037*sin(dist*35.-elapsed*9.2))*exp(-sq((dist-.318-.797*elapsed)/.546))*smoothstep(0.,.35,elapsed)*(1.-smoothstep(1.96,3.481,elapsed));
 n=normalize(n+vec3(normalize(q+.00001)*ripple,0.).xzy);
 vec3 col=coat(P,V,n,.131);
 float drop=1.-smoothstep(.0,.863,elapsed);
 col*=1.-.38*drop*exp(-dist*dist*10.);
 vec2 d=(q-bead.xy);
 d=mat2(.96,.28,-.28,.96)*d;
 float b=length(d/vec2(.405,.213));
 float contact=(1.-smoothstep(.6,1.114,b))*bead.z;
 col*=1.-.67*contact;
 col+=vec3(.244,.502,.707)*peak(b-1.01,.062)*bead.z*max(0.,.17+3.21*d.y+.478*d.x);
 col*=1.-.36*smoothstep(.0,.43,elapsed)*(1.-smoothstep(1.721,2.499,elapsed))*exp(-dist*dist*2.26);
 gl_FragColor=vec4(col,1.);
}`
function shaders(when=1.94){
 const common={bead:{value:new T.Vector3()},angle:{value:0},moment:{value:0},stage:{value:0},thickness:{value:.495},beat:{value:when},dye:{value:new T.Vector3(.76,.865,1)}}
 const make=shader=>new T.ShaderMaterial({vertexShader:waterVS,fragmentShader:shader,side:T.DoubleSide,uniforms:common})
 return {ice:make(wetFrag),panel:make(plateFrag),common}
}
function sphere(p,m,s,n=62){
 const o=mesh(p,new T.SphereGeometry(1,n,Math.max(8,n>>1)),m);o.scale.setScalar(s);return o
}
// 用三维环状薄壳构造飞溅冠。液缘高度和落点根据冲击前后时间求值。
function makeCrown(root,m){
 const s=256,h=16,points=new Float32Array((s+1)*(h+1)*3),indices=[]
 for(let y=0;y<h;y++)for(let i=0;i<s;i++){
   let idx=y*(s+1)+i,k=idx+s+1
   indices.push(idx,idx+1,k,k,idx+1,k+1)
 }
 let geo=new T.BufferGeometry()
 const attrib=new T.BufferAttribute(points,3)
 geo.setAttribute('position',attrib);geo.setIndex(indices)
 const o=mesh(root,geo,m);o.frustumCulled=false
 const shapes=[]
 for(let i=0;i<=s;i++){
   const a=i*TAU/s,b=sin(9*a+.32*sin(5*a)+.074*cos(31*a)),u=pow(.5+b*.5,3)
   shapes.push([cos(a),sin(a),.664+.153*sin(5*a)+.049*cos(23*a)+.384*u+.073*cos(17*a+.79*sin(a*9)),.073*cos(3*a)+.127*u,.064*sin(4*a)+.011*cos(33*a)])
 }
 return t=>{
    o.visible=t>.001&&t<2.36
    if(!o.visible)return
    const k=e(t,0,.71)*(1-e(t,.92,2.342)),radius=.188+.421*sqrt(t)
    for(let i=0;i<=s;i++){
       const [cx,cz,height,flare,off]=shapes[i]
       for(let v=0;v<=h;v++){
          const b=v/h,top=b*b*b,phi=i*TAU/s
          let Y=.578*height*k*b+.018*k*sin(phi*8.+b*5.34+t)*b
          let rad=radius+.471*top*(.689+.08*sin(phi*7.+.532*t))*k+off*(.77+.58*b)+.204*flare*top+.034*sin(b*6.22+t*2.4+phi*4.)+.019*k*sin(phi*12.+b*6.82-t*2.61)
          attrib.setXYZ(v*(s+1)+i,cx*rad,Y-.004,cz*rad)
       }
    }
    geo.computeVertexNormals();attrib.needsUpdate=true
 }
}
export function drop(house){
 const {scene,root,tools:M}=room(house,'night',{shadow:false})
 const hit=1.93
 const {ice,panel,common}=shaders(hit)
 skyDome(scene,['#0e2441','#02040b','#253950'])
 const plate=mesh(root,new T.PlaneGeometry(30,30),panel)
 plate.rotation.x=-PI/2
 const crown=makeCrown(root,ice)
 const drop=sphere(root,ice,.212,112)
 // 冲击后中心回弹成水柱，顶部圆润，底部连续扩张到平面。
 const knots=Array.from({length:60},(_,j)=>{
    const x=j/59
    const a=.132+.211*pow(1.-x,8)+.051*pow(sin(PI*x*.79),4)
    return new T.Vector2(a*(x<.746?1:sqrt(max(0,1-pow((x-.746)/.254,2)))),x-.037)
 })
 const spine=mesh(root,new T.LatheGeometry(knots,96),ice)
 const rain=[]
 // 气泡、静止液珠、飞溅各用独立实体做景深。弹道用同一个重力加速度。
 const particle=new T.SphereGeometry(1,14,9)
 for(let i=0;i<255;i++){
    const a=i*2.399963,h=rand(i+1.76),sz=.005+.042*pow(rand(i+7.12),2.16)
    const o=mesh(root,particle,ice)
    if(i<127){
       const r=.848+3.374*rand(i+19.54)
       o.position.set(cos(a)*r,-sz*.096,sin(a)*r)
       o.scale.set(sz*1.4,.732*sz,sz*1.37)
    }else rain.push({o,a,sz,t0:.11+.613*rand(i*1.6),v:.533+1.315*h,w:.28+.964*rand(i*2.32)})
 }
 const paths=[
  [0,-1.475,1.336,3.191,.0,1.092,.04,19.76,.133,3.461,41],
  [1.35,-.75,.943,3.133,.0,.643,.0,21.59,.09,3.22,38],
  [1.928,-.168,.826,3.22,0,.218,0,23.66,.052,3.191,31],
  [2.924,.474,.791,3.64,.0,.319,0,26.97,.0,3.527,23.53],
  [4.333,1.47,1.291,3.516,.0,.347,.032,28.18,-.063,3.68,24.88],
  [5.448,1.864,1.987,2.354,.279,.047,.104,29.95,-.117,3.126,23.78],
  [7.13,1.422,1.031,.84,.89,.049,-.029,23.76,-.177,1.379,25]
 ]
 return t=>{
    const elapsed=t-hit,shrink=e(elapsed,.006,.342)
    common.angle.value=-.241+.303*t-.898*e(t,4.47,5.93)
    common.moment.value=t
    const y=1.114-.24725*t*t
    drop.position.set(0,Math.max(.0118,y),0)
    drop.scale.set(.168+.29*shrink,.193*(1-.91*shrink),.168+.26*shrink)
    drop.visible=elapsed<.304
    crown(elapsed)
    const rebound=e(elapsed,.729,1.636)*(1-e(elapsed,1.859,3.046))
    spine.visible=rebound>.004
    spine.position.set(0,0,0);spine.scale.set(1.14-.376*rebound,.725*rebound,1.08-.326*rebound)
    for(const {o,a,sz,t0,v,w} of rain){
      const q=elapsed-t0,Y=.037+.467*e(t0,0,.693)+q*v-1.22*q*q
      o.visible=q>0&&Y>-.041
      if(o.visible){
         const radius=.425+q*w+.44*t0
         o.position.set(cos(a)*radius,Y,sin(a)*radius)
         o.scale.set(sz,sz*(1.13+abs(v-2.44*q)*.282),sz*.901);o.scale.multiplyScalar(e(q,0,.13))
      }
    }
    const cam=motion(paths,t)
    common.bead.value.set(0,0,0)
    if(t>4.02){
      const s=e(t,4.388,5.99),appear=e(t,4.02,4.883),surge=sin(PI*s)
      drop.visible=true;drop.position.set(.002+1.044*s,-.129+.112*appear,-.097*s)
      drop.scale.set(.226+.191*appear+.079*surge,.137-.025*surge,.17+.039*appear)
      drop.rotation.z=.043;drop.rotation.y=.285
      common.bead.value.set(drop.position.x,drop.position.z,appear)
    }else{drop.rotation.z=0;drop.rotation.y=0}
    return house.shoot(scene,{...cam,gain:1.191,bloom:.295,vig:.679})
 }
}


// 涂装试片三层分开。水膜与漆面的亮斑由各自的法线和观察向量决定，滑过时间相互错开。
const layerFrag=lightFunction+`
uniform float spread;
uniform float surface;
uniform float shine;
void main(){
 vec3 V=normalize(cameraPosition-P);
 vec3 n=normalize(N);
 if(dot(V,n)<0.)n=-n;
 vec2 c=P.xz;
 float a=softNoise(c*9.314+vec2(-1.313,.414)*moment);
 float b=softNoise(c*3.274+vec2(-1.28,.083)*moment);
 float edge=-3.42+6.835*spread;
 float d=c.x-edge+.142*c.y+.203*sin(c.y*5.-moment*3.16)+.228*a+.118*b;
 float lip=peak(d+.047,.061);
 float side=1.-smoothstep(.72,1.,abs(n.y));
 if(surface>0.5){
   if(d>.008)discard;
   float progress=smoothstep(-.08,.0,d);
   vec3 w=vec3((b-.5)*.054+(a-.5)*.033,0.,(a-.5)*.046+.014*sin(c.y*5.+a*1.8));
   n=normalize(n+w+vec3(.46,.0,.11)*lip);
   float fr=.024+.976*pow(1.-max(0.,dot(n,V)),5.);
   vec3 R=reflect(-V,n);
   vec3 l=env(P,R,.078);
   float sweep=peak(c.x+.297*c.y-shine,.675);
   vec3 water=mix(vec3(.027,.192,.362),vec3(.291,.817,1.13),.078+.36*side+.42*lip);
   vec3 s=water*(.76+.39*b)+l*(.12+.62*fr)+vec3(.772,1.341,1.49)*sweep*(.121+.834*a);
   s+=vec3(.368,.496,.99)*side*peak(c.x+1.84,.327);
   s+=vec3(1.,1.521,2.474)*lip*(.12+.79*b);
   gl_FragColor=vec4(s,.392+.211*fr+.226*side+.168*lip+.21*sweep);
 }else{
    vec3 base=coat(P,V,n,.167);
    float metallic=softNoise(c*137.);
    vec3 tint=vec3(.006,.045,.15)*(.824+metallic*.413);
    if(abs(c.x-2.271)<.088||(abs(c.x-2.479)<.028))tint=vec3(.903,.297,.036);
    float sweep=peak(c.x+.317*c.y-shine,.373);
    vec3 s=mix(tint,base,.54)+vec3(.623,1.031,1.58)*sweep*(.731+metallic*.614);
    gl_FragColor=vec4(s*(1.-.46*side),1.);
 }
}`
export function layers(house){
 const {scene,tools:M,main,root}=room(house,'night',{key:1.48,ibl:.688,shadow:false})
 skyDome(scene,['#000512','#0f2235','#11253f'],.476)
 const {common}=shaders(-6.2)
 const layer=(type)=>{
   let m=new T.ShaderMaterial({vertexShader:waterVS,fragmentShader:layerFrag,transparent:type>0,depthWrite:type===0,side:T.FrontSide,uniforms:{...common,angle:{value:0},spread:{value:1},shine:{value:0},surface:{value:type}}})
   return m
 }
 const liquid=layer(1),base=layer(0)
 const metal=group(root)
 block(metal,M.steel,0,-.281,0,5.68,.462,3.53,.124,4)
 block(metal,M.ink,0,-.508,0,5.268,.169,3.299,.069)
 for(let s of [-1,1]){
    block(metal,M.ink,s*2.664,-.293,0,.345,.096,3.544,.032)
    for(let x of [-2.432,-2.209,-1.987,-1.766,1.766,1.987,2.209,2.432]){
      cyl(metal,M.titanium,x,-.272,s*1.773,.062,.018,'z',14)
      cyl(metal,M.carbon,x,-.272,s*1.785,.033,.012,'z',6)
    }
 }
 merge(metal)
 const paint=block(root,base,0,.003,0,5.612,.089,3.476,.041,4)
 const film=block(root,liquid,0,.089,0,5.601,.067,3.462,.033,5)
 // 在水膜上分布尺寸不同的附着水珠。前沿未到之前保持干燥。
 const beads=[]
 const {ice:bead,common:b}=shaders()
 const unit=new T.SphereGeometry(1,16,10)
 for(let i=0;i<496;i++){
    const x=(rand(i+21.35)-.5)*5.406,z=(rand(i+316.742)-.5)*3.27
    const sz=.004+pow(rand(i+331.486),4.59)*.057
    const o=mesh(root,unit,bead)
    o.position.set(x,.122,z);o.scale.set(sz,sz*.62,sz*1.13)
    beads.push(o)
 }
 const paths=[
   [0,2.414,1.349,2.791,.088,.052,.149,22.42,-.127,3.691,27.3],
   [1.31,2.883,1.674,3.626,.193,.06,.081,26.49,-.092,4.734,21.78],
   [2.846,3.631,2.348,6.887,-.079,.164,.0,32.884,-.067,7.936,11.364],
   [3.82,2.731,2.765,7.831,-.126,.406,.186,32.559,-.044,8.49,9.629],
   [4.759,1.729,2.973,7.996,-.128,.41,.261,33.258,.027,8.357,8.781],
   [5.866,.146,2.658,7.378,-.089,.49,.434,32.55,.072,7.536,10.617],
   [6.44,-.826,2.442,6.939,.061,.323,.38,31.812,.085,6.823,11]
 ]
 return (t,sampleMode=0)=>{
   const spread=.083+.984*e(t,-.2,2.739),rise=e(t,2.37,3.607)*(1-e(t,5.895,6.44))
   common.moment.value=b.moment.value=t
   paint.position.y=.003+.356*rise
   film.position.y=.089+1.347*rise
   liquid.uniforms.spread.value=spread
   liquid.uniforms.angle.value=b.angle.value=.648-.221*t+.684*e(t,2.49,4.178)
   base.uniforms.angle.value=-1.697+.284*t+.946*e(t,4.32,6.24)
   liquid.uniforms.shine.value=-4.17+8.62*e(t,2.691,4.69)
   base.uniforms.shine.value=4.83-9.66*e(t,4.41,6.24)
   for(let o of beads){
     o.visible=o.position.x<-3.552+spread*6.836
     o.position.y=(o.visible?.033:-.141)+film.position.y
   }
   if(sampleMode){
     const direct=sampleMode===1?1.236:-.082
     base.uniforms.angle.value=direct;liquid.uniforms.angle.value=direct;b.angle.value=direct
   }
   main.position.set(3.89-1.12*t,6.14,4.03)
   return house.shoot(scene,{...motion(paths,t),gain:.986,bloom:.31,vig:.691,chroma:1.16})
 }
}
