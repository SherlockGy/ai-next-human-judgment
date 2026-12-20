// 让同一份分镜在阅读需求、误以为已经完成拆分、再决定先试哪一段的三个时刻重现。
(()=>{
 const original=render9[1]
 // 制作时钟单独延展，原始摄像机仍沿已确认的轨道行进。字幕永远读取实时时钟。
 function studioTime(seconds){
   const rail=[[0,0],[41.666666667,41.666666667],[46.413,44.974],[52.202,49.351],
     [54.298,51.106],[55.571,52.591],[58.043,54.043],[78.875,74.875],
     [83.22,77.22],[92.698,86.698],[101.625,90.625],[108,96]]
   const j=rail.findIndex(x=>x[0]>=seconds)
   if(j<=0)return seconds
   const [a,x]=rail[j-1],[b,y]=rail[j]
   return x+(seconds-a)/(b-a)*(y-x)
 }
 const apertureFeed=can(f.width,f.height),through=apertureFeed.getContext('2d')
 window.assemblyShot=async t=>{
   through.drawImage(newStage('editor7',t),0,0)
   return apertureFeed
 }
 // 胶片急转、试样从眼前退到桌面时缩短曝光。终点与字幕保持原生清晰。
 function pull7(kind,t,mode){
   let spans=kind==='toy7'?[[33.13,33.8],[51.151,52.532]]:[[16.01,16.961],[18.165,19.244],[20.179,20.78],[21.385,21.978],[22.456,23.175],[23.963,24.743],[66.895,68.439],[90.083,90.625]]
   const speed=Math.max(0,...spans.map(([a,b])=>ease(t,a,a+.103)-ease(t,b-.112,b)))
   let count=speed>.67?5:speed>.17?3:1
   for(let j=0;j<count;j++){
     const shot=newStage(kind,t+.0049*speed*((j+.5)/count-.5),mode)
     g.save()
     g.globalAlpha=1/(j+1)
     fill(shot)
     g.restore()
   }
 }
 render9[1]=async(real,...rest)=>{
   const t=studioTime(real)
   window.brightFrame=false
   // 提示词结束后，正文的字始终在镜头曝光完毕后单独合成。
   if(t>=13.52&&!window.fistPrint7){
      const bit=await handStudy({mode:'body',island:2,frame:747,distance:18.24,yaw:.041,pitch:.039,focal:2.58,wire:.72,shade:.21,focus:[-3.46,25.45,78],night:1})
      window.fistPrint7=can(1920,1080)
      fistPrint7.getContext('2d').drawImage(bit,0,0,1920,1080)
   }
   if(t<14.73)return original(t,...rest)
   if(t<25.5){
      pull7('editor7',t)
   }else if(t<36.125){
      pull7('toy7',t,false)
      window.brightFrame=t>33.65
   }else if(t<41.667){
      pull7('editor7',t)
   }else if(t<54.042){
      pull7('toy7',t,true)
      window.brightFrame=t>52.12
   }else if(t<60.0){
      const k=ease(t,53.98,60.3)
      wet(1.426+(t-54.04)*.61,.038,.248,[2.64-1.011*k,-.225+.335*k,.065-.116*k,-.931+.33*k],.4-.154*k)
      fill(plate)
      rainAir(t*.737,.65+3.511*ease(t,54.64,56.85))
   }else if(t<65.625){
      const d=ease(t,60.0,65.625)
      const h=await lens({mode:'body',frame:724+18.7*d,wire:.12+.74*ease(t,62.1,63.277),shade:.63,night:.96,distance:36.62-d*8.45,focal:2.601,focus:[-4.56,29.36,66.81],yaw:-.79+.62*d,pitch:.04-.19*d})
      fill(h.canvas)
      aim7(h,t)
   }else if(t<69.042){
      pull7('editor7',t)
   }else if(t<74.875){
      fill(newStage('glass7',t))
   }else if(t<77.22){
      fill(newStage('drawings9',real-78.875)); window.brightFrame=false
   }else if(t<86.698){
      await trial7(t)
   }else if(t<90.625){
      fill(newStage('editor7',real))
   }else{
      fill(newStage('etch7',t-90.625))
      g.drawImage(titlePrint(t-40),0,0,W,H)
      cutFlare(t,90.625,honey,.32)
   }
   if(window.drawSource7)window.drawSource7(t)
 }
})()
