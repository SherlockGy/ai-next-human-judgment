// 所有跟踪标记都由当前骨架和当前相机投影。镜头运动与检查程序使用同一组模型坐标。
(()=>{
 const track=window.elbow7,ice='#b0eaff',salt='#f6fcff',amber='#ffbf61',navy='#032035'
 const cos=Math.cos,sin=Math.sin
 const unit=(v)=>{let d=Math.hypot(...v);return v.map(x=>x/d)}
 const delta=(v,w)=>v.map((x,i)=>x-w[i])
 const dot=(v,w)=>v.reduce((n,x,i)=>n+x*w[i],0)
 const moving=(t,a,b,c=.32,d=.244)=>ease(t,a,a+c)-ease(t,b-d,b)
 const lucent=(v,alpha)=>v+Math.round(clamp(alpha)*255).toString(16).padStart(2,'0')
 const drawArc=(x,y,r,a,b,col,w)=>{
    g.beginPath();g.arc(x,y,r,a,b,b<a);g.lineWidth=w;g.strokeStyle=col;g.stroke()
 }
 function edgeShade(intensity,end=810){
   let m=g.createLinearGradient(0,0,end,0)
   m.addColorStop(0,'#010815f4');m.addColorStop(.41,'#031327c2');m.addColorStop(1,'#020b1800')
   paint(m,intensity,0,0,end,1080)
 }
 // 题词从中心缓慢放大，用同时显现的整行字把注意力留在词义上。
 function reveal(s,x,y,h,progress,kind=0,space=2,weight=650){
    const q=ease(progress,.008,.664)
    if(q<=0)return
    const c=kind===2?['#17364e','#032032','#244560']:kind===1?['#ffefcc','#ffc778','#e8882c']:['#ffffff','#e8f6ff','#8ac6ee']
    const k=.899+.101*ease(progress,0,.822)
    g.save();g.globalAlpha*=q
    g.font=weight+' '+h+'px '+titleFace;g.letterSpacing=space+'px'
    const w=g.measureText(s).width-space
    g.translate(x+w*.5,y)
    g.scale(k,k)
    const m=g.createLinearGradient(-w*.5,-h*.536,w*.29,h*.538)
    c.forEach((col,i)=>m.addColorStop(i/2,col))
    g.fillStyle=m;g.textBaseline='middle';g.textAlign='center'
    g.fillText(s,space*.5,0)
    g.restore()
 }
 function trace(t,pt,r,c){
    let [x,y]=pt
    glow(x,y,2*r,2*r,c,.15*t)
    drawArc(x,y,r+2,0,2*pi*t,'#062139b2',6.3)
    drawArc(x,y,r,0,2*pi*t,c,2.731)
    if(t>.7)drawArc(x,y,r*.256,0,pi*2,c,5.)
 }
 window.aim7=(h,t)=>{
    const a=moving(t,61.37,65.51,.42,.61)
    if(a<=0)return
    let [x,y,z]=h.project(h.point(6)),reach=h.project(h.point(8))
    const radius=3982/z,theta=Math.atan2(reach[1]-y,reach[0]-x)
    blend(a,()=>{
       const prog=ease(t,61.37,62.46)
       const arc=theta+pi,span=(.65+.23*ease(t,62.03,64.41))*pi*prog
       glow(x,y-41,radius*1.887,radius*1.627,'#ffc261',.137)
       for(let i=0;i<32;i++){
         const r=radius+15,b=arc-.57*span+span*i/31,w=i%5?6:16
         line(x+r*cos(b),y+r*sin(b),x+(r+w)*cos(b),y+(r+w)*sin(b),lucent(ice,.29+.7*(i/32)),i%5?1.27:2.6)
       }
       drawArc(x,y,radius,arc-.57*span,arc+.43*span,'#042038ca',9.8)
       drawArc(x,y,radius,arc-.57*span,arc+.43*span,amber,4.13)
       const head=arc+.43*span
       glow(x+radius*cos(head),y+radius*sin(head),46,46,amber,.844)
       const k=radius*.862
       line(x,y,x+k*cos(theta),y+k*sin(theta),ice,3.4)
       trace(prog,[x,y],21,ice)
    })
 }
 // 用同一次试播产生的关节坐标求方向角。透视视图只负责显示真实的三维方向。
 function measure(h,t,k){
    const a=h.point(7),b=h.point(9),v=unit(delta(b,a)),rest=track[0].v
    const angle=Math.acos(Math.min(1,Math.max(-1,dot(v,rest))))*180/pi
    const armLength=Math.hypot(...delta(a,b))
    const px=(vector,scale=1)=>h.project(a.map((x,i)=>x+armLength*vector[i]*scale))
    const b0=h.project(a),b1=h.project(b),b2=px(rest)
    const start=ease(t,83.679,84.251),prog=k*80
    if(Math.abs(angle-track[Math.round(prog)].angle)>4.9)throw Error('绘制动作与离线角度不同步')
    const travel=Array.from({length:81},(_,j)=>px(track[j].v))
    const path=(points,c,w)=>{
       if(points.length<2)return
       g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y))
       g.lineWidth=w;g.strokeStyle=c;g.stroke()
    }
    blend(start,()=>{
       g.lineJoin='round';g.lineCap='round'
       g.setLineDash([12,13]);path([b0,b2],'#c6ebf3ac',2.4);path(travel,'#b4e3ed61',2.6);g.setLineDash([])
       let turn=travel.slice(0,Math.floor(prog)+1);turn.push(b1)
       g.beginPath();g.moveTo(...b0.slice(0,2));for(const p of turn)g.lineTo(p[0],p[1]);g.closePath()
       let m=g.createRadialGradient(b0[0],b0[1],21,b0[0],b0[1],439)
       m.addColorStop(0,'#66cdff0b');m.addColorStop(.74,'#48bcff16');m.addColorStop(1,'#30d4ff3c')
       g.fillStyle=m;g.fill()
       path(turn,'#011626bb',12);path(turn,ice,4.7)
       path([b0,b1],'#020b1bbf',11.3);path([b0,b1],amber,3.7)
       const A=track[0].v
       if(k>.02){
         const arc=[]
         for(let j=0;j<=50;j++)arc.push(px(unit(A.map((x,i)=>mix(x,v[i],j/50))),.36))
         path(arc,'#7b410bde',7.2);path(arc,'#ffc06a',3.2)
       }
       trace(start,b0,24,salt);trace(start,b1,19,amber)
       glow(b1[0],b1[1],62,62,amber,.73)
    })
    const print=ease(t,83.74,84.917)
    blend(start,()=>{
       edgeShade(.57,704)
       reveal('自制工具',127,206,102,print)
       const col=['v = unit(elbow - shoulder)','a = dot(v, rest)','angle = acos(clamp(a, -1, 1))']
       for(let i=0;i<col.length;i++){
         let s=col[i].slice(0,Math.ceil(col[i].length*ease(t,83.947+i*.231,84.378+i*.231)))
         word(s,134,344+i*48,27,i===2?ice:'#a6bace','left',500,codeFont)
       }
       blend(ease(t,84.26,84.841),()=>{
          word('上臂方向变化',134,608,40,'#ccdef6','left',520,titleFace,2)
          word(angle.toFixed(1)+'°',126,733,122,amber,'left',590,'"Helvetica Neue",sans-serif',1)
       })
    })
 }
 window.trial7=async t=>{
   if(t<80.42){
       const d=(t-77.22)*1.105
       const a=ease(d,.312,1.489),b=ease(d,1.639,2.94)
       if(a<1)fill(newStage('engineering',d,'wire'))
       if(a>.00001&&b<1)swipe9(a,()=>fill(newStage('engineering',d,'clay')))
       if(b>.00001)swipe9(b,()=>fill(newStage('engineering',d,'color')),-1)
       return
   }
   const u=ease(t,80.411,86.921)
   const k=t<83.66?ease(t,80.54,83.34):ease(t,83.859,86.14)
   const test=t<83.66?
   {island:0,yaw:1.082-.271*u,pitch:.322-.316*u,distance:33.071+1.25*u,focus:[12.,29.0,66.87+3.286*u],wire:.027+.637*ease(t,82.83,83.737),frameOffset:.147,shade:.523}:
   {yaw:-.074+.211*(1.-u),pitch:1.287-.15*(1.-u),distance:35.174+2.821*u,focus:[17.181,26.313,69.974+2.11*k],wire:.147+.371*ease(t,84.292,85.707),frameOffset:.39+.069*k,shade:.53,stageColor:[.071,.137,.199]}
   const h=await lens({mode:'body',island:5,frame:724+20*k,focal:2.275,night:1,...test})
   fill(h.canvas)
   if(t>=83.66)measure(h,t,k)
 }
 function optics(t){
    const p=moving(t,69.19,71.799,.36,.421)
    blend(p,()=>{
       edgeShade(.98,858)
       let x=133+32*ease(t,69.,71.56)
       reveal('知识',x,365,148,(t-69.321)/.767)
       let u=ease(t,69.813,70.48)
       blend(u,()=>{
          line(x+5,499,x+300,499,amber,3)
          for(let j=0;j<22;j++)line(x+8+j*14,499,x+8+j*14,499-u*(j%5?6:14),lucent(amber,.71),1.8)
       })
       reveal('分析',x+120,642,148,(t-70.274)/.914,1)
    })
    const on=moving(t,71.581,74.813,.34,.369)
    blend(on,()=>{
       let k=ease(t,72.302,73.029),mid=960+117*(1-ease(t,71.621,72.052))
       const y=539-k*131
       glow(mid,556,580,491,'#021027',.625)
       let a=ease(t,71.617,72.091)
       blend(a,()=>{
          word('力量感',mid,y,147-63*k,salt,'center',644,titleFace,5)
       })
       let distance=184*k,shift=51*k
       for(let s of [-1,1]){
          const end=mid+s*distance
          blend(k,()=>{
            line(mid,y+68,mid,y+68+shift,ice,2.3)
            line(mid,y+68+shift,end,y+68+shift,ice,2.3)
            line(end,y+68+shift,end,y+68+shift+38*k,ice,2.3)
            glow(end,y+68+shift,43,34,ice,.331)
          })
          let alpha=ease(t,72.589+(s+1)*.078,72.969+(s+1)*.121)
          blend(alpha,()=>word(s<0?'大小有参照':'动作有分量',end,y+220+(1-alpha)*33,58.6,s<0?ice:amber,'center',632,titleFace,2))
       }
    })
 }
 window.drawSource7=t=>{
    if(t>=33.93&&t<36.123){
       const v=moving(t,33.93,36.11,.317,.321)
       blend(v,()=>{
          const x=141+15*v,y=416
          reveal('审美',x,y,87,(t-33.92)/.744,2)
          reveal('评估',x+79,y+121,87,(t-34.223)/.759,2)
          line(x+8,y+61,x+232,y+61,'#b05213',3.6)
       })
    }
    if(t>=69.04&&t<74.875)optics(t)
    if(t>77.219&&t<80.421){
       const t0=moving(t,77.24,80.406,.217,.314)
       blend(t0,()=>{
         edgeShade(.58,648)
         reveal('规划',129,213,124,(t-77.219)/.841)
         const p=ease(t,77.62,78.11),q=ease(t,78.782,79.373)
         blend(p,()=>word('先试关节',137,377+43*(1-p),59,q>.69?'#b7deff':amber,'left',565,titleFace,1.4))
         blend(q,()=>word('再定外形',137,475+43*(1-q),59,amber,'left',565,titleFace,1.4))
       })
    }
    if(t>80.445&&t<83.659){
       const k=moving(t,80.445,83.429,.231,.496)
       blend(k,()=>{
         edgeShade(.86,756)
         reveal('工具使用',128,241,107,(t-80.46)/.897)
         let p=ease(t,80.649,81.157)
         blend(p,()=>{
            for(let i=0;i<=48;i++){
               let x=139+i*8.988,top=i%6===0?367:379
               line(x,top,x,393,i<(t-80.54)*48/2.8?amber:'#efeeff70',2.3)
            }
            const q=clamp((t-80.54)/2.8),x=139+431.42*q
            line(x,351,x,409,salt,3.41)
            glow(x,367,51,14,amber,.44)
            word('动作试播',137,463,46,salt,'left',521,titleFace,1.73)
         })
       })
    }
 }
})()
