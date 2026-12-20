// 测试场次全程独立于片中成片。
const take1=render9[1]
render9[1]=async(t,j,p,w,d,s)=>{
 if(t<4.625)return opening11(t)
 if(Math.round(t*24)>=140&&Math.round(t*24)<=248)return oceanInsert11(t)
 return take1(t,j,p,w,d,s)
}

const take2=render9[2]
render9[2]=async(t,j,p,w,d,s)=>{
 if(t<6.877){fill(newStage('hinge',t));return}
 if(t>=27.53&&t<33.58){fill(newStage("fog",t-27.53));return}
 if(t>=44.81&&t<50.17){
  let v=t-44.81
  fill(newStage("fog",v,1))
  if(v>1.387)codeExposure(mistLines,(v-1.387)/3.447,7,7,{x:126,y:279,sz:26,alpha:ease(v,1.387,2.25)-ease(v,4.639,5.358)})
  return
 }
 if(t>=33.58&&t<40){fill(newStage("layers",t-33.58));return}
 if(t>=40&&t<44.81){await codeArm10(t-40);return}
 if(t>=50.17){
  const z=t-50.17
  if(z<1.45)fill(newStage('fog',5.36,1),1+.071*z)
  tileRows10(rain(.697+.529*z,.974),ease(z,-.069,1.418),21)
  return
 }
 return take2(t,j,p,w,d,s)
}

// 同一个姿态按几何、法线和最终光照分别渲染。出片时是分块求值的顺序，扫线后面有真实结果。
function tileRows10(src,a,n=16){
 const b=g
 b.save();b.beginPath()
 const cw=W/n,ch=H/Math.round(n*.5625)
 for(let j=0;j<Math.ceil(H/ch);j++)for(let i=0;i<n;i++){
   const score=(i+.4*j+Math.sin(j*9+i*1.8)*1.14)/(n+.4*Math.ceil(H/ch))
   if(a>=1||a>score+.027)b.rect(i*cw-.13,j*ch-.13,cw+.26,ch+.26)
 }
 b.clip();b.drawImage(src,0,0,W,H)
 b.restore()
}
async function codeArm10(t){
 const v=ease(t,.22,4.765)
 const cam=cam9([[0,-27.3,29.7,102.1,-26.995,26.43,70.46,2.663,0],[2.39,-40.4,34.475,90.57,-24.34,26.2,71.136,2.109,0],[4.838,-41.912,31.148,76.607,-16.71,26.694,69.186,2.07,0]],t)
 const h=await lens({mode:'body',island:1,stageColor:[.023,.061,.106],frame:724+19.75*v,eye:cam.eye,focus:cam.aim,focal:cam.lens,wire:.87*(1-ease(t,.447,2.462)),shade:.836,night:1})
 fill(h.canvas)
 const a=ease(t,.12,.927)-ease(t,3.668,4.769)
 blend(a,()=>{
   const chain=[6,8,10].map(i=>h.project(h.point(i)))
   for(let i=1;i<3;i++){
     let p0=chain[i-1],p1=chain[i]
     line(p0[0],p0[1],p1[0],p1[1],'#012c53c3',12)
     line(p0[0],p0[1],p1[0],p1[1],'#85f0ff',3.8)
   }
   g.save()
   for(let [i,[x,y]] of chain.entries()){
      g.strokeStyle='#efffff';g.lineWidth=3.38
      g.fillStyle=i===1?'#eb8b2f':'#0b748f'
      g.beginPath();g.arc(x,y,i===1?15:10,0,pi*2);g.fill();g.stroke()
      if(i===1){
       g.strokeStyle=honey
       let phi=Math.atan2(chain[0][1]-y,chain[0][0]-x)
       g.beginPath();g.arc(x,y,60,phi,Math.atan2(chain[2][1]-y,chain[2][0]-x),false);g.stroke()
      }
   }
   g.restore()
 })
 let rows=[jointLines[0],jointLines[1],jointLines[2],"    for(int j=0; j<2; ++j){",...jointLines.slice(8,11).map(x=>"        "+x),"    }","    return b;","}"]
 codeExposure(rows,t/4.27,0,10,{alpha:ease(t,.047,.54)-ease(t,3.49,4.717),x:128,y:265,sz:26})
}

