// 每组反馈只出现一次，整行同步淡入并在固定中心轻轻放大。
track9=function(text,x,y,size,progress,amount=1,color=cream,spacing=1,align='left'){
 if(progress<=0||amount<=0)return
 const phase=ease(progress,.014,.956)
 g.save()
 g.font='585 '+size+'px '+titleFace
 g.letterSpacing=spacing+'px'
 const width=g.measureText(text).width
 const center=align==='center'?x:x+width*.5
 const zoom=.902+.098*phase
 g.translate(center,y);g.scale(zoom,zoom)
 g.globalAlpha*=phase*amount
 g.fillStyle=color;g.textAlign='center';g.textBaseline='middle'
 g.fillText(text,0,0)
 g.restore()
}
