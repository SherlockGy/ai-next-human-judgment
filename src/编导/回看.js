const splash9=can(480,270),sp=splash9.getContext('2d')
function glowGrade(frame,mix=.17){
 sp.save();sp.filter="contrast(195%) brightness(82%) blur(4px)";sp.drawImage(frame,0,0,480,270);sp.restore()
 over(()=>blend(mix,()=>fill(splash9)))
}
function optical9(time,shot,settings,glare=.159){
 let lens=opticalBench({at:time,shot,...settings})
 fill(lens.canvas);glowGrade(lens.canvas,glare)
 return lens
}
const sampleWet=can(3072,1728),sampleDry=can(3072,1728)
function comparePlate(t,stage=1){
 const photo=2.37+.488*t
 sampleDry.getContext('2d').drawImage(rain(photo,1,0),0,0,3072,1728)
 sampleWet.getContext('2d').drawImage(rain(photo,1,1),0,0,3072,1728)
 let v=ease(t,4.13,5.81)
 if(stage===1){
   const split=W*(.5-.509*v)
   const z=1.17+t*.042
   rect(0,0,split,H,()=>originalFill(sampleDry,z,.46,.49,.25,.5))
   rect(split,0,W-split,H,()=>originalFill(sampleWet,z,.46,.49,.75-.25*v,.5))
   if(split>0)line(split,0,split,H,'#ddf1ff',2.25)
   rainAir(t*.457,.56)
 }else{
   optical9(t,sampleWet,{mode:1,keys:{'-1':sampleDry,0:sampleWet},target:[0,.217,6.75],camera:[-1.66+2.74*ease(t,0,5),.512,12.55-.48*t],turn:.40-.4*ease(t,.13,4),spin:.127-.172*ease(t,0,4.5)})
 }
}
const roundLerp9=(a,b,r)=>a.map((x,i)=>mix(x,b[i],r))
function mounted9(keys,t){
 const k=path9(keys,t)
 return {camera:k.slice(0,3),target:k.slice(3,6),roll:k[6],fov:k[7]}
}
function sawLight9(t,m=1){
 const k=ease(t,0,.62)*(1-ease(t,2.99,3.56))
 g.save()
 const grad=g.createLinearGradient(1010,107,1635,576)
 for(const [p,col] of [[0,"#d7edff00"],[.51,"#d7eaff7a"],[1,"#fff0"]])grad.addColorStop(p,col)
 g.globalAlpha=k*m*.45;g.globalCompositeOperation='screen'
 g.translate(Math.sin(t)*186,-Math.cos(t)*42)
 g.beginPath();g.moveTo(1259,-446);g.lineTo(1434,-210);g.lineTo(879,1133);g.lineTo(106,1158);g.closePath();g.fillStyle=grad;g.fill();g.restore()
}
function phaseLetter9(a,title,detail,tone,sz=124){
 if(a<.001)return
 low9(a)
 track9(title,106,422,sz,a,1,cream,-1.9)
 track9(detail,115,563,49,Math.max(0,(a-.2)*1.25),1,tone,5.66)
}
// 从语言压缩掉的细节，穿过镜组回到直接观察的画面。
render9[3]=async(t,j,p,w,d)=>{
 window.labPrints10()
 if(t<4.09){
   fill(newStage("dictation",t-4.09,rain(2.723+t*.286,1)))
 }else if(t<7.52){
   fill(newStage('dictation',t-4.09))

 }else if(t<13.94){
   comparePlate(t-7.526)
   let a=ease(t,8.08,8.72)-ease(t,10.66,11.6)
   blend(a,()=>{
     g.shadowColor='#020a17';g.shadowBlur=16;
     word("同一句描述",960,129,49,cream,'center',500,titleFace,6)
   })
 }else if(t<20.58){
   // 追着水流进入漆面。画面中一直是同一条光源的反射。
   const m=path9([
     [13.94,1.44,-.071,.01,0,0,5.499],
     [14.83,1.689,-.039,.022,.035,.102,5.636],
     [16.17,3.39,-.115,.019,.381,.668,5.835],
     [17.39,4.4,-.053,.014,.472,.933,6.194],
     [19.96,5.18,.093,-.001,.568,1,6.684],
     [20.58,5.28,.119,-.006,.607,1,6.81]
   ],t)
   wet(m[5],1,1,m.slice(0,4),m[4]);fill(plate)
 }else if(t<25.71){
   const x=u(t,20.58,25.71),a=ease(x,0,.61),shutter=1-ease(x,.309,.797)
   const view=mounted9([[0,-.24,.17,2.05,0,0,0,-.017,32],[.54,-1.3,-.486,6.255,0,0,.2,.11,32],[1,-5.27,.95,7.11,-.66,.13,0,.26,35]],x)
   const peel=ease(x,0,.23)
   wet(6.81+.156*(t-20.58),1,1,[1.686+.069*peel,.119+.079*peel,-.006,.607+.017*peel],1)
   optical9(t,plate,{...view,spread:a,opening:shutter,spin:.146*x,maskAlpha:.017+.197*peel},.039+.087*peel)
 }else if(t<31.47){
   let h=u(t,25.71,31.47),q=ease(h,.05,.696),clearance=ease(h,.84,1)
   const o=mounted9([[0,-5.27,.95,7.11,-.66,.13,0,.26,35],[.54,-2.41,1.48,10.23,-2.74,.04,.5,.046,36],[1,.12,.39,5,-.25,.061,0,0,32]],h)
   optical9(t,rain(7.45+h*2,1),{...o,opening:q,spread:1-q,spin:.146*(1-q)})
   const b=ease(h,.012,.199)-clearance
   blend(b,()=>{
     low9(.78)
     let field=rain(3+h,1)
     typeCut('原生多模态',field,494,476,154+4*h,1)
     blend(.37,()=>word('原生多模态',494,476,154+4*h,cream,'center',800,titleFace,1))
   })
 }else if(t<36.44){
   let k=t-31.47
   comparePlate(k,2)
   let a=ease(k,.34,1.54)-ease(k,3.6,4.74)
   blend(a,()=>{shade(0,442,'#020918aa','#02091800',.75);word('雨打在装甲上有质感',960,117,52,cream,'center',500,titleFace,4.51)})
 }else if(t<41.31){
   const k=u(t,36.44,41.31)
   fill(rain(3.768+.29*(t-36.44),0),1.12+.54*k,.44+.039*k,.487)
   rainAir(t*.44,1.57)
 }else if(t<49.48){
    const k=t-41.31,v=u(k,0,8.17)
    const phase=ease(k,5.21,7.93)
    const img=rig(.94+v*11.7,phase)
    fill(img,1.115+.052*(1-v),.508,.507);glowGrade(img,.061)
    cutFlare(k,.01,blue,.13)
 }else if(t<53.846){
    // 模型作出判断后出现指令，从接收指令切到实际出图。术语与整行旁白各念一次就能对上。
    const x=(t-49.48)/(53.846-49.48)
    fill(newStage('harness',x*3.378,0,rain(5,0),labPrints10()[1]))
    const a=ease(t,50.92,51.65),k=1-.081*(1-a)
    const vis=ease(t,50.92,51.45)*(1-ease(t,53.56,53.84))
    if(vis>.0005){
       low9(vis)
       g.save();g.translate(459,471);g.scale(k,k)
       blend(vis,()=>word("Harness",0,0,157,cream,'center',602,titleFace,-2.5))
       g.restore()
    }
  }else if(t<56.18){
    const frozen=stillLight10()
    for(let k=0;k<3;k++){
      const pic=newStage('expose',(t-53.846)*3.32/2.334+(k-1)*.002,frozen[1])
      blend(1/(k+1),()=>fill(pic))
    }
 }else if(t<62.24){
    fill(newStage('harness',t-56.18,1,stillLight10()[1],labPrints10()[1]))
 }else if(t<66.31){
    proofLight10(t-62.24)
 }else if(t<75.25){
    await lightingTest10(t-66.31,0)
 }else if(t<87.03){
    await feedback10(t-75.25)
 }else if(t<90.75){
    fill(newStage('buildTest',t-87.03))
 }else{
    await lightingTest10(t-90.75,1)
    cutFlare(t,95.961,blue,.22)
 }
}

// 这两次曝光的水滴位置、风场和相机完全相同，唯一变量是灯位。
let proofFrames10
function stillLight10(){
 if(!proofFrames10)proofFrames10=[0,1].map(k=>{
    const img=can(f.width,f.height)
    img.getContext('2d').drawImage(rain(5,k,1),0,0)
    return img
 })
 return proofFrames10
}
function proofLight10(t){
 const [first,last]=stillLight10()
 const strip=path9([[0,2.913,.50,.5],[1.016,2.429,.546,.514],[2.542,1.743,.481,.496],[3.481,1.953,.493,.499],[4.074,2.217,.531,.515]],t)
 const split=-120+1041*ease(t,.045,.845)-1056*ease(t,1.905,3.433)
 fill(last,...strip)
 // 同一位置左右展现变灯的效果，分割线在第二句结束时把旧灯位完全带出画面。
 if(split> -66){
    const dx=66
    g.save()
    g.beginPath();g.moveTo(-1,-1);g.lineTo(split+dx,-1);g.lineTo(split-dx,H+1);g.lineTo(-1,H+1);g.clip()
    fill(first,...strip)
    g.restore()
    line(split+dx,-1,split-dx,H+1,'#d2eaff',2.6)
 }
 rainAir(5.36,.77)
}
