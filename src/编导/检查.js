render9[98]=t=>{
 const test=[
 {},{opening:0},{camera:[5,1.3,4],spread:1},{camera:[-3,1.37,7],spread:.22,opening:.4},{camera:[1,.5,3],opening:1},{camera:[-4.7,.6,13],spin:.78},
 {mode:1,camera:[0,.1,11],spin:.04,target:[0,.1,7]},{mode:1,camera:[-1,3,13],spin:-.18,turn:1.02,target:[0,0,7]},
 {mode:1,camera:[-2,.3,15.5],spin:.14,turn:-.19,target:[0,0,6]}]
 fill(opticalBench({at:t,shot:rain(3.12,1),...test[t]}).canvas)
}
render9[97]=t=>fill(fullPaper(t))

render9[96]=async t=>{
 let at=(t>10)?768:751;
 let view={mode:"palm",frame:at,slip:t>10?.91:0,yaw:(t%10)/10*2*pi,pitch:.12,distance:17.82,tint:.936,shade:.617,wet:.19}
 let img=await lens(view)
 fill(img.canvas)
 for(let n of [10,11]){
   let pos=img.project(img.point(n))
   word(n==10?'右':'左',pos[0],pos[1],72,cream)
 }
}
