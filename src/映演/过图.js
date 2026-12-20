// 独立取景，首映前只取测试台和测量数据。首映之后才从摄影棚拍摄备选机位。
const buffer11={}
function copy11(key,src){
 const dst=buffer11[key]??=can(1536,864)
 const ctx=dst.getContext('2d')
 ctx.drawImage(src,0,0,dst.width,dst.height)
 return dst
}
async function atlas9(t,part){
 const world=atlasAll.contentWindow
 window.brightFrame=true
 const cue=world.mapAct11(t,part),shots=cue.models
 const plates={}
 if(part==='missing'&&t<24.91){
    plates.hall=await theatre20(t)
    window.brightFrame=t>=24.224
 }
 for(let o of shots){
    if(o.kind==='check'){
       if(o.chart>.001){
          if(!buffer11.chart)copy11('chart',newStage('monitor',11.55,undefined,contactData))
          plates.chart=buffer11.chart
          window.brightFrame=t>4.958
       }
       let result=toolResult(o.frame,o.travel*5.26,o.passed)
       const snap=await lens({...result,yaw:-.25+.627*o.travel,pitch:.203+.106*o.travel,distance:17.03,shade:.84})
       plates.hand=snap.canvas
    }else if(o.kind==='archive'){
       if(!buffer11.top){
          copy11('top',newStage('layers',2.663,0))
          copy11('back',newStage('layers',3.331,1))
       }
       plates.wide=buffer11.top;plates.low=buffer11.back
    }else if(part==='missing'&&['low','wide'].includes(o.kind)){
       const pair=await twoTakes20(t)
       plates[o.kind]=pair[o.kind]
    }else if(['low','wide','question'].includes(o.kind)){
       let u=o.travel??o.turn??0
       if(o.kind!=='low'){
         const wide=cam9([[0,-68,49,121,0,44,1,2.55,-.012],[1,2.3,55,135,0,44,1,2.348,.007]],u,{relight:.617,aperture:3.6,beam:.158})
         plates.wide=copy11('wide',await hallCam9(wide))
       }
       if(o.kind!=='wide'){
         const low=cam9([[0,22.4,12.9,27,2.8,59.8,4.5,2.03,.047],[.682,17.49,15.14,28.58,1.3,69.3,5.3,2.27,.026],[1,14.94,15.77,28.46,-.3,71.9,5.77,2.41,.01]],u,{relight:.691,aperture:3.356,beam:.292})
         plates.low=copy11('low',await hallCam9(low))
       }
    }else if(o.kind==='book'){
       await makeBoards10();plates.pages=window.notebook10
    }
 }
 if(cue.match>.802){
   const arrive=part==='turn'
   const cam=arrive?takeOver10(0):overhead9(7.71)
   if(!arrive){cam.shift+=6.11*3.996;cam.aim[2]+=4.95*3.996}
   const image=await hallCam9(cam)
   plates.sameEye=shared=>newStage('director',arrive?0:3.996,image,arrive,0,shared)
 }
 if(cue.match>.337)window.brightFrame=false
 // 摄影机连续行走，字形、折线和实体在同一时刻曝光，杜绝子帧重叠。
 const src=await world.paper11(t,part,f.width/W,plates,true)
 g.drawImage(src,0,0,W,H)
  const result=window.expose20(g,cue,world.mapSpace11().paths,f.width/W)
 if(result.length)world.mapCheck11.measure.push(...result)
}
