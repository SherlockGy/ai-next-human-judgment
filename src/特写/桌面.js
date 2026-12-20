import {T,group,put,block,mesh,cyl,tor,mat,flat,enamel,room,merge,diffuseShadow,profile,skyDome,motion,vector,lerp,e,r,PI,TAU,cos,sin} from '../摄影/器材.js'
// 早期输出由十九块左右的实体直接拼成。手掌用整块代替关节，错误的局部坐标会在抬臂时拉开连接。
export function toy7(house){
 const {scene,main,rim,fill,root,tools}=room(house,'toy',{ibl:.792,key:2.16,rim:2.19,dir:[-4,7,4.9],radius:6.8,base:.53})
 const navy=enamel(0x0f4b94,.246,.98),blue=enamel(0x2068ae,.245,.87),marine=enamel(0x163766,.259,.75),legcol=enamel(0x194d90,.213,.85),slit=enamel(0x111928),eye=enamel(0xf5a025,.19),hub=enamel(0xd77d21,.194),joint=enamel(0x253b57,.29)
 const floor=mat(0x738898,.1,.614),stage=enamel(0x91a6ba,.324,.44)
 scene.fog=new T.FogExp2(0xa8c0d9,.017)
 skyDome(scene,['#a6bed3','#c6dbed','#eff3f6'],.751)
 const base=cyl(scene,floor,0,-3.477,0,44,.1,'y',144)
 cyl(scene,stage,0,-3.293,0,4.09,.264,'y',132)
 cyl(scene,mat(0x455c78,.54,.37),0,-3.309,0,4.146,.092,'y',160)
 cyl(scene,mat(0xaab5c3,.13,.544),0,-3.178,0,4.035,.063,'y',192)
 const baseTrim=tor(scene,tools.steel,0,-3.147,0,3.82,.009,'y')
 diffuseShadow(scene,0,-3.145,0,6.1,3.59,.53)
 const body=group(root,0,-.004,0)
 // 胸腔、腹部、面罩都故意少面，不补铆钉、缝隙、手指或金属盖板。
 function box(p,m,x,y,z,w,h,d){return block(p,m,x,y,z,w,h,d,.027,1)}
 const core=group(body)
 profile(core,navy,[[-.729,.119],[.72,.119],[1.228,1.078],[1.311,1.762],[.803,2.013],[-.805,2.013],[-1.304,1.76],[-1.144,.881]],0,1.41,.042)
 profile(core,blue,[[-.499,1.984],[.495,1.984],[.49,2.543],[.307,2.739],[-.352,2.746],[-.518,2.56]],-.039,.991,.032)
 box(core,slit,0,2.385,.492,.952,.214,.109)
 box(core,eye,0,2.385,.554,.72,.138,.039)
 // 胸甲面上的嵌件共用八个顶点。内芯和金圈的前表面齐平，均以胸甲中轴为原点。
 const cy=(.119+2.013)/2
 const oct=(rad)=>Array.from({length:8},(_,j)=>new T.Vector2(rad*cos(PI/8+j*PI/4),rad*sin(PI/8+j*PI/4)))
 const border=oct(.272),ring=new T.Shape(oct(.464))
 ring.holes.push(new T.Path([...border].reverse()))
 const bezel=new T.ExtrudeGeometry(ring,{depth:.042,steps:1,bevelThickness:.008,bevelSize:.006,bevelSegments:3,curveSegments:1})
 mesh(core,bezel,hub,0,cy,.705)
 mesh(core,new T.ShapeGeometry(new T.Shape(border)),marine,0,cy,.755)
 box(core,marine,0,-.248,0,1.533,.785,1.021)
 for(let sign of [-1,1]){
    const d=sign<0?.018:-.033
    box(core,joint,.531*sign,-1.141,d,.712,1.082,.823).rotation.z=.071*sign
    const shin=profile(core,legcol,[[-.508,-2.825],[.505,-2.825],[.463,-1.424],[0,-1.296],[-.414,-1.449]],d,1.149,.021)
    shin.position.x=.598*sign;shin.rotation.z=.042*sign
    box(core,marine,.69*sign,-2.931,.19+d,1.146,.427,1.593)
    diffuseShadow(scene,.54*sign,-3.134,.198,2.57,2.991,.683)
 }
 // 旧绑定只把下臂的旋转传给了拳头。故障在一个连续镜头里发生。
 const arms=[]
 for(let sign of [-1,1]){
    const pivot=group(body,sign*1.306,1.536,0)
    const link=box(pivot,marine,.402*sign,-.379,.005,.811,1.377,.897)
    const shoulder=profile(pivot,blue,[[-.553,-.286],[.565,-.286],[.473,.387],[.289,.564],[-.353,.488]],0,1.251,.032)
    shoulder.position.x=.451*sign
    const elbow=box(pivot,joint,.454*sign,-1.18,.048,.676,.31,.687)
    const lower=group(pivot,.454*sign,-1.239,0)
    box(lower,navy,0,-.536,.078,.861,1.087,.987)
    const fist=box(lower,marine,-.03*sign,-1.245,.125,.772,.503,.898)
    arms.push({pivot,link,elbow,lower,fist,sign})
 }
 merge(core)
 const lamp=put(scene,new T.PointLight(0xffd6a5,21,18),-2.66,2.82,2.88)
 // 桌面只留观众一眼就熟悉的物体，最后它的暖色和楼梯栏杆呼应。
 const table=group(scene)
 const sight=new T.PerspectiveCamera(33,16/9,.08,120)
 const orange=mat(0xf18a11,.078,.26),alloy=mat(0x9aaebb,.89,.235),graphite=mat(0x313237,.47,.38)
 // 笔杆六棱面平放，贴桌的暗部沿着笔杆连续，避免中段悬空。
 const pen=group(table,5.265,-2.727,3.165)
 pen.rotation.y=.042
 const smudge=diffuseShadow(table,-.335,-3.137,3.44,22.77,1.635,.39)
 smudge.rotation.z=.042
 for(let j=0;j<4;j++){
    const x=-6.47+3.631*j
    const part=diffuseShadow(table,x,-3.134,3.159+(5.265-x)*.042,7.21,.741,.49)
    part.rotation.z=.042
 }
 cyl(pen,orange,-5.688,0,0,.465,11.736,'x',6)
 // 木质切面上的浅色木纹按固定序列生成，纹理跟随实体和镜头移动。
 const paper=document.createElement('canvas');paper.width=1024;paper.height=384
 const ctx=paper.getContext('2d')
 const tone=ctx.createLinearGradient(0,0,0,384)
 tone.addColorStop(0,'#d3a87b');tone.addColorStop(.66,'#edcd9e');tone.addColorStop(1,'#b78243')
 ctx.fillStyle=tone;ctx.fillRect(0,0,1024,384)
 for(let j=0;j<570;j++){
   ctx.strokeStyle='rgba(87,52,24,'+(.102+.083*cos(.79*j))+')'
   ctx.lineWidth=.32+1.7*(.5+.5*sin(3.71*j));ctx.beginPath()
   const x=1024*((.618034*j)%1)
   ctx.moveTo(x,0);ctx.bezierCurveTo(x+4*sin(j),227,x-7*sin(.33*j),296,x+8*sin(j*.571),384);ctx.stroke()
 }
 const grain=new T.CanvasTexture(paper);grain.colorSpace=T.SRGBColorSpace;grain.anisotropy=8
 const wood=mat(0xffffff,.008,.594,{map:grain})
 cyl(pen,wood,1.136,0,0,.082,1.943,'x',48,.396)
 cyl(pen,graphite,2.305,0,0,.016,.404,'x',32,.082)
 const ruby=mat(0xc65646,.01,.754)
 cyl(pen,ruby,-12.94,0,0,.401,1.377,'x',64)
 tor(pen,ruby,-13.592,0,0,.355,.046,'x')
 cyl(pen,alloy,-12.118,0,0,.412,1.124,'x',80)
 for(const j of [-12.626,-12.556,-12.274,-12.195,-11.991,-11.946,-11.681,-11.62])tor(pen,tools.steel,j,0,0,.413,.016,'x')
 for(const j of [-11.456,-11.378,-2.646,-2.52])cyl(pen,tools.brass,j,0,0,.471,.038,'x',6)
 const rail=[
   [25.375,-6.37,2.9,14.1,0,-.127,0,31.8,.011,14.38,6.12],
   [26.76,-2.14,2.1,13.6,0,-.21,0,31.48,.0,13.2,4.9],
   [27.89,2.81,.8,11.48,.243,.49,0,32.2,-.019,10.36,4],
   [28.72,3.7,.86,10.17,.795,.487,.31,33.72,-.023,8.805,4.3],
   [29.88,1.11,1.531,9.537,.981,.683,.211,34.04,-.029,7.327,5.4],
   [31.09,-.29,1.672,9.411,.985,.616,.18,34.05,-.006,7.109,5.5],
   [32.63,-1.163,1.774,9.52,.68,.57,.22,34.46,.014,7.43,6.2],
   [33.113,-1.806,1.869,9.027,.738,.595,.216,33.39,.017,8.24,6.78],
   [33.68,-4.561,3.92,13.82,.107,-.18,.107,31.78,-.022,14.52,6.1],
   [36.3,-2.45,4.674,13.276,0,-.117,.046,32.94,-.013,13.91,5.8]
 ]
 const scaleTrack=[
   [41.5,-5.34,-2.678,5.165,-.55,-1.64,.324,34.58,-.06,6.33,7.1],
   [43.2,-4.32,-1.955,5.13,-.211,-.151,.54,34.71,-.026,5.174,8.9],
   [44.434,-3.825,-1.253,4.487,-.343,1.025,.65,34.87,.006,4.88,8.2],
   [46.61,-1.45,-.731,4.416,.011,1.804,.549,33.771,.018,4.331,9.64],
   [48.43,1.222,1.09,4.027,.039,2.034,.386,29.27,.042,3.72,9.88],
   [49.72,1.071,1.321,3.446,.024,2.131,.426,29.27,.025,3.22,9.88],
   [51.24,.326,1.724,3.127,.011,2.13,.443,29.27,.0,2.58,7.7],
   [51.99,-1.117,4.48,9.83,-.03,-.447,1.26,34.84,.003,10.533,6.32],
   [52.512,-2.46,11.475,13.319,-.15,-.789,2.395,39.17,.017,17.239,4.23],
   [54.083,-3.59,12.182,14.211,-.19,-.812,2.471,38.86,.019,18.93,3.73]
 ]
 return (t,scale=false)=>{
   const raise=scale?.14:e(t,27.69,29.16)-.88*e(t,32.828,34.477)
   const wrong=scale?0:e(t,28.627,29.844)*(1-e(t,31.518,32.774))
   const follow=scale?0:e(t,28.817,29.989)*(1-e(t,31.935,33.067))
   const reference=scale&&t>=49.13
   table.visible=reference
   baseTrim.visible=!reference
   for(let o of scene.children)if(o.isMesh&&o.geometry?.type==='CylinderGeometry'&&o!==base&&o.geometry.parameters.radiusTop<4.3)o.visible=!reference
   base.position.y=reference?-3.193:-3.477
   root.rotation.y=scale?-.11+.176*e(t,42.5,53.42):-.17+.263*e(t,25.5,29.23)-.29*e(t,31,36.3)
   main.position.set(-4.21+6.94*e(t,27,35.95),7.57,4.21)
   lamp.position.x=scale?(-2.81+4.23*e(t,42,49.86)):-4.129+8.19*e(t,26.1,33.224)
   lamp.intensity=4.267+4.51*e(t,26.13,30.151)
   for(let {pivot,lower,sign,fist,elbow} of arms){
     const right=sign>0,k=right?raise:raise*.271
     pivot.rotation.z=sign*(.108+.041*sin(.703*t+sign)+1.079*k)
     pivot.rotation.x=-.056-.19*k
     lower.rotation.x=-.118-(right?.844:.786)*k
     lower.position.set(.454*sign+(right?.654*wrong:0),-1.239-(right?.958*wrong:0),right?.29*wrong:0)
     fist.position.set(-.03*sign-(right?.788*follow:0),-1.245-(right?.265*follow:0),.125)
     fist.rotation.z=right?-.451*follow:0
     elbow.position.x=.454*sign-(right?.153*wrong:0)
   }
   const view=motion(scale?scaleTrack:rail,t)
   // 摄影机退出时以面甲顶边留白为约束调整俯仰，避免镜头追着胸口让头部短暂出画。
   if(scale&&t>50.44){
      const weight=e(t,50.44,51.075)*(1-e(t,52.45,53.94))
      const {eye,aim,fov,roll}=view
      const y=.819-.072*e(t,51.16,52.52)
      sight.position.set(...eye)
      sight.fov=fov
      sight.updateProjectionMatrix()
      const brow=[-.323,.323].map(x=>vector(x,2.771,.474).applyEuler(root.rotation))
      let lo=-4,hi=5
      for(let j=0;j<19;j++){
         const mid=(hi+lo)*.5
         sight.lookAt(aim[0],mid,aim[2])
         sight.rotateZ(roll);sight.updateMatrixWorld()
         const top=Math.max(...brow.map(p=>p.clone().project(sight).y))
         if(top>y)lo=mid
         else hi=mid
      }
      aim[1]=lerp(aim[1],(lo+hi)*.5,weight)
   }
   return house.shoot(scene,{...view,gain:.917,vig:.644,bloom:.101,chroma:1.044})
 }
}
