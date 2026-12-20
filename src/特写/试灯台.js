// 两块摄影监视器同步显示同机位的原生曝光结果。保留压暗的旧片和通过的试片，移机到获选的那一块。
import {T,put,group,mesh,block,cyl,tor,mat,flat,merge,room,motion,imageMap,PI,TAU,cos,sin,e,lerp,skyDome} from '../摄影/器材.js'

export function screening(house){
 const {scene,root,tools:m,main}=room(house,'night',{key:1.96,fill:.42,rim:2.25,ibl:.87,dir:[-5,6,3],radius:12,map:2048})
 skyDome(scene,['#03060f','#17324d','#041220','#020811'],.56)
 const coal=mat(0x102136,.88,.291),jet=mat(0x071019,.76,.276)
 const ice=flat(0x79d6ff,2.8),warm=flat(0xffa246,3.2)
 const flash=put(scene,new T.PointLight(0xbfe6ff,28,23,1.74),1,5,-2)
 const amber=put(scene,new T.PointLight(0xffb550,14,15,1.9),-2,-4,0)
 const carriage=group(root)
 // 隐在屏幕后面的调色台、滑轨与缆槽在移焦时带出前后景深。
 block(carriage,jet,0,0,-5.4,38,22,1)
 for(let j=-28;j<=28;j++){
   block(carriage,coal,j*.603,0,-4.87,.558,18,.47,.048,1)
   if(j%7===0)block(carriage,j<0?ice:warm,j*.603-.294,1,-4.58,.014,16,.11)
 }
 for(let sign of [-1,1]){
   const rail=sign*2.81
   for(let j=0;j<3;j++)cyl(carriage,[m.titanium,m.ink,m.gun][j],0,rail+sign*j*.21,-2.4,.105,36,'x',36)
   block(carriage,coal,0,rail+sign*.658,-2.65,36,.77,.642,.142,2)
   block(carriage,sign<0?ice:warm,0,rail+sign*.551,-2.284,36,.019,.014)
   for(let j=-34;j<35;j++)block(carriage,m.steel,j*.291,rail+sign*.85,-2.31,.052,j%5?.157:.24,.09)
   for(let x of [-4.1,4.1])block(carriage,m.gun,x,rail,-2.09,1.4,.56,.63,.088,2)
 }
 merge(carriage)
 const displays=[]
 for(const index of [0,1]){
   const side=index===1?1:-1
   let rig=group(root,side*4.035,0,0),body=group(rig)
   block(body,m.carbon,0,0,-.37,7.87,5.08,.624,.157,3)
   block(body,m.steel,0,0,-.143,7.79,4.987,.241,.091,3)
   block(body,jet,0,0,-.041,7.72,4.926,.168,.073,2)
   block(body,coal,0,0,.024,7.628,4.825,.095,.063)
   block(body,m.ink,0,.172,.078,7.537,4.293,.062,.042)
   for(let k of [-1,1]){
     block(body,m.titanium,k*3.928,-.15,-.72,.172,2.74,.725,.058,2)
     for(let j=0;j<21;j++)block(body,jet,k*4.002,-1.274+j*.113,-.729,.048,.062,.487,.008,1)
     for(let y of [-2.215,2.347]){
       cyl(body,m.gun,3.735*k,y,.084,.057,.051,'z',32)
       cyl(body,m.titanium,3.735*k,y,.11,.041,.012,'z',24)
       cyl(body,jet,3.735*k,y,.121,.023,.015,'z',6)
     }
     const dial=group(body,k*3.369,-2.194,.106)
     cyl(dial,m.steel,0,0,0,.163,.196,'z',64)
     tor(dial,m.brass,0,0,.079,.151,.019)
     cyl(dial,m.ink,0,0,.099,.134,.033,'z',64)
     block(dial,ice,.016,.082,.12,.013,.069,.008)
     for(let j=0;j<16;j++)block(body,m.titanium,k*(1.77+.073*j),-2.211,.074,.016,j%5?.058:.108,.021)
   }
   merge(body)
   // 原生 3D 光照试片经显示面板输出。像素坐标与前一镜一致。
   const screen=imageMap(2304,1296,(g,w,h)=>g.clearRect(0,0,w,h))
   const card=mesh(rig,new T.PlaneGeometry(7.44,4.185),flat(0xffffff,1.095,{map:screen}),0,.174,.126)
   const status=imageMap(1792,216,(g,w,h)=>{
     g.fillStyle='#061421';g.fillRect(0,0,w,h)
     g.fillStyle='#b4efff';g.font='605 163px "PingFang SC"';g.textBaseline='middle'
     g.fillText('渲染完成',701,110)
     g.font='500 146px "Helvetica Neue"';g.fillStyle='#91a6c3';g.fillText(index?'02':'01',123,110)
     g.fillStyle='#69d2c4';g.beginPath();g.arc(576,108,40,0,TAU);g.fill()
   })
   const under=mesh(rig,new T.PlaneGeometry(3.26,.393),flat(0xffffff,1.37,{map:status}),0,-2.2,.094)
   const amberRail=flat(0xffae58,1,{transparent:true,opacity:0})
   block(rig,amberRail,0,2.333,.116,6.86,.032,.014)
   block(rig,amberRail,0,-1.967,.115,6.86,.022,.014)
   displays.push({screen,card,rig,body,amberRail,under})
 }
 // 前半段让两次「渲染完成」都能读清，随后镜头随导轨直接靠近第二次试片。
 const path=[
    [0,-2.67,1.86,16.37,.0,-.381,-.08,34.2,.037,16.42,3.35],
    [.871,-1.15,.505,15.89,.0,-.321,0,33.96,.009,15.91,1.63],
    [2.355,.334,.129,15.431,0,-.298,0,33.94,0,15.44,1.54],
    [3.191,1.29,.202,14.963,.431,-.177,0,34.352,.009,14.64,2.33],
    [4.224,3.941,.35,9.94,3.782,.029,.112,34.62,.008,9.54,3.1],
    [4.998,4.036,.24,6.88,4.035,.175,.138,34.55,.0,6.743,2.12],
    [5.29,4.035,.174,6.27,4.035,.174,.124,34.53,.0,6.146,1.71]]
 let loaded=false
 return (t,frames)=>{
   for(let [i,s] of displays.entries()){
      if(!loaded){
        const c=s.screen.image
        c.getContext('2d').drawImage(frames[i],0,0,c.width,c.height)
        s.screen.needsUpdate=true
      }
      const take=e(t,2.775,3.846)
      s.rig.rotation.y=(i?-1:1)*(.097-.097*e(t,2.79,4.32))
      s.rig.position.z=i?0:-1.29*take
      s.rig.position.x=i?4.035:-4.035-2.541*take
      s.card.material.color.setScalar(i?1.155:1.155-take*.851)
      s.under.material.color.setScalar(1.-.988*e(t,3.613,4.108))
      s.amberRail.opacity=i?e(t,2.854,3.46):0
      s.amberRail.color.setRGB(3.761,1.685,.421)
   }
   loaded=true
   flash.position.x=5.46*sin(.581*t-.965)
   amber.position.x=-6*cos(t*.476+.114)
   main.position.set(-3.58+2.966*sin(.871*t),6.4,3.72)
   return house.shoot(scene,{...motion(path,t),gain:.968,vig:.616,bloom:.115,chroma:1.037,grain:.0043})
 }
}
