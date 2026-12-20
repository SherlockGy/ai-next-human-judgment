import {relief} from '../特写/钢字.js'
import {T,put,group,mesh,block,cyl,tor,tube,sleeve,label,flat,mat,enamel,room,merge,skyDome,imageMap,PI,TAU,cos,sin,max,min,abs,lerp,e,r,rand,vector,motion} from './器材.js'
// 外接监视器。示波图与手部动画读取同一批相对位移样本，按采样序号逐点绘制。
function trace(p,w,h,feed,t,trial,final,dialog){
 const mono='Menlo, monospace',sans='"PingFang SC", sans-serif'
 p.save();p.scale(w/1920,h/1080)
 const text=(s,x,y,c,sz=44,type=sans,weight=550)=>{
    p.fillStyle=c;p.font=weight+' '+sz+'px '+type;p.textBaseline='middle';p.fillText(s,x,y)
 }
 const cream='#eaf4f7',blue='#99cde2',cyan='#8fe7e0',gold='#ffac56'
 p.fillStyle='#06101b';p.fillRect(0,0,1920,1080)
 let v=t-7,photo=e(t,3.124,5.153),frame=r(t,4.12,11.23)
 let mix=dialog?0:(1-e(v,2.091,3.107))*photo
 let reveal=dialog?1:e(t,.07,2.281)
 let base=mix*.993
 p.save()
 if(mix>0){
    p.globalAlpha=mix
    p.drawImage(feed,0,0,1920,1080)
    p.strokeStyle='#fff9';p.lineWidth=2.6
    p.strokeRect(189,96,1542,868)
    for(let i=1;i<3;i++){
       p.beginPath();p.moveTo(189+514*i,96);p.lineTo(189+514*i,964);p.stroke()
       p.beginPath();p.moveTo(189,96+289*i);p.lineTo(1731,96+289*i);p.stroke()
    }
    p.fillStyle='#051321df';p.fillRect(191,94,316,86)
    text('构图',234,139,cream,42)
    text('16:9',374,139,blue,39,mono)
 }
 p.restore()
 p.save()
 p.globalAlpha=1-mix
 if(mix<1){
   let phase=dialog?r(t,.04,2.542):reveal
   const ww=1608,X=139,bottom=818
   const at=phase*255,first=(trial.stop-744)*4
   let active=dialog?e(t,.9,1.391):e(t,.545,1.937)
   const win=dialog?256:256
   const draw=(data,color,amount,y)=>{
      const count=min(255,Math.round(amount*(win-1)))
      p.lineWidth=7;p.strokeStyle=color;p.beginPath()
      for(let i=0;i<=count;i++){
         const v=data.samples[i],px=X+i*ww/255,py=y-384*v.drift/3.28
         if(i===0)p.moveTo(px,py);else p.lineTo(px,py)
      }
      p.lineCap='round';p.stroke()
      p.lineWidth=2.3;p.strokeStyle=color+'79';p.beginPath();p.moveTo(X+ww*count/255,294);p.lineTo(X+ww*count/255,bottom+14);p.stroke()
   }
   let g=p.createLinearGradient(0,0,0,1080)
   g.addColorStop(0,'#0a1a29');g.addColorStop(.53,'#0b2533');g.addColorStop(1,'#06121e')
   p.fillStyle=g;p.fillRect(0,0,1920,1080)
   text('接触检查',X,139,cream,84,sans,630)
   text('相对位移',X,248,blue,48)
   let num=744+Math.floor(63.75*phase)
   text('第 '+num+' 帧',1396,146,cream,65,sans,540)
   p.fillStyle='#69cdec1e'
   for(let j=0;j<=8;j++)p.fillRect(X,299+j*66,ww,2)
   for(let j=0;j<=32;j++)p.fillRect(X+j*ww/32,299,j%4===0?2:1,529)
   draw(trial,gold,phase,bottom)
   if(active>0)draw(final,cyan,active,bottom-1.6)
   text('试拍',X,944,gold,54)
   text(at>=first?'首次滑开':'检查中',299,944,cream,48)
   if(at>=first)text('750',540,944,gold,57,mono)
   text('修正后',1164,944,cyan,54)
   text(active>.985?'通过':'复检中',1421,944,cream,53)
   let px=X+ww*first/255,py=bottom-384*trial.samples[first].drift/3.28
   if(at>=first){
     p.strokeStyle=gold;p.lineWidth=2.9;p.beginPath();p.moveTo(px,463);p.lineTo(px,py-18);p.stroke()
     p.fillStyle=gold;p.beginPath();p.arc(px,py,11.5,0,TAU);p.fill()
     text('750',px-49,421,gold,58,mono)
   }
 }
 p.restore()
 for(let y=0;y<1080;y+=3){p.fillStyle='#00132122';p.fillRect(0,y,1920,1)}
 p.restore()
}
function caseShell(root,M){
 const base=group(root),cage=group(root)
 const rubber=mat(0x131922,.26,.556)
 const body=mat(0x1d303e,.74,.41)
 block(base,M.carbon,0,0,-.438,8.516,5.439,1.169,.201,3)
 block(base,body,0,0,.116,8.416,5.322,.368,.173,3)
 block(base,rubber,0,0,.246,8.151,4.827,.199,.092,3)
 block(base,M.titanium,0,0,.342,7.789,4.457,.052,.025,1)
 block(base,M.ink,0,0,.373,7.681,4.384,.048,.02,1)
 // 两侧的螺纹接口和加强框按相机景深保留。
 for(let dir of [-1,1]){
    const wall=group(base);wall.rotation.z=dir===1?0:PI
    block(wall,M.gun,0,2.655,-.347,8.187,.324,1.404,.139,3)
    block(wall,M.ink,0,2.827,-.334,7.924,.106,.995,.038,1)
    for(let j=0;j<22;j++){
       let x=-3.661+j*.347
       cyl(wall,M.titanium,x,2.886,-.374,.083,.029,'y',20)
       cyl(wall,M.carbon,x,2.9,-.374,.051,.016,'y',10)
    }
    for(let j=0;j<5;j++)block(wall,rubber,4.095,1.426-j*.273,.26,.237,.123,.123,.031,2)
    for(let y of [-1.887,1.887]){
       cyl(wall,M.steel,4.041,y,.311,.083,.047,'z',20)
       cyl(wall,M.carbon,4.041,y,.339,.052,.019,'z',6)
    }
    block(wall,M.gun,4.341,0,-.333,.431,5.409,1.496,.131)
    block(wall,M.ink,4.581,0,-.389,.173,4.843,1.031,.041)
    for(let j=0;j<19;j++){
       let y=-2.163+j*.242
       cyl(wall,M.steel,4.677,y,-.404,.077,.021,'x',18)
       cyl(wall,M.carbon,4.692,y,-.404,.054,.026,'x',8)
    }
    cyl(cage,M.titanium,4.741*dir,-.283,-.507,.386,.291,'x',36)
    block(cage,body,5.031*dir,-2.052,-.517,.319,4.351,.872,.151)
    cyl(cage,M.ink,5.216*dir,-.283,-.507,.397,.443,'x',16)
 }
 for(let j=0;j<7;j++){
   const x=-1.424+.476*j
   block(base,M.ink,x,-2.486,.311,.332,.193,.156,.046)
   block(base,j===1?M.orange:M.steel,x,-2.489,.391,.177,.025,.016)
 }
 block(base,M.emitter,-3.367,-2.475,.317,.377,.065,.064,.016)
 for(let j=0;j<3;j++)cyl(base,j===1?M.emitter:M.ink,2.36+j*.295,-2.473,.316,.064,.065,'z',30)
 cyl(base,M.titanium,3.537,-2.443,.34,.182,.28,'z',40)
 cyl(base,M.carbon,3.537,-2.443,.487,.133,.027)
 block(base,M.brass,3.564,-2.376,.496,.023,.12,.016).rotation.z=-.317
 block(cage,body,0,-4.037,-.511,10.329,.337,.89,.103)
 cyl(cage,M.titanium,0,-4.417,-.511,.736,.525,'y')
 cyl(cage,M.ink,0,-4.873,-.511,.532,.426,'y')
 cyl(cage,M.steel,0,-6.148,-.511,.364,2.173,'y')
 for(let d of [-1,1]){
   const wire=group(cage)
   tube(wire,d>0?M.ink:M.brass,[[d*3.1,.48,-.86],[d*3.714,-1.77,-1.982],[d*4.442,-4.443,-2.449],[d*2.24,-5.232,-2.59],[d*.32,-3.87,-2.38],[d*.18,-7.513,-2.29]],.109)
 }
 merge(base);merge(cage)
 const paper=imageMap(3072,1728,()=>{})
 const screen=mesh(root,new T.PlaneGeometry(7.54,4.242),flat(0xffffff,.901,{map:paper}),0,0,.401)
 return paper
}
export function monitor(house){
 const {scene,root,tools:M,main}=room(house,'night',{key:2.76,rim:2.28,ibl:.931,dir:[5,6.3,7.23],radius:7.517})
 const paper=caseShell(root,M)
 const effects=relief(scene,window.contactData)
 skyDome(scene,['#010817','#081930','#162c4a'],.659)
 const set=group(scene)
 const matte=M.ink.clone(),warm=M.orange.clone(),cold=M.emitter.clone(),side=mat(0x172333,.51,.538)
 for(let i=-6;i<7;i++){
   let x=i*3.656
   block(set,matte,x,0,-8.6,3.535,36,1.39)
   block(set,i%3===0?warm:cold,x+1.726,0,-7.89,.018,34,.06)
   if(i%3===1)block(set,side,x+1.134,0,-7.843,.116,35,.092)
 }
 merge(set)
 const amber=put(scene,new T.PointLight(0xff8c39,71.8,18),-4.236,3.65,-1.8)
 const frames=[
   [0,-4.151,2.241,7.896,-.944,-.314,.36,34.766,-.129,8.418,16],
   [1.386,-6.435,2.824,10.376,-3.356,-.369,.01,35.627,-.067,12.787,19],
   [3.432,-4.794,1.899,12.999,-3.496,-.257,-.09,36.914,.011,13.093,17],
   [5.513,-2.437,1.621,12.147,-.067,.104,.07,35.527,.027,12.314,14],
   [7.001,.663,1.582,12.771,.086,.096,0,33.142,.079,12.792,12],
   [8.827,2.061,1.452,10.394,.061,.066,.231,33.414,.081,10.461,9],
   [10.262,2.491,.491,8.255,-.097,-.01,.328,34.25,.036,8.367,8],
   [11.591,.192,.048,7.218,.028,.153,.512,33.367,.001,6.835,10]
 ]
 const chart=[
  [0,-4.1,1.178,5.61,-1.68,-.32,.197,31.694,-.09,5.852,15],
  [1.276,-1.216,.72,6.29,-.602,-.13,.215,35.61,-.065,6.277,13],
  [2.751,1.92,.776,7.116,.14,.071,.199,36.262,-.038,7.36,10]
 ]
 return (t,feed,data,diagnostic=0)=>{
   trace(paper.image.getContext('2d'),paper.image.width,paper.image.height,feed,t,data.trial,data.final,diagnostic)
   paper.needsUpdate=true
   main.position.x=6.158-1.573*t;amber.position.x=-9.466+t*.563
   const camera=motion(diagnostic?chart:frames,t)
   const open=diagnostic?0:e(t,.057,.729)-e(t,3.917,4.92)
   for(const [lit,ref] of [[warm,M.orange],[cold,M.emitter]])lit.color.copy(ref.color).multiplyScalar(Math.pow(1-open*.998,4)+.001-.000987*open)
   camera.aim[0]-=1.164*open+.615*open*(1-e(t,.681,1.503))
   matte.roughness=M.ink.roughness+(.99-M.ink.roughness)*open;matte.metalness=M.ink.metalness+.07*open;side.roughness=.538+.421*open;camera.fov+=3.251*open
   camera.iris-=14.51*open
   effects(diagnostic?9:t,camera)
   return house.shoot(scene,{...camera,gain:.98,bloom:.136+.108*open,vig:.672})
 }
}
