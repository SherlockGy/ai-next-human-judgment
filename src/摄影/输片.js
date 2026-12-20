import {T,put,group,mesh,block,cyl,bar,tor,sleeve,mat,flat,merge,room,motion,imageMap,vector,PI,TAU,cos,sin,e,lerp,r,rand,max,pow} from './器材.js'
const baseTex=(w,h)=>imageMap(w,h,(g,w,h)=>{g.fillStyle='#061526';g.fillRect(0,0,w,h)})
// 胶片平放在导轨内。相机走位时保留相片边框自身厚度、连接孔和铜触点的视差。
function cartridge(p,M,tex,number){
 let tray=group(p),body=group(tray)
 block(body,M.ink,0,0,0,4.26,2.736,.128,.093,2)
 block(body,M.titanium,0,0,.072,4.178,2.637,.061,.029,2)
 block(body,M.carbon,0,0,.108,4.09,2.51,.037,.016)
 const image=mesh(body,new T.PlaneGeometry(3.876,2.18),flat(0xffffff,1.179,{map:tex}),0,.001,.129)
 for(let i of [-1,1]){
   for(let j=0;j<17;j++){
     const x=-1.806+j*.224
     if(i<0&&j>13)continue
     block(body,(i===1&&j<=number)?M.brass:M.titanium,x,i*1.169,.132,.114,.087,.018,.009,1)
     block(body,M.ink,x,i*1.169,.142,.085,.06,.008,.003,1)
   }
   for(let y of [-1.17,1.17]){
     cyl(body,M.steel,i*1.985,y,.14,.047,.027,'z',12)
     cyl(body,M.ink,i*1.985,y,.159,.023,.013,'z',6)
   }
   block(body,M.brass,0,i*1.105,.136,3.886,.014,.009)
 }
 for(let i=0;i<=number;i++)block(body,M.orange,1.833-.107*i,-1.174,.136,.059,.062,.016)
 merge(body)
 return tray
}
function toolsPicture(){
 return imageMap(1920,1080,(g,w,h)=>{
   let grd=g.createLinearGradient(0,0,w,h)
   grd.addColorStop(0,'#1d4257');grd.addColorStop(1,'#071122')
   g.fillStyle=grd;g.fillRect(0,0,w,h)
   g.strokeStyle='#d4f4ff22';g.lineWidth=1.8
   for(let i=0;i<45;i++){g.beginPath();g.moveTo(52*i,0);g.lineTo(52*i,h);g.stroke();g.beginPath();g.moveTo(0,52*i);g.lineTo(w,52*i);g.stroke()}
   g.font='550 96px "PingFang SC"';g.fillStyle='#ecfaff';g.fillText('试渲染',107,198)
   for(let i=0;i<2;i++){
     let x0=428+841*i,y0=581
     g.lineCap='round'
     for(let j=0;j<=48;j++){
       let a=PI*.828+1.341*PI*j/48
       let inset=j%6===0?185:208
       g.strokeStyle=j<(i===1?20:34)?'#a4e4ff':'#708da8';g.lineWidth=j%6===0?9:4
       g.beginPath();g.moveTo(x0+238*cos(a),y0+238*sin(a));g.lineTo(x0+inset*cos(a),y0+inset*sin(a));g.stroke()
     }
     let t=i?4.274:5.596
     g.strokeStyle='#ffac48';g.lineWidth=17.5;g.beginPath();g.moveTo(x0,y0);g.lineTo(x0+164*cos(t),y0+164*sin(t));g.stroke()
     g.fillStyle='#edf6fc';g.font='530 85px "PingFang SC"';g.textAlign='center'
     g.fillText(i?'光束宽度':'灯位',x0,948)
   }
 })
}
function requestPicture(){
 return imageMap(1920,1080,(g,w,h)=>{
   let grd=g.createLinearGradient(0,0,w,h)
   grd.addColorStop(0,'#ecf8ff');grd.addColorStop(1,'#bfd5df')
   g.fillStyle=grd;g.fillRect(0,0,w,h)
   g.fillStyle='#68849c';g.font='500 62px "PingFang SC"';g.fillText("拍摄要求",143,168)
   g.fillStyle='#ffcc69';g.fillRect(128,618,908,154)
   g.font='630 138px "PingFang SC"';g.fillStyle='#092034'
   g.fillText('雨打在装甲上',131,528);g.fillText('要有质感。',131,762)
 })
}
// 大光圈读片头，线性导轨上可以沿着横向步进。独立的面光带照亮相片边框。
function reader(root,M){
 let mover=group(root),hub=group(mover)
 for(let side of [-1,1]){
   block(hub,M.titanium,0,side*1.761,.353,1.336,.609,.687,.097)
   block(hub,M.gun,0,side*1.761,.654,1.123,.516,.417,.057)
   for(let x of [-.382,.382])cyl(hub,M.steel,x,side*1.774,.869,.065,.05,'z',8)
   block(hub,M.brass,0,side*1.496,.639,.581,.041,.122)
   block(hub,M.carbon,0,side*1.391,1.029,.483,.427,1.238,.085)
   block(hub,M.ink,0,side*1.304,1.513,.531,.715,.439,.107)
   for(let x of [-.12,0,.12])block(hub,M.titanium,x,side*1.394,1.733,.046,.419,.027)
 }
 for(let [i,z,ir,or,d] of [[0,1.719,.712,1.076,.376],[1,1.49,.676,1.113,.132],[2,1.195,.699,1.024,.471],[3,.919,.714,.901,.174],[4,.742,.68,.946,.183],[5,.583,.689,.853,.161]]){
    sleeve(hub,[M.ink,M.steel,M.gun,M.titanium,M.carbon,M.ink][i],0,0,z,ir,or,d,.023)
 }
 for(let i=0;i<68;i++){
    let a=i*TAU/68
    block(hub,i%5?M.ink:M.steel,1.023*cos(a),1.023*sin(a),1.19,.049,.053,.269,.004,1).rotation.z=a
    if(i%4===0){
       cyl(hub,M.steel,.994*cos(a),.994*sin(a),1.917,.042,.034,'z',12)
       cyl(hub,M.ink,.994*cos(a),.994*sin(a),1.936,.021,.009,'z',6)
    }
 }
 sleeve(hub,M.brass,0,0,1.915,.799,.854,.027,.012)
 sleeve(hub,M.emitter,0,0,1.937,.737,.761,.019,.005)
 for(let z of [.615,.82,1.563])tor(hub,M.emitter,0,0,z,.679,.012)
 const glass=mat(0x054565,.84,.086,{transparent:true,opacity:.194,depthWrite:false})
 mesh(mover,new T.SphereGeometry(.698,64,32),glass,0,0,1.633).scale.z=.481
 merge(hub);return mover
}
export function harness(house){
 const {scene,root,tools:M,main}=room(house,'night',{key:2.664,rim:3.3,ibl:.873,dir:[-8.7,9.6,14.86],map:2048,radius:9.6})
 const work=group(root),machine=group(root)
 const test=baseTex(house.width,house.height),reference=baseTex(1920,1080)
 const pictures=[reference,test,requestPicture(),toolsPicture()]
 const cassettes=pictures.map((frame,i)=>cartridge(work,M,frame,i))
 for(let i of [-1,1]){
   block(machine,M.ink,0,i*1.799,-.22,26,.911,.524,.106,2)
   block(machine,M.carbon,0,i*1.8,-.107,24,.65,.328,.079,2)
   block(machine,M.brass,0,i*1.356,-.018,25,.035,.129)
   cyl(machine,M.steel,0,i*1.662,.024,.098,24,'x',24)
   cyl(machine,M.titanium,0,i*1.939,.02,.098,24,'x',24)
   block(machine,M.emitter,0,i*2.193,-.037,26,.011,.015)
   block(machine,M.titanium,0,i*2.278,-.06,26,.074,.096)
   for(let j=0;j<48;j++){
     let x=-12+j*.503
     block(machine,M.steel,x,i*2.086,.039,.013,j%4?.076:.124,.035)
     if(j%4===0)block(machine,j%8?M.orange:M.warm,x,i*2.37,-.043,.84,.047,.061)
   }
 }
 for(let j=-13;j<=13;j++){
    block(machine,M.ink,j*1.046,.0,-.483,.589,5.291,.47,.038,1)
    block(machine,M.gun,j*1.046,0,-.189,.241,2.74,.343,.047)
 }
 for(let i=0;i<5;i++){
   block(machine,M.carbon,0,0,-.837-.337*i,25.339,7.992+i*1.42,.299,.073,1)
   block(machine,i%2===0?M.gun:M.ink,0,0,-.672-.337*i,25.21,7.926+i*1.42,.058)
 }
 merge(machine)
 const head=reader(root,M)
 const light=put(root,new T.PointLight(0x6addff,8.6,5.926),0,0,1.387)
 const lamp=put(scene,new T.PointLight(0xffa14f,23.91,9.169),2.16,4.391,2.746)
 const hero=[
  [0,-2.467,-2.461,2.575,-.546,.029,1.194,38.528,.236,3.05,19],
  [1.43,-3.231,-3.453,4.936,-1.292,-.224,1.125,41.481,.121,5.736,15],
  [3.398,-2.652,-4.456,6.624,-2.228,-.02,.862,39.047,.072,7.15,16]
 ]
 const pack=[
  [0,0,0,3.289,0,0,.13,34.79,0,3.161,13],
  [1.036,.183,-.866,5.015,.01,.06,.08,37.84,.018,5.011,13],
  [2.145,1.346,-2.41,6.41,.948,.122,.247,36.76,.026,6.912,12],
  [3.3,2.036,-2.5,7.542,1.109,.057,.218,36.46,-.034,9.143,8],
  [4.106,1.083,-3.217,8.01,.772,.014,.179,36.81,.031,8.441,12],
  [4.994,-1.093,-3.923,11.243,-.564,.013,.12,41.86,.036,11.52,6],
  [5.488,.2,-.867,6.358,.082,-.073,.14,33.342,.011,6.201,10],
  [6.066,.0,0,2.298,0,0,.13,19.261,0,2.14,7]
 ]
 let labelMode=-1
 return (t,shot,src,other)=>{
    if(shot!==labelMode){
      for(let [paper,data] of [[test,src],[reference,other]]){
         const g=paper.image.getContext('2d')
         g.imageSmoothingQuality='high';g.drawImage(data,0,0,g.canvas.width,g.canvas.height);paper.needsUpdate=true
      }
      labelMode=shot
    }
    const v=e(t,.119,2.019)
    if(shot===0){
      work.position.x=0
      cassettes.forEach((c,i)=>{c.position.set((i-1)*4.427+.64*(1-v),0,.079);c.visible=i<=2})
      head.position.x=-.807+.623*v
    }else{
      const arrive=e(t,.57,1.907)
      cassettes.forEach((c,i)=>{
         c.visible=true
         const inGap=i===1?0:1.512*(1-arrive)
         c.position.set([2,0,1,3][i]*4.426+inGap,0,0)
      })
      work.position.x=path9([[0,0],[.717,-.17],[1.607,-3.624],[2.47,-7.416],[3.679,-12.18],[4.03,-12.44],[4.918,-7.199],[5.691,0],[6.14,0]],t)[0]
      head.position.x=-8.617+8.617*e(t,4.141,5.604)
    }
    light.position.x=head.position.x
    light.intensity=(3.778+1.859*cos(7.319*t))*(shot?1-e(t,5.415,5.976):1)
    lamp.position.x=-1.41+1.83*t
    return house.shoot(scene,{...motion(shot===0?hero:pack,t),bloom:.192,gain:.941,vig:.691,chroma:1.096})
 }
}
