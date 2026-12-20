// 由机甲、同一视角和两个光束角生成对照，不触碰后面正式出击的任何一帧。
(()=>{
 const previous=render9[3]
 const track=[
   [4.693,-16.149,35.694,83.431,-6.324,34.728,62.418,3.928],
   [5.025,-16.149,35.694,83.431,-6.324,34.728,62.418,3.928],
   [5.994,-15.854,36.086,82.334,-5.593,34.752,62.854,4.117],
   [6.697,-18.578,35.314,79.427,-8.76,34.112,64.271,4.184],
   [7.512,-20.419,33.172,75.664,-13.463,32.594,66.354,4.293],
   [8.938,-17.775,32.841,71.445,-14.334,32.203,67.458,3.918]
 ]
 let proofs
 async function makePair(){
   if(proofs)return proofs
   proofs=[]
   const cam=cam9(track,4.693)
   for(let key of [0,1]){
     const result=await studyLight10(cam,key,1.11)
     const pic=can(2304,1296)
     pic.getContext('2d').drawImage(result.canvas,0,0,2304,1296)
     proofs.push(pic)
   }
   return proofs
 }
 render9[3]=async(t,...rest)=>{
   // 原图、物理执行、模型验收各占一个转位。第三位对准词音并保留真实的重打光过程。
   if(t<73.411)return await previous(t,...rest)
   if(t<87.03){
     const x=t-73.411
     const phase=x-1.839*ease(x,4.026,9.45)
     await feedback10(phase)
     return
   }
   const x=t-87.03
   if(x<5.101)fill(newStage('screening',x,await makePair()))
   if(x>4.806){
     const data=await studyLight10(cam9(track,x),1,1.11)
     const strength=ease(x,4.806,5.101)
     blend(strength,()=>fill(data.canvas))
     glowGrade(data.canvas,.152*strength)
   }
   cutFlare(t,95.961,blue,.22)
 }
})()
