// 程序记录的姿态和银幕上的姿态共用索引。只显露出错时刻，略去测量推导。
function checkFrame(tested,frame){
 const r=tested?contactData.final:contactData.trial
 return r.samples[Math.max(0,Math.min(255,Math.round((frame-744)*4)))]
}
function pinHand(img,j,k,text,color,sgn){
 if(k<.001)return
 const [x,y]=img.project(img.point(j)),x1=x+sgn*155,y1=y-125,tx=x1+sgn*108
 blend(k,()=>{
  g.save();g.shadowColor='#030611';g.shadowBlur=9
  line(x,y,x1,y1,color,2.6);line(x1,y1,tx,y1,color,2.6)
  g.beginPath();g.arc(x,y,12,0,2*pi);g.lineWidth=2.35;g.strokeStyle=color;g.stroke()
  word(text,tx+sgn*16,y1,49,cream,sgn<0?'right':'left',600,titleFace,2.9)
  g.restore()
 })
}
function shutterLine(frame,t,opacity,ok=false){
 if(opacity<.001)return
 const stop=contactData.trial.stop
 const bad=!ok&&frame>=stop
 const col=ok?mint:bad?'#ff995d':blue
 blend(opacity,()=>{
  // 测量刻度与摄影棚在同一曝光下显示，不单独压暗画面下部。
  const x=960
  g.save();g.translate(0,23)
  for(let g=-19;g<=19;g++){
    const f=Math.floor(frame)+g,pos=x+(f-frame)*37,sw=f%4==0?30:13
    const strong=ok||f<stop
    let hue=ok?mint:strong?'#cee2ff':'#ff925b'
    if(f>=744&&f<=807){
      let q=.71*(1-smooth(clamp(Math.abs(g)/20)))
      blend(q,()=>line(pos,841,pos,841-sw,hue,2.85))
    }
  }
  line(x,849,x,797,col,4.3)
  g.restore()
  g.save();g.shadowBlur=12;g.shadowColor="#000"
  const grad=g.createLinearGradient(0,0,771,0)
  grad.addColorStop(0,"#020918de");grad.addColorStop(1,"#02102300");paint(grad)
  word('第',106,161,43,cream,'left',510,titleFace)
  word(String(Math.floor(frame)).padStart(3,'0'),164,157,91,col,'left',610,techFace,1)
  word('帧',334,161,43,cream,'left',510,titleFace)
  g.restore()
  if(t>2.54&&!ok){
    let k=ease(t,2.54,3.02)
    blend(k,()=>{
      word('首次滑开',110,271,50,col,'left',540,titleFace,3.6)
      g.lineWidth=2.5;g.strokeStyle=col
      line(113,220,353,220,col,2.1)
    })
  }
 })
}
function toolResult(frame,t=0,pass=false){
 const a=checkFrame(pass,frame)
 return {mode:'palm',inspection:2,second:t,frame:a.frame,slip:a.slip,tint:.891,shade:.73,wet:.42,yaw:.587-.573*ease(t,0,2.47),pitch:.068+.21*ease(t,1.3,5.2),distance:17.62+1.4*ease(t,.3,1.75),focus:[-3.56,24.736,77.663]}
}
render9[4]=async(t,i,p,w,d)=>{
 if(t<w[1]){
   let cam=cam9([[0,-4,31,94,-3.7,25.75,77,3.05,.14],[2.81,-16,29,85,-3.6,25,77,2.24,.03],[4.36,-16.5,27.1,75,-1,25,77,2.02,.037],[6.8,-6.9,29.5,62.1,-3.6,25.5,77.88,2.12,-.06]],t)
   const h=await lens({mode:'world',inspection:0,second:t,frameOffset:.351*(1-ease(t,3.915,6.514)),frame:744+14*p,eye:cam.eye,focus:cam.aim,focal:cam.lens*(.84+.157*ease(t,3.915,6.514)),shade:.789,wet:.6,tint:.73*ease(t,3.9,6.2),wire:.174*(1-ease(t,.133,1.58))})
   fill(h.canvas)
   if(t<4.81){
      codeExposure(contactLines,u(t,0,3.7),1,7,{x:94,y:246,alpha:ease(t,0,.56)-ease(t,2.822,3.288),sz:25.8})
      codeExposure(contactLines,u(t,2.92,4.47),9,4,{x:98,y:299,alpha:ease(t,3.31,3.7)-ease(t,4.36,4.79),sz:27.4})
   }
   cutFlare(t,.09,honey,.39)
 }else if(t<11.3){
   const a=t-w[1]
   const cam=cam9([[0,-33.016,33.015,67.221,-14.631,29.581,67.1,2.735],[1.454,-33.528,34.33,77.441,-16.822,27.41,69.298,3.085],[2.278,-25.661,30.464,87.849,-16.329,24.513,74.346,2.487],[3.105,-14.561,30.241,94.813,-8.874,24.161,77.267,2.717],[4.61,-6.135,33.028,94.553,-3.523,25.471,77.734,3.067]],a)
   let h=await lens({mode:'body',island:2,inspection:1,second:a,eye:cam.eye,focus:cam.aim,focal:cam.lens,frame:742.87+8.31*ease(a,.148,1.943)+15.56*ease(a,1.953,4.602),shade:.362,wet:0,wire:.231*(1-ease(a,.095,1.174)),tint:.688*ease(a,2.381,4.094)})
   fill(h.canvas)
   cutFlare(t,6.736,blue,.26)
 }else if(t<21.19){
   let v=t-11.3,b=ease(v,.24,2.26),align=ease(v,5.43,7.38)
   const yaw=path9([[0,-1.17,.47,15.61],[2.36,-.466,.099,16.62],[4.28,-.122,-.15,16.28],[6.82,.85,-.207,19.72],[9.95,.58,.073,17.64]],v)
   const h=await lens({mode:'world',inspection:1-ease(v,.062,1.67),second:v,frame:744+50*u(v,0,5.53)*(1-ease(v,5.92,9.891)),tint:.35+.549*b,wire:.212*(1-ease(v,0,1.68)),shade:.776,wet:.32,yaw:yaw[0],pitch:yaw[1],distance:yaw[2],palm:align,scan:ease(v,1.593,3.601),focus:[-3.56,24.736,77.663]})
   fill(h.canvas)
   const s=ease(v,2.26,2.869)-ease(v,5.83,6.409)
   pinHand(h,10,s,'右掌',blue,-1);pinHand(h,11,s,'左拳',honey,1)
   if(v<1.04)cutFlare(v,.04,blue,.21)
 }else if(t<26.36){
   const v=t-21.19,stop=contactData.trial.stop
   const frame=path9([[0,744],[.31,749],[1.17,760],[1.65,766],[2.02,767],[2.769,stop],[5.271,stop]],v)[0]
   const spec=toolResult(frame,v)
   spec.yaw+=.016*v
   const shot=await lens(spec)
   let z=1+.18*ease(v,3.57,5.4)
   fill(shot.canvas,z,.5,.428)
   shutterLine(frame,v,ease(v,.48,.924)-ease(v,4.67,5.11))
   cutFlare(v,2.69,honey,.277)
 }else if(t<31.0){
   const v=t-26.36,frame=744+63.5*ease(v,.343,2.28)
   if(v<2.421){
     const spec=toolResult(frame,v,true)
     spec.scan=ease(v,.03,1.68)
     spec.wire=.262*(1-ease(v,.232,1.317))
     fill((await lens(spec)).canvas)
     shutterLine(frame,v,ease(v,.39,.837),true)
   }else{
     const q=u(v,2.42,4.66)
     fill(await handStudy({mode:'palm',frame:771+32*q,inspection:2,second:5+q,shade:.841,tint:.656-.523*q,yaw:-.367+1.479*q,pitch:.779-.631*q,distance:15.417+4.275*q,focal:2.945,focus:[-3.612,25.188,77.46]}))
     cutFlare(v,2.42,mint,.44)
     const badge=ease(v,2.48,2.897)-ease(v,4.16,4.59)
     blend(badge,()=>{g.shadowColor='#030918';g.shadowBlur=12;word('接触稳定',133,168,58,mint,'left',590,titleFace,4)})
   }
 }else{
    await exam10(t-31)
 }
}
