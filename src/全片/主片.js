// 满幅镜头限制边界，避免在近景变焦时露出画幅外的黑色区域。
const originalFill=fill
fill=function(s,z=1,cx=.5,cy=.5,ax=.5,ay=.5){
 if(z>=1){cx=Math.max(ax/z,Math.min(1-(1-ax)/z,cx));cy=Math.max(ay/z,Math.min(1-(1-ay)/z,cy))}
 originalFill(s,z,cx,cy,ax,ay)
}
// 每段开头定位真实配音时刻，同步驱动动画、字幕与声音。
const fullPaper=t=>atlasAll.contentWindow.atTime(t)
const origPaper=paper;paper=fullPaper;

// 场景布光独立于字幕，保留镜头原有的亮度。
const titleFace='"Helvetica Neue","PingFang SC","Hiragino Sans GB",sans-serif'
const techFace='"Avenir Next Condensed","DIN Alternate","Helvetica Neue",sans-serif'
const codeFont='Menlo,Monaco,"PingFang SC",monospace'
const nights='#041023',honey='#ffc077',mint='#8fefea'
const layer9=can(3840,2160),lx=layer9.getContext('2d')
lx.scale(2,2)
const render9={}
const softMix=(a,b,v)=>a.map((x,j)=>mix(x,b[j],v))
// 相邻镜头沿位置、观察点与视角同步插值，关键帧处保持位移速度连续，减少停住再起步。
function path9(shots,t){
 if(t<=shots[0][0])return shots[0].slice(1)
 if(t>=shots.at(-1)[0])return shots.at(-1).slice(1)
 let i=shots.findLastIndex(k=>t>=k[0]),a=shots[i],b=shots[i+1],v=u(t,a[0],b[0]),l=b[0]-a[0]
 const slope=(j,k)=>(shots[j+1][k]-shots[j][k])/(shots[j+1][0]-shots[j][0])
 function tangent(j,k){
   if(j===0)return .689*slope(0,k)
   if(j===shots.length-1)return .72*slope(j-1,k)
   let m=slope(j-1,k),n=slope(j,k)
   return m*n>0?2*m*n/(m+n):0
 }
 return a.slice(1).map((x,j)=>mix(x,b[j+1],smooth(v))+l*v*(1-v)*((1-v)*tangent(i,j+1)-v*tangent(i+1,j+1)))
}
function cam9(keys,t,more={}){
 let v=path9(keys,t)
 return {eye:v.slice(0,3),aim:v.slice(3,6),lens:v[6],roll:v[7]||0,focus:v[8]||undefined,time:t,...more}
}
const lighting={noAir273:can(),base440:can(),coat440:can()}
const startup=loaded
function low9(x=0.94){
 const a=g.createLinearGradient(0,0,1150,0)
 a.addColorStop(0,"#010712de");a.addColorStop(.57,"#0311259e");a.addColorStop(1,"#02112600");paint(a,x)
}
function shaft9(x,y,hue=blue,a=.4){
 over(()=>{glow(x,y,474,58,hue,a*.48);glow(x,y,601,3.2,hue,a*.53);glow(x,y,76,42,hue,a*.71)})
}
function swipe9(v,fn,direction=1){
 if(v<.001)return
 if(v>.999)return fn()
 const x=mix(-309,2211,v);
 g.save();g.beginPath();g.moveTo(-50,0);g.lineTo(x+164*direction,0);g.lineTo(x-164*direction,1080);g.lineTo(-50,1080);g.closePath();g.clip();fn();g.restore()
 let grad=g.createLinearGradient(x+164*direction,0,x-164*direction,1080);
 grad.addColorStop(0,'#589be800');grad.addColorStop(.38,'#a6e4ff');grad.addColorStop(.6,'#bfefff');grad.addColorStop(1,'#69c2ff19')
 g.save();g.shadowColor='#6fceff';g.shadowBlur=23;line(x+164*direction,0,x-164*direction,1080,grad,3.3);g.restore()
}
function cutFlare(t,at,color='#cde6ff',scale=.47){
 const q=(t-at)*10;
 if(Math.abs(q)>3.7)return
 over(()=>{glow(911+q*345,494,1460,819,color,scale*Math.exp(-q*q))})
}
function track9(text,x,y,size,progress,amount=1,color=cream,spacing=1,align='left'){
 if(progress<=0||amount<=0)return
 g.save();g.font='600 '+size+'px '+titleFace;
 let w=[...text].map(ch=>g.measureText(ch).width+spacing)
 let full=w.reduce((a,b)=>a+b,0);
 if(align==='center')x-=full*.5;
 rect(0,y-size*.71,1920,size*1.37,()=>{
  let off=0;
  for(let [i,c]of[...text].entries()){
    let v=ease(progress,.48*i/text.length,.47+.52*i/text.length)
    blend(v*amount,()=>word(c,x+off,y+(1-v)*size*.63,size,color,'left',570,titleFace))
    off+=w[i]
  }
 })
 g.restore()
}
// 台词在场景绘制结束后统一合成，提取无字底片时可显式关闭。
window.screenShot=async(n,t)=>{
 await startup
 g.save();g.imageSmoothingEnabled=true;g.imageSmoothingQuality="high";g.globalAlpha=1;paint('#040916')
 window.brightFrame=false
 const s=stories[n-1]
 try{
   if(n===6)return t<4?await revealFrame(t):await referenceFrame(Math.round((t-4)*24))
   else{
      const {words:w,d}=s
      const j=Math.max(0,Math.min(w.length-2,w.findLastIndex(v=>v<=t))),p=u(t,w[j],w[j+1])
      g.save()
      await render9[n](t,j,p,w,d,s)
      g.restore()
      if(!window.hideVoc)window.caption21(s,t,g,f.width/W)
      if(n===9)paint('#04070a',ease(t,69.21,70.01))
   }
 }finally{g.restore();window.hideVoc=false}
 return f
}
