// 关系词在轨道上投影。摄像机连续扫过纸面，字面只在当前帧曝光一次，虚线和折点照常随透视移动。
(()=>{
const font='-apple-system,"PingFang SC","Hiragino Sans GB",sans-serif'
const clamp=t=>Math.max(0,Math.min(t,1))
const ease=(t,a,b)=>{const p=clamp((t-a)/(b-a));return p*p*(3-2*p)}
const mix=(a,b,t)=>a+(b-a)*t
const range={
 14:['relay',41.31,41.96,44.345,44.897],
 37:['will',39.137,39.727,40.958,41.433],
 39:['will',47.028,47.59,49.074,49.594],
 28:['value',57.478,58.047,59.585,60.053]
}
window.lift20=(shot,id)=>range[id]?.[0]===shot.part&&shot.all<.01
// 与总图共用焦距及主点。回看特写时始终从真实的路径表读取折点，不再手填屏幕坐标。
function planes(shot){
 const [x,y,width,angle,r]=shot.cam
 const sc=1920/width,c=Math.cos(r),s=Math.sin(r),f=1920*1.491
 return (u,v,z=2.28)=>{
    const a=sc*((u-x)*c-(v-y)*s),b=sc*((u-x)*s+(v-y)*c)
    const p=f/Math.max(.18*f,f-(b*Math.sin(angle)+z*sc*Math.cos(angle)))
    return [960+a*p,483+(b*Math.cos(angle)-z*sc*Math.sin(angle))*p]
 }
}
function glide(endpoints,pos,i=0){
 const [a,b]=endpoints
 return a[1-i]+(b[1-i]-a[1-i])*(pos-a[i])/(b[i]-a[i])
}
function drawFace(ctx,row,high,alpha,stage,density,tilt){
 const {x,y,id,text,px,words,hot}=row
 const plum=id===14,deep=plum?'#3c1c77':'#722b04',top=plum?'#6430ba':'#b65009'
 const shadow=plum?'#31234945':'#5526094b',rim=plum?'#cba9ed':'#f6bf77'
 const squeeze=.935+.065*high
 ctx.save()
 ctx.globalAlpha*=alpha
 ctx.translate(x,y)
 ctx.rotate(tilt)
 ctx.scale(squeeze,squeeze)
 ctx.textBaseline='middle'
 ctx.textAlign='left'
 ctx.lineJoin='round'
 ctx.fontKerning='normal'
 function type(i){
    const active=i===hot
    const size=px*(active?1:(id===14?.926:id===37?.883:id===28?.836:.779))
    ctx.font=(active?735:596)+' '+size+'px '+font
    ctx.letterSpacing=(px*(active?.022:.015))+'px'
 }
 let widths=words.map((s,i)=>{type(i);return ctx.measureText(s).width})
 const gap=id===37?6:id===14?1:px*.112
 let span=widths.reduce((x,y)=>x+y,0)+(words.length-1)*gap
 function write(col,x0,y0,stroke=0){
   let left=-span/2+x0
   if(!stroke)ctx.fillStyle=col
   else {ctx.lineWidth=stroke;ctx.strokeStyle=col}
   words.forEach((s,i)=>{
      type(i)
      const y=y0+px*(i===hot?.033:.066)
      if(stroke)ctx.strokeText(s,left,y)
      else ctx.fillText(s,left,y)
      left+=widths[i]+gap
   })
 }
 const relief=px*(.027+.018*high)
 // 让字和节点处在同一个光场中，底下保留一条明亮的金属倒角。
 ctx.save()
 ctx.shadowColor=shadow
 ctx.shadowOffsetX=px*.041*density;ctx.shadowOffsetY=px*.117*density
 ctx.shadowBlur=px*.109*density
 write(deep,.3,relief)
 ctx.restore()
 write('#fffdf8',-.32,-.1,Math.max(2,px*.064))
 write(rim,.46,relief*.61,Math.max(1,px*.029))
 const face=ctx.createLinearGradient(-span/2,-px*.46,span/2,px*.37)
 face.addColorStop(0,deep);face.addColorStop(.389,top);face.addColorStop(.83,deep);face.addColorStop(1,top)
 write(face,0,0)
 // 关系词随路线抬起，不再叠加横向扫光。
  ctx.restore()
 const half=span*squeeze*.51,tall=px*.55+Math.abs(tilt)*half
 return {id:'path:'+id,text,x:x-half,right:x+half,y:y-tall,bottom:y+tall,px,opacity:alpha,alpha}
}
function rail(ctx,pts,w,tint){
 ctx.beginPath()
 for(const [i,[x,y]] of pts.entries())i?ctx.lineTo(x,y):ctx.moveTo(x,y)
 ctx.strokeStyle=tint;ctx.lineWidth=w;ctx.stroke()
}
// 高频细节随底图运动，几何深度大的字只带少量同方向的视差。标记始终和线相接。
window.expose20=(ctx,shot,paths,density)=>{
 const t=shot.t,p=planes(shot),rot=shot.cam[4],out=[]
 for (const [key,[part,a,b,c,d]]of Object.entries(range)){
   const id=+key
   if(shot.part!==part||t<=a||t>=d)continue
   const edge=paths[id],text=edge[2]
   const lead=ease(t,a,b),exit=ease(t,c,d),rise=lead*(1-exit)
   const drift=ease(t,a,d),light=ease(t,b-.2,c+.094)
   const alpha=ease(rise,.055,.817)
   if(alpha<=.001)continue
   const pts=[]
   for(let j=7;j<edge.length;j+=2)pts.push(p(edge[j],edge[j+1]))
   let x,y,px,words,hot=1,tilt=rot*.24
   ctx.save()
   ctx.lineCap='round';ctx.lineJoin='round'
   if(id===39){
      // 从雄心接出折线，词在上方的负空间内长成。转弯时指向实际线段，终点交给目标卡片。
      words=[text.slice(0,2),text.slice(2)]
      x=971-69*drift+32*(1-lead)-28*exit
      y=300+135*drift-29*exit+20*(1-lead)
      px=79
      const yy=y+px*.792
      const anchor=glide(pts.slice(1,3),yy,1)
      const right=Math.min(anchor-1,x+px*2.91)
      const left=x-px*2.815
      const g=ctx.createLinearGradient(left,0,anchor,0)
      g.addColorStop(0,'#c3660800');g.addColorStop(.51,'#db780ac9');g.addColorStop(1,'#d06b0188')
      ctx.save();ctx.globalAlpha*=alpha
      const tip=mix(anchor,left,lead)
      rail(ctx,[[tip,yy],[anchor,yy]],2.3,g)
      rail(ctx,[[Math.max(tip,right-67),yy],[right,yy]],3.7,'#b75804')
      rail(ctx,[[anchor,yy-9],[anchor,yy+8]],5,'#ad4b01')
      ctx.restore()
   }else{
      const l=pts.slice(1,3)
      if(id===28){
         words=[text.slice(0,2),text.slice(2)]
         x=1064-164*drift+16*(1-rise)
         y=459+48*drift-11*exit
         px=94
      }else if(id===37){
         const n=text.indexOf('·')
         words=[text.slice(0,n+1),text.slice(n+1)]
         x=1046-158*drift+22*(1-rise)
         y=glide(l,x)-66
         px=52
      }else{
         const n=text.indexOf('价值信息')
         words=[text.slice(0,n),text.slice(n)]
         x=992-70*drift
         y=glide(l,x)-65
         px=55
      }
      if(id===28){
         // 水平段从字下掠过，无需插入悬空的光点或另画一条路径。
         const right=Math.min(x+238,l[1][0]-2),left=Math.max(x-238,l[0][0]+3)
         if(right>left+7){
           ctx.save();ctx.globalAlpha*=alpha
           const sh=ctx.createLinearGradient(left,0,right,0)
           sh.addColorStop(0,'#fda31c00');sh.addColorStop(.47,'#ee911d75');sh.addColorStop(1,'#fda31c00')
           rail(ctx,[[left,glide(l,left)],[right,glide(l,right)]],14,sh)
           ctx.restore()
         }
      }
   }
   const row={x,y,id,text,px,words,hot}
   out.push(drawFace(ctx,row,rise,alpha,light,density,tilt))
   ctx.restore()
 }
 return out
}
})()
