'use strict';
// 统一画幅。水、灯、相机和渲染帧均由主时间轴显式驱动。
const W=1920,H=1080,g=f.getContext("2d",{alpha:false}),pi=Math.PI,blue="#bde9ff",cream="#f5f8f8",gold="#ffc77c",ink="#0b1e2d";
const clamp=x=>Math.min(1,Math.max(0,x)),u=(t,a,b)=>clamp((t-a)/(b-a)),smooth=x=>x*x*(3-2*x),ease=(t,a,b)=>smooth(u(t,a,b)),mix=(x,y,t)=>x+(y-x)*t;
g.scale(2,2);
const can=(w=W,h=H)=>{let e=document.createElement('canvas');e.width=w;e.height=h;return e};
const strip=can(500,300),plate=can(3840,2160),studio=can(3840,2160),wet=window.createRainStage(plate),relight=window.createLightRig(studio);
// 参考画面来自本次搭建的测试物件，和短片没有共享帧。
const jaeger=can(),mask=can(),boot=can()
const loaded=Promise.all([ready,document.fonts.ready])
const rain=(time,light=1,water=1)=>{wet(time,light,water);return plate};
const rig=(time,light)=>{relight(time,light);return studio};
function paint(color,alpha=1,x=0,y=0,w=W,h=H){g.save();g.globalAlpha*=clamp(alpha);g.fillStyle=color;g.fillRect(x,y,w,h);g.restore()}
function blend(a,draw){if(a<=.0001)return;g.save();g.globalAlpha*=clamp(a);draw();g.restore()}
function rect(x,y,w,h,draw){g.save();g.beginPath();g.rect(x,y,w,h);g.clip();draw();g.restore()}
function over(draw){g.save();g.globalCompositeOperation="screen";draw();g.restore()}
function fill(src,scale=1,cx=.5,cy=.5,ax=.5,ay=.5){g.drawImage(src,(ax-scale*cx)*W,(ay-scale*cy)*H,scale*W,scale*H)}
function line(x,y,a,b,color,k=1){g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.lineWidth=k;g.strokeStyle=color;g.stroke()}
function word(s,x,y,px,color=cream,align="center",weight=500,face='"PingFang SC","Hiragino Sans GB",sans-serif',track=0){
 g.save();g.font=weight+' '+px+'px '+face;g.fillStyle=color;g.textBaseline='middle';g.textAlign=align;g.letterSpacing=track+'px';g.fillText(s,x,y);g.restore();
}
function shade(y,b,top,bottom,amount=1){let q=g.createLinearGradient(0,y,0,b);q.addColorStop(0,top);q.addColorStop(1,bottom);paint(q,amount)}
function glow(x,y,r,w,color,a){g.save();g.translate(x,y);g.scale(r,w);let q=g.createRadialGradient(0,0,0,0,0,1);q.addColorStop(0,color);q.addColorStop(1,color+'00');paint(q,a,-1,-1,2,2);g.restore()}
function tag(s,x,y,k=1){
 blend(k,()=>{g.save();g.shadowColor='#031020';g.shadowBlur=15;word(s,x,y,32,cream,'left',500,undefined,3);g.restore();line(x,y+38,x+38,y+38,gold,3)})
}
function rand(n){let x=43421.331*Math.sin(n*73.351+38.43);return x-Math.floor(x)}
// 每条近景雨丝有自己的相位、速度和景深。
function rainAir(t,amount=1){
 g.save();g.globalCompositeOperation="screen";
 for(let i=0;i<485;i++){let r=rand(i+100),q=rand(i+1300),z=rand(60+i),v=(t*(.64+2.3*q)+r)%1,y=v*1400-180,x=z*2290-340+v*522,a=11+q*q*94;
 g.globalAlpha=clamp(amount*(.032+.17*rand(i+18))*(.7+.3*q));line(x,y,x+.365*a,y+a,'#aacde0',.65+2*q*q*q)}
 g.restore()
}
// 实拍构图中的肩甲，利用已知轮廓限制光斑；高亮带取自同帧试拍。
function shoulder(t,open,zoom,px,py,high=.94){
 g.save();let feed=rain(5+(.13*t),1,1);
 g.scale(W/1152*zoom,H/648*zoom);g.translate(576/zoom-px,324/zoom-py);
 g.drawImage(jaeger,0,0,1152,648);
 g.save();
 g.beginPath();g.moveTo(211,118);g.bezierCurveTo(226,96,372,145,458,183);g.lineTo(435,225);g.bezierCurveTo(301,206,333,256,211,250);g.bezierCurveTo(201,226,204,161,211,118);g.clip();
 g.globalCompositeOperation='screen';g.translate(333,184);g.rotate(.115);
 g.globalAlpha=.59+.2*open;const shining=strip.getContext("2d");shining.clearRect(0,0,500,300);shining.drawImage(feed,730,442,2120,1286,0,0,500,300);
 shining.save();shining.globalCompositeOperation="destination-in";shining.translate(243,154);shining.scale(237,34+92*open);const grad=shining.createRadialGradient(0,0,0,0,0,1);grad.addColorStop(0,"white");grad.addColorStop(.48,"#fffe");grad.addColorStop(1,"#fff0");shining.fillStyle=grad;shining.fillRect(-9,-9,18,18);shining.restore();
 g.drawImage(strip,-163,-74,318,146);
 glow(0,6,137,1+39*open,"#7ed3ff",open*.83);glow(4,4,113,2+24*open,"#f0fdff",open*.79);
 g.restore();
 over(()=>{glow(332,185,177,86,"#78cbff",open*.37);glow(330,187,205,2.9+open*7,"#abefff",open*.20);glow(607,166,81,48,"#ffb54c",.28+.18*(1-open));glow(611,168,150,5,'#e79752',.11)});
 g.restore();rainAir(t*.34,.53);
}
function tile(src,v,reverse=false){
 // 分块输出与实际渲染的图像对齐。
 const nx=16,ny=9;
 for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){
 let h=ease(v,.61*(i+j*.49)/(nx+ny*.5)+.13*rand(i*87+j),.61*(i+j*.49)/(nx+ny*.5)+.13*rand(i*87+j)+.23);
 if(reverse)h=1-h;
 if(h>.001)blend(h,()=>{g.drawImage(src,i*src.width/nx,j*src.height/ny,src.width/nx,src.height/ny,i*120,j*120,120,120);if(h<1)paint('#aeebff',.2*(1-h),i*120,j*120,120,120)})
 }
}
function paper(t){return atlasAll.contentWindow.atTime(t)}

