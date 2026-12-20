// 从彩铅分镜走进实景。在纸页和实景间保持屏幕、平台与机位的方向一致。
function leaf9(t){
 const [a,k,x,y,z,roll]=path9([
    [0,0,0,-1.44,-.89,4.47,.246],[1.68,.195,0,-1.19,-.447,4.82,.146],[3.84,.86,0,1.082,.384,5.57,.072],
    [5.31,.971,0,1.44,.746,4.982,.018],[7.3,1,0,1.71,1.14,4.12,-.045],[8.83,1,0,1.23,.88,5.96,-.059],
    [9.47,1,.08,.694,.661,7.72,-.023],[10.5,1,.826,-.205,.034,9.69,.01],[11.28,1,1,-.296,-.16,9.419,.024],
    [12.96,1,1,-.94,-.403,7.16,.035],[15.12,1,1,-1.624,-.822,4.045,-.064]
   ],t)
 const img=getTheater().notebook(t,a,k,x,y,z,roll)
 finish9(img,.017)
 const vignette=g.createRadialGradient(930,473,369,930,473,1260)
 vignette.addColorStop(0,'#241d1900');vignette.addColorStop(1,'#241d194f');paint(vignette)
}
// 同样的路线用于放映厅的观众模式，机甲、栏杆、从背后打进来的体积光都保留相同的空间位置。
const travel9=[
 [0,-37.38,14.44,-3.23,-10.68,16.48,3.14,2.94,0],
 [1.24,-25.16,14.46,1.86,-13.38,14.67,4.71,2.186,-.037],
 [1.82,-18.93,13.57,3.53,-14.64,14.4,5.58,1.916,-.017],
 [2.37,-16.61,14.31,3.69,-14.24,15.51,6.65,1.71,.028],
 [3.21,-16.2,16.59,6.56,-13.56,18.03,9.23,1.51,.043],
 [3.75,-18.716,21.88,15.06,-5.12,31.61,11.05,1.541,.078],
 [4.22,-27.91,42.27,25.24,-4.77,57.95,2.7,1.861,.074],
 [4.79,-34.87,65.37,13.54,-3.15,70.19,2.23,2.054,.02],
 [5.46,-39.35,73.283,-7.85,-3.39,70.12,.71,2.48,-.066],
 [6.11,-33.36,75.06,-32.28,-2.89,70.706,-1.811,2.518,-.073],
 [7.12,-17.28,73.35,-53.41,3.57,72.391,-5.12,2.645,-.031],
 [8.23,4.116,68.16,-61.97,6.18,73.81,-3.12,2.568,.022],
 [9.1,15.46,68.63,-60.24,6.86,74.11,-2.88,2.661,.041]
]
const onRail9=v=>cam9(travel9,v,{time:3.3,beam:1.087,aperture:3.441,rail:.64*(1-ease(v,1.95,3.18)),relight:.61})
const finale9=[
 [0,-56,32,135,0,47,-3,2.416,.027],[1.08,-53.61,25,99,0,56,2,2.139,.017],
 [2.61,-37,20,57,0,66.36,5,2.34,-.028],[4.75,-21.37,23.411,48.872,-.71,70.28,3.59,2.44,-.008],[7.15,-12.417,26.741,44.151,0,71.978,5.29,2.588,.013]
]
const finalCamera9=v=>cam9(finale9,v,{beam:.807,relight:.536,aperture:4.5})
render9[9]=async(t,j,p,w,d)=>{
 if(t<15.03){
    await makeBoards10()
    leaf9(t)
 }else if(t<18.69){
    await atlas9(t,'turn')
 }else if(t<21.85){
    const a=u(t,18.69,21.85)
    const frame=await hallCam9(takeOver10(a))
    photograph10(t-18.69,frame,true)
    cutFlare(t,21.85,blue,.16)
 }else if(t<30.79){
    const v=t-21.85
    await cameraMotion9(onRail9,v,v>1.63&&v<5.71?6:3,126)
    cutFlare(t,21.85,blue,.16)
 }else if(t<37.83){
    const orbit=[[0,56,91,-77,0,67,1,2.426,-.079],[1.68,80,84,-31,0,58,2,2.075,-.051],[3.41,104,69,27,0,45,2,2.001,-.018],[5.46,78.54,46,99.73,0,43,2,2.27,.014],[7.1,39.13,37.04,123.12,0,42.89,2,2.335,.031]]
    await cameraMotion9(v=>cam9(orbit,v,{beam:.83,relight:.454}),t-30.79,2)
 }else if(t<51.61){
    await atlas9(t,'will')
 }else if(t<56.41){
    await controlDemo9(t-51.61)
 }else if(t<63.43){
    await atlas9(t,'value')
 }else{
    const q=t-63.43
    await cameraMotion9(finalCamera9,q,3,156)
    cutFlare(q,.014,blue,.803)
 }
}

