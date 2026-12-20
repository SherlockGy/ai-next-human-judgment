// 逐幅调度摄影棚提取轮廓、排线与铅笔明暗，分镜纸和可见页背均为独立贴图。
const tau=2*Math.PI
const frac=t=>t-Math.floor(t)
const rng=k=>frac(Math.sin(k*92.34+44.98)*6627.75)
function pencil(src,x,y,w,h,a,b,c){
 const plate=can(w,h),ctx=plate.getContext('2d')
 const sw=src.naturalWidth||src.width,sh=src.naturalHeight||src.height
 const fw=sw/c,fh=fw*h/w
 ctx.drawImage(src,Math.max(0,Math.min(sw-fw,a*sw-fw*.5)),Math.max(0,Math.min(sh-fh,b*sh-fh*.5)),fw,fh,0,0,w,h)
 const patch=ctx.getImageData(0,0,w,h),buf=patch.data,n=w*h
 const values=new Float32Array(n)
 for(let j=0;j<n;j++)values[j]=Math.sqrt((buf[j*4]*.33+buf[j*4+1]*.54+buf[j*4+2]*.13)/255)
 let mean=values.reduce((a,b)=>a+b)/n
 for(let j=0;j<n;j++){
   const py=Math.floor(j/w),px=j%w
   let l=values[j]||0,s=l
   for(let k of [-4,-3,-2,-1,1,2,3,4])s+=(values[j+k]||l)+(values[j+w*k]||l)
   let detail=(s/17-l)*2.75
   let density=clamp(.41+(mean-l)*2.4)
   let graphite=clamp(.22*density+1.65*detail+Math.max(0,detail*.5)+.08*(rng(j)-.5))
   let stroke=.5+.5*Math.sin(.87*px-.63*py+1.36*Math.sin(.031*px)+1.68*rng(j))
   let rim=.5+.5*Math.sin(.62*px+.91*py+2.1*Math.sin(.05*py+.94)+1.54*rng(j))
   graphite=clamp(graphite+.44*density*stroke*stroke+.35*density*density*Math.pow(rim,3))
   buf[4*j]=250-211*graphite;buf[4*j+1]=248-180*graphite;buf[4*j+2]=245-168*graphite
 }
 ctx.putImageData(patch,0,0);return plate
}
const cache=new Map()
export function sketchPage(index){
 const W=1160,H=1584,page=can(W,H),a=page.getContext('2d')
 const ink='#223d50',red='#b03823',paper='#fff1d4'
 let wash=a.createLinearGradient(0,0,W,H)
 wash.addColorStop(0,'#ebdabc');wash.addColorStop(.22,paper);wash.addColorStop(.65,'#fff6dc');wash.addColorStop(1,'#ecd9b9');a.fillStyle=wash;a.fillRect(0,0,W,H)
 a.fillStyle='#6e5e4112'
 for(let i=0;i<60000;i++)a.fillRect(rng(i)*W,rng(i+30000)*H,1+rng(i+271),1)
 const label=(s,x,y,size,c=ink,font='Kaiti SC,STKaiti,Songti SC,serif',r=0)=>{
   a.save();a.translate(x,y);a.rotate(r);a.font='600 '+size+'px '+font;a.fillStyle=c;a.textBaseline='middle';a.fillText(s,0,0);a.restore()
 }
 const line=(x,y,b,c,col=ink,k=2)=>{a.beginPath();a.moveTo(x,y);a.lineTo(b,c);a.strokeStyle=col;a.lineWidth=k;a.stroke()}
 const slash=(x,y,w,h)=>{
   a.save();a.strokeStyle=red;a.lineWidth=5;a.beginPath();a.ellipse(x,y,w,h,-.141,.15,6.7);a.stroke();a.restore()
 }
 const arrow=(x,y,x1,y1,x2,y2)=>{
   a.beginPath();a.moveTo(x,y);a.quadraticCurveTo(x1,y1,x2,y2);a.strokeStyle=red;a.lineWidth=6;a.stroke()
   let r=Math.atan2(y2-y1,x2-x1)
   for(let k of [-1,1])line(x2,y2,x2-31*Math.cos(r+.41*k),y2-31*Math.sin(r+.41*k),red,6)
 }
 const still=(src,y,n,x1,y1,z,caption)=>{
   let key=[src.src,y,x1,y1,z].join('/')
   if(!cache.has(key))cache.set(key,pencil(src,0,0,984,441,x1,y1,z))
   a.save();a.globalCompositeOperation='multiply';a.drawImage(cache.get(key),88,y);a.restore()
   for(let x of [85,1074])line(x,y-6,x+3,y+449,ink,3)
   for(let t of [y,y+441])line(74,t,1086,t+3,ink,3)
   label(n,90,y+495,37,red,'Avenir Next,Helvetica')
   label(caption,199,y+501,44,ink,undefined,-.036)
 }
 label('出  击',86,91,59)
 label('分 镜 稿',786,89,34);label(String([3,4,1,2][index]).padStart(2,'0'),1001,92,37,ink,'Avenir Next')
 line(84,158,1074,158,ink,4);line(84,169,1074,169,ink,1)
 if(index===0){
  still(window.notebook10[0],259,'01',.5,.5,1.01,'低机位，贴着履带移动')
  still(window.notebook10[1],878,'02',.5,.5,1.01,'跟着光，从肩膀摇到头部')
  arrow(202,648,428,706,806,609);arrow(302,1158,428,951,713,941)
 }else if(index===1){
  still(window.notebook10[2],259,'03',.5,.5,1.01,'侧逆光，切到肩甲特写')
  still(window.notebook10[3],878,'04',.5,.5,1.01,'停在这里，等手臂抬起')
  slash(395,472,216,74);arrow(932,1201,906,1049,822,949)
 }else if(index===2){
  still(window.notebook10[4],259,'01',.5,.5,1.01,'从脚下往上拍')
  still(window.notebook10[5],878,'02',.5,.5,1.01,'让灯扫过胸甲')
  arrow(734,587,818,451,715,334);arrow(152,1131,668,969,904,1192)
 }else{
  label('机库、雨、出海',113,466,78,ink,undefined,-.04)
  label('建模',128,648,64);label('布光',131,787,64);label('动作',129,927,64)
  // 预算表保留铅笔的排线，笔触起落跟纸张一起转动。
  for(const [n,v] of [.76,.48,.92].entries()){
    const y=644+n*139
    for(let i=0;i<64*v;i++){
       const x=368+9.99*i+4*rng(91*i+n)
       const k=21+7*rng(i*21.87+n*90.11)
       line(x+11,y-k+5*rng(i),x-13,y+k,ink+'85',2+4*rng(20*n+i))
    }
    line(347,y+29,1022,y+25,ink+'aa',1.8)
  }
  // 注记和笔画在三维纸面上合成。环圈随旁白落在“没拍成”三个字上。
  const base=can(W,H)
  base.getContext('2d').drawImage(page,0,0)
  let prev=-1
  page.remark=(v)=>{
    const p=Math.round(Math.max(0,Math.min(1,v))*250)
    if(prev===p)return false
    prev=p
    a.drawImage(base,70,983,1050,411,70,983,1050,411)
    a.save();a.translate(191,1172);a.rotate(-.075)
    label('超出预算，',-46,0,76,red,undefined,.018)
    label('没拍成',399,1,103,'#8e2e1c',undefined,-.034)
    a.lineCap='round'
    const edge=t=>{
      const angle=.21+6.59*t
      return [555+(207+6*t)*Math.cos(angle)+6*Math.sin(2*angle),-3+(85-9*t)*Math.sin(angle)-9*Math.cos(angle)+2*Math.sin(3*angle)]
    }
    for(let i=0;i<p;i++){
       const t=i/250
       line(...edge(t),...edge(t+.004),red+'e9',2.2+3.7*Math.sin(t*2.7+.32)+rng(i)*1.7)
    }
    a.restore()
    return true
  }
  page.remark(1)
 }
 line(84,1469,1071,1469,ink);label('镜头手记',84,1514,29);label('16  /  9',919,1511,26,ink,'Avenir Next')
 // 纸页弯曲处的背光与书脊阴影。
 const binding=a.createLinearGradient(0,0,W,0)
 for(const [v,col] of [[0,'#4b270054'],[.029,'#57290019'],[.097,'#f4cca500'],[.89,'#f6ddd500'],[.968,'#5c320014'],[1,'#48210850']])binding.addColorStop(v,col)
 a.fillStyle=binding;a.fillRect(0,0,W,H)
 return page
}
// 光学胶片留有独立的齿孔和帧号，八张侧、正向参考图取自独立传动台。
export async function makeStrip(){
 const tape=can(768*8,544),a=tape.getContext('2d')
 a.fillStyle='#0d161e';a.fillRect(0,0,tape.width,tape.height)
 for(let j=0;j<8;j++){
   const x=768*j
   for(let k=0;k<8;k++)for(let y of [9,505])a.clearRect(x+k*96+19,y,53,28)
   const proof=j===3?window.newStage("engineering",1.94,"wire",1):j===5?window.newStage("engineering",2.717,"clay",1):j===6?window.newStage("engineering",3.911,"color",1):window.newStage("drive",.081+.462*j,2)
   a.drawImage(proof,x+9,55,750,432)
   a.fillStyle='#fba758';a.font='bold 22px Menlo';a.fillText('0'+(j+1),x+265,30)
 }
 return tape
}
