// 对话的输入、发送与回看共享一套排版，避免每次手绘时内容不一致。
(()=>{
const chunks=['帮我做一段《环太平洋》里','危险流浪者出击的短片。','从机库走入暴风中的大海。','雨打在装甲上有质感，','最后在海里抱拳，','体现力量感。'];
const prompt=chunks.join(''), ink='#161819',muted='#737678',ui='-apple-system, "Helvetica Neue", "PingFang SC", sans-serif'
window.inputWords10=Object.freeze([...chunks]);
const typed=[.49,2.67,4.98,7.62,9.91,11.54,12.53]
const marks=chunks.flatMap((s,j)=>[...s].map((c,k)=>{
  let t=(k+.36)/(s.length+.08),span=typed[j+1]-typed[j];
  return typed[j]+(span-.074)*(t+.023*Math.sin(4*Math.PI*t))+.057*(rand(k+24*j)-.5)
}))
function rr(x,y,w,h,r,color,edge,width=1){
 g.beginPath();g.roundRect(x,y,w,h,r);
 if(color){g.fillStyle=color;g.fill()}
 if(edge){g.lineWidth=width;g.strokeStyle=edge;g.stroke()}
}
function circle(x,y,r,col){
 g.beginPath();g.arc(x,y,r,0,pi*2);g.fillStyle=col;g.fill()
}
function svg(s,x,y,z=1,col=ink,k=2.5,fill=''){
 g.save();g.translate(x,y);g.scale(z,z);let path=new Path2D(s);g.lineJoin='round';g.lineCap='round';
 if(fill){g.fillStyle=fill;g.fill(path)}
 if(k){g.strokeStyle=col;g.lineWidth=k;g.stroke(path)}g.restore()
}
function shadow(blur,offset,alpha){
 g.shadowColor='rgba(11,27,41,'+alpha+')';g.shadowOffsetY=offset;g.shadowBlur=blur
}
function cursor(x,y,k=1){
 g.save();shadow(4,2,.26);
 svg('M1 1L1 37L10 28 L17 44 L24 41 L17 25 L31 25 Z',x,y,k,'#fff',2.3,'#141516');g.restore()
}
function sumArc(x,y,r,color,start,end){
 g.beginPath();g.arc(x,y,r,start,end);g.lineWidth=3.25;g.strokeStyle=color;g.stroke()
}
// 透过窗沿保留一小圈摄影棚的蓝色环境光。
function horizon(v){
 let a=g.createLinearGradient(0,0,1803,1036);
 for(const [p,c] of [[0,'#08183d'],[.32,'#315dd7'],[.68,'#63c4ed'],[1,'#020e28']])a.addColorStop(p,c)
 paint(a)
 g.save();g.translate(900,399);g.rotate(-.39+v*.064);
 let bands=[[-1050,-372,.93],[-640,462,.73],[855,-627,.56],[696,228,.93]]
 for(const [x,y,z] of bands){
   g.save();g.translate(x+v*167,y-v*28);g.scale(z,z*.4)
   let t=g.createRadialGradient(0,0,0,0,0,1330)
   for(const [k,c] of [[0,'#3248ab00'],[.77,'#5a87fa39'],[.927,'#456ef5b6'],[.983,'#83e1f7db'],[1,'#eefeffec']])t.addColorStop(k,c)
   g.beginPath();g.ellipse(0,0,1330,1330,0,0,pi*2);g.fillStyle=t;g.fill();g.restore()
 }
 g.restore();glow(1610,-112,864,478,'#d0efff',.7)
}
function codexMark(x,y,r){
  g.save();g.translate(x,y);g.scale(r,r)
  svg('M6 28 C-4 27,-4 11,5 9 C10 -3,23 -3,29 7 C42 7,44 26,33 29 Q19 32 6 28Z',-20,-15,1,'#101318',3.15)
  svg('M11 10L16 15L11 20M20 20L27 20',-20,-15,1,'#101318',2.95)
  g.restore()
}
function shell(v,z=1,dy=0,opened=true){
 if(opened)horizon(v);g.translate(960,540+dy);g.scale(z,z);g.translate(-960,-540);
 g.save();shadow(84,37,.23);rr(102,62,1716,956,40,'#fff');g.restore();
 g.save();shadow(11,3,.07);rr(102,62,1716,956,40,'#fdfdfe','#ffffff',2.15);g.restore()
 for(let j=0;j<3;j++)circle(151+j*31,113,9.5,['#ff6159','#ffbe30','#29c940'][j])
 rr(260,98,36,30,6,null,ink,2.55);line(273,99,273,126,ink,2.5);
 svg('M11 3H5Q2 3 2 7V25Q2 29 6 29H24Q28 29 28 25V17 M13 18L14 13L27 0L31 4L18 17Z',332,98,1.05,ink,2.45);
 codexMark(445,113,.96);
 word("Codex",479,114,38,ink,'left',640,ui,-.9);
 svg('M16 0V20 M9 7L16 0L23 7 M5 14V27Q5 30 9 30H23Q27 30 27 27V14',1655,97,1,ink,2.7)
 for(let j=0;j<3;j++)circle(1730+j*12,114,3.4,ink)
}
function mic(x,y){
 rr(x-7,y-20,14,25,7,null,ink,3);
 sumArc(x,y,14,ink,0,pi)
 line(x,y+14,x,y+20,ink,3)
}
function controls(x,y,w,active,press=0){
 let a=x+54;
 g.lineCap='round';line(a-15,y,a+15,y,ink,3.6);line(a,y-15,a,y+15,ink,3.6)
 mic(x+w-143,y)
 const b=x+w-58;
 circle(b,y,34-press*3.1,active?ink:'#eaebec')
 svg("M0 15V-15M-13-2L0-15L13-2",b,y,1-press*.17,active?'#fff':'#a1a1a4',4)
}
function layout(txt,w,px){
 let lines=[''];g.save();g.font='400 '+px+'px '+ui;g.letterSpacing='0px'
 for(let c of txt){
  let s=lines.at(-1)
  if(g.measureText(s+c).width>w && !'。，》'.includes(c))lines.push(c)
  else lines[lines.length-1]+=c
 }
 const len=g.measureText(lines.at(-1)).width;g.restore()
 return {lines,len}
}
function body(lines,x,y,px,advance){
 for(let j=0;j<lines.length;j++)word(lines[j],x,y+advance*j,px,ink,'left',400,ui)
}
function bubble(y,matching=false){
 if(matching){
   rr(562,y,1112,154,37,'#f1f2f3');body(phrases,608,y+35,31.5,42);return y+154
 }
 const px=31.5,box=layout(prompt,1036,px),h=box.lines.length*47+38;
 rr(562,y,1112,h,37,'#f1f2f3');body(box.lines,600,y+43,px,47);
 return y+h
}
// 中文输入法以短语为单位上屏，允许在逗号处预换行，避免把“从机库”截成两行。
const phrases=[chunks[0]+chunks[1],chunks[2]+chunks[3],chunks[4]+chunks[5]]
function entry(t,px=49){
 const n=marks.filter(v=>v<=t).length,txt=prompt.slice(0,n)
 const w=1356,x=960-w/2,m=phrases,lines=[]
 let amount=0
 for(let part of m){if(amount<n)lines.push(part.slice(0,n-amount));amount+=part.length}
 if(!lines.length)lines.push('')
 const box={lines,len:layout(lines.at(-1),w,px).len}
 let size=0,count=0;
 for(let line of m.slice(0,-1)){
   count+=line.length;size+=ease(t,marks[count]-.23,marks[count]+.04)
 }
 const y=498-size*35,k=ease(t,12.885,12.97)-ease(t,12.97,13.09);
 const h=203+size*69;
 let fly=ease(t,12.99,13.47),fade=1-ease(t,12.98,13.17),arrive=+(t>=13.48);
 const rx=mix(x,562,fly),ry=mix(y,215,fly),rw=mix(w,1112,fly),rh=mix(h,154,fly)
 g.save();shadow(28*fade,7*fade,.105*fade);rr(rx,ry,rw,rh,45-8*fly,'#fff','rgba(222,223,225,'+fade+')',1.55);g.restore()
 blend(fly,()=>rr(rx,ry,rw,rh,45-8*fly,'#f1f2f3'))
 blend(fade,()=>{
   word("想做点什么？",965,y-107-88*fly,60,ink,'center',570,ui,-1.12)
   controls(x,y+h-55,w,n,k)
 })
 const ty=ry+mix(60,35,fly)
 if(!n)word('描述一个任务',x+46,ty,px,'#999b9d','left',400,ui);
 blend(1-arrive,()=>body(box.lines,rx+46,ty,mix(px,31.5,fly),mix(69,42,fly)))
 let v=ty+(box.lines.length-1)*69;
 if(t<12.88){
   const a=g.getTransform(),density=f.width/W
   // 转场的竖线沿用最后一个字的实际排版位置，包含横移、缩放和字宽。
   const pos=a.transformPoint({x:x+46+box.len+4.65,y:v+.5})
   window.cursor11={x:pos.x/density,y:pos.y/density,k:a.a/density,n,txt}
   if(!window.paintCursor11)paint('#1d6eeb',n?.98:.84,x+46+box.len+3,v-24,3.3,49)
 }
 let r=ease(t,11.92,12.83);
 blend(ease(t,11.71,12.08)*fade,()=>cursor(mix(1437,x+w-61,r)-50*Math.sin(r*pi),mix(867,y+h-53,r),.95-.115*k))
}
// 把两台摄影机的实时回放留在同一个对话里，问到哪一边，焦点就跟到哪一边。
window.compareView9=(t,left,right)=>{
 // 在图中“AI 主动追问”所在的线上打开对话，问题出现以前先让两个机位重新就位。
 const q=ease(t,-.366,.134)
 if(t>=-.125)window.brightFrame=true
 const show=ease(t,.03,.58),next=ease(t,2.01,2.69),finish=ease(t,4.47,5.52)
 g.save()
 if(q<1){
   blend(ease(t,-.324,-.002),()=>horizon(0))
   const unfold=.264+.736*q
   const w=1642*unfold,h=916*unfold*ease(q,0,.137),x=mix(990,960,q)-w*.5,y=mix(372,540,q)-h*.5
   g.save();shadow(12+q*43,8+q*8,.18)
   rr(x,y,w,h,3+35*unfold,'#fff','#e0ba89',3.2*(1-q))
   g.restore()
   g.globalAlpha*=ease(q,.084,.29)
   g.translate(990-30*q,372+168*q);g.scale(unfold,unfold);g.translate(-960,-540)
 }
 shell(.4*show+.6*next,.957+.046*ease(t,.19,5.5),0,q>=1)
 const focus=next-.067*(1-show)
 let text='你想让观众看清它，还是想让他们觉得，自己就站在它脚下？'
 const count=Math.floor(9*ease(t,.15,1.68)+8*ease(t,1.8,3.56)+(text.length-17)*ease(t,3.41,4.88))
 codexMark(243,264,1.19)
 word(text.slice(0,count),301,265,45,ink,'left',515,ui,.94)
 const photo=(img,q,id,x)=>{
   const y=399-23*q,w=679+21*q,h=w*9/16
   g.save();g.translate(x,y);shadow(27+12*q,10,.084+.061*q)
   rr(-w*.5,0,w,h,23,'#fff');g.restore()
   g.save();g.translate(x,y)
   rr(-w*.5,0,w,h,23);g.clip();g.drawImage(img,-w*.5,0,w,h)
   g.fillStyle='rgba(255,255,255,'+Math.max(0,(1-q)*.26)+')';g.fillRect(-w*.5,0,w,h)
   g.restore()
   if(t>4.91&&id===1)blend(ease(t,4.94,5.52),()=>rr(x-w*.5-6,y-6,w+12,h+12,29,null,'#2b66ec',4.1))
 }
 photo(left,show*(1-next),0,594);photo(right,next,1,1326)
 // 两机位并置时，让输入栏与下方字幕均有独立的阅读位置。
 rr(222,811,1476,94,44,'#fff','#e0e2e4',2)
 controls(222,858,1476,0)
 word('继续说明',326,857,35,'#9b9da1','left',400,ui)
 blend(ease(t,3.72,4.149),()=>cursor(1494-154*finish,819-164*finish,1.21-.22*Math.sin(finish*pi)))
 g.restore()
}
function work(t){
 let y=215
 let below=bubble(y,true)
 let k=ease(t,13.28,13.75)
 blend(k,()=>{
   let q=below+89;
   circle(307,q,13,'#191c1e');
   word('正在搭建场景',345,q,32,muted,'left',400,ui)
   rr(273,830,1374,116,51,'#fff','#dddfe1',2)
   word('继续说明',372,887,34,'#9b9da1','left',400,ui)
   controls(273,888,1374,0);circle(1589,888,34,ink);rr(1578,877,22,22,4,'#fff')
 })
}
window.requestView=t=>{
 const a=ease(t,12.993,13.39);
 window.brightFrame=true;
 g.save();shell(ease(t,.1,12.92),.947+.111*ease(t,.2,11.8)-.073*a,16*(1-ease(t,0,2.35)))
 if(t<13.48)entry(t)
 if(t>=13.48)work(t);g.restore()
}
window.previewStart=4
// 全部 1,344 幅画面均读自用户提供的 4K 视频，单独按帧取样，冷开场与末尾不叠字幕。
window.revealFrame=async function(t){
 const a=ease(t,0,.51),q=ease(t,3.047,3.647),progress=ease(t,1.8,2.91);
 g.imageSmoothingQuality='high'

 const bob=1-ease(t,.36,2.75);
 let w=995+18*(1-bob),x=276,y=407+13*bob,h=w*9/16
 g.save();shell(1,.993,0)
 bubble(157)
 let v=ease(t,.41,.95)
 g.save();g.translate(0,(1-v)*8);
 word('短片已渲染完成',278,353,33,ink,'left',550,ui)
 g.restore();
 g.restore()
 const b=ease(t,2.96,3.055)-ease(t,3.055,3.135)
 let X=mix(x+5,0,q),Y=mix(y-1,0,q),W0=mix(w*.993,1920,q),H0=W0*9/16,cx=X+W0*.5,cy=Y+H0*.5
 g.save();rr(X,Y,W0,H0,26*(1-q));g.clip();g.drawImage(newStage('door',t),X,Y,W0,H0)
 paint('#020507',ease(t,3.871,3.999))
 blend(1-ease(t,3.04,3.39),()=>{
   g.save();g.beginPath();g.rect(X,Y,W0,H0);g.clip();shade(Y,Y+152,'#010810c7','#00091100');g.restore()
   paint('#000812',.21);
   word('危险流浪者 · 出击',X+36,Y+51,31,'#fff','left',520,ui)
   rr(X+W0-114,Y+H0-62,93,43,9,'#000b')
   word('0:56',X+W0-68,Y+H0-40,28,'#fff','center',500,ui)
   circle(cx,cy,57-b*6,'#f9fbfeef')
   svg('M-12-22L23 0L-12 22Z',cx,cy,1-b*.17,ink,3,ink)
   blend(ease(t,1.44,1.94),()=>cursor(mix(1270,cx-1,progress),mix(928,cy,progress)-78*Math.sin(progress*pi),1.07-b*.19))
 })
 g.restore()
 paint('#06121d',1-a);return f
}
})()