// 观众切换表面显示。预告里的三种材质在放映厅都能真正切换。
async function controlDemo9(t){
 const a=ease(t,.74,1.16),b=ease(t,2.34,2.76),v=ease(t,.48,3.73)
 const k=cam9([[0,-29.51,65,24,-6,72.515,2,2.698,-.061],[1.28,-17,72,33,-6,73.62,5,2.897,-.043],[2.56,-.37,80.21,30.16,-2,77.62,5.27,2.50,.014],[3.48,11.12,83,28,0,79.37,6,2.563,.03],[4.81,19.4,81,19.4,1.24,81.44,3,3.015,.009]],t,{wire:a-b,white:1-a,relight:.43,beam:0})
 await setHall(k)
 showPicker9(t)
}
function showPicker9(t){
 let k=ease(t,0,.271)-ease(t,4.02,4.55)
 blend(k,()=>{
  const choice=t<.84?1:t<2.42?2:0
  const label=['金属','白模','线框'],color='#eef6ff'
  function capsule(x,y,w,h,r,tint,edge){
   g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=tint;g.fill()
   if(edge){g.strokeStyle=edge;g.lineWidth=1.8;g.stroke()}
  }
  g.save();g.translate(95,102-20*(1-k))
  g.shadowBlur=21;g.shadowOffsetY=4;g.shadowColor='#03071033'
  capsule(0,0,484,91,46,'#081324b8','#cbdfff44')
  g.shadowColor='#0000'
  for(let [i,wording]of label.entries()){
    let x=11+i*154
    if(choice===i)capsule(x,10,154,71,36,color)
    word(wording,x+77,46,35,choice===i?'#182636':color,'center',560,titleFace,1)
  }
  const [x,y]=path9([[0,278,132],[.66,407,55],[.91,408,52],[1.37,397,64],[2.25,108,56],[2.65,108,55],[4.3,224,146]],t)
  const down=Math.max(0,1-Math.min(Math.abs(t-.83),Math.abs(t-2.39))/.105)
  g.translate(x,y);g.scale(1-.183*down,1-.183*down)
  g.shadowColor='#04071277';g.shadowBlur=8;g.shadowOffsetY=2
  let pointer=new Path2D('M1 1L1 41L11 31 L18 48 L26 44 L18 28 L34 28 Z')
  g.lineJoin='round';g.fillStyle='#061424';g.strokeStyle='#fff';g.lineWidth=2.8;g.fill(pointer);g.stroke(pointer)
  g.restore()
 })
}


// 六幅不同的镜头手绘稿，底图在进入场景时逐幅拍摄，互不共用。
async function makeBoards10(){
 if(window.notebook10)return
 const views=[
  [-28,8.23,23.01,-7.11,8.178,18.87,2.65,.053],
  [-20.95,79.25,22.6,-3.16,80.92,5.71,3.51,-.048],
  [33.14,85.16,22.74,14.74,78.39,2.41,3.33,.082],
  [42.84,50.88,48.6,5.83,59.17,1.76,2.48,-.024],
  [-18.03,12.91,21.56,0,50.63,2.13,1.9,.021],
  [8.24,65.22,29.56,-2.17,71.97,6.71,2.73,.052]
 ]
 const pages=[]
 for(const [i,v] of views.entries()){
   const pic=await hallCam9(cam9([[0,...v]],0,{beam:i===2?.92:0,relight:.63,aperture:1.78}))
   const proof=can(1920,1080)
   proof.src='sketch-'+i
   proof.getContext('2d').drawImage(pic,0,0,1920,1080)
   pages.push(proof)
 }
 window.notebook10=pages
}
// 抵达屏幕时沿摄影棚的真实入口继续向前，最后一帧锁定同一组内外参。
function takeOver10(a){
 const cam=onRail9(0),d=1-a
 cam.eye[0]-=17.3*d
 cam.eye[1]+=d*5.53
 cam.eye[2]-=6.79*d
 cam.aim[1]+=d*2.87
 cam.lens-=d*.31
 return cam
}
