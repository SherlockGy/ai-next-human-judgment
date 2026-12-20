import {T,put,group,mesh,block,cyl,sleeve,mat,flat,merge,room,motion,imageMap,PI,cos,sin,e,max,pow,rand} from './器材.js'
// 以本地编译器已复现的诊断驱动一次标识符更正。相机贴着读数屏，焦点从报错行移到编译结果。
export function buildTest(house){
 const {scene,root,tools:M,main}=room(house,'night',{key:1.896,rim:1.733,ibl:.73,shadow:false})
 const chassis=group(root)
 const tex=imageMap(3200,1600,()=>{})
 const screen=mesh(root,new T.PlaneGeometry(11.2,5.6),flat(0xffffff,1.142,{map:tex}))
 block(chassis,M.ink,0,0,-.188,11.847,6.317,.339,.123,3)
 block(chassis,M.titanium,0,0,-.036,11.575,5.851,.059,.026,3)
 for(let i of [-1,1]){
    block(chassis,M.gun,0,i*3.27,-.237,16.469,.286,.378,.104,2)
    block(chassis,M.steel,0,i*3.27,-.023,12.36,.079,.036)
    for(let j=0;j<26;j++){
       let x=-5.73+j*.451
       block(chassis,j%3===0?M.ink:M.brass,x,i*3.04,.017,.221,.095,.043,.012,2)
    }
    for(let j=0;j<11;j++){
       let y=-2.426+j*.486
       block(chassis,M.titanium,i*6.253,y,-.367,.687,.259,.302,.059,1)
       cyl(chassis,M.brass,i*6.44,y,-.192,.091,.077,'z',8)
       block(chassis,M.ink,i*6.971,y,-.407,.696,.219,.268,.062,1)
       block(chassis,j%2?M.emitter:M.orange,i*6.736,y,-.27,.22,.064,.036,.012,1)
    }
 }
 merge(chassis)
 const light=put(scene,new T.PointLight(0xa9d5ff,6.142,9.4),-4,1.37,3.64)
 const trajectory=[
  [0,-3.383,1.749,6.97,-1.456,-.307,0,42.743,-.064,7.26,18],
  [1.671,-2.231,1.119,7.648,-.829,-.126,0,42.434,-.014,7.78,8],
  [2.441,-.642,.384,7.893,-.126,.062,0,41.23,.018,7.802,9],
  [3.732,1.274,-.437,7.938,-.072,.017,0,41.02,.063,8.018,12]
 ]
 function expose(t){
    const ctx=tex.image.getContext('2d')
    let grad=ctx.createLinearGradient(0,0,3200,1152)
    grad.addColorStop(0,'#05111b');grad.addColorStop(.347,'#091523');grad.addColorStop(1,'#0c2131')
    ctx.fillStyle=grad;ctx.fillRect(0,0,3200,1600)
    let x=406+823*t
    let spill=ctx.createLinearGradient(x-467,0,x+774,-346)
    spill.addColorStop(0,'#7297d000');spill.addColorStop(.639,'#8aaee421');spill.addColorStop(1,'#cfdef900')
    ctx.fillStyle=spill;ctx.fillRect(0,0,3200,1600)
    const txt=(s,x,y,c,size=114,font='"SF Mono",Menlo,monospace')=>{
       ctx.fillStyle=c;ctx.font='500 '+size+'px '+font;ctx.fillText(s,x,y);return x+ctx.measureText(s).width
    }
    let name=t<1.781?'data':'mesh'.slice(0,Math.ceil(4*e(t,1.827,2.296)))
    let ok=e(t,2.367,2.54)
    const ice='#9de7ff',cream='#e5edff',dim='#667e95',chinese='"PingFang SC",sans-serif',warm='#ff8e4f'
    txt('C++',217,214,ice,93)
    txt('预照.cpp',565,214,'#abbacd',89,chinese)
    ctx.fillStyle='#63859f4a';ctx.fillRect(196,296,2793,4)
    txt('67',205,507,dim,84)
    txt('…',483,507,dim,93)
    txt('68',205,755,dim,89)
    txt('69',205,964,dim,85)
    txt('…',483,964,dim,93)
    let p=478
    ctx.fillStyle=t<1.883?'#ff68391d':'#5fdcfa1e';ctx.fillRect(p-8,591,259,189)
    if(t<1.781){
       ctx.fillStyle='#ff693f';for(let i=0;i<27;i++)ctx.fillRect(p-5+9*i,794+8*(i%2),10,6)
    }
    let ix=txt(name,p,751,t<1.78?warm:'#9bedc4',126)
    if(t>=1.781&&t<2.42){ctx.fillStyle='#fff';ctx.fillRect(ix+2,601,6,157)}
    ix=txt('.resize',ix,751,ice,126)
    ix=txt('(hdr[',ix,751,cream,126)
    ix=txt('0',ix,751,'#ffc574',126)
    txt(']);',ix,751,cream,126)
    ctx.fillStyle='#63859f4a';ctx.fillRect(196,1069,2793,4)
    if(t<1.871){
      txt('名称冲突',489,1281,'#ff9e6b',112,chinese)
      txt('data',1054,1281,'#ff9e6b',109)
    }else if(t<2.475)txt('编译中',489,1281,ice,112,chinese)
    else{
      txt('编译通过',489,1281,'#86ffce',112,chinese)
      ctx.fillStyle='#86ffce';ctx.fillRect(160,1197,207*ok,12)
    }
    for(let j=0;j<1600;j+=4){ctx.fillStyle='#06111b2c';ctx.fillRect(0,j,3200,1)}
    tex.needsUpdate=true
 }
 return t=>{
    expose(t);light.position.x=-4.947+3.32*t
    return house.shoot(scene,{...motion(trajectory,t),gain:.961,bloom:.142,vig:.707})
 }
}
