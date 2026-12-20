import {T,put,group,mesh,block,cyl,tor,sleeve,profile,mat,flat,merge,room,motion,imageMap,vector,PI,TAU,cos,sin,e,lerp,r,rand,max,pow} from './器材.js'
// 三个工位间的连续传动轨道。每次判断改变下一站的光阑，实际试片由同一副试灯模型生成。
function port(root,M,id){
 let disk=group(root),base=group(disk),blades=[]
 cyl(base,M.ink,0,0,-.061,1.682,.34,'z',120)
 sleeve(base,M.steel,0,0,.157,1.453,1.709,.173)
 sleeve(base,M.carbon,0,0,.218,1.413,1.62,.155)
 sleeve(base,M.brass,0,0,.267,1.438,1.493,.092)
 sleeve(base,M.ink,0,0,.266,1.241,1.452,.162)
 const light=flat(id===0?0xff843a:0x86ecff,2.06)
 tor(base,light,0,0,.346,1.284,.016)
 for(let j=0;j<60;j++){
   let a=j*TAU/60
   const active=j%5===0
   block(base,active?M.steel:M.titanium,1.374*cos(a),1.374*sin(a),.355,active?.086:.04,.019,.01).rotation.z=a
   if(active){
     cyl(base,M.steel,1.549*cos(a),1.549*sin(a),.3,.043,.028,'z',18)
     cyl(base,M.ink,1.549*cos(a),1.549*sin(a),.317,.027,.007,'z',6)
   }
 }
 const tex=imageMap(1536,1536,(g,w,h)=>{g.fillStyle='#20314a';g.fillRect(0,0,w,h)})
 if(id!==1){
    mesh(base,new T.CircleGeometry(1.256,132),flat(0xffffff,1,{map:tex}),0,0,.254)
    mesh(base,new T.SphereGeometry(1.236,96,40),mat(0x13365a,.84,.128,{transparent:true,opacity:.204,depthWrite:false}),0,0,.276).scale.set(1,1,.131)
 }else{
    cyl(base,flat(0x9dddff,6.13),0,0,.108,1.339,.081)
    const pts=[[-.369,-.44],[.613,-.116],[.91,.087],[.8,.52],[-.127,.57],[-.462,.29]]
    // 光阑叶片分布在错开的深度，叶缘做细窄的反光带。
    for(let j=0;j<12;j++){
       const a=TAU*j/12
       let arm=group(disk,cos(a)*1.079,sin(a)*1.079,.168+j*.009)
       arm.rotation.z=a
       const leaf=group(arm)
       profile(leaf,j%2?M.gun:M.titanium,pts.map(([u,v])=>[-v*1.31,u*.8]),.001,.006,0)
       blades.push(leaf)
    }
    sleeve(base,M.ink,0,0,.307,1.12,1.759,.073)
    sleeve(base,M.titanium,0,0,.346,1.103,1.222,.059)
    tor(base,M.brass,0,0,.38,1.19,.011)
 }
 merge(base)
 return {disk,blades,tex}
}
function transfer(root,M){
 const frame=group(root),rim=group(root),mobile=group(root),guide=group(root)
 sleeve(frame,M.carbon,0,0,-.764,2.782,3.989,.329,.072,210)
 sleeve(frame,M.titanium,0,0,-.674,2.619,2.77,.448,.031,194)
 sleeve(frame,M.steel,0,0,-.674,4.02,4.107,.399,.031,194)
 for(let rr of [2.689,2.86,3.065,3.589,3.861,4.069]){
    tor(frame,rr===4.069?M.brass:M.ink,0,0,-.504,rr,.036)
 }
 for(let i=0;i<132;i++){
   const a=TAU*i/132
   const x=cos(a),y=sin(a)
   block(rim,i%6===0?M.brass:M.titanium,2.879*x,2.879*y,-.462,.361,.071,.134,.011,1).rotation.z=a
   block(rim,M.steel,3.963*x,3.963*y,-.481,.218,.042,.103,.009,1).rotation.z=a
   if(i%3===0)cyl(rim,M.ink,3.054*x,3.054*y,-.413,.048,.026,'z',8)
 }
 // 接通的那段导轨携带一个有方向的光带，起止位置和当前工作站相同。
 for(let j=0;j<3;j++){
   const a=TAU*j/3+.033
   const trail=group(mobile);trail.rotation.z=a
   for(let k=0;k<5;k++)tor(trail,k===3?M.emitter:M.gun,0,0,-.338,3.211+.072*k,.018,'z',1.852)
   let dir=group(trail)
   dir.rotation.z=1.858
   const arrow=[[-.177,-.056],[.237,.253],[.116,.338],[-.174,.133],[-.461,.338],[-.568,.251]]
   profile(dir,M.warm,arrow.map(([x,y])=>[x+.178+3.342,-y]),-.306,.042,.012)
   for(let k=0;k<5;k++)block(trail,k===0?M.warm:M.orange,3.36,-.115+.074*k,-.316,.309,.031,.061).rotation.z=.072
 }
 for(let j=0;j<3;j++){
    let flame=group(guide)
    flame.rotation.z=TAU*j/3
    tor(flame,M.orange,0,0,-.279,3.36,.042,'z',.386)
    for(let k of [-1,1])tor(flame,M.warm,0,0,-.262,3.363+k*.071,.021,'z',.324)
 }
 for(let p of [frame,rim,mobile,guide])merge(p)
 return {rim,mobile,guide}
}
export function feedback(house){
 const {scene,root,tools:M,main}=room(house,'night',{shadow:false,key:1.874,rim:2.32,ibl:.892,base:.229,bg:0x050d1c})
 const belt=transfer(root,M)
 const ports=[0,1,2].map(j=>port(root,M,j))
 const glow=put(scene,new T.PointLight(0xffb563,16.67,7.825),2.574,-2.26,2.422)
 const cool=put(scene,new T.PointLight(0x5cc5ff,13.66,8.275),-2.89,4.11,1.696)
 const map=imageMap(1536,864,(g,w,h)=>{
  let u=g.createRadialGradient(920,312,0,925,447,690)
  u.addColorStop(0,'#1a3856');u.addColorStop(.42,'#0b1929');u.addColorStop(1,'#03050c')
  g.fillStyle=u;g.fillRect(0,0,w,h)
 })
 mesh(root,new T.PlaneGeometry(45.6,25.65),flat(0xffffff,.671,{map}),0,0,-6.522)
 const move=[
  [0,-.039,-3.354,2.482,0,-3.358,.269,34.47,.002,2.256,16],
  [1.3,-.465,-4.051,5.666,-1.194,-3.383,.0,36.486,.021,5.71,12],
  [2.225,-.134,-4.427,6.741,-1.288,-3.344,.0,37.345,.063,6.41,11],
  [3.259,.718,-4.613,5.437,-1.354,-3.379,.133,36.458,.066,5.378,11],
  [4.595,.335,-4.051,6.156,-1.194,-3.334,.089,35.875,-.037,6.241,8],
  [5.77,-.993,-3.894,5.684,-1.285,-3.251,.104,35.346,-.066,5.511,8],
  [6.98,-1.419,-4.819,7.326,-1.269,-3.124,.048,39.037,-.076,7.72,10],
  [8.876,-3.265,-5.437,14.865,-2.746,-.555,-.016,41.594,.097,15.673,7],
  [10.68,-1.924,-4.281,15.928,-3.162,-.216,-.059,40.473,.149,16.931,6],
  [11.81,.816,-3.59,15.392,-3.04,.092,-.177,39.47,.132,15.862,6]
 ]
 let seeded=false
 return (t,prints,review)=>{
   if(!seeded){
     for(let i of [0,2]){
        const img=ports[i].tex.image,ctx=img.getContext('2d'),frame=prints[i===0?0:1],n=frame.height
        ctx.drawImage(frame,frame.width*.5-n*.5,0,n,n,0,0,img.width,img.height)
        ports[i].tex.needsUpdate=true
     }
     seeded=true
   }
   if(review){
          const dest=ports[2].tex.image,ctx=dest.getContext('2d')
          const n=review.height
          ctx.drawImage(review,(review.width-n)/2,0,n,n,0,0,dest.width,dest.height)
          ports[2].tex.needsUpdate=true
       }
       let step=TAU/3
   let run=e(t,2.11,3.161)+e(t,4.109,5.113)+1.42*e(t,6.72,11.672)
   root.rotation.set(-.176*e(t,6.76,9.24),-.21*e(t,6.894,10.221),-.029*t)
   for(let i=0;i<3;i++){
      let slot=ports[i],a=-PI*.5+step*(i-run)+.029*t
      slot.disk.position.set(cos(a)*3.364,sin(a)*3.364,0)
      slot.disk.rotation.z=.029*t
      for(let k of slot.blades)k.rotation.z=-.916+.924*(e(t,3.036,3.915)-e(t,7.285,8.93))+.561*e(t,9.56,11.72)
   }
   belt.rim.rotation.z=-run*step*.82
   belt.mobile.rotation.z=-run*step+.029*t
   belt.guide.rotation.z=-PI/2+.029*t-run*step+t*2.32
   glow.position.set(3.2*cos(.48*t),-3.316*sin(t*.56),2.655)
   cool.position.set(4.62*sin(t*.273),3.125*cos(t*.233),2.147)
   return house.shoot(scene,{...motion(move,t),bloom:.218,gain:.92,vig:.654,chroma:1.01})
 }
}
