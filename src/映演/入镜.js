// 保持提交后的圆点与光圈同心。窗口、镜头和环内的机械装配用同一条推轨穿过。
const irisPlate11=can(f.width,f.height),irisG11=irisPlate11.getContext('2d')
async function through11(t){
 const x0=960+(307-960)*.985,y0=540+(458-540)*.985
 const [radius]=path9([[13.53,12.8],[13.69,29],[13.83,149],[13.97,359],[14.14,624],[14.29,973],[14.45,1664],[14.683,3016],[14.78,3428]],t)
 const slide=ease(t,13.624,14.214),enter=ease(t,13.53,13.735)
 const x=mix(x0,960,slide),y=mix(y0,540,slide)-36*Math.sin(slide*pi)
 const dot=Math.min(1,radius/465),size=radius*.997
 let next=await assemblyShot(Math.max(t,14.137))
 if(size<1120){
    requestView(t)
    irisG11.drawImage(f,0,0)
    const zoom=1+2.83*slide+1.05*slide**3
    paint('#081a43')
    g.save();g.translate(x,y);g.rotate(-.087*slide);g.scale(zoom,zoom)
    if(slide>.041)g.filter='blur('+(slide*13*f.width/W)+'px)'
    g.drawImage(irisPlate11,-x0,-y0,W,H)
    g.restore()
    let shadow=g.createRadialGradient(x,y,size*.79,x,y,size*1.54+16)
    shadow.addColorStop(0,'#031025c2');shadow.addColorStop(.43,'#0e274b55');shadow.addColorStop(1,'#08203900')
    paint(shadow,enter)
    paint('#091934',ease(t,13.777,14.291)*.877)
 }else fill(next)
 window.brightFrame=false
 const lensView=newStage('aperture',t,radius,next)
 g.save()
 g.beginPath();g.arc(x,y,size,0,Math.PI*2);g.clip()
 g.globalAlpha=enter
 g.drawImage(lensView,x-W*dot*.5,y-H*dot*.5,W*dot,H*dot)
 g.restore()
 const glowAt=Math.sin(pi*ease(t,13.8,14.544))
 let angle=-2.73+.789*slide
 if(glowAt>0)shaft9(x+.78*size*Math.cos(angle),y+.731*size*Math.sin(angle),'#9bcfff',glowAt*.26)
 // 焦点穿过最后一片玻璃后，保留原装配镜头的原生像素。
 blend(ease(t,14.52,14.73),()=>fill(next))
}

// 144 度快门。物镜边沿横越大半画幅时，按实际曝光时间分五次采样。
const irisAverage11=can(f.width,f.height),shutterG11=irisAverage11.getContext('2d')
async function cross11(t){
 if(t<13.555||t>14.706)return through11(t)
 const samples=t>13.777&&t<14.529?7:4
 for(let j=0;j<samples;j++){
   await through11(t+((j+.5)/samples-.5)/60)
   shutterG11.globalAlpha=1/(j+1)
   shutterG11.drawImage(f,0,0)
 }
 g.drawImage(irisAverage11,0,0,W,H)
}
