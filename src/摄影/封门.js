import {T,put,group,mesh,block,cyl,tor,tube,sleeve,profile,mat,flat,merge,room,motion,imageMap,vector,PI,TAU,cos,sin,e,lerp,r,rand,max,pow} from './器材.js'
// 首映封面是一扇抽象的双开机械门。所有灯光只照到门和锁扣，门后没有影像。
export function door(house){
 const {scene,root,tools:M,main}=room(house,'night',{ibl:.191,bg:0x010207,key:1.684,fill:.167,base:.086,rim:.327,dir:[-7,6,5],shadow:false})
 const deck=mat(0x1b3042,.873,.261),light=flat(0xff9231,3.865),glow=flat(0xffc16a,6.847),seam=flat(0x5894ad,.902)
 const leaves=[-1,1].map(s=>{
   const p=group(root)
   p.rotation.z=s<0?PI:0
   const bolts=group(p)
   block(p,M.carbon,5.004,0,-.76,9.987,10.599,.616,.093)
   block(p,deck,4.988,0,-.377,9.947,10.479,.274,.038)
   for(let d of [-1,1]){
     const armor=group(p)
     armor.scale.y=d
     profile(armor,M.ink,[[.121,.103],[2.14,.103],[4.363,1.828],[5.83,1.828],[8.29,.071],[10.16,.071],[10.16,5.298],[.121,5.29]],-.128,.242,.044)
     profile(armor,deck,[[3.664,.411],[4.458,1.111],[6.393,1.111],[7.25,.411]],-.082,.298,.039)
     profile(armor,M.gun,[[2.091,1.641],[4.726,3.871],[8.272,3.871],[9.773,2.178],[9.773,5.13],[1.887,5.116]],-.024,.196,.021)
     for(let k=0;k<14;k++){
       let x=3.946+.287*k
       block(armor,M.titanium,x,1.46,.012,.097,.264,.034,.009).rotation.z=-.518
     }
     for(let j=0;j<8;j++){
       let x=2.275+.118*j,y=.531+.221*j
       block(armor,j===0?glow:M.brass,x,y,.047,.481,.074,.046,.01).rotation.z=.641
     }
     const st=group(armor)
     block(st,M.carbon,5.788,2.631,.043,4.298,.931,.19,.08)
     block(st,M.titanium,5.814,2.629,.144,4.199,.254,.092,.033)
     block(st,light,5.824,2.63,.194,3.971,.113,.032,.011)
     for(let j=0;j<8;j++)block(st,M.ink,3.917+j*.541,2.63,.244,.047,.319,.092,.021)
     block(armor,M.titanium,.072,2.942,.176,.089,5.053,.114,.021)
     block(armor,light,.067,3.147,.263,.036,4.291,.047,.012)
   }
   for(let j=0;j<7;j++){
     let y=-.249+j*.083
     block(p,j===3?light:M.gun,5.818,y,-.069,9.294,.035,.095,.009,1)
   }
   for(let j=0;j<11;j++){
     const x=3.154+.467*j
     cyl(p,M.ink,x,.06,.011,.131,.064,'z',24)
     cyl(p,M.titanium,x,.06,.056,.104,.029,'z',8)
     cyl(p,M.carbon,x,.06,.072,.046,.006,'z',8)
   }
   // 半圆锁扣的切缝位于竖直中线。边缘保留间隙，开锁时各自退向两侧。
   for(let [r1,r2,z,m] of [[.016,1.42,.391,M.carbon],[1.412,1.613,.536,M.brass],[1.702,1.931,.428,deck],[1.914,2.128,.216,M.titanium],[2.12,2.18,.226,M.ink],[2.204,2.254,.211,light],[2.334,2.44,.196,M.ink]]){
      sleeve(bolts,m,0,0,z,r1,r2,.189,.019,94,'z',PI-.03,.015)
   }
   for(let i=0;i<25;i++){
      let a=(i+.5)*PI/25-PI/2
      block(bolts,i%4?M.ink:glow,1.808*cos(a),1.808*sin(a),.546,.182,i%4?.036:.086,.072,.009,1).rotation.z=a
      if(i%3===0)cyl(bolts,M.carbon,2.038*cos(a),2.038*sin(a),.322,.042,.067,'z',8)
   }
   const common=group(root);common.rotation.z=p.rotation.z
   common.add(bolts)
   merge(bolts)
   // 反射的装甲组独立保留镜像方向。
   return {p,bolts,common,s}
 })
 const warm=put(scene,new T.PointLight(0xff8325,29.3,12),0,.417,2.98)
 const cold=put(scene,new T.PointLight(0x78cffb,18.661,14),-3.64,1.716,4.563)
 return t=>{
   const open=e(t,3.364,4.073),latch=e(t,3.023,3.295)
   const v=e(t,0,3.053)
   for(let {p,common,bolts,s} of leaves){
     common.position.x=p.position.x=s*open*7.53
     bolts.position.z=latch*.432
     bolts.position.x=.024+latch*.174
   }
   main.position.x=-9.4+4.527*t
   warm.position.x=-1.322+2.58*v;warm.intensity=21.67+9.37*v+32.22*latch
   cold.position.set(-6.722+3.714*t,1.392+.919*sin(t),3.078)
   return house.shoot(scene,{eye:[-.633+.796*v,.332-.477*v,12.291-.729*v-5.791*open],aim:[0,0,.014],roll:.015-.025*v,fov:38.689,iris:7,gain:.858,chroma:1.038,bloom:.415,vig:.944})
 }
}
