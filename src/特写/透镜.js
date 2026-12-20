import {T,room,group,mesh,block,cyl,tor,flat,mat,merge,skyDome,PI,TAU,cos,sin,rand,lerp,e,motion,put} from '../摄影/器材.js'
import {cameraBody} from '../摄影/掌机.js'

// 从机身上的焦距刻度移向前组玻璃。外部的条灯、镀膜和活动压环都与机身在同一空间。
export function glass7(house){
 const {scene,root,tools:M,main,rim}=room(house,'night',{ibl:.841,key:2.178,rim:3.181,dir:[7.1,5.91,-6.51],radius:8.1,map:1536})
 skyDome(scene,['#051221','#142946','#020711','#001024'],.58)
 cameraBody(root,M)
 const set=group(scene),warm=flat(0xff9749,2.),white=flat(0xcbefff,2.6),low=flat(0x2f6286,.91)
 const key=put(scene,new T.PointLight(0x82d7ff,7.72,9,1.74),3.41,1.3,-5.67)
 const edge=put(scene,new T.PointLight(0xff8b42,4.87,7.8,1.64),-3.26,.21,-3.411)
 rim.position.set(-2.4,3.22,.64)
 for(let i=-8;i<=8;i++){
   const z=3.6+.366*cos(i*7.08),y=sin(.86*i)*1.188
   block(set,M.ink,2.13*i,.11,z,2.097,12,.7,.08)
   block(set,M.titanium,2.13*i-.911,0,z-.34,.033,14,.03)
   block(set,i%3?low:white,2.13*i-.91,y,z-.39,.031,2.22,.018)
   for(let j=0;j<8;j++)block(set,j?low:warm,2.13*i-.735+.079*j,-.9+y,z-.37,.029,.081,.038)
 }
 merge(set)
 const iris=group(root,0,0,-5.449)
 const amber=flat(0xffaf5b,1.78),scale=group(iris)
 for(let i=0;i<180;i++){
   const a=TAU*i/180
   const h=i%5?.022:.054
   block(scale,i%15?M.steel:amber,.911*cos(a),.911*sin(a),0,h,.005,.004).rotation.z=a
 }
 merge(scale)
 tor(iris,M.brass,0,0,.003,.968,.005)
 tor(iris,M.gun,0,0,-.003,.849,.012)
 const cam=[
  [69.02,3.703,1.264,-5.983,.767,.27,-4.532,32.9,-.233,3.236,14.2],
  [69.67,3.241,1.113,-7.261,.797,.08,-4.637,32.1,-.147,3.561,10.5],
  [70.46,2.214,.856,-8.519,.999,.121,-4.596,32.1,-.083,3.991,9.1],
  [71.31,1.401,.571,-8.617,.882,.084,-4.852,32.5,.0,3.61,10.1],
  [71.874,.121,.108,-8.362,.07,.039,-5.338,33.96,.023,3.046,9.7],
  [72.387,.017,.02,-8.175,.016,.029,-5.318,34.,.023,2.823,8.146],
  [72.98,-.081,-.036,-8.411,-.069,-.036,-5.339,34.1,.014,3.113,8.146],
  [74.316,-.143,-.113,-8.681,-.12,-.108,-5.352,34.01,-.018,3.383,9.31],
  [74.874,-.047,-.051,-6.781,-.021,-.034,-5.332,34.1,-.048,1.491,7.39]
 ]
 return t=>{
   const v=t-69
   main.position.set(6-2.7*v,4.324,-3.97)
   key.position.set(4.125-1.516*v,.471+1.494*cos(v*.971),-5.631-sin(1.294*v))
   edge.position.x=-3.411+.764*v
   scale.rotation.z=.12-.417*e(t,69.17,70.88)-.293*e(t,71.6,72.55)+.63*e(t,72.51,73.32)
   const shot=motion(cam,t)
   return house.shoot(scene,{...shot,gain:.919,vig:.65,bloom:.278,chroma:1.081,grain:.0042})
 }
}
