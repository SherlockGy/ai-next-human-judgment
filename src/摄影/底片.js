import {T,put,group,mesh,block,cyl,bar,tor,tube,sleeve,mat,flat,merge,room,motion,imageMap,vector,PI,TAU,cos,sin,e,lerp,r,rand,max,pow} from './器材.js'
// 台面上的照片和校验单分别读自试光棚及位置数据。镜头从两张照片直移到对边的测量数据。
function sheet(root,M,tex,x,y,w,h,z=.089){
 let p=group(root,x,y,z)
 block(p,M.ivory,0,0,-.024,w,h,.042,.016)
 mesh(p,new T.PlaneGeometry(w-.02,h-.02),mat(0xffffff,.027,.586,{map:tex}),0,0,.001)
 return p
}
function photograph(src,id){
 return imageMap(1960,1300,(g,w,h)=>{
    g.fillStyle='#eff2ed';g.fillRect(0,0,w,h)
    g.fillStyle='#101c26';g.fillRect(51,49,w-102,1071)
    g.drawImage(src,54,52,1852,1063)
    g.fillStyle='#1a3646';g.font='600 79px "PingFang SC"';g.fillText(id?'侧光':'正面光',112,1234)
    g.fillStyle='#65798a';g.fillRect(1407,1176,2.9,73);g.font='500 73px Menlo';g.fillText(id?'B  /  02':'A  /  01',1479,1235)
 })
}
function receipt(data){
 return imageMap(1960,2220,(g,w,h)=>{
    g.fillStyle='#e6ece9';g.fillRect(0,0,w,h)
    for(let i=0;i<19;i++){
       g.fillStyle='#293a46';g.beginPath();g.arc(66,74+i*114,18,0,TAU);g.fill()
    }
    const blue='#204052',muted='#4f6872',orange='#b74607',teal='#175653'
    function text(s,x,y,c=blue,sz=89,f='PingFang SC'){
      g.fillStyle=c;g.font='600 '+sz+'px "'+f+'"';g.fillText(s,x,y)
    }
    text('接触检查',206,221,blue,126)
    text('试拍',1525,218,muted,96)
    g.fillStyle=blue;g.fillRect(192,312,1558,4)
    text('帧',207,479,muted,71);text('相对位移',624,479,muted,71);text('判定',1376,479,muted,71)
    for(let i=0;i<5;i++){
      const v=data.samples[(747+i-744)*4],pass=v.drift<=data.tolerance
      const y=670+174*i,col=pass?teal:orange
      if(v.frame===data.stop){g.fillStyle='#ffd178';g.fillRect(182,y-101,1572,142)}
      text(v.frame,204,y,blue,98,'Menlo')
      text((v.drift*100).toFixed(1)+' cm',623,y,blue,91,'Menlo')
      text(pass?'稳定':'滑开',1376,y,col,87)
    }
    g.fillStyle=blue;g.fillRect(192,1466,1558,4)
    text('阈值',204,1902,muted,78)
    text((data.tolerance*100).toFixed(1)+' cm',627,1902,blue,86,'Menlo')
    text('逐帧',1376,1902,muted,78)
 })
}
function textCard(words){
 return imageMap(2800,1575,(g,w,h)=>{
   g.fillStyle='#f1f2ee';g.fillRect(0,0,w,h)
   for(let j=0;j<16;j++){
      g.fillStyle='#374452';g.beginPath();g.arc(172+163*j,73,21,0,TAU);g.fill()
   }
   g.fillStyle='#617789';g.font='550 84px "PingFang SC"';g.fillText('拍摄要求',198,289)
   g.fillStyle='#647b8e';g.fillRect(189,363,2399,4)
   g.font='520 111px "PingFang SC"'
   let y=549
   for(let [i,line] of [[0,words[0]],[1,words[1]+words[2]],[2,words[3]],[3,words[4]+words[5]]]){
     const yy=y+i*224
     if(i===2){g.fillStyle='#f7c550';g.fillRect(172,yy-125,g.measureText(line).width+45,168)}
     g.fillStyle=i===2?'#172535':'#364a5e'
     g.fillText(line,192,yy,2407)
   }
   g.strokeStyle='#dd7b26';g.lineWidth=7;g.beginPath();g.moveTo(199,1057);g.quadraticCurveTo(634,1041,1407,1063);g.stroke()
 })
}
function tableSet(root,M){
 const p=group(root)
 const pad=mat(0x17222e,.328,.641)
 block(p,pad,0,0,-.217,36,20,.386)
 for(let sign of [-1,1]){
   block(p,M.carbon,0,sign*4.115,-.037,32,.504,.376,.073)
   block(p,M.steel,0,sign*4.169,.052,32,.096,.237,.027)
   block(p,M.emitter,0,sign*3.908,.127,31,.028,.031)
   for(let j=-40;j<40;j++){
     let x=j*.388
     block(p,j%5===0?M.brass:M.titanium,x,sign*3.741,.021,.015,j%5===0?.231:.113,.02)
   }
 }
 merge(p)
}
export function files(house){
 const {root,scene,tools:M,main}=room(house,'white',{ibl:.48,key:1.676,base:.44,rim:.672,fill:.384,dir:[-6,3.9,8.01],radius:10})
 tableSet(root,M)
 const folder=group(root),brief=group(root)
 const holder=group(folder,6.273,0,-.05)
 block(holder,M.gun,0,0,.077,5.52,6.955,.151,.069)
 block(holder,M.brass,0,3.13,.19,2.91,.374,.165,.061)
 for(let x of [-1.241,1.241])cyl(holder,M.ink,x,3.137,.271,.074,.068,'z',12)
 const arm=group(brief,4.413,.439,.198)
 cyl(arm,M.ink,0,0,.203,.186,6.244,'y',12)
 cyl(arm,M.brass,0,-2.611,.203,.192,.138,'y',12)
 cyl(arm,M.titanium,0,-3.224,.203,.185,.254,'y',12,.032)
 arm.rotation.z=-.157
 const lamp=put(scene,new T.PointLight(0xffbe75,6.21,9.5),4.048,3.371,3.725)
 let formed=false
 const move=[
  [0,-3.61,-2.493,8.783,-1.837,-.035,.112,38.961,-.083,8.983,10],
  [1.651,-1.236,-1.816,8.521,-1.857,.067,.026,38.637,-.021,8.697,8],
  [2.286,2.724,-1.231,7.22,2.084,.036,.224,37.841,.013,7.145,9],
  [2.99,6.746,-.614,7.923,6.323,.689,.211,38.926,.047,7.679,10],
  [4.937,7.507,.823,7.266,6.134,.698,.319,37.444,.054,7.043,16]
 ]
 const insert=[
  [0,-1.747,-1.236,8.36,-.31,.192,.093,37.102,-.07,8.58,13],
  [1.395,-1.88,-2.37,7.381,-.538,-.388,.098,34.432,-.016,7.643,12],
  [2.241,-.771,-2.26,7.142,-.464,-.476,.118,34.371,.057,7.154,15]
 ]
 return (t,part,a,b,trial,words)=>{
   if(!formed){
     const A=sheet(folder,M,photograph(a,0),-4.266,.089,4.593,3.047,.128);A.rotation.z=-.042
     const B=sheet(folder,M,photograph(b,1),.591,-.022,4.613,3.061,.142);B.rotation.z=.051
     const report=sheet(folder,M,receipt(trial),6.261,-.076,5.144,5.824,.179)
     block(brief,M.steel,0,0,.003,9.443,5.548,.111,.042)
     const shot=sheet(brief,M,textCard(words),-.46,.022,8.336,4.694,.122)
     shot.rotation.z=.062
     formed=true
   }
   brief.visible=part===1;folder.visible=!brief.visible
   main.position.set(-4.16+t*1.167,4.624,8.264)
   lamp.position.set(3.297+t*.763,3.641,3.574)
   return house.shoot(scene,{...motion(part?insert:move,t),gain:.83,chroma:1.03,vig:.684,bloom:.115})
 }
}
