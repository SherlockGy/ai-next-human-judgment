import {traceParts} from './制图.js'
import {T,group,mesh,put,block,tor,cyl,bar,sleeve,profile,merge,mat,enamel,label,flat,imageMap,skyDome,room,PI,TAU,cos,sin,min,max,rand,e,r,motion,vector,cameraPoint,diffuseShadow} from '../摄影/器材.js'
import {hingeModel} from '../摄影/销轴.js'
// 纸张锁在台面上，相机滑过三个投影。正交制图与下一镜的实体铰链共享几何数据。
export function drawings9(house){
 const {scene,root,tools:M}=room(house,'white',{key:1.75,base:.84,rim:2.21,dir:[-2,7,6],radius:5.75,ibl:.78})
 const covers=[]
 for(const [k,n] of ['正视','俯视','轴测'].entries()){
    let tex=imageMap(4000,3200,(g)=>{
      const w=1600,h=1280
      g.scale(2.5,2.5)
      g.fillStyle=k===1?'#e0eaed':'#d3e2eb';g.fillRect(0,0,w,h)
      // 使用独立的正交相机得到结构轮廓。非必要的三角面内线不进入制图。
      let test=new T.Scene(),form=group(test),piece=hingeModel(form,M,true)
      piece.set(1,-.276,k===2?.61:0)
      const ortho=new T.OrthographicCamera(-5.081,5.081,4.065,-4.065,.03,100)
      ortho.position.set(...[[0,.288,22],[0,20,1.42],[6.44,12.74,15.55]][k]);ortho.lookAt(0,0,0);if(k===2)ortho.rotateZ(-.211);ortho.updateMatrixWorld()
      form.updateMatrixWorld(true)
      g.strokeStyle='#437ea429';g.lineWidth=1.05
      for(let i=0;i<65;i++){
        g.beginPath();g.moveTo(i*w/64,0);g.lineTo(i*w/64,h);g.stroke()
        g.beginPath();g.moveTo(0,i*w/64);g.lineTo(w,i*w/64);g.stroke()
      }
      g.strokeStyle='#173e5a';g.strokeRect(52,49,w-104,h-98);g.lineWidth=3.4;g.strokeRect(66,63,w-132,h-126)
      g.fillStyle='#173753';g.font='600 57px "PingFang SC"'
      g.fillText('关节总成　/　'+n,111,163)
      g.font='600 36px Menlo';g.fillText('AX   0'+(k+1),1285,150)
      g.fillStyle='#cb6220';g.fillRect(114,196,79,8)
      g.fillStyle='#1c4362';g.fillRect(203,196,351,8)
      g.lineWidth=3;g.strokeRect(83,1041,1434,152)
      g.font='550 39px "PingFang SC"';g.fillText('叉耳',142,1132);g.fillText('轴套',537,1132);g.fillText('转臂',862,1132)
      g.font='500 36px Menlo';g.fillText('Ø 0.632',1228,1132)
      for(let i of [394,711,1096]){
         g.beginPath();g.moveTo(i,1041);g.lineTo(i,1193);g.stroke()
      }
      const [cx,cy]=traceParts(g,form,ortho,k)
      g.strokeStyle='#9d3f12a8';g.lineWidth=3;g.setLineDash([30,7,4,7])
      g.beginPath();g.moveTo(112,cy);g.lineTo(1488,cy);g.moveTo(cx,240);g.lineTo(cx,1009);g.stroke()
      g.setLineDash([]);g.lineWidth=2
      g.beginPath();g.arc(cx,cy,177,0,TAU);g.stroke()
    })
    const cover=group(root,(k-1)*4.481,.007*k,-.181*k)
    cover.rotation.y=[.044,-.029,-.042][k]
    block(cover,mat(0xebf4f7,.037,.7),0,0,0,4.26,.009,3.405)
    const pic=mesh(cover,new T.PlaneGeometry(4.26,3.405),mat(0xffffff,0,.643,{map:tex}),0,.007,0)
    pic.rotation.x=-PI*.5
    covers.push(cover)
 }
 block(root,M.gun,0,-.513,0,47,1,33,.08)
 const ruler=group(root,-.625,.065,-2.579);ruler.rotation.y=.12
 block(ruler,M.titanium,0,0,0,8,.051,.31,.012)
 for(let j=-73;j<=73;j++)block(ruler,M.ink,j*.0536,.027,.077,.008,.003,j%5?.07:.134)
 merge(ruler)
 return t=>{
    // 在整张纸面上使用短曝光。横摇和俯仰同时向右收束到下一镜铰链所在位置。
    let view=motion([
        [0, -4.874,5.995,2.717,-4.621,0,.529,34.628,.069,5.32,1.09],
        [.884,-3.961,6.784,2.67,-3.691,0,.469,34.02,.045,6.89,.95],
        [2.16,-.24,7.619,2.18,-.148,0,.275,34.458,.019,7.945,.78],
        [3.436,3.644,6.86,2.27,3.565,0,.143,34.112,.009,7.521,.91],
        [4.35,4.722,6.145,2.513,4.51,0,.115,33.89,-.047,6.093,1.024]
    ],t)
    view.focus=Math.hypot(...view.eye.map((p,i)=>p-view.aim[i]))
    return house.shoot(scene,{...view,gain:.694,bloom:.022,vig:.549,grain:.0025,chroma:.995})
 }
}
