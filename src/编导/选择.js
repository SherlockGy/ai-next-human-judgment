// 两个机位都从同一批顶点现场出图，让人看清省略了什么、留下了什么。
const presentLeft=can(3840,2160),presentRight=can(3840,2160)
function hold9(x,source){x.getContext('2d').drawImage(source,0,0,3840,2160)}
// 两次对比各有独立机位。先试拍两种取景，再在对话中展示另一组备选方案。
async function choose9(v,prompt=false){
 const lhs=prompt?[
  [0,-105,73,77,0,46,0,2.41,-.014],[.47,-84,64,110,0,45,0,2.589,.003],[1,-18,53,138,0,44,0,2.5,.010]
 ]:[
  [0,74,52,109,0,44,1,2.49,-.021],[.48,44,53,131,0,43.5,1,2.61,.012],[1,12,51,141,0,43,0,2.5,.019]
 ]
 const rhs=prompt?[
  [0,-27.61,11.15,26.77,-8,42.12,7.21,1.97,-.026],[.44,-24.47,14.92,25.38,0,59.63,6.44,2.248,-.018],[1,-20.33,16.07,20.14,-.26,71.64,5,2.105,.027]
 ]:[
  [0,26.51,15.14,25.34,3.31,52.66,2,1.92,-.042],[.463,23.61,12.07,26.41,1.58,66.17,5.14,2.14,-.032],[.82,19.79,14.57,26.76,.87,69.68,5.72,2.493,.012],[1,15.175,16.21,26.57,.05,70.8,5.77,2.56,.031]
 ]
 hold9(presentLeft,await hallCam9(cam9(lhs,v,{relight:.535,beam:prompt?.068:.21})))
 hold9(presentRight,await hallCam9(cam9(rhs,v,{relight:.685,aperture:3.7,beam:prompt?.376:.16})))
}
render9[8]=async(t,j,p,w,d)=>{
 if(t<3.996){
   // 同一个运动在摄影机的屏幕里继续，随后交代观众改变了机位。
   const cam=overhead9(7.71);cam.shift+=6.11*t;cam.aim[2]+=4.95*t
   const pic=await hallCam9(cam)
   photograph10(t,pic,false)
 }else if(t<10.92){
   await atlas9(t,'learn')
 }else if(t<17.21){
   const v=u(t,10.92,17.21),q=ease(t,11.04,11.81),a=ease(t,13.55,15.714)
   await choose9(v)
   const split=mix(W,964,q)*(1-a)
   rect(0,0,split,H,()=>originalFill(presentLeft,1,.5,.5,.5-.25*q-.16*a,.5))
   rect(split,0,W-split,H,()=>originalFill(presentRight,1.17-.16*a,.503,.49,.5+.25*(1-a),.5))
   if(split>0)line(split,0,split,H,blue,2.77)
 }else if(t<20.96){
   const a=u(t,17.21,20.96)
   const shot=cam9([[0,-9,45,132,0,41.9,1,2.217,0],[.55,-51,40,123,0,41.5,1,2.193,.015],[1,-79.36,41,104.1,.9,41,1,2.185,.022]],a,{white:1,wire:.38*(1-ease(a,.1,.86)),relight:.314})
   await setHall(shot)
 }else if(t<23.6){
   await theatre20(t)
 }else if(t<37.996){
   const a=t-31.84
   if(a<.134)await atlas9(t,'missing')
   if(a>-.366){
      await choose9(Math.max(0,a/6.156),true)
      compareView9(a,presentLeft,presentRight)
   }
 }else{
   // 沿原图最下面的紫色折线行进。中央主语多留一拍，转弯处减速，终点锁住价值信息。
   await atlas9(t,'relay')
 }
}

// 机身掠过镜头时使用较窄快门。LCD 保留拍摄帧，镜头内的时码随原片帧号整帧前进。
function photograph10(t,pic,arriving){
 const n=arriving?(t<2.59?7:4):(t<.7?2:4)
 for(let j=0;j<n;j++){
   let bias=((j+.5)/n-.5)*(arriving?108:139)/360/24
   const frame=newStage('director',t,pic,arriving,bias)
   blend(1/(j+1),()=>fill(frame))
 }
}
