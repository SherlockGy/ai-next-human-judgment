// 原有海浪保留空气散射，钢板只从发光槽和最高光取样。暗色漆膜、六角凹槽不参与光晕计算。
(()=>{
 const old=window.lensLight11
 const mask=can(768,432),ctx=mask.getContext('2d',{alpha:false,willReadFrequently:true})
 ctx.imageSmoothingQuality='high'
 function gate(p,a,b){
   const k=Math.max(0,Math.min(1,(p-a)/(b-a)))
   return k*k*(3-2*k)
 }
 window.lensLight11=(plate,no)=>{
    if(no!==21)return old(plate,no)
    ctx.drawImage(plate,0,0,mask.width,mask.height)
    const data=ctx.getImageData(0,0,mask.width,mask.height)
    for(let i=0;i<data.data.length;i+=4){
       let x=data.data,r=x[i],green=x[i+1],blue=x[i+2]
       let y=r*.262+green*.641+blue*.097
       let copper=gate(r,182,248)*gate(r-blue,24,100)*gate(green,52,176)
       let a=gate(y,115,225)
       let gain=Math.max(a,copper)
       x[i]=r*gain;x[i+1]=green*gain*(1.-.147*copper);x[i+2]=blue*gain*(1.-.25*copper)
    }
    ctx.putImageData(data,0,0)
    g.save();g.globalCompositeOperation='screen'
    const scale=f.width/W
    for(let [width,weight] of [[2.25,.206],[10.48,.129],[40.8,.086]]){
       g.filter='blur('+(width*scale)+'px)'
       g.globalAlpha=weight
       g.drawImage(mask,0,0,W,H)
    }
    g.filter='blur('+(1.43*scale)+'px)'
    for(let dx of [-64,-32,-16,-8,8,16,32,64]){
       g.globalAlpha=.0138*(1-Math.abs(dx)/80)
       g.drawImage(mask,dx,0,W,H)
    }
    g.restore()
 }
})()
