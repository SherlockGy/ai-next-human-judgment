import {T,sin,cos,PI,TAU,floor,min,max,lerp,e,group,mesh,block,cyl,tor,mat,flat,put,sleeve,bar,tube,profile,label,chromeSet,merge,skyDome,room,vector,motion,cameraPoint} from './器材.js'
// 一套工作在固定内齿圈中的行星减速器。每个齿轮的相位由齿数和载架角度直接计算。
function gear(p,m,r,teeth,depth,bore,off=0,internal=false){
 const ring=[]
 const unit=.0599
 for(let i=0;i<teeth;i++){
   for(const [d,h] of [[-.5,-1.13],[-.318,-1.13],[-.276,-.81],[-.218,.18],[-.095,.877],[.095,.877],[.218,.18],[.276,-.81],[.318,-1.13]]){
     const a=(i+d)*TAU/teeth,local=r+(internal?-1:1)*unit*h
     ring.push([cos(a)*local,sin(a)*local])
   }
 }
 const shape=new T.Shape()
 const outline=internal?new T.Path():shape
 ring.forEach(([x,y],i)=>i?outline.lineTo(x,y):outline.moveTo(x,y))
 outline.closePath()
 if(internal){shape.absarc(0,0,bore,0,TAU);shape.holes.push(outline)}
 else {
  const hole=new T.Path();hole.absarc(0,0,bore,0,TAU,true);shape.holes.push(hole)
 }
 const b=.0047
 const geo=new T.ExtrudeGeometry(shape,{depth:depth-b*2,bevelSegments:2,bevelEnabled:true,bevelThickness:b,bevelSize:b,curveSegments:56})
 const g=mesh(p,geo,m,0,0,-depth*.5+b);g.rotation.z=off;return g
}
function bolts(p,M,num,r,z,size=.059,turn=0,inside=true){
 const lot=group(p)
 for(let j=0;j<num;j++){
  const a=turn+j*TAU/num,x=r*cos(a),y=r*sin(a)
  cyl(lot,M.carbon,x,y,z,size*1.38,.012,'z',32)
  cyl(lot,M.steel,x,y,z+.014,size,.024,'z',24)
  if(inside)cyl(lot,M.ink,x,y,z+.027,size*.542,.004,'z',6).rotation.z=a
 }
 merge(lot)
 return lot
}
function markings(p,M,r,z,n=120){
 let grid=group(p)
 for(let k=0;k<n;k++){
   const a=k*TAU/n,h=k%10==0?.078:k%5==0?.052:.024
   block(grid,k%15===0?M.warm:M.steel,(r+h*.5)*cos(a),(r+h*.5)*sin(a),z,h,k%5===0?.016:.008,.003).rotation.z=a
 }
 merge(grid)
}
export function driveModel(scene,M){
 const root=group(scene)
 const caseBlue=mat(0x11324f,.865,.332),gun=mat(0x1b2937,.834,.312),silver=mat(0x7e919f,.966,.31),copper=mat(0xd47432,.844,.247)
 const fixed=group(root),carrier=group(root),crown=group(root),sun=group(root),back=group(root),mount=group(root),hub=group(root)
 // 材料接缝有实际台阶。内圈半径比齿顶大，轴承沿轴线滑出。
 gear(fixed,gun,1.56,52,.445,1.704,PI/52,true)
 sleeve(fixed,M.steel,0,0,0,1.711,1.778,.536,.015)
 sleeve(fixed,caseBlue,0,0,-.015,1.782,2.209,.841,.062,160)
 sleeve(fixed,M.carbon,0,0,.431,1.868,2.077,.046,.005)
 sleeve(fixed,M.brass,0,0,.439,1.808,1.857,.029,.01)
 bolts(fixed,M,24,1.964,.461,.055,PI/24)
 tor(fixed,M.titanium,0,0,.393,2.119,.022)
 tor(fixed,M.ink,0,0,-.431,2.161,.022)
 for(let i=0;i<48;i++){
    const a=i*TAU/48
    const q=group(fixed,2.165*cos(a),2.165*sin(a),-.092);q.rotation.z=a
    block(q,i%4?gun:caseBlue,.096,0,0,.19,.198,.602,.035,2)
    for(let j=0;j<4;j++)block(q,i%12===0?copper:silver,.203,0,-.221+.127*j,.046,.185,.04,.006,1)
 }
 for(let k=0;k<6;k++){
   const a=(k+.5)*TAU/6
   const q=group(fixed,2.247*cos(a),2.247*sin(a),-.039);q.rotation.z=a
   block(q,caseBlue,.042,0,0,.429,.472,.914,.087,3)
   const hi=k===4?M.oxide:gun
   block(q,hi,.039,0,.461,.302,.348,.031,.013,2)
   cyl(q,M.steel,.046,0,.491,.096,.061,'z',8)
   cyl(q,M.carbon,.046,0,.525,.054,.009,'z',6)
 }
 // 太阳轮二十齿，行星轮十六齿，内齿圈五十二齿。三个行星等距排布。
 gear(sun,M.brass,.60,20,.414,.281)
 sleeve(sun,gun,0,0,.157,.158,.273,.351,.014)
 cyl(sun,M.steel,0,0,.139,.153,.582,'z',24)
 cyl(sun,M.ink,0,0,.448,.104,.061,'z',8)
 tor(sun,M.brass,0,0,.335,.224,.012)
 const planets=[]
 for(let j=0;j<3;j++){
   const a=j*TAU/3,x=1.08*cos(a),y=1.08*sin(a)
   const gearset=group(carrier,x,y,0)
   gear(gearset,M.steel,.48,16,.411,.263,PI/16)
   sleeve(gearset,gun,0,0,.0,.189,.259,.501,.011)
   cyl(gearset,silver,0,0,.073,.181,.491,'z')
   cyl(gearset,gun,0,0,.322,.103,.008,'z',6)
   for(let k=0;k<8;k++){
       let q=k*TAU/8
       cyl(gearset,M.ink,.337*cos(q),.337*sin(q),.206,.042,.007,'z',16)
   }
   merge(gearset);planets.push(gearset)
 }
 sleeve(mount,M.ink,0,0,0,.291,1.507,.127,.022)
 sleeve(mount,M.steel,0,0,.077,.374,1.48,.026,.005)
 tor(mount,M.brass,0,0,.103,1.265,.027)
 // 前部刻度盘、输出轴和端盖分属独立部件。
 sleeve(crown,gun,0,0,0,1.44,1.792,.173,.024)
 sleeve(crown,silver,0,0,.087,1.413,1.581,.067,.015)
 sleeve(crown,caseBlue,0,0,.108,1.588,1.78,.047,.012)
 tor(crown,copper,0,0,.136,1.724,.016)
 markings(crown,M,1.598,.136,144)
 bolts(crown,M,16,1.493,.123,.038)
 const lip=group(hub)
 sleeve(lip,caseBlue,0,0,0,.456,1.363,.219,.044,144)
 sleeve(lip,M.titanium,0,0,.114,1.229,1.334,.031,.007)
 sleeve(lip,gun,0,0,.132,.581,1.119,.132,.022)
 sleeve(lip,M.steel,0,0,.148,.461,.56,.136,.011)
 sleeve(lip,M.brass,0,0,.169,.38,.456,.132,.009)
 sleeve(lip,M.carbon,0,0,.163,.189,.375,.19,.011)
 bolts(lip,M,9,.879,.21,.069)
 for(let i=0;i<36;i++){
    let a=(i+.5)*TAU/36
    block(lip,M.titanium,1.163*cos(a),1.163*sin(a),.137,.066,.074,.04,.005,1).rotation.z=a
 }
 merge(lip)
 // 电机绕组、磁钢以及散热肋。铜材质在逆光中出现红色边缘。
 sleeve(back,M.ink,0,0,-.377,.433,2.057,1.331,.036)
 for(let j=0;j<9;j++)sleeve(back,j===6?M.brass:gun,0,0,-.928+j*.131,1.997,2.132,.064,.021,96)
 sleeve(back,caseBlue,0,0,-1.166,.455,2.281,.231,.044)
 sleeve(back,M.steel,0,0,-1.327,.391,1.873,.111,.013)
 for(let i=0;i<30;i++){
    let a=i*TAU/30
    let item=group(back,1.574*cos(a),1.574*sin(a),.418);item.rotation.z=a
    block(item,gun,0,0,0,.694,.231,.444,.046,2)
    for(let j=0;j<5;j++)block(item,copper,-.238+j*.11,0,.02,.083,.269,.521,.039,2)
 }
 sleeve(back,silver,0,0,.317,.537,1.161,.117,.013)
 sleeve(back,gun,0,0,.486,.38,.512,.629,.026)
 cyl(back,M.titanium,0,0,.376,.186,1.489)
 for(const o of [back,mount,crown,fixed,sun])merge(o)
 return {root,fixed,carrier,crown,sun,back,mount,hub,
  set(theta,x=0,cap=0){
    const carrierAngle=theta*20/(20+52)
    sun.rotation.z=theta
    carrier.rotation.z=carrierAngle
    planets.forEach((p,i)=>p.rotation.z=i*TAU/3-(theta-carrierAngle)*20/16)
    hub.rotation.z=carrierAngle
    crown.position.z=.613+x*1.391
    mount.position.z=-.364-x*.94
    back.position.z=-1.657-2.77*x
    hub.position.z=.656+2.665*x
    hub.visible=cap>.0001
    if(cap>0)hub.position.z+=(1-cap)*4.22
  }}
}
export function drive(house){
 const {scene,root,main,fill,rim,tools}=room(house,'night',{ibl:.951,dir:[-6,8,7],key:3.71,rim:4.8,fill:1.45,radius:4.85})
 const model=driveModel(root,tools)
 skyDome(scene,['#000611','#132e47','#020714'],.631)
 const neon=put(scene,new T.PointLight(0xff9032,13,10),3.7,-2.4,2.2)
 const strip=put(scene,new T.PointLight(0x96dfff,20,13),-3.4,1.2,3.1)
 const gearClose=[
   [0,1.62,.75,3.6,.596,.202,0,32.91,.192,3.595,24],
   [1.12,.54,1.03,5.18,.353,.19,.1,36.6,-.042,5.175,19],
   [2.57,-2.18,2.39,8.23,-.433,.19,-.16,36.34,-.17,8.814,16],
   [4.02,-5.8,3.35,9.05,-.71,.086,-.59,35.78,-.263,10.761,12]
 ]
 const driveOpen=[
   [0,-9.78,1.35,5.29,0,0,-.246,32.45,-.237,10.286,15],
   [1.65,-10.77,-1.04,3.394,0,-.097,-.66,32.32,.144,10.485,18],
   [3.03,-8.57,-2.374,1.3,0,-.166,-1.661,32.61,.2,8.152,23],
   [4.69,-4.552,-.608,-.222,-.47,.089,-2.355,37.57,.011,3.733,28]
 ]
 return (k,phase=0,probe=false)=>{
    let t=k,s=0,a=0,b=0,view
    model.root.rotation.set(0,0,0)
    if(phase===0){
      s=e(k,.97,3.97);a=1.471*t+.176*t*t
      model.root.rotation.y=.117*t
      view=motion(gearClose,t)
    }else if(phase===1){
      s=1;a=8.74+t*1.39
      model.root.rotation.z=-.247;view=motion(driveOpen,k)
    }else if(phase===2){
      a=1.34*t;s=1-.94*e(k,.55,2.856)
      view=motion([[0,9.48,4.77,6.77,-.32,.21,-1.517,30.17,-.161,11.4,9],[1.09,7.94,2.86,8.34,-.64,.12,-.81,31.98,-.036,10.9,12],[2.14,2.1,-1.633,9.23,-.821,.244,-.253,33,.145,9.45,12],[3.66,-2.13,-1.34,6.96,-.17,.11,.12,35,.201,7.29,9]],k)
    }else if(phase===3){
      a=1.441+1.458*k;s=.07
      view=motion([[0,-3,.581,6.71,-.128,.1,0,33,-.043,6.871,18],[1.86,-1.324,.66,5.219,-.585,.31,.114,30,-.114,5.022,19],[3.26,-.177,.122,4.521,-.381,.124,.06,32,.021,4.336,21]],k)
    }else{
      a=2.117+.69*t;s=.018+.365*e(t,0,5.38)
      model.root.rotation.x=-.112;model.root.rotation.z=-.339
      view=motion([[0,6.137,4.85,3.57,-1.336,.65,1.763,32.69,-.209,7.75,14.21],[2,5.164,1.9,5.32,-1.379,.21,1.35,32.54,-.074,7.45,16.9],[5.45,2.333,-1.18,7.411,-1.89,-.18,.689,33.912,.063,7.475,14.67]],k)
    }
    model.set(a,s,b)
    neon.position.set(3.56*cos(t*.72),-2.57,1.5+1.96*sin(k*.7))
    strip.position.set(-3.409,cos(t*.81)*2.56,3.19)
    main.position.x=-4.21+sin(t*.77)*2.33
    const canvas=house.shoot(scene,{...view,gain:.885,bloom:.229,vig:.82})
    if(probe)return {canvas,angle:a,centres:model.carrier.children.map(p=>cameraPoint(house.cam,p.localToWorld(vector(0,0,.33)).toArray()))}
    return canvas
 }
}
