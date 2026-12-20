import {T,imageMap,rand,cos,sin,PI,TAU} from '../摄影/器材.js'

// 覆在实拍胶片上的蓝晒分镜。三幅图只说明原句的事件，不泄露首映画面。
const face='"Helvetica Neue","PingFang SC",sans-serif'
function atelier(g,W,H){
  const pen=(col,line=1)=>{g.strokeStyle=col;g.lineWidth=line}
  const line=(x,y,xx,yy,c='#7ed4f3',d=1)=>{g.beginPath();g.moveTo(x,y);g.lineTo(xx,yy);pen(c,d);g.stroke()}
  const poly=(v,c,k,d=1)=>{g.beginPath();v.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=c;g.fill();if(k){pen(k,d);g.stroke()}}
  const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
  const word=(s,x,y,h,c='#d3f9ff',weight=580,align='left',font=face)=>{
     g.font=weight+' '+h+'px '+font;g.textAlign=align;g.textBaseline='middle';g.fillStyle=c;g.fillText(s,x,y)
  }
  const halo=(x,y,r,c)=>{let l=g.createRadialGradient(x,y,0,x,y,r);l.addColorStop(0,c);l.addColorStop(1,c.slice(0,7)+'00');box(x-r,y-r,2*r,2*r,l)}
  const circle=(x,y,r,col,d=1)=>{g.beginPath();g.arc(x,y,r,0,TAU);pen(col,d);g.stroke()}
  return {pen,line,poly,box,word,halo,circle}
}
function dock(g,tools){
  const {line,poly,box,halo}=tools
  const sx=1050,sy=677
  const behind=g.createLinearGradient(0,140,0,934)
  behind.addColorStop(0,'#010d19');behind.addColorStop(.54,'#104269');behind.addColorStop(1,'#03172b')
  box(0,0,1920,1080,behind)
  halo(sx,sy,790,'#61c8fc96')
  for(let d=0;d<36;d++)line(sx,sy,(d-11)*119,d%2?0:1120,'#51b4d636',1.3)
  for(let j=11;j>=0;j--){
     let m=.197+.979*Math.pow(1-j/12,2.8)
     let top=sy-m*829,bottom=sy+m*158
     for(let sign of [-1,1]){
       let p=sx+sign*m*1092,q=sx+sign*m*965
       let bar=[[p,bottom],[p,top+167*m],[p-198*sign*m,top],[sx,top],[sx,top+53*m],[q-148*m*sign,top+53*m],[q,top+190*m],[q,bottom]]
       poly(bar,j%2?'#051527d9':'#061726d1','#7bcbedbf',1.4*m+.45)
       line(p,bottom,q+sign*m*29,bottom,'#b5ddfa',4*m)
       for(let t=0;t<14;t++){
          const y=top+188*m+54*t*m
          line(q,y,p,y,'#3980a4',1.23)
          line(q,y,p,y+50*m,'#619aba',1.36)
          if(t%5===2)line(q-sign*4*m,y,q-sign*4*m,y+23*m,'#ffb456',7*m)
       }
       for(let i=0;i<8;i++){
          const a=sx+sign*m*(56+122*i)
          line(a,top+4*m,a+sign*73*m,top+47*m,'#417793',1.7)
          if(i%3===1){
            line(a,top+60*m,a+sign*83*m,top+60*m,'#b7f0ff',5*m)
            halo(a,top+60*m,51*m,'#68d7ff9a')
          }
       }
       if(j%2===1){
           for(let t=0;t<7;t++){
              let y=sy-m*(t*69+27),gap=(j===1?.15:.071)*(t+1)
              line(q,y,sx+(q-sx)*1.48,y-(sy-y)*.48,'#4685aab8',1+gap)
           }
       }
     }
  }
  // 机库的消失点收在门槛上，光柱贴着门口照向前景。
  let threshold=g.createLinearGradient(0,467,0,722)
  threshold.addColorStop(0,'#4aafdb');threshold.addColorStop(.89,'#e4fbff');threshold.addColorStop(1,'#66bbda')
  const gate=[[858,720],[858,505],[898,475],[1202,475],[1242,505],[1242,720]]
  poly(gate,threshold,'#e7fdff',2.8)
  for(let s of [-1,1]){
    for(let k=0;k<9;k++){
       const x=sx+s*(153+k*5.2)
       line(x,486+k*2,x,718,k%3?'#2b7094':'#97dffc',3)
    }
    for(let k=0;k<17;k++){
      let x=sx+s*(218+38*k)
      line(sx,686,x,930,'#65b3ceab',1.7)
    }
    line(sx+s*60,716,sx+s*750,1100,'#fdb666',5)
    line(sx+s*62,716,sx+s*900,1100,'#b7e0f7',2)
  }
  for(let k=0;k<310;k++){
     let x=(rand(k+.41)-.5)*1024+sx,y=720+rand(k+4.37)**2*170
     line(x,y,x+rand(k+.317)*80,y,'#a6e7ff44',rand(k+.83)*3)
  }
  halo(sx,686,294,'#cdf7ff9c')
}
function ocean(g,{pen,line,box,halo}){
 let grad=g.createLinearGradient(0,124,0,880)
 for(const [t,c]of [[0,'#02101f'],[.53,'#276b91'],[.74,'#6aa1b6'],[1,'#082d43']])grad.addColorStop(t,c)
 box(0,0,1920,1080,grad)
 halo(1382,417,550,'#5abfe17d')
 for(let j=0;j<2035;j++){
    let x=rand(j*17.271)*2160,y=rand(j*.317)*941,d=11+63*rand(j+1.88)
    line(x,y,x-d*.561,y+d,'#a0e0ff33',.6+rand(j*7.111)*1.33)
 }
 for(let j=0;j<78;j++){
   const layer=j/78
   g.beginPath()
   for(let x=-8;x<1940;x+=4){
     const k=x+layer*324
     const main=41*sin(k*.007+.519+layer*3.481)+21*sin(k*.015+layer*2)+8*cos(x*.041-layer*4.796)
     const crest=-165*Math.exp(-(((x-1264+113*layer-203*sin(layer*2.17))/248)**2))*Math.exp(-(((layer-.43)/.371)**2))
     const y=532+j*5.31+main+crest+1.61*sin(x*.14+.116*j)+1.34*cos(x*.199-j*.318)
     if(x===-8)g.moveTo(x,y);else g.lineTo(x,y)
     if(j%8===4&&x%12===0&&rand(x+j)>.77){
       let m=4+9*rand((x+j)*.3)
       g.moveTo(x-m*.35,y-m);g.lineTo(x+3,y+3);g.moveTo(x,y)
     }
   }
   g.lineTo(1940,1090);g.lineTo(-2,1090);g.closePath()
   g.fillStyle='#03192d';g.fill()
   pen(j%8?'#438fada6':j%16===0?'#d3f8ff':'#89dafa',j%8?1.06:2.724);g.stroke()
 }
 for(let j=0;j<360;j++){
    let x=1172+81*rand(.42*j)+162*sin(j+.733),y=339+123*rand(j+.214)
    box(x,y,2.41,1.61,'#acf1ffd1')
 }
}
function grip(g,t){
  const {box,halo,line}=t
  box(0,0,1920,1080,'#061627')
  if(!window.fistPrint7)throw Error('手部独立线稿未就绪')
  // 由本片的骨架另取近轴视点，线稿随放映光束曝光。
  g.globalAlpha=.965
  g.drawImage(window.fistPrint7,-131,-52,2182,1228)
  g.globalAlpha=1
  g.globalCompositeOperation='source-atop'
  box(0,0,1920,1080,'#0034514d')
  for(let s=-1;s<=1;s+=2){
    for(let i=0;i<4;i++){
       const x=822+s*(666-i*71),y=487+34*i
       line(x,y,x-s*129,y,'#eab173',3.03)
       line(x-s*129,y,x-s*111,y-11,'#eab173',3.03)
       line(x-s*129,y,x-s*111,y+11,'#eab173',3.03)
    }
  }
  g.globalCompositeOperation='source-over'
  halo(872,494,226,'#66bdff58')
}
function tiny(g,tools,id){
   const {box,circle,poly}=tools
   g.save()
   g.translate(id===1?1053:1033,id===0?639:618)
   let b=id===2?1.46:id===1?.932:.66
   g.scale(b,b)
   g.shadowColor='#020919a1';g.shadowBlur=27
   for(let s of [-1,1]){
     g.save();g.translate(48*s,72);g.rotate(id===0?-.185*s:.042*s)
     box(-34,0,68,177,'#052d56')
     box(-40,137,80,52,'#083c69')
     g.restore()
   }
   poly([[-117,-125],[-81,-163],[83,-163],[117,-125],[59,66],[-60,66]],'#104d89','#c6e5fd',3.1)
   box(-44,-225,88,64,'#185793');box(-36,-207,72,12,'#ffa62b')
   for(let s of [-1,1]){
      g.save();g.translate(s*135,-128);g.rotate(s*(id===2?.276:.091))
      box(-41,-17,75,132,'#165296')
      g.translate(0,102);g.rotate(s*(id===2?1.537:.168))
      box(-39,-7,78,139,'#0c3c73')
      g.restore()
   }
   circle(0,-71,34,'#e9a54c',15)
   g.restore()
}
const phrase=['走出机库','踏进大海','抱拳']
function printFrame(id,callback,width=1920){
 return imageMap(width,Math.round(width*9/16),(g,W,H)=>{
   g.scale(W/1920,H/1080)
   const art=atelier(g,W,H),{box,word,line,halo,poly}=art
   box(0,0,1920,1080,'#070e19')
   // 内外两条边线依次接收反光。穿孔直接挖空，摄影机位移时可以看见下方滚轮。
   for(let s=0;s<2;s++){
      let y=s?994:13
      for(let j=0;j<14;j++){
        const x=j*1920/14+22.77
        g.beginPath();g.roundRect(x,y,91,71,14)
        g.lineWidth=4.7;g.strokeStyle='#396880';g.stroke()
        g.globalCompositeOperation='destination-out';g.fillStyle='#fff';g.fill();g.globalCompositeOperation='source-over'
      }
      box(0,s?981:93,1920,2.4,'#dfa66a')
      box(0,s?976:99,1920,1.128,'#76bcdf')
   }
   g.save()
   g.beginPath();g.roundRect(23,113,1874,852,20);g.clip()
   callback(g,art)
   g.restore()
   g.strokeStyle='#a6deefbd';g.lineWidth=2;g.stroke()
   for(let a of [-1,1])for(let b of [-1,1]){
     let x=960+867*a,y=540+362*b
     line(x,y,x-a*47,y,'#c5deed',2.3)
     line(x,y,x,y-b*44,'#c5deed',2.3)
   }
   for(let y of [52,1026])for(let k=0;k<14;k++){
     const x=1920/14*k+134
     box(x-3,y-16,5,32,k%7?'#6286a0':'#ffb544')
   }
 })
}
export function shotArt(id,mini=false,trial=false){
 return printFrame(id,(g,a)=>{
   let {box,word,line,halo,circle}=a
   if(trial===2){
     ;[dock,ocean,grip][id](g,a)
     box(0,0,1920,1080,'#06102281')
     return
   }
   if(mini&&id===2){
     box(0,0,1920,1080,'#124168')
     halo(1185,561,519,'#2b6b96')
     for(let i=0;i<16;i++)line(0,136+i*54,1920,136+i*54,'#9fdfff31',1.73)
   }else [dock,ocean,grip][id](g,a)
   if(mini)tiny(g,a,id)
   for(let k=0;k<37;k++){
     const x=110+47*k
     line(x,190,x,k%6?199:207,'#f0f5ffa6',1.53)
   }
   let l=g.createLinearGradient(0,0,869,0)
   l.addColorStop(0,'#030c18fb');l.addColorStop(.59,'#041020dd');l.addColorStop(1,'#03162a00')
   box(0,0,1172,1080,l)
   word('0'+(id+1),149,368,117,trial?'#ffc66f':'#9adfff',530)
   line(144,469,477,469,'#dda051',4.24)
   const title=trial?'先试动作':phrase[id]
   word(title,132,604,title.length>2?179:193,'#eef9ff',650)
 },2048)
}
export function cueArt(id){
 return printFrame(0,(g,a)=>{
    const {box,word,halo,line,circle,poly}=a
    box(0,0,1920,1080,'#031322')
    halo(1452,469,863,'#185894c0')
    for(let i=0;i<80;i++){
       let x=101+i*22
       line(x,189,x,i%10?200:211,'#a8ddfe6b',1.54)
    }
    if(id===0){
       const lines=['帮我做一段《环太平洋》里危险流浪者出击的短片。','从机库走入暴风中的大海。','雨打在装甲上有质感，最后在海里抱拳，体现力量感。']
       for(const [j,s] of lines.entries()){
           const y=349+163*j
           word(s,155,y,68,j===1?'#93defe':'#f4f9ff',550)
       }
       line(155,775,1756,775,'#84adc7',1.5)
       for(let x=154;x<410;x+=33)box(x,773,21,4,'#f6bc6a')
    }else{
       const op=['','照字面做','列出分镜','先试关节','先定外形','找参考','写检查器','检查结果','再问一句','外形、动作、光影','安排顺序'][id]
       const a=id===3||id===6
       let col=a?'#ffbf64':'#8ed9ff'
       let pair=a?'#ce6f19':'#12a4dc'
       for(let j=0;j<12;j++)circle(459,536,213+j*4,j%6?'#6085a080':pair,2.171)
       for(let j=0;j<60;j++){
         let b=j*TAU/60
         line(459+221*cos(b),536+221*sin(b),459+241*cos(b),536+241*sin(b),col,2.34)
       }
       if(id===4){
          // 立体轮廓代表先把外形定下来。
          let a=[[459,413],[571,475],[571,602],[459,664],[347,602],[347,475]]
          for(let j=0;j<6;j++)line(...a[j],...a[(j+1)%6],col,15)
          for(let i of [1,3,5])line(459,537,...a[i],col,14)
       }else if(id===3){
          line(376,607,446,470,col,24)
          line(446,470,562,599,col,24)
          for(let [x,y,r]of [[376,607,26],[446,470,39],[562,599,26]]){
             g.beginPath();g.arc(x,y,r,0,TAU);g.fillStyle='#0b243a';g.fill();circle(x,y,r,col,17)
          }
       }else if(id===1){
          // 逐条抄录提示词，避免产生“点播放即生成”的暗示。
          for(const [j,len] of [185,142,169].entries()){
             const y=463+j*73
             line(330,y-1,347,y+15,col,12)
             line(343,y+15,372,y-19,col,12)
             box(398,y-8,len,16,col)
          }
       }else if(id===2){
          for(let j=2;j>=0;j--){
             const x=335+42*j,y=496-32*j
             box(x-6,y-6,176,130,col)
             box(x+5,y+5,154,108,'#0b243a')
          }
          poly([[349,595],[389,540],[424,578],[452,556],[490,595]],col)
          circle(463,531,10,col,7)
       }else if(id===5||id===8){
          for(let j=0;j<3;j++)box(346,459+67*j,[226,144,166][j],23,col)
       }else if(id===9){
          // 分支代表把整件事拆成可独立试验的小任务。
          box(403,404,112,60,col)
          line(459,459,459,527,col,14)
          line(356,525,562,525,col,13)
          for(let j of [-1,0,1]){
             let x=459+j*103
             line(x,524,x,578,col,14)
             box(x-36,573,72,62,col)
          }
       }else if(id===7){
          line(346,534,422,600,col,24)
          line(422,600,579,451,col,24)
       }else{
          for(let sign of [-1,1]){
            let x=459+sign*106
            line(x,536,x-sign*65,462,col,22)
            line(x,536,x-sign*65,608,col,22)
          }
       }
       if(id===9){
 word('写明步骤',805,535,194,'#eff8ff',650)
 line(810,718,1333,718,col,4)
 }else{
          word(op,818,535,194,'#e7f5ff',660)
          line(836,718,1318,718,col,4)
       }
    }
 })
}
