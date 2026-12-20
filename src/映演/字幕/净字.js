// 字幕逐句排在透明小画布上。现场灯光、窗口底色和字幕互相独立。
(()=>{
 const center=960,base=962,size=46,tracking=1.15
 const pre=.063,tail=.144
 // 换句仅与画面硬切相差一两帧时，一起切换。时码保留配音的真实起点。
 const cuts={1:{},5:{13:551,14:609},7:{}}
 function cueIn(s,i){
   const key=cuts[s.n]?.[i+1]
   return key===undefined?s.cues[i].a-pre:key/24
 }
 // 短停顿保留上一行至下一行接上，避免一两帧无字或相邻两句叠印。
 function when(s,t){
   const list=s.cues,i=list.findLastIndex((c,j)=>t>=cueIn(s,j))
   if(i<0)return
   const cue=list[i],next=list[i+1],prev=list[i-1]
   const joined=next&&next.a-cue.b<=.38
   const end=joined?cueIn(s,i+1):cue.b+tail
   if(t>=end)return
   const enter=prev&&cue.a-prev.b<=.38?1:ease(t,cue.a-pre,cue.a+.043)
   const leave=joined?1:1-ease(t,end-.118,end)
   // 低于半个色阶时，8 位帧中还没有可见笔画。
   if(enter*leave<.5/255)return
   return {i,cue,alpha:enter*leave}
 }
 // 根据实际切点锁定字色。画内出现高光、雨点或扫线时不做逐帧的自动反色。
 function onPaper(n,t,line){
   if(n===1&&t<14.2){
      const k=Math.round(24*t)
      return (k>=101&&k<150)||(k>=243&&k<329)
   }
   if(n===1)return !!window.brightFrame
   if(n===2&&t<6.877)return true
   // 反光装甲、亮棚以及记录纸的底部已经变亮，直接在亮面上排深色字。
   if(n===3&&(line===30||line===31||line===32||line===33))return true
   if(n===4&&line===5)return true
   if(n===5&&line===8&&t>=12.43)return true
   if(n===5&&t>=20.69&&t<22.93)return true
   if(n===9&&(t<9.041||(t>=11.3&&t<15.03)))return true
   if(n===8&&t>=17.21&&t<20.96)return true
   return !!window.brightFrame
 }
 // 白字外沿用深蓝细线，亮底改为深字。只保留当前一句的透明字形，出入画一次合成。
 let last
 function lettering(text,paper,scale){
   if(last&&last.text===text&&last.paper===paper&&last.scale===scale)return last
   const type='560 '+size+'px '+titleFace
   const glyph=can(1,1),ctx=glyph.getContext('2d')
   ctx.font=type
   ctx.letterSpacing=tracking+'px'
   const half=Math.ceil(ctx.measureText(text).width/2)+10
   if(half>867)throw Error('字幕超出安全区 '+text)
   glyph.width=2*half*scale;glyph.height=80*scale
   ctx.scale(scale,scale)
   ctx.font=type;ctx.textAlign='center';ctx.textBaseline='middle';ctx.letterSpacing=tracking+'px'
   ctx.lineJoin='round';ctx.lineCap='round'
   ctx.strokeStyle=paper?'rgba(255,255,255,.93)':'rgba(4,12,24,.89)'
   ctx.lineWidth=paper?4.2:4.8
   ctx.strokeText(text,half,40)
   ctx.fillStyle=paper?'#101e30':'#fff'
   ctx.fillText(text,half,40)
   last={text,paper,scale,glyph,half}
   return last
 }
 window.caption21=function(s,t,ctx,density){
   const state=when(s,t)
   if(!state)return
   const {cue,alpha,i}=state
   const paper=onPaper(s.n,t,i+1)
   const {half,glyph}=lettering(cue.text,paper,density)
   ctx.save()
   ctx.shadowColor='transparent';ctx.shadowBlur=0;ctx.shadowOffsetX=0;ctx.shadowOffsetY=0
   ctx.filter='none';ctx.globalCompositeOperation='source-over'
   ctx.globalAlpha=alpha
   ctx.drawImage(glyph,center-half,base-40,half*2,80)
   ctx.restore()
   if(window.onCaption21)window.onCaption21(s.n,i,t,alpha,paper,half,base,cue.text)
 }
})()
