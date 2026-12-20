import {T,group,mesh,block,cyl,tor,tube,bar,sleeve,profile,label,flat,mat,enamel,room,merge,skyDome,imageMap,PI,TAU,cos,sin,max,min,abs,lerp,e,r,rand,vector,motion} from './器材.js'
// 每块独立的成像单元从同一底片的相应坐标取样。归位后精确拼成下一镜的试渲染结果。
export function expose(house){
 const {scene,root,main,rim,tools:M}=room(house,'night',{key:2.46,dir:[-5.512,8.1,6.1],rim:3.26,ibl:.716,radius:12.51})
 const assembly=group(root)
 skyDome(scene,['#030813','#173451','#0c1825'],.37)
 const frame=imageMap(house.width,house.height,()=>{})
 const side=mat(0x364d64,.921,.247)
 const substrate=mat(0x080f1a,.784,.357)
 const segments=[]
 const canvas=frame.image
 const uniforms={plate:{value:frame},signal:{value:0},t:{value:0}}
 const front=new T.ShaderMaterial({
    uniforms,
    vertexShader:`varying vec2 cell;varying vec2 coord;varying float lift;
    attribute vec2 lattice;
    void main(){
      cell=uv;
      coord=lattice;
      vec4 X=modelMatrix*vec4(position,1.);
      lift=X.z;
      gl_Position=projectionMatrix*viewMatrix*X;
    }`,
    fragmentShader:`varying vec2 cell;varying vec2 coord;varying float lift;
    uniform sampler2D plate;
    uniform float t,signal;
    void main(){
      vec3 color=texture2D(plate,coord).rgb;
      vec2 rim=min(cell,vec2(1.)-cell);
      float bevel=1.-smoothstep(.0,.017,min(rim.x,rim.y));
      // 亮度按反向曲线补偿，两次拍摄的反差保持一致。
      vec3 a=2.51-2.43*color,b=.03-.59*color;
      vec3 c=(-b+sqrt(b*b+.56*a*color))/(2.*a);
      vec2 q=coord-.5;
      c=c/.91/(1.-.183*dot(q,q));
      vec3 edge=vec3(.23,.51,.84)*bevel*(.11+.447*lift);
      float phase=coord.x+.463*coord.y-t;
      float w=exp(-406.*phase*phase);
      c=mix(c*(1.-bevel*.56)+edge,c,signal);
      c=mix(c,color*1.179,smoothstep(.38,1.,signal));
      c+=w*vec3(.11,.37,.55)*(1.-signal);
      gl_FragColor=vec4(c,1.);
    }`
 })
 // 接触底座、寻址走线与两道带压条的长导轨。
 block(assembly,substrate,0,0,-.357,17.217,10.29,.48,.144)
 block(assembly,M.gun,0,0,-.169,16.59,9.608,.122,.071)
 block(assembly,M.ink,0,0,-.103,16.166,9.28,.041,.020)
 for(let dir of [-1,1]){
   block(assembly,M.ink,0,4.9*dir,-.123,18.917,.593,.414,.085)
   block(assembly,M.brass,0,4.622*dir,.039,18.917,.046,.084,.018)
   cyl(assembly,M.steel,0,4.943*dir,.059,.119,19.53,'x',56)
   block(assembly,M.carbon,0,5.379*dir,-.039,19.71,.451,.693,.104)
   block(assembly,M.titanium,8.178*dir,0,-.049,.245,9.15,.279,.037)
   for(let j=0;j<20;j++){
     const y=-4.16+j*.438
     cyl(assembly,M.ink,8.171*dir,y,.102,.067,.046,'z',24)
     cyl(assembly,M.steel,8.171*dir,y,.136,.038,.039,'z',6)
   }
   for(let j=0;j<72;j++){
      const x=-8.61+.242*j
      block(assembly,j%5?M.titanium:M.warm,x,4.754*dir,.092,.026,j%5?.061:.144,.031,.003,1)
   }
 }
 const columns=32,rows=18,width=16/columns
 const base=new T.BoxGeometry(.492,.492,.102)
 const glass=new T.PlaneGeometry(.5,.5)
 const socket=new T.BoxGeometry(.399,.399,.073)
 const marker=new T.BoxGeometry(.386,.023,.057)
 for(let j=0;j<rows;j++){
   for(let i=0;i<columns;i++){
      const x=-8+(i+.5)*width,y=-4.5+(j+.5)*width
      const h=group(root,x,y,0)
      mesh(h,base,side,0,0,-.052)
      const geo=glass.clone()
      const uv=geo.getAttribute('uv').clone()
      for(let k=0;k<4;k++)uv.setXY(k,(i+uv.getX(k))/columns,(j+uv.getY(k))/rows)
      geo.setAttribute('lattice',uv)
      const pic=mesh(h,geo,front)
      mesh(assembly,socket,substrate,x,y,-.061)
      mesh(assembly,marker,j%6===2?M.steel:M.brass,x,y-.219,-.058)
      const delay=.732*(i/columns)+.329*(j/rows)+.135*rand(i+j*31)
      segments.push({h,pic,delay,x,y,i,j})
   }
 }
 merge(assembly)
 const track=[
    [0,-7.71,-2.77,3.179,-5.504,-1.052,.192,32.75,.132,3.774,21],
    [.911,-4.978,-3.32,4.775,-2.108,-.34,.146,38.63,.062,5.909,17],
    [1.866,.064,-4.499,8.43,1.03,.12,.049,39.416,-.035,9.48,12],
    [2.751,1.617,-1.251,13.92,.095,.104,.026,38.177,-.013,13.021,8],
    [3.32,0,0,12.96,0,0,0,35.2,0,12.919,5]
 ]
 let loaded=false
 return (v,source)=>{
   if(!loaded){
     canvas.getContext('2d').drawImage(source,0,0,canvas.width,canvas.height)
     frame.needsUpdate=true
     loaded=true
   }
   const close=e(v,2.238,3.151)
   const cursor=(v+.512)/2.287
   uniforms.t.value=cursor*1.461-.407
   uniforms.signal.value=close
   for(const {h,pic,delay,i,j} of segments){
      const state=e(v,.069+2.052*delay-.512,.069+2.052*delay+.227)
      const a=1-state
      h.position.z=.158*a+.274*sin(PI*a)+.041
      h.rotation.y=-1.314*a
      h.scale.x=.773+.227*state-.046*sin(PI*state)
      h.scale.y=.973+.027*state
      pic.scale.setScalar(.966+.034*close)
   }
   const shot=motion(track,v)
   return house.shoot(scene,{...shot,gain:.91+.031*close,bloom:.172+.02*close,vig:.594+.097*close,chroma:1.046+.05*close,grain:.0057})
 }
}
