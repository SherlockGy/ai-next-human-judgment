// 原始程序中的几行在对应的拍摄镜头上出现，随主体错开焦面。
function codeExposure(lines,p,from=0,count=6,{x=99,y=276,sz=25,alpha=1,rate=.59}={}){
 if(alpha<.001)return
 blend(alpha,()=>{
   low9(.87)
   const widest=53,hh=sz*1.62
   g.save();g.translate(x-26+24*p,y+42-63*p);g.transform(1,-.037,.052,1,0,0)
   for(let j=0;j<count;j++){
     const line=lines[from+j]||''
     let visible=clamp((p*count*1.68-j)*1.14)
     if(visible<=0)continue
     let txt=line.slice(0,Math.ceil(Math.min(widest,line.length)*visible))
     let yy=j*hh;
     let xx=0
     for(const entry of txt.split(/([0-9.]+|if|int|const|let|return|float3|float|for|struct|vec[234])/g)){
       let hue=entry.match(/^(if|int|for|let|const|return|float|float3|vec[234])$/)?'#77d7ff':entry.match(/\d/)?'#ffc086':'#f1f5ff'
       word(entry,xx,yy,sz,hue,'left',480,codeFont)
       xx+=entry.length*sz*.6021
     }
     if(visible<1)paint(honey,1,xx,yy-sz*.53,2,sz*1.1)
   }
   g.restore()
 })
}
function titlePrint(t){
 lx.clearRect(0,0,W,H)
 const c=ease(t,50.46,51.62),r=ease(t,51.23,52.43),end=1-ease(t,55.43,56)
 let y=565,x=126+(1-c)*57+7*(t-52.8)
 lx.save()
 let shadow=lx.createLinearGradient(0,0,1332,0)
 shadow.addColorStop(0,"#040a17cc");shadow.addColorStop(.66,"#081124aa");shadow.addColorStop(1,"#05102100")
 lx.globalAlpha=c*end;lx.fillStyle=shadow;lx.fillRect(0,0,W,H)
 let m=lx.createLinearGradient(x,339,x+892,688)
 m.addColorStop(0,'#fff');m.addColorStop(.52,'#e7f6ff');m.addColorStop(1,'#8ec4f3')
 lx.globalAlpha=c*end;lx.fillStyle=m;lx.textAlign='left';lx.textBaseline='alphabetic'
 lx.font='620 229px "Helvetica Neue"';lx.letterSpacing='-5px'
 lx.fillText("AI",x,y+72*(1-c))
 lx.font='580 145px "PingFang SC"';lx.letterSpacing='-3px'
 lx.fillText("的下一步",x+239,y-14+56*(1-c))
 lx.globalAlpha=r*end;lx.fillStyle='#e3f2ff';lx.font='480 48px "PingFang SC"';lx.letterSpacing=(12+10*(1-r))+'px'
 lx.fillText("智能边界与人的判断",x+10,y+116+33*(1-r))
 lx.restore()
 return layer9
}
render9[1]=async(t,j,p,w,d)=>{
 if(t<13.53){
    requestView(t)
 }else if(t<14.73){
    await cross11(t)
 }
}
