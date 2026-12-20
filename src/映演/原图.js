// 仍从核准图的 zones、nodes、paths 取坐标和文字。图面在同一透视空间内连续展读。
(()=>{
const glyph='-apple-system,"PingFang SC","Hiragino Sans GB",sans-serif'
const colors={
 snow:['#354960','#617993','#273750','#bdd1e3'],
 violet:['#502495','#8350f4','#360b83','#beb3ec'],
 blue:['#063b91','#146dfb','#072e78','#bdd7f1'],
 ice:['#14398f','#4769e1','#0b2161','#bbcaf7'],
 jade:['#00645f','#009e92','#003f48','#a0d8cf'],
 gold:['#a44d08','#df7916','#91400b','#fdcc8a'],
 amber:['#a64a05','#db771d','#74300c','#face97'],
 red:['#aa252c','#f14c46','#921c21','#f1b9ac']
}
const nodeIndex=Object.fromEntries([...nodes,...zones].map(a=>[a[0],a]))
const groupFor={history:'history',context:'base',skill:'base',level:'human',learn:'human',missing:'limit',relay:'value',turn:'human',will:'heart',value:'heart'}
const keyOf=part=>groupFor[part]||'steps'
const hex=(s,p)=>alpha(s,p)
const C=(a,b,t)=>{
 let s='#'
 for(let i=1;i<7;i+=2)s+=Math.round(lerp(parseInt(a.slice(i,i+2),16),parseInt(b.slice(i,i+2),16),clamp(t,0,1))).toString(16).padStart(2,'0')
 return s
}
function gradient(x,y,u,v,colors){
 const b=ctx.createLinearGradient(x,y,u,v)
 for(let [q,c]of colors)b.addColorStop(q,c)
 return b
}
function paper(shot){
 const hue=colors[nodeIndex[keyOf(shot.part)][6]]
 ctx.fillStyle=gradient(-50,80,1020,H,[[0,'#dce9f1'],[.444,'#f7fafc'],[1,'#ecf4f9']])
 ctx.fillRect(0,-80,W,H+250)
 glow(1724,181,901,'#fff4d6',.84)
 glow(1317,1097,1245,hue[3],.25)
 glow(894,547,964,'#ffffff',.71)
 // 外侧等高线像压在纸内的浅纹，只出现在拓扑图边缘。
 const spacing=54
 for(let y0 of [17,1684]){
    const direction=y0===17?-1:1
    for(let i=0;i<23;i++){
      const p=[]
      for(let j=-35;j<=35;j++){
         const x=view[0]+j*view[2]*.035
         const y=y0+direction*(14*i+38*Math.sin(x*.0047+.063*i)+13*Math.sin(x*.008-.091*i))
         p.push(proj(x,y,-14-2*i))
      }
      poly(p,null,hex(hue[0],.082-i*.003),.78,[],false)
    }
 }
 for(let x=spacing*Math.floor((view[0]-view[2]*1.28)/spacing);x<view[0]+view[2]*1.28;x+=spacing){
    poly([proj(x,view[1]-view[2]*.94,-9),proj(x,view[1]+view[2]*.685,-9)],null,'#18426e08',.829,[],false)
 }
 for(let y=spacing*Math.floor((view[1]-view[2]*.76)/spacing);y<view[1]+view[2]*.591;y+=spacing){
    poly([proj(-5000,y,-9),proj(12000,y,-9)],null,'#18426e08',.829,[],false)
 }
}
function rounded(x,y,w,h,rad,z,dx=0,dy=0){
 const r=Math.min(rad,h/2,w/2),verts=[]
 for(let i=0;i<4;i++){
   let hX=x+(i===0||i===3?r:w-r),hY=y+(i<2?r:h-r)
   for(let j=0;j<=9;j++){
      let a=(i+2+j/9)*Math.PI/2
      let [X,Y]=proj(hX+r*Math.cos(a),hY+r*Math.sin(a),z)
      verts.push([X+dx,Y+dy])
   }
 }
 return verts
}
const E=(x,a,b)=>ease((x-a)/(b-a))
const F=(a,b,x)=>lerp(a,b,E(x,0,1))
function label(name,x,y,z,size,weight,c,width,job='',horiz='center',height=1){
 const p=proj(x,y,z)
 if(p[0]<-width*p[2]||p[0]>W+width*p[2]||p[1]<-96||p[1]>H+99)return
 const a=proj(x+1,y,z),b=proj(x,y+1,z)
 const A=a[0]-p[0],B=a[1]-p[1],U=b[0]-p[0],V=b[1]-p[1]
 const adj=height
 ctx.save()
 ctx.translate(p[0],p[1]);ctx.transform(A,B,U*adj,V*adj,0,0)
 ctx.textAlign=horiz;ctx.textBaseline='middle'
 ctx.font=weight+' '+size+'px '+glyph
 // 每个字只在当前机位排印一次，整张卡片共用一个前景色。
 ctx.fillStyle=c
 let l=ctx.measureText(name).width
 if(l>width){size*=width/l;ctx.font=weight+' '+size+'px '+glyph;l=width}
 // 用四角投影检测完整词组。运镜过程中留到能看清整句话时再出现，避免半个字停在画幅边缘。
 const ax=horiz==='center'?-l/2:0,box=[[ax,-.495*size],[ax,.495*size],[ax+l,.495*size],[ax+l,-.495*size]]
 const xx=box.map(([u,v])=>p[0]+A*u+U*v*adj),yy=box.map(([u,v])=>p[1]+B*u+V*v*adj-dy11)
 const left=Math.min(...xx),right=Math.max(...xx),top=Math.min(...yy),bottom=Math.max(...yy)
 const margin=Math.min(left,W-right,top-3,929-bottom,Math.max(left-326,top-132))
 ctx.globalAlpha*=lerp(E(margin,-5,30+Math.min(62,l*.067)),1,overview11)
 ctx.fillText(name,0,.018*size)
 if(job){
    measure.push({id:job,text:name,x:left,right,y:top,bottom,px:size*Math.hypot(V,U)*adj,opacity:ctx.globalAlpha})
 }
 ctx.restore()
}
function zone(m,shot){
 // 说到取舍，只展开片例中的两项。回到总图时仍展示全部六项及原来的连线。
 if(shot.part==='missing'&&m[0]==='value')m=[...m.slice(0,4),414,...m.slice(5)]
 const [id,x,y,w,h,name,key]=m,c=colors[key]
 const zone=shot.sig[id]||{},a=zone.light||0
 let q=zone.vis??0
 const all=shot.all
 const inside=['parts','value','heart'].includes(id)
 if(!inside&&!q&&shot.all<.999){
    const isHere=keyOf(shot.part)===id
    q=isHere?.383:shot.dash?.118:.093
 }
 q=lerp(q,1,all)
 if(q<=.009)return
 const p=rounded(x,y,w,h,inside?16:34,.09)
 if(outside(p))return
 const k=proj(x+w/2,y+h/2)[2]
 ctx.save()
 ctx.globalAlpha=q
 const fade=inside?.783:1
 const grad=gradient(p[0][0],p[0][1],p[21][0],p[21][1],[[0,hex(c[3],.42*fade)],[.54,'#ffffff48'],[1,hex(c[3],.26*fade)]])
 poly(p,grad,hex(c[1],inside?.66:.526),Math.max(1,k*(1.17+a*1.2)),[Math.max(5,k*7.8),Math.max(3,k*5.3)])
 if(id==='value'&&shot.part==='relay'&&all<.4){
    const visible=E(shot.t,49.634,50.256)
    if(visible>.01){
       label(name,x+14,y+31,1,22+visible*4,650,c[0],w-28,visible>.67?'zone:'+id:'','left')
    }
 }else if(id!=='history'||shot.compare>.3||all>.38){
    // 缓移地图边缘时让非重点标题随位置淡出，完整文字在收束全景恢复。
    const spot=proj(x+19,y+25,0),L=spot[0],Y=spot[1]-dy11
    const ok=Math.min(E(L,18,57),E(W-L,Math.min(400,w*.77)*k,Math.min(450,w*.907)*k),E(Y,8,64),Math.max(E(Y,106,171),E(L,330,407)))
    ctx.globalAlpha*=Math.max(all,inside?ok:0)
    // 金色分组的标题与升起的“有效需求”保持相同深度，避免它的上沿挡住组名。
    const climb=id==='heart'?(shot.sig.goal?.light||0)*(1-all):0
    label(name,x+19,y+(inside?26:29)-13*climb,1+35*climb,inside?19.35:20.31,610,c[0],w-32,'','left')
 }
 ctx.restore()
}
function outside(p){
 return p.every(a=>a[0]<-110)||p.every(a=>a[0]>W+110)||p.every(a=>a[1]<-70)||p.every(a=>a[1]>H+122)
}
// 几何抬升时保持中心的投影稳定，给文字增加面积，同时留出箭头所在的负空间。
function tile(m,shot){
 if(shot.t>=32&&shot.sig?.next?.example&&m[0]==='next')m=[...m.slice(0,5),shot.sig.next.example,...m.slice(6)]
 if(shot.t>=32&&['judge','correct','range','skill'].includes(shot.part)&&m[0]==='step')m=[...m.slice(0,5),'单步决策',...m.slice(6)]
 if(shot.part==='missing'){
   const key=m[0]
   if(key==='why')m=[key,5219,338,223,102,m[5],'gold']
   if(key==='choice')m=[key,5219,494,223,105,m[5],'gold']
   if(key==='lost')m=[...m.slice(0,5),'AI 无从取舍',...m.slice(6)]
   if(key==='goal')m=[...m.slice(0,5),'有效需求',...m.slice(6)]
 }
 const [id,x,y,w,h,name,key,priority]=m,c=colors[key],info=shot.sig[id]
 let light=(info?.light||0)*(1-shot.all)
 const exists=info?.vis??(shot.dash?.083:0)
 let visible=lerp(exists,1,shot.all)
 if(visible<.008)return null
 const anchorX=x+.5*w,anchorY=y+.5*h
 const s=proj(anchorX,anchorY,0)[2]
 // 把透视高度固定在同一层，只围绕原有中心放大。层次由倒角和接触阴影给出。
 const maxGain=id==='want'?.16:priority===2?.133:w<=178?.089:w<=229?.104:.116
 const pressure=E(light,.036,.974)
 const k=1+maxGain*pressure
 const thickness=8.46+1.31*pressure
 const Z=10.95
 const Y=anchorY
 const h2=h*(1+(k-1)*1.115),w2=w*k
 const [px,py]=proj(anchorX,Y,Z)
 // 避免周边词被镜头切成半个字，也给底部旁白留出白场。
 const edgeSoft=Math.min(E(px,-7,w2*s*.51+5),E(W-px,-7,w2*s*.53+5),E(py-dy11,-9,h2*s*.46+13),E(H-py+dy11,89,173+h2*s*.45))
 visible*=lerp(1,Math.max(.013,edgeSoft),1-Math.min(1,Math.max(light*1.07,shot.all)))
 if(visible<.022)return null
 const a=rounded(anchorX-w2*.5,Y-h2*.5,w2,h2,Math.min(13,h*.172),Z)
 if(outside(a))return null
 // 整个节点一起淡出，避免左上角的定位示意或底部字幕盖住文字。
 const left=Math.min(...a.map(v=>v[0])),right=Math.max(...a.map(v=>v[0]))
 const top=Math.min(...a.map(v=>v[1]))-dy11,bottom=Math.max(...a.map(v=>v[1]))-dy11
 const margin=Math.min(left,W-right,top,931-bottom,Math.max(left-322,top-132))
 visible*=lerp(E(margin,-24,35),1,shot.all)
 if(visible<.018)return null
 // 短镜头只显示主词。所有原始注解留在独立的互动地图和节点说明中。
 const drawnName=name.split('|')[0]
 return {id,x:anchorX,y:Y,cy:anchorY,w:w2,h:h2,Z,light,visible,c,name:drawnName,s,a,px,py,thickness,priority,key}
}
function chip(m){
 const {id,x,y,w,h,Z,light:l,visible:v,c,name,s,a,px,py,thickness,priority}=m
 const r=Math.min(13,h*.172)
 const bright=E(l,.033,.85)
 const sx=x-w/2,sy=y-h/2
 const z=Z-thickness
 ctx.save();ctx.globalAlpha=v
 const shadow=(dx,dy,blur,al)=>{
    ctx.save();ctx.shadowColor=hex('#071b34',al);ctx.shadowBlur=blur*D
    ctx.shadowOffsetX=dx*D;ctx.shadowOffsetY=dy*D
    poly(rounded(sx,sy,w,h,r,z),'#e9f1f7')
    ctx.restore()
 }
 shadow(s*(3.82+5.47*l),s*(6.92+11.87*l),s*(12.37+l*9),.131+.113*l)
 shadow(.84*s,2.38*s,(1.76+l*6.6)*s,.189-.075*l)
 const side=gradient(px-w*s/2,py,px+w*s/2,py,[[0,C('#9fb8c9',c[2],.139+bright*.81)],[.07,C('#edf6fd',c[0],.15+.84*bright)],[.16,C('#9db1bf',c[2],.22+.72*bright)],[.64,C('#c2d7e2',c[2],.184+.802*bright)],[.959,C('#aabed2',c[2],.286+.686*bright)],[1,C('#6b87a5',c[2],.33+.67*bright)]])
 const skirt=rounded(sx,sy,w,h,r,z)
 poly(skirt,side)
 for(let i=0;i<skirt.length;i++){
   const j=(i+1)%a.length
   if((a[j][0]-a[i][0])*(skirt[i][1]-a[i][1])-(a[j][1]-a[i][1])*(skirt[i][0]-a[i][0])<0)poly([skirt[i],skirt[j],a[j],a[i]],side,side,.8)
 }
 const trim=rounded(sx+.3,sy+.3,w-.6,h-.6,r,Z-thickness*.41)
 poly(trim,null,hex(c[1],.481),s*1.13)
 const hot=priority===2
 const off=C('#f9fcff',c[3],hot?.64:priority?.293:.084)
 // 色相、明度同时作用于整个顶面，反差越过中点时整词换墨色，面上没有移动的分界。
 const on1=C(c[1],c[2],.31),on2=C(c[1],c[2],.55),on3=C(c[1],c[2],.82)
 const tone=E(l,.163,.838)
 const mid=C(off,on2,tone)
 const luminance=color=>{
    const coeff=[.2126,.7152,.0722]
    return coeff.reduce((sum,v,i)=>{
      const k=parseInt(color.slice(2*i+1,2*i+3),16)/255
      return sum+v*(k<=.04045?k/12.92:((k+.055)/1.055)**2.4)
    },0)
 }
 // 翻转字色附近收拢两端的亮度，让同一行的首尾都能读清。
 const yMid=luminance(mid)
 const dark=yMid<.182
 const unify=1-E(Math.abs(yMid-.182),.015,.08)
 const body=gradient(px-w*s*.26,py-h*s*.85,px+w*s*.28,py+h*s*.60,[
   [0,C(C('#ffffff',on1,tone),mid,unify)],[.51,mid],[1,C(C(C(off,c[3],.173),on3,tone),mid,unify)]])
 const rim=gradient(px,py-h*s*.51,px,py+h*s*.54,[[0,'#ffffff'],[.29,C('#f7fbfd',c[3],bright)],[1,C('#cbdce7',c[2],bright)]])
 poly(a,body,rim,Math.max(.93,s*1.15))
 const top=rounded(sx+1.58,sy+1.6,w-3.16,h-3.2,r-1.62,Z+.01)
 poly(top,null,hex(C(c[1],'#ffffff',bright),.147+.106*bright),Math.max(.75,s*.67))
 const ink=dark?'#ffffff':C(C('#152d42',c[2],.49),'#01050c',Math.min(1,tone*1.94))
 const size=h*(id==='person'?.34:id==='want'?.466:id==='harness'?.359:id==='release'?.367:id==='ai'?.469:.399)
 const rectified=1+Math.min(.163,.528*(1/Math.cos(view[3])-1))
 // 不切换字重，防止同一个词在镜头中跳宽。整行上下左右始终居中。
 label(name,x,y,Z+.026,size,636,ink,w*.868,id,'center',rectified)
 const mark=measure.at(-1)
 if(mark?.id===id)Object.assign(mark,{light:l,tone,ink,mid,k:w/(nodeIndex[id][3]||w),press:dark})
 ctx.restore()
}

function shape(edge){
 let a=[]
 for(let i=7;i<edge.length;i+=2)a.push([edge[i],edge[i+1]])
 return a
}
function slice(points,phase){
 const lengths=points.slice(1).map(([x,y],j)=>Math.hypot(x-points[j][0],y-points[j][1]))
 let dist=phase*lengths.reduce((a,b)=>a+b,0),ps=[points[0]]
 for(let i=1;i<points.length;i++){
   const l=lengths[i-1]
   if(dist>=l-.0001)ps.push(points[i])
   else{
     ps.push(points[i-1].map((v,j)=>lerp(v,points[i][j],dist/l)))
     break
   }
   dist-=l
 }
 return ps
}
function route(m,index,shot,raised){
 if(shot.part==='missing'&&[41,43].includes(index)){
   m=m.slice()
   m[2]=index===41?'AI 主动追问':'无从推断时'
 }
 const [a,b,text,tx,ty,key,type]=m
 const c=colors[key],info=shot.links[index]
 const global=shot.all
 let phase=info?.phase??0
 const amount=lerp(info?.vis??(shot.dash?.077:0),1,global)
 if(amount<.008)return
 const ps=shape(m)
 const k=lerp(1.,0.,global)
 const strong=phase>.001
 const val=(info?.tag||0)*(1-global)
 const prim=C(c[1],c[0],.193+.391*global)
 const path=ps.map(q=>proj(...q,2.17))
 const drawLabels=!!info||global>.38
 if(outside(path)&&!(tx&&drawLabels))return
 const w=clamp(scale*(2.413+.644*k),1.,6.81)
 const broken=type.includes('d')
 const dots=broken?[Math.max(4.1,scale*12.),Math.max(2.91,scale*9.1)]:[]
 const arrow=(source,target,strength,tip)=>{
    const [X,Y]=target,angle=Math.atan2(Y-source[1],X-source[0])
    let depth=clamp(target[2]*(tip?14:12.5),5.,32.14)
    ctx.save();ctx.translate(X,Y);ctx.rotate(angle)
    poly([[-depth,.415*depth],[0,0],[-depth,-.415*depth]],null,strength,w*1.143,[],false)
    ctx.restore()
 }
 ctx.save()
 ctx.globalAlpha=amount
 const ink=hex(c[1],lerp(.352,.978,global))
 poly(path,null,ink,w*.746,dots,false)
 // 出发和抵达时，高亮段依次走完原始的每个折点。
 if(strong&&k>.01){
    const walk=slice(ps,phase).map(p=>proj(...p,2.28))
    const moving=E(phase,0,.071)*(1-E(phase,.89,1))*k
    ctx.save();ctx.globalAlpha*=k
    poly(walk,null,hex(c[3],.68),w*2.16,dots,false)
    poly(walk,null,prim,w*1.18,dots,false)
    let tail=walk.at(-1)
    if(moving>.1&&!type.includes('n')&&!type.includes('b')){
       arrow(walk.at(-2),tail,prim,true)
       let after=slice(ps,Math.max(0,phase-.1)).at(-1)
       let start=proj(...after,2.28)
       if(tail[0]===start[0]||tail[1]===start[1])poly([start,tail],null,hex(c[1],.83*moving),w*1.34,[],false)
    }
    ctx.restore()
 }
 // 端点仅以投影内缩处理被抬起文字遮挡的箭头，折线数据及箭头方向保持原图。
 function endpoint(from,to,id){
    const m=raised[id]
    const cap=ps.at(to).slice(),last=ps.at(from)
    let axis=cap[0]===last[0]?1:0
    const side=Math.sign(cap[axis]-last[axis])
    const base=nodeIndex[id]
    if(m){
       const offset=(axis===0?m.w-base[3]:m.h-base[4])*.5
       let gap=axis===0?4:side>0?2+m.Z*Math.tan(view[3]):1.87
       cap[axis]-=side*Math.max(0,offset+gap)
    }
    arrow(proj(...last,2.24),proj(...cap,2.24),strong&&phase>.966||global>.68?prim:ink,false)
 }
 const traveling=strong&&k>.01&&E(phase,0,.071)*(1-E(phase,.89,1))*k>.1&&!type.includes('b')
 if(!type.includes('n')&&!traveling&&(phase>.9||global>.18||!info))endpoint(-2,-1,b)
 if(type.includes('b'))endpoint(1,0,a)
 if(text&&drawLabels&&!parent.lift20?.(shot,index)){
    let z=2.73+val*4.7
    let sz=18.76+val*3.5
    let width=640
    const long=index===14||index===28||index===37
    if(long){
       const ratio=clamp(1/scale,.65,1.8)
       sz=lerp(18.76,Math.max(25.,(index===14?54:45.1)*ratio),val)
       width=lerp(530,1590,val)
    }else if(Math.abs(ps[1][0]-ps[0][0])>0){
       width=ps.length===2?Math.max(48,Math.abs(ps[1][0]-ps[0][0])*.926):244
    }else width=index===18?117:176
    let pos=ty
    if(long)pos-=19*val
    if(index===14)pos-=8.4*val
    if(index===29)pos+=9*(1-global)
    if(index===39)pos-=16*(1-global)
    ctx.save()
    // 讲解关系时才显出关系词。折线全程保留，收尾全景完整呈现。
    ctx.globalAlpha*=lerp(E(val,.011,.544),1,global)
    ctx.shadowColor='#ffffff';ctx.shadowBlur=3*D
    let left=tx
    if([5,6,7].includes(index)){
      width=index===7?90:index===6?88:84
      if(index===7){left-=2.6*(1-global);pos-=2*(1-global)}
      if(index===5||index===6){left-=1*(1-global);pos-=2*(1-global)}
    }
    if(index===1)width=90
    if(index===15){left+=5.1*(1-global);width=lerp(75,98,global);pos-=20*(1-global)}
    if(index===34&&raised.try&&raised.learn){
       // 两端依次抬起会改变字与节点的间隔。关系词在实际留白中居中，折线的两个端点不动。
       const first=raised.try.x+raised.try.w*.5,second=raised.learn.x-raised.learn.w*.5
       left=lerp((first+second)*.5-1,tx,global)
       width=lerp(Math.max(76,(second-first)*.853),width,global)
       pos-=4.5*(1-global)
    }
    if(index===43){left-=11*(1-global);width*=1-.102*(1-global)}
    if(shot.part==='missing'&&index===41){sz+=val*7.11;pos-=val*7.63}
    if(index===40)pos-=14*(1-global)
    label(text,left,pos,z,sz,560+88*val,C(c[0],c[2],.287),width,val>.67?'path:'+index:'','center',1.042)
    ctx.restore()
 }
 ctx.restore()
}
function original(shot){
 const d=shot.compare||0
 if(shot.part==='history'||shot.all>.001){
    ctx.save()
    ctx.globalAlpha=shot.part==='history'?1:shot.all
    for(let [str,y]of [['前两次',269],['工业革命',292]])label(str,42,y,1,18.7,561,colors.snow[0],108,'','left')
    ctx.globalAlpha=Math.max(shot.all,d)
    for(let [str,y]of [['本次',463],['AI 变革',486]])label(str,43,y,1,18.7,560,colors.blue[0],108,'','left')
    for(let s of [[168,450],[624,913]])poly(s.map(x=>proj(x,379,1)),null,'#6b8da49a',1.12*scale,[13*scale,11*scale],false)
    label('// 类比对照 //',533,376,1,18.73,530,colors.snow[0],157)
    ctx.restore()
 }
 if(shot.all>.001){
    ctx.save();ctx.globalAlpha=shot.all
    label("AI 的下一步：智能边界与人的判断",14,38,0,40,570,"#132e43",780,'','left')
    label("逻辑拓扑图 · 节点为概念，连线为关系",14,80,0,20.5,470,"#556b7a",460,'','left')
    ctx.restore()
 }
}
function locator(shot){
 if(shot.all>.99)return
 ctx.save()
 ctx.globalAlpha=(1-(shot.hallFade||0))*(1-shot.all)*(1-E(shot.match||0,0,.31))*(shot.part==='measure'?E(shot.t,5.202,5.709):1)
 const x=57,y=48+dy11,w=254,r=w/6000
 let color=colors[nodeIndex[keyOf(shot.part)][6]]
 ctx.save();ctx.translate(x,y)
 // 位置示意不另造抽象圆点，八个区、全部节点及长回线都来源于原图。
 ctx.shadowColor='#15355127';ctx.shadowBlur=18*D;ctx.shadowOffsetY=4*D
 ctx.beginPath();ctx.roundRect(-13,-12,w+26,1613*r+24,15)
 ctx.fillStyle='#faffffff';ctx.fill()
 ctx.restore()
 function drawMap(opacity){
   ctx.save();ctx.translate(x,y);ctx.scale(r,r)
   for(let [id,X,Y,W,H,name,key] of zones){
     const [a,b,c,d]=colors[key]
     ctx.fillStyle=hex(d,.364*opacity);ctx.fillRect(X,Y,W,H)
     ctx.strokeStyle=hex(a,.78*opacity);ctx.lineWidth=13;ctx.strokeRect(X,Y,W,H)
   }
   for(let m of paths){
      let ps=shape(m)
      poly(ps,null,hex(colors[m[5]][0],.72*opacity),14,[],false)
   }
   for(let [id,X,Y,W,H,name,k]of nodes){
      const a=shot.sig[id]
      const high=a&&a.light>.38
      ctx.fillStyle=hex(colors[k][high?2:0],high?1:opacity*.69)
      ctx.fillRect(X,Y,W,H)
   }
   ctx.restore()
 }
 drawMap(.556)
 const x0=x+clamp(view[0]-.5*view[2],0,6000)*r
 const x1=x+clamp(view[0]+.5*view[2],0,6000)*r
 const y0=y+clamp(view[1]-.271*view[2]/cy,0,1613)*r
 const y1=y+clamp(view[1]+.271*view[2]/cy,0,1613)*r
 ctx.save()
 ctx.beginPath();ctx.rect(x0,y0,x1-x0,y1-y0);ctx.clip()
 drawMap(1.)
 ctx.restore()
 ctx.fillStyle=hex(color[1],.102)
 ctx.strokeStyle=color[0];ctx.lineWidth=2.93
 ctx.beginPath();ctx.roundRect(x0-2,y0-2,x1-x0+4,y1-y0+4,4.71);ctx.fill()
 ctx.save();ctx.strokeStyle='#fff';ctx.lineWidth=6;ctx.stroke();ctx.restore();ctx.stroke()
 ctx.restore()
}
// 纸面下方保留字幕的空间。先保存这块未画折线的原纸，图面亮度与纹理都保持一致。
const reserve11=document.createElement('canvas')
function blankStrip11(shot){
 const span=shot.part==='will'?441:395
 const w=2*(span+92),x=960-w/2,y=867,h=213
 if(reserve11.width!==w*D||reserve11.height!==h*D){
   reserve11.width=w*D;reserve11.height=h*D
 }
 const p=reserve11.getContext('2d')
 p.globalCompositeOperation='copy'
 p.drawImage(canvas,x*D,y*D,w*D,h*D,0,0,w*D,h*D)
 p.globalCompositeOperation='destination-in'
 const a=p.createLinearGradient(0,0,0,h*D)
 a.addColorStop(0,'#fff0');a.addColorStop(.327,'#fff');a.addColorStop(1,'#fff')
 p.fillStyle=a;p.fillRect(0,0,w*D,h*D)
 const b=p.createLinearGradient(0,0,w*D,0)
 b.addColorStop(0,'#fff0');b.addColorStop(92/w,'#fff')
 b.addColorStop(1-92/w,'#fff');b.addColorStop(1,'#fff0')
 p.fillStyle=b;p.fillRect(0,0,w*D,h*D)
 return ()=>{
   ctx.save();ctx.setTransform(1,0,0,1,0,0)
   ctx.globalAlpha=1-shot.all
   ctx.drawImage(reserve11,x*D,y*D)
   ctx.restore()
 }
}
let dy11=57,overview11=0
window.mapSpace11=()=>({nodes,zones,paths})
window.paper11=async (t,part,density,plates,stack=false)=>{
 let shot=window.mapAct11(t,part)
 view=shot.cam
 overview11=shot.all
 W=1920;H=1080;D=density
 if(canvas.width!==W*D){canvas.width=W*D;canvas.height=H*D}
 dy11=(57-22*shot.all)*(1-(shot.match||0))
 focal=1.491*W;cy=Math.cos(view[3]);sy=Math.sin(view[3]);ca=Math.cos(view[4]);sa=Math.sin(view[4]);scale=W/view[2]
 ctx.setTransform(D,0,0,D,0,-dy11*D)
 ctx.lineCap='round';ctx.lineJoin='round'
 measure=[]
 paper(shot)
 zones.forEach(m=>zone(m,shot))
 original(shot)
 const clearRoute=blankStrip11(shot)
 const chips=nodes.map(m=>tile(m,shot)).filter(Boolean).sort((a,b)=>a.light-b.light)
 const raised=Object.fromEntries(chips.map(m=>[m.id,m]))
 paths.forEach((m,i)=>route(m,i,shot,raised))
 clearRoute()
 chips.forEach(chip)
 if(plates.hall&&shot.hallFade>.001){
   ctx.save();ctx.globalAlpha=shot.hallFade
   ctx.drawImage(plates.hall.screen,0,dy11,W,H)
   ctx.restore()
 }
 if(shot.models.length&&parent.tabletop11){
    const image=await parent.tabletop11({shot,density,plates,cam:view,focal})
    const mat=shot.match||0
    if(mat>.001){
      ctx.fillStyle=hex('#0f1725',E(mat,.053,.684))
      ctx.fillRect(0,0,W,H+111)
    }
    ctx.save();ctx.globalAlpha*=shot.propOpacity??1
    if(image)ctx.drawImage(image,0,0,W,H)
    ctx.restore()
    if(plates.full&&mat>.802){
      ctx.save();ctx.globalAlpha=E(mat,.804,.997)
      ctx.drawImage(plates.full,0,dy11,W,H);ctx.restore()
    }
 }
 const test=shot.models.find(x=>x.kind==='check'&&x.recheck)
 if(test){
    const t=shot.t, enter=E(t,34.43,35.21), leave=1-E(t,39.88,40.377)
    ctx.save()
    ctx.globalAlpha=test.k*enter*leave
    const ink=C('#183c79','#064b46',E(t,39.11,39.49))
    label('自主验收',test.x-9,test.y-259,11.7,44,665,ink,352,'station','center',1.1)
    ctx.restore()
 }
 locator(shot)
 // 独立审图时也按正式机位核算浮起字面的尺寸及安全框。
 if(!stack&&parent.expose20){
    ctx.save();ctx.setTransform(D,0,0,D,0,0)
    measure.push(...parent.expose20(ctx,shot,paths,D))
    ctx.restore()
 }
 window.mapCheck11={t,part,view,measure:[...measure],models:shot.models.map(({kind,x,y,w,k})=>[kind,...proj(x,y,0),w,k])}
 return canvas
}
})()
