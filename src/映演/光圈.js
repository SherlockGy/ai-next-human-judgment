import {T,room,group,mesh,block,cyl,sleeve,tor,mat,flat,label,merge,PI,TAU,cos,sin,e,r,lerp,max} from '../摄影/器材.js'

// 由进度圆点推入物镜。套筒、限位螺丝、光圈刻度均在三维空间中，穿过光圈能看到下一镜正在组装的散件。
export function aperture(house){
 const {scene,root,tools:M,main,rim}=room(house,'night',{ibl:.579,key:2.7,fill:.281,rim:2.74,bg:0x070e1a,shadow:false})
 const housing=group(root),dial=group(root),shutter=group(root)
 const knurl=mat(0x2b3747,.892,.251),dark=mat(0x151b26,.711,.307)
 const pearl=flat(0xaec9de,1.32),lacquer=mat(0x0b1925,.804,.242),copper=mat(0xde8736,.893,.237)
 // 套筒有通孔。不同焦面的两圈刻线在推近时出现视差。
 for(const [matl,r0,r1,z,len,b] of [
   [M.ink,1.367,2.281,-.21,.648,.028],[M.titanium,2.17,2.273,.142,.195,.009],
   [M.ink,2.095,2.241,.206,.136,.012],[M.steel,2.067,2.118,.207,.082,.009],
   [dark,1.739,2.075,.158,.141,.029],[M.brass,1.704,1.742,.157,.091,.012],
   [M.ink,1.491,1.708,.064,.157,.013],[M.steel,1.47,1.499,.097,.092,.009],
   [lacquer,1.37,1.477,.043,.156,.011],[M.ink,1.32,1.378,-.077,.073,.009],
   [M.ink,1.21,1.363,-.258,.22,.012],[M.titanium,1.184,1.255,-.331,.109,.008]
 ])sleeve(housing,matl,0,0,z,r0,r1,len,b,224)
 for(let i=0;i<8;i++)tor(housing,i===2?M.gun:M.titanium,0,0,.144,1.528+i*.021,.0046)
 for(let i=0;i<5;i++)tor(housing,i===2?M.brass:knurl,0,0,-.196-i*.037,1.217,.0071)
 tor(housing,M.emitter,0,0,.203,2.076,.009)
 tor(housing,copper,0,0,.259,2.216,.012)
 tor(housing,M.orange,0,0,.164,1.701,.008)
 for(let i=0;i<144;i++){
    const m=group(housing);m.rotation.z=i*TAU/144
    block(m,knurl,2.228,0,.259,.086,.052,.092,.008,1)
    const main=i%12===0,special=i%4===0
    const q=group(dial);q.rotation.z=i*TAU/144
    block(q,main?M.warm:pearl,main?1.826:1.79,0,.242,main?.139:(special?.081:.044),main?.017:.008,.008)
    if(i%18===0){
      cyl(m,M.titanium,1.606,0,.146,.057,.025,'z',24)
      cyl(m,dark,1.606,0,.161,.033,.008,'z',6)
    }
 }
 for(let i=0;i<12;i++){
    const a=i*TAU/12
    let cap=group(dial);cap.rotation.z=-a
    label(cap,['1.4','2','2.8','4','5.6','8','11','16','22','32','45','64'][i],0,1.965,.24,.229,.115,'#dbeaff',540,'Helvetica Neue',.86)
 }
 merge(housing)
 const iris=mat(0x192a3d,.728,.347,{side:T.DoubleSide})
 const blades=[]
 // 叶片分成有厚度方向的扇带，内缘形成轻微圆角的九边形，靠近外圈的根部被压圈遮挡。
 const spans=9,arc=TAU/spans
 for(let b=0;b<spans;b++){
   const seg=21,rows=17,arr=new Float32Array((seg+1)*(rows+1)*3),idx=[]
   const geo=new T.BufferGeometry()
   for(let j=0;j<rows;j++)for(let i=0;i<seg;i++){
     let k=j*(seg+1)+i
     idx.push(k,k+1,k+seg+1,k+seg+1,k+1,k+seg+2)
   }
   geo.setIndex(idx);geo.setAttribute('position',new T.BufferAttribute(arr,3))
   const m=mesh(shutter,geo,iris);m.rotation.z=b*arc;m.frustumCulled=false
   blades.push((q)=>{
     const edge=.046+q*1.433
     for(let j=0;j<=rows;j++)for(let i=0;i<=seg;i++){
        const v=j/rows,u=i/seg,a=(u-.5)*arc
        const twist=.425*v+.113*v*(1-v)-.23*q
        const s=lerp(edge*(.28+.72/cos(a)),1.583,v)
        const k=(j*(seg+1)+i)*3
        arr[k]=s*cos(a+twist);arr[k+1]=s*sin(a+twist)
        arr[k+2]=-.121+.03*(u-.5)+.021*v+(i===seg?.012:0)-(i===0?.007:0)
     }
     geo.attributes.position.needsUpdate=true;geo.computeVertexNormals()
   })
 }
 // 镜片采用径向畸变与边缘色散。最后半圈离开画面时精确退回原来的取景与曝光。
 let feed=new T.CanvasTexture(document.createElement('canvas'))
 feed.colorSpace=T.NoColorSpace;feed.minFilter=T.LinearFilter;feed.generateMipmaps=false
 const windowGlass=new T.ShaderMaterial({
   uniforms:{film:{value:feed},size:{value:new T.Vector2(house.width,house.height)},glass:{value:1}},
   vertexShader:`void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`uniform vec2 size;uniform float glass;uniform sampler2D film;
    void main(){
      vec2 p=gl_FragCoord.xy/size-.5;float r=dot(vec2(p.x*1.7778,p.y),vec2(p.x*1.7778,p.y));
      vec2 q=p*(1.+glass*(.21*r-.22))+.5;
      vec3 v=vec3(texture2D(film,q+glass*p*.009).r,texture2D(film,q).g,texture2D(film,q-glass*p*.009).b);
      v=clamp(pow(v,vec3(2.2)),.001,.99);
      vec3 a=2.51-2.43*v,b=.03-.59*v;
      vec3 c=(sqrt(b*b+.56*a*v)-b)/max(2.*a,vec3(.0001));
      c+=vec3(.013,.092,.18)*glass*(.29+1.5*r);
      gl_FragColor=vec4(c,1.);
    }`
 })
 mesh(scene,new T.PlaneGeometry(26,18),windowGlass,0,0,-.73)
 const fov=31.5
 return (t,radius,source)=>{
    const q=e(t,13.852,14.415),rot=e(t,13.556,14.4),exit=e(t,14.16,14.613)
    const eye=2.251*540/(Math.tan(PI*fov/360)*max(465,radius))+.209
    feed.image=source;feed.needsUpdate=true
    windowGlass.uniforms.glass.value=1-exit
    for(let update of blades)update(q)
    shutter.rotation.z=1.08*q+.13*rot
    dial.rotation.z=1.47*(1-rot)+.227
    housing.rotation.z=-.42*rot
    main.position.set(-4+8*rot,4.6,3.8)
    rim.position.set(2.39,3.03-4.2*rot,3.22)
    return house.shoot(scene,{eye:[0,0,eye],aim:[0,0,0],focus:eye-.065+exit*.75,fov,grain:.004,iris:lerp(3.9,0,exit),gain:1,bloom:.166*(1-exit),chroma:1,vig:.49*(1-exit)})
 }
}
