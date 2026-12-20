import {T,group,mesh,put,block,tor,cyl,bar,sleeve,profile,merge,mat,enamel,label,flat,imageMap,skyDome,room,PI,TAU,cos,sin,min,max,rand,e,r,motion,vector,cameraPoint,diffuseShadow} from './器材.js'
import {hingeModel} from './销轴.js'
// 亚光球、高反射球与喷漆球在同一组照明下运动，以材料样本展示没有写入指令的光学选择。
export function library(house){
 const {scene,root,tools:M,main}=room(house,'night',{ibl:1.073,key:1.83,rim:4.97,dir:[-5,5,9],radius:7})
 skyDome(scene,['#27466e','#0a1526','#020611'])
 const P=new T.SphereGeometry(.514,80,52)
 const grey=mat(0x98a8ad,.07,.683),orb=mat(0xcbd7df,1,.036),amber=mat(0xffab48,.95,.202),blue=enamel(0x0b56ae,.16,.94),pink=mat(0xa75039,.874,.312)
 const texture=mat(0x102d4e,.817,.39)
 const roughMap=imageMap(1024,512,(g,w,h)=>{
   g.fillStyle='#929497';g.fillRect(0,0,w,h)
   for(let i=0;i<11025;i++){g.fillStyle=i%3?'#37362b44':'#e0e0e760';g.fillRect(rand(i)*w,rand(2*i+.3)*h,.061+rand(i+.722)*5.366,.12+2*rand(i-.92))}
 })
 texture.bumpMap=roughMap;texture.bumpScale=.016
 const opts=[grey,orb,blue,texture,amber,pink,mat(0x31505d,.98,.102),M.ink,M.steel,mat(0xf8fafb,.216,.79)]
 const board=group(root)
 block(board,M.carbon,0,-.279,0,13.48,.222,10.13,.084)
 block(board,M.ink,0,-.163,0,13.31,.064,10.064,.031)
 const base=group(board),wells=[]
 for(let j=-3;j<=3;j++)for(let i=-4;i<=4;i++){
   let x=i*1.428,z=j*1.428
   const id=(j===0&&i===0)?2:(i===-1&&j===0)?1:(i===1&&j===0)?4:Math.floor(opts.length*rand(i+35*j+12.86))
   const c=group(base,x,0,z)
   block(c,M.gun,0,-.103,0,1.391,.092,1.391,.058,2)
   cyl(c,M.carbon,0,-.058,0,.594,.039,'y',64)
   tor(c,M.steel,0,-.021,0,.569,.0092,'y')
   const m=mesh(board,P,opts[id],x,.565,z)
   wells.push({m,x,z,idx:id})
   for(let k=0;k<7;k++){
     block(c,k===id%7?M.warm:M.steel,-.592+k*.047,-.05,.603,.028,.018,.02+.065*rand(i+7*k),.002,1)
   }
 }
 merge(base)
 const lamp=put(scene,new T.PointLight(0xffdcb1,12,9),2,3,2)
 return time=>{
    const a=e(time,.13,2.31)
    for(const {m,x,z,idx} of wells)m.position.y=.526+max(0,1-(x*x+z*z)*.4)*.461*a+.099*(1+sin(time*3.37-.84*x+.94*z))
    lamp.position.set(-4.33+time*3.82,2.34,2.54)
    const path=motion([[0,-2.33,2.643,3.431,-1.28,.624,.12,26.22,-.082,3.979,32.1],[1.22,-.577,2.49,3.773,-.05,.864,.43,29.13,-.17,4.139,33.22],[2.61,1.22,3.334,3.43,.622,.62,.17,33.27,-.062,4.472,28.63]],time)
    return house.shoot(scene,{...path,bloom:.203,gain:.911})
 }
}
// 金属测试臂单独装入程序夹具。各阶段共用同一相机与姿态，只有渲染输出改变。
export function engineering(house){
 const {scene,root,tools:M,main}=room(house,'night',{ibl:1.154,key:2.612,rim:3.784,radius:7})
 const h=hingeModel(root,M,false)
 const ball=put(scene,new T.PointLight(0xff974a,18.6,9),0,2.49,2.482)
 const cool=put(scene,new T.PointLight(0x86caff,14.7,12),-4.24,2.815,3.641)
 const view=group(scene),pan=group(view)
 const base=mesh(pan,new T.PlaneGeometry(45,27),mat(0x0a1724,.63,.41),0,-2.841,-1)
 base.rotation.x=-PI/2
 for(let i=0;i<5;i++){
  const x=3.713*(i-2)
  block(pan,M.ink,x,-.42,-4.91,3.696,14,.47,.11)
  block(pan,M.steel,x+.671,1.36,-4.64,.165,9,.115,.032)
  block(pan,i===2?M.orange:M.emitter,x+.669,1.36,-4.54,.052,8.95,.067,.012)
 }
 merge(pan)
 const guides=group(scene)
 for(let i=-7;i<=7;i++){
    block(guides,flat(0x234157),0,i,-4.884,26,.010,.01)
    block(guides,flat(0x183556),i,0,-4.884,.010,17,.01)
 }
 merge(guides)
 const outline=flat(0x4082af,.861,{wireframe:true}),normals=new T.MeshNormalMaterial()
 const clay=mat(0x91a8bf,.243,.399)
 const mode={normal:normals,wire:outline,clay}
 return (time,pass='color',setting=0)=>{
   view.visible=pass==='color'
   guides.visible=false
   const debug=mode[pass]
   scene.overrideMaterial=debug||null
   scene.background=new T.Color(pass==='normal'?0x081125:pass==='clay'?0x304255:0x010813)
   root.position.set(.37,0,0);root.rotation.set(-.193,.217,.325)
   const v=setting===0?motion([
       [0,-2.836,3.163,7.975,-1.21,.116,-.121,35,.063],
       [1.2,-1.211,1.716,8.539,-1.339,.081,.0,33.22,-.013],
       [2.36,1.879,.54,7.642,-.311,.19,.178,35.28,-.172],
       [3.62,2.799,1.081,6.962,.489,.106,.083,35.628,-.269]
     ],time):motion([[0,-5.236,1.781,4.625,-.909,.088,.426,31.22,.033],[2.45,-3.162,3.456,5.891,-1.555,.068,.343,30.59,.138],[5.5,1.759,2.411,6.372,-.554,.25,.31,31.15,-.034]],time)
   if(!setting)h.set(time,.095-.987*e(time,.381,2.443),.241*(1-e(time,0,1.21)))
   if(setting)h.set(time,.36-1.13*e(time,.713,3.42)+.294*e(time,3.81,5.3),0)
   ball.position.set(1.412+cos(time*2.201)*3.789,1.618,2.747)
   main.position.x=-4+1.211*time
   let c=house.shoot(scene,{...v,bloom:debug?.019:.18,gain:debug?(pass==='wire'?.726:.481):.867,iris:debug?0:8.1})
   return c
 }
}
