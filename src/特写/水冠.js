// 以撞击帧为基准，水冠的 169 格来自独立的光追镜头。
(()=>{
 const lightAndScale=render9[2]
 render9[2]=async(t,...rest)=>{
   const i=Math.round(t*24)-492
   if(i<0||i>168)return lightAndScale(t,...rest)
   const frame=await plate11('映演/冲击4K/'+String(i).padStart(4,'0')+'.png')
   try{fill(frame)}finally{frame.close()}
 }
})()
