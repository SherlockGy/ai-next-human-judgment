import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
// 摄影机在镜组和试片之间连续运动，焦平面使用当前画面本身作光学投影。
function buildOptic(){
 const canvas=can(3840,2160),renderer=new T.WebGLRenderer({canvas,preserveDrawingBuffer:true,alpha:false,antialias:true})
 const {PI,cos,sin}=Math,k=2*PI
 const scene=new T.Scene(),eye=new T.PerspectiveCamera(34,16/9,.04,190)
 const add=(p,o,x=0,y=0,z=0)=>{p.add(o);o.position.set(x,y,z);return o}
 const v=(...args)=>new T.Vector3(...args)
 const group=(p,...xyz)=>add(p,new T.Group(),...xyz)
 const mesh=(p,geo,mat,...xyz)=>add(p,new T.Mesh(geo,mat),...xyz)
 function texture(w,h,draw){
    const c=can(w,h);draw(c.getContext("2d"),w,h)
    const q=new T.CanvasTexture(c);q.colorSpace=T.SRGBColorSpace;q.anisotropy=5;return q
 }
 function merge(parent){
    parent.updateMatrixWorld(true);let mats=new Map()
    parent.traverse(o=>{if(o.isMesh){
      const geom=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()
      geom.applyMatrix4(new T.Matrix4().copy(parent.matrixWorld).invert().multiply(o.matrixWorld))
      if(!mats.has(o.material))mats.set(o.material,[])
      mats.get(o.material).push(geom)
    }})
    parent.clear()
    for(const [mat,items] of mats)mesh(parent,mergeGeometries(items),mat)
 }
 const metal=(color,r=.27,m=.88)=>new T.MeshStandardMaterial({color,roughness:r,metalness:m,side:T.DoubleSide})
 const flat=(color,opts={})=>new T.MeshBasicMaterial({color,toneMapped:false,side:T.DoubleSide,...opts})
 const casing=metal(0x152339,.27),black=metal(0x030911,.475,.36),chrome=metal(0xc3d5e9,.203),film=metal(0x324564,.24),gold=metal(0xff9029,.237,.717)
 const glow=flat(0xb8f3ff),amber=flat(0xffab53),milk=flat(0xf4faff),cool=flat(0x4377d9)
 const env=texture(2048,1024,(x,w,h)=>{
   let sky=x.createLinearGradient(0,0,0,h)
   for(let [p,c]of [[0,"#57658c"],[.25,"#5376a1"],[.49,"#051127"],[.56,"#233f67"],[1,"#101e3e"]])sky.addColorStop(p,c)
   x.fillStyle=sky;x.fillRect(0,0,w,h)
   for(let [i,j,xw,yh,c] of [[0,170,192,315,'#709fff'],[253,177,421,110,'#ebf8ff'],[310,336,116,389,'#bcd8f2'],[584,714,311,64,'#6382ab'],[945,362,270,51,'#e4e7ff'],[1024,207,41,533,'#fbb065'],[1570,122,292,111,'#a4c9f8'],[1722,471,170,41,'#86b0ff'],[500,75,1204,39,'#e2f7ff']]){x.fillStyle=c;x.fillRect(i,j,xw,yh)}
 })
 env.mapping=T.EquirectangularReflectionMapping;scene.environment=env;scene.environmentIntensity=2.18
 scene.background=new T.Color(0x010713);scene.fog=new T.FogExp2(0x030c19,.02)
 add(scene,new T.HemisphereLight(0x91d3ff,0x293c78,1.28))
 add(scene,new T.DirectionalLight(0xffffff,2.43),-3,5,4)
 const left=add(scene,new T.PointLight(0x61c6ff,53,16,2),-2.6,.5,2.5)
 const right=add(scene,new T.PointLight(0xff943b,43,18,2),2.7,-1.1,1.6)
 const root=group(scene)
 function lathe(p,m,profile){
    let q=new T.LatheGeometry(profile.map(([x,y])=>new T.Vector2(x,y)),224);q.rotateX(PI/2);return mesh(p,q,m)
 }
 function ring(p,m,r,width,z,a=0,len=k){
    let arc=new T.RingGeometry(r-width/2,r+width/2,Math.max(4,Math.ceil(240*len/k)),1,a,len)
    return mesh(p,arc,m,0,0,z)
 }
 function rib(p,m,r,z,a,w,h,d){let obj=mesh(p,new T.BoxGeometry(w,h,d),m,r*cos(a),r*sin(a),z);obj.rotation.z=a;return obj}
 // 多层镜片与真实遮挡。镜面在装配时彼此分离，穿过光圈才能看到成像面。
 const body=group(root)
 for(let i=0;i<7;i++){
    let r=1.65+.214*i,z=.074-i*.145
    lathe(body,i%2?casing:film,[[r-.07,z],[r-.046,z+.021],[r+.053,z+.023],[r+.086,z-.033],[r+.142,z-.126],[r+.162,z-.717],[r+.074,z-.876],[r-.105,z-.806],[r-.07,z]])
    ring(body,i==0?amber:i%3==0?glow:chrome,r,.018,z+.028)
    ring(body,black,r+.049,.014,z+.026)
    if(i===1||i===5){
      for(let j=0;j<164;j++)rib(body,j%10?chrome:amber,r+.052,z+.025,j*k/164,j%10?.031:.088,.009,.012)
    }
 }
 for(let i=0;i<52;i++){
    let a=i*k/52
    rib(body,i%4?casing:chrome,2.934,-.785,a,.092,.174,1.12)
    rib(body,i%4?black:gold,3.018,-.915,a,.04,.116,1.2)
 }
 merge(body)
 const shutter=group(root,0,0,.087)
 const petals=[]
 for(let j=0;j<13;j++){
    let pivot=group(shutter);pivot.rotation.z=j*k/13
    const h=new T.Shape()
    h.moveTo(.03,.06);h.bezierCurveTo(.37,-.38,1.19,-.71,1.75,-.388);h.lineTo(1.678,.354)
    h.quadraticCurveTo(.628,.16,.03,.06)
    const o=mesh(pivot,new T.ExtrudeGeometry(h,{depth:.023,bevelEnabled:true,bevelSegments:2,steps:1,bevelSize:.007,bevelThickness:.009}),j%2?film:casing)
    o.geometry.translate(-1.68,0,0);o.position.set(1.68,0,0);o.rotation.x=-.123
    petals.push(o)
 }
 const lip=group(root,0,0,.18)
 lathe(lip,casing,[[1.487,.015],[1.533,.098],[1.7,.12],[1.848,.078],[1.901,.043],[1.94,-.374],[1.42,-.16],[1.487,.015]])
 ring(lip,chrome,1.7,.053,.126);ring(lip,glow,1.648,.012,.124);ring(lip,gold,1.751,.02,.129)
 for(let j=0;j<3;j++)ring(lip,j===1?amber:glow,1.802,.018,.114,k*j/3+.227,1.37)
 for(let j=0;j<137;j++)rib(lip,j%7===0?amber:chrome,1.61,.121,k*j/137,j%7===0?.073:.021,.008,.009)
 merge(lip)
 const lensFace=can(2048,2048),x=lensFace.getContext('2d')
 const feed=new T.CanvasTexture(lensFace);feed.colorSpace=T.SRGBColorSpace;feed.generateMipmaps=true
 let inner=mesh(root,new T.CircleGeometry(1.749,208),flat(0xffffff,{map:feed}),0,0,-.021)
 let glass=mesh(root,new T.SphereGeometry(1.498,128,64,0,k,0,PI/2),new T.MeshPhysicalMaterial({color:0x79adfb,metalness:.42,roughness:.112,clearcoat:.94,opacity:.206,transparent:true,depthWrite:false,side:T.DoubleSide}),0,0,.27)
 glass.rotation.x=PI/2;glass.scale.y=.18
 const drive=group(root)
 let watch=group(drive,0,0,-.47)
 lathe(watch,casing,[[3.16,-.08],[3.21,.08],[3.51,.085],[3.59,.036],[3.59,-.341],[3.16,-.342],[3.16,-.08]])
 for(let [r,w,m]of [[3.207,.022,chrome],[3.324,.03,amber],[3.418,.02,cool],[3.532,.03,chrome]])ring(watch,m,r,w,.092)
 for(let i=0;i<176;i++){
    let a=i*k/176
    rib(watch,i%4?film:chrome,3.246,.101,a,.067,i%8?.019:.061,.031)
    if(i%3==0)rib(watch,i%9?black:gold,3.478,.109,a,.106,.114,.025)
 }
 merge(watch)
 // 薄片上放的全部是试拍素材，随相机和镜组运动，拒绝占位图片。
 const blades=group(root,0,0,-1.32)
 const coverages=window.labPrints10()
 const work=[]
 for(let j=0;j<28;j++){
    const node=group(blades),a=j*k/28
    node.position.set(cos(a)*4.847,sin(a)*4.847,0);node.rotation.z=a-PI/2
    const ct=texture(768,432,(g,w,h)=>{
      let s=coverages[j%coverages.length]
      g.drawImage(s,0,0,w,h)
      g.strokeStyle='#70caff9a';g.lineWidth=4;g.strokeRect(0,0,w,h)
    })
    let st=mesh(node,new T.PlaneGeometry(1.013,.57),flat(0xffffff,{map:ct}),0,0,.07)
    let block=mesh(node,new RoundedBoxGeometry(1.077,.72,.081,1,.016),film)
    work.push(node)
 }
 for(let i=0;i<5;i++){
   const r=4.16+i*.288
   ring(blades,i%2?film:chrome,r,.024,-.11)
 }
 // 循环的方向靠一段变亮的光带及沿轨运动的实际试片表达。
 const returnPath=group(root,0,0,.012)
 for(let j=0;j<3;j++){
   const start=k*j/3
   ring(returnPath,j==0?amber:glow,3.79,.056,-.18,start+.181,1.74)
   let tri=new T.Shape()
   tri.moveTo(-.23,-.14);tri.lineTo(.149,0);tri.lineTo(-.23,.14);tri.closePath()
   let end=start+.16
   mesh(returnPath,new T.ShapeGeometry(tri),j===0?amber:glow,3.79*cos(end),3.79*sin(end),-.182).rotation.z=end-PI/2
 }
 const pulse=group(root)
 for(let i=0;i<59;i++){
    let h=i/59
    let light=flat(new T.Color().lerpColors(new T.Color(.78,1,1),new T.Color(.006,.04,.084),h),{transparent:true,opacity:1-h,blending:T.AdditiveBlending,depthWrite:false})
    ring(pulse,light,3.79,.093*(1-.78*h),-.121,i*.016,.017)
 }
 let ref=group(scene)
 for(let j=0;j<22;j++){
    let radius=6.1+j*.321
    ring(ref,j%7===0?chrome:casing,radius,.072,-2.2-.28*j)
    if(j%6==0)ring(ref,j%8?cool:amber,radius+.084,.024,-2.22-.28*j)
 }
 merge(ref)
 // 绕机身读同一组图。曲面接片是一条真正的圆弧形底片。
 const ribbon=group(scene)
 function bend(r,w,h,z){
   const geo=new T.PlaneGeometry(w,h,54,2)
   const v=geo.attributes.position
   for(let i=0;i<v.count;i++){
     let a=v.getX(i)/r
     v.setXYZ(i,r*Math.sin(a),v.getY(i),r*(Math.cos(a)-1)+z)
   }
   geo.computeVertexNormals();return geo
 }
 const cells=[]
 for(let j=-6;j<=6;j++){
    let frame=group(ribbon)
    let angle=j*k/13
    frame.rotation.y=angle;frame.position.set(7*sin(angle),0,7*cos(angle))
    let image=can(1920,1080),tex=new T.CanvasTexture(image)
    tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=5
    mesh(frame,bend(7,3.28,1.845,.03),flat(0xffffff,{map:tex}))
    mesh(frame,bend(7,3.345,2.012,0),film)
    for(let y of [-1.038,1.038])mesh(frame,bend(7,3.361,.032,.019),j===0?amber:glow).position.y=y
    cells.push({frame,ctx:image.getContext('2d'),tex,id:j})
 }
 ribbon.rotation.z=.154
 const makeBackdrop=texture(1536,900,(g,w,h)=>{
   let u=g.createRadialGradient(812,428,15,754,451,799)
   u.addColorStop(0,'#21476d');u.addColorStop(.41,'#071126');u.addColorStop(1,'#010616')
   g.fillStyle=u;g.fillRect(0,0,w,h)
 })
 const bg=mesh(scene,new T.PlaneGeometry(99,67),flat(0xffffff,{map:makeBackdrop,fog:false}),0,0,-27)
 function draw({at=0,shot,opening=1,spread=0,speed=1,spin=0,a=0,fov=34,camera=[0,0,15],target=[0,0,0],roll=0,ratio=.93,mode=0,yaw=0,keys=null,turn=0,leftLight=0,maskAlpha=.21,ringAngle=0}){
   root.visible=mode!==1;ribbon.visible=mode===1;ref.visible=true
   if(root.visible){
      let sw=shot.videoWidth||shot.naturalWidth||shot.width,sh=shot.videoHeight||shot.naturalHeight||shot.height
      x.drawImage(shot,(sw-sh*ratio)*.5,sh*(1-ratio)*.5,sh*ratio,sh*ratio,0,0,2048,2048)
      feed.needsUpdate=true
      shutter.rotation.z=at*.034+.21*opening
      for(let o of petals)o.rotation.z=.085+1.368*opening
      watch.rotation.z=.115*at
      drive.position.z=-1.47*spread
      glass.position.z=.27+.936*spread
      glass.material.opacity=maskAlpha
      lip.position.z=.184+.203*spread;lip.rotation.z=-.19*at
      shutter.position.z=.071+.12*spread
      blades.rotation.z=-.188*at;blades.position.z=-1.32-1.88*spread
      for(let [j,node] of work.entries()){
         node.rotation.x=.19+.33*Math.sin(j*.73+at*.53)+.73*spread
      }
      root.rotation.set(a,yaw,spin)
      pulse.rotation.z=ringAngle-1.24*at;returnPath.rotation.z=ringAngle
   }else{
      ribbon.rotation.y=turn;ribbon.rotation.z=spin
      ribbon.rotation.x=a;
      for(let {frame,id,ctx,tex}of cells){
         const z=keys?.[id]||coverages[(id+12)%coverages.length]
         ctx.drawImage(z,0,0,1920,1080);tex.needsUpdate=true
      }
   }
   ref.rotation.z=.018*at
   left.position.set(-2.716+sin(at*.438),2.432*cos(at*.62),2.14)
   right.position.set(3.95,2.51*sin(at*.43+.45),1.56)
   eye.position.set(...camera);eye.up.set(0,1,0);eye.lookAt(...target)
   eye.rotateZ(roll);eye.fov=fov;eye.updateProjectionMatrix()
   renderer.render(scene,eye)
   const project=point=>{const p=v(...point).applyMatrix4(root.matrixWorld).project(eye);return [(1+p.x)*960,(1-p.y)*540]}
   return {canvas,project}
 }
 return draw
}
let optic
window.opticalBench=opt=>(optic??=buildOptic())(opt)