// 在暗房里沿镜头轴看多张底片，三维透视沿横轴逐片投影。
const cut=can(3840,2160),cg=cut.getContext("2d"),hero=can(),hg=hero.getContext("2d"),series=can(),sg=series.getContext('2d');
function stock(s,x,y,w,h,bend,amount,legend=''){
 if(amount<.005||w<1)return;
 let k=h/w,N=96;
 blend(amount,()=>{
  for(let i=0;i<N;i++){
    let a=i/N-.5,b=(i+1)/N-.5;
    const z=1/(1+a*bend),z2=1/(1+b*bend),xx=x+a*w*z,xx2=x+b*w*z2;
    g.drawImage(s,(a+.5)*s.width,0,s.width/N,s.height,xx,y-h*z*.5,xx2-xx+.8,h*z)
  }
  let left=x-w*.5/(1-.5*bend),right=x+w*.5/(1+.5*bend);
  line(left,y-h*.5/(1-.5*bend),right,y-h*.5/(1+.5*bend),'#bddeef96',1.5);
  line(left,y+h*.5/(1-.5*bend),right,y+h*.5/(1+.5*bend),'#81aabe88',1.5);
  if(legend){
   g.save();g.translate(left,y-h*.5/(1-.5*bend));g.transform(1,k*bend*.5,0,1,0,0);
   word(legend,0,-38,30,cream,"left",500,undefined,3);g.restore()
  }
 })
}
function floor(t){
 let b=g.createLinearGradient(0,0,0,1080);b.addColorStop(0,"#0b1c29");b.addColorStop(.49,"#24495b");b.addColorStop(.6,'#102532');b.addColorStop(1,"#02080e");paint(b);
 glow(960+400*Math.sin(.46*t),400,880,380,"#76b7da",.4);
}
function typeCut(s,photo,x,y,size,spacing){
 cg.setTransform(2,0,0,2,0,0);cg.clearRect(0,0,W,H);cg.save();cg.fillStyle="#fff";cg.font='900 '+size+'px "PingFang SC",sans-serif';cg.textBaseline="middle";cg.textAlign="center";cg.letterSpacing=spacing+'px';cg.lineWidth=size*.021;cg.strokeText(s,x,y);cg.fillText(s,x,y);cg.globalCompositeOperation="source-in";cg.drawImage(photo,0,0,W,H);cg.restore();g.drawImage(cut,0,0,W,H)
}
// 在成片中用同一片材料和同一台相机对照明暗两版。
function split(t,phase){
 let branch=ease(phase,0,1),d=1.14+.14*ease(t,12,17.9),pos=W*(.5-.56*branch),cy=.486,photo=3.1+.43*(t-13);
 let b=ease(t,12.20,13.5),zi=mix(d,1.52,branch);
 if(branch<1)rect(0,0,pos,H,()=>fill(rain(photo,1,0),zi,.446,cy,mix(.50,.25,b),.5));
 rect(pos,0,W-pos,H,()=>fill(rain(photo,1),zi,.446,cy,mix(.5,.75,b)-.25*branch,.5));
 line(pos,0,pos,H,'#e4f7ff',2);rainAir(t*.53,.5);
}
function sensor(t,h,srcimg,scale=1){
 // 银幕上方保留素材原始长宽比。
 let p=ease(t,h,h+1);
 fill(srcimg,scale+.05*p);
}
function setWords(q,alpha,yy,photo){
 blend(alpha,()=>{g.save();g.translate(960,yy);g.scale(q,q);g.translate(-960,-yy);
 word("一台蓝色机甲，站在暴雨里。",960,yy,72,cream,"center",500,undefined,10);
 g.restore()})
}
function rails(t,turn=0){
 const a=turn===0?ease(t,37.45,40.15):ease(t,79.32,80.55);
 const exit=turn===0?ease(t,47.9,49.97):ease(t,83.85,85.44);
 const delay=turn===0?t-38:t-79;
 const first=turn===0?ease(t,41.3,46.96):ease(t,80.42,82.95);
 let camera=mix(931,888,first)-exit*213;
 const v=turn===0?.44:0;
 floor(t);
 let rs=turn===0?.45+.44*delay:5;
 let back=rain(rs,turn===0?1:0);
 blend(.28,()=>fill(back,1.38+.03*v*delay));paint("#05151e",.34);
 if(turn===0){
  const y=mix(527,173,ease(t,43.57,44.92));
  const sz=mix(117,48,ease(t,43.57,44.92));
  const spread=mix(0,1,ease(t,40.0,42.3));
  const fade=ease(t,39.57,40.35)*(1-exit);
  // 先让“湿”这个字带着水的细节，占满银幕，再让字落回画面上。
  blend(1-ease(t,38.94,40),()=>{typeCut("水痕",back,960,456,447+48*a,32);word("原生多模态",960,800,54,cream,'center',400,undefined,14);over(()=>glow(1030,544,600,88,"#acceff",.25))});
  blend(fade,()=>{if(spread<1){word("水痕",960,510-355*spread,92-22*spread,cream,"center",500,undefined,9)}});
  const into=ease(t,39.9,41.6);
  let s0=ease(t,41.45,43.4);
  const high=ease(t,45.66,46.66)-ease(t,46.9,47.7);
  const w=1255*into-485*s0+29*high;
  let y0=570-13*high;
  stock(back,camera-356*s0,y0,w,w*9/16,.22*s0,into*(1-exit),'');
  g.save();g.globalAlpha=s0*(1-ease(t,47.84,48.28));
  word("参考图",camera-356*s0-386,235,32,gold,"left",500,undefined,5);g.restore();
  const pos=ease(t,42.94,44.06)-exit;
  blend(pos,()=>word("雨打在装甲上有质感",960,115,58,cream,"center",500,undefined,6));
  const other=rain(rs,0);
  const wid=mix(767,1920,exit),newX=mix(camera+490,960,exit);
  const newY=mix(568,540,exit);
  stock(other,newX+190*(1-s0),newY,wid,wid*9/16,-.22*(1-exit),s0);
  blend(s0*(1-ease(t,47.84,48.28)),()=>word("试拍",newX-351,234,32,blue,"left",500,undefined,4));
 }else{
  const far=rain(5,0);let right=ease(t,82.12,82.46);
  let a0=ease(t,79.14,80.35);
  stock(far,300-100*exit,503,511,287,.38,.96*a0*(1-exit));
  stock(rain(3.25,1),1592+100*exit,503,507,285,-.4,.96*a0*(1-exit));
  const near=rain(5,1);let w=mix(1920,1012,a0-exit);
  stock(near,960,531,w,w*9/16,0,1);
  blend(a0*(1-exit),()=>{word("首版",203,278,32,cream,'center',500,undefined,6);
   word("新图",960,187,34,gold,'center',500,undefined,6);
   word("参考图",1708,278,32,cream,'center',500,undefined,6);
   blend(1-clamp(right*2),()=>word("雨打在装甲上有质感",960,853,42,cream,'center',500,undefined,4));
   blend(clamp(2*right-1),()=>word("灯位　　光束宽度　　试渲染",960,853,39,blue,'center',500,undefined,3))})
 }
}
function coding(t){
 let d=u(t,114.15,117.9);
 fill(boot,1.25+.14*d,.52,.48);
 let v=g.createLinearGradient(0,0,1780,0);v.addColorStop(0,'#08111b');v.addColorStop(.44,'#08111bf9');v.addColorStop(1,'#08111b00');paint(v);
 g.save();g.translate(95,310-236*d);g.transform(1,-.04,0,1,0,0);
 for(let [idx,s] of rainSource.entries()){
  let y=idx*44-112,x=0;
  for(let part of s.split(/(float[0-9]?|return|sun|struct|key|\.\d+|coreLight|gloss)/g)){
    let col=/^(float|struct|return)/.test(part)?'#66b6ca':/^(key|sun|coreLight|gloss)/.test(part)?'#f8c57b':/^\./.test(part)?'#dda38d':'#bbd6e0';
    word(part,x,y,25,col,'left',400,'Menlo,monospace');x+=part.length*15.06
  }
 }
 g.restore();
 shade(0,232,"#06111bc2","#06111b00")
}