// 为转台两侧冲印不同曝光的参照图，测试时不使用任何成片画面。
let prints10
window.labPrints10=()=>{
 if(prints10)return prints10
 const print=(src,x=.5,y=.5,zoom=1)=>{
   let c=can(f.width>2100?1920:1152,f.width>2100?1080:648),p=c.getContext('2d')
   p.imageSmoothingQuality='high'
   p.drawImage(src,(.5-zoom*x)*c.width,(.5-zoom*y)*c.height,zoom*c.width,zoom*c.height)
   return c
 }
 prints10=[
  print(rain(14.873,.231,1),.678,.421,2.614),print(rain(10.226,1,1),.751,.496,2.898),
  print(newStage('layers',1.932),.411,.388,1.58),print(newStage('drop',2.948),.407,.533,1.68),
  print(newStage('fog',3.39),.625,.459,1.674),print(rain(13.73,.338,0),.287,.651,1.998),
  print(newStage('library',2.244),.363,.487,1.27),print(rain(9.182,.053,1),.304,.483,1.963)
 ]
 return prints10
}

const keysBench10=[
 [[0,-18.331,32.72,72.392,-14.429,31.963,67.518,3.981],[.984,-20.574,32.571,74.162,-13.563,31.52,65.683,4.918],[2.619,-24.865,34.62,83.819,-8.873,34.291,62.392,4.09],[5.32,-16.213,35.89,82.608,-7.684,34.428,62.258,3.841],[8.965,-9.234,35.72,83.697,-5.641,34.87,61.432,4.124]],
 [[0,3.242,36.151,87.981,-6.313,34.158,63.674,4.467],[2.56,2.129,34.431,78.197,-2.741,34.976,63.784,3.177],[5.25,.814,34.573,68.468,-.164,35.372,62.697,2.783]]
]
async function studyLight10(cam,key,level=1){
 return await lens({mode:'body',frame:724,island:3,eye:cam.eye,focus:cam.aim,focal:cam.lens,labKey:key,shade:.947,wet:.673,night:1,labLevel:level,stageColor:[.023,.044,.087]})
}
async function lightingTest10(t,a){
 const cam=cam9(keysBench10[a],a?t:t*(.469+.531*ease(t,2.179,4.768))),key=a?ease(t,.813,3.08):ease(t,7.053,8.928)
 const data=await studyLight10(cam,key,1.17)
 fill(data.canvas)
 glowGrade(data.canvas,.183)
 if(!a&&t<1.14)blend(1-ease(t,.013,1.068),()=>fill(rain(5,1),2.217-1.088*t,.531,.515))
}

// 将同一位置的宽光束、窄光束结果夹在实物光阑的两侧。
let feedbackPrints10
async function feedback10(t){
 if(!feedbackPrints10){
    feedbackPrints10=[]
    for(let change of [0,1]){
       const result=await studyLight10({eye:[-26.22,33.69,82.553],aim:[-7.41,33.682,63.822],lens:2.531},change,1.068)
       const pic=can(2304,1296)
       pic.getContext('2d').drawImage(result.canvas,0,0,pic.width,pic.height)
       feedbackPrints10.push(pic)
    }
 }
 let right=null
      if(t>=3.011&&t<6.55){
        right=(await studyLight10({eye:[-26.22,33.69,82.553],aim:[-7.41,33.682,63.822],lens:2.531},ease(t,4.822,6.148),1.068)).canvas
      }
      fill(newStage('feedback',t,feedbackPrints10,right))
 const rows=[
  [.092,2.326,'模型判断','肩甲过亮'],
  [2.356,4.715,'工具执行','收窄光束'],
  [4.768,7.382,'自主验收','面镜醒目　水痕清晰']
 ]
 for(let [a,b,head,info] of rows){
   const alpha=ease(t,a,a+.415)-ease(t,b-.279,b)
   if(alpha>.001){
     low9(alpha*.918)
     track9(head,119,433,86,alpha,1,cream,.73)
     track9(info,123,561,49,alpha,1,honey,4.31)
   }
 }
 phaseLetter9(ease(t,7.345,8.722),'Loop','反馈循环',honey,171)
}

async function exam10(t){
 let plate
 if(t>=3.123&&t<10.135){
   const h=await lens({mode:'palm',inspection:2,second:t,frame:744+63.5*ease(t,3.419,10.62),shade:.674,tint:.706,wet:.21,yaw:-.865+.147*(t-3.137),pitch:.382-.081*(t-3.12),distance:19.671,focal:2.421,focus:[-3.54,25.38,77.27]})
   plate=h.canvas
 }
 fill(newStage('monitor',t,plate,contactData))

}

let printsDesk10
function desk10(t,part){
 if(!printsDesk10){
   printsDesk10=[1,2].map(i=>{
     const q=can(1920,1080)
     q.getContext("2d").drawImage(newStage('layers',2.361,i),0,0,1920,1080)
     return q
   })
 }
 fill(newStage('files',t,part,...printsDesk10,contactData.trial,inputWords10))
}
