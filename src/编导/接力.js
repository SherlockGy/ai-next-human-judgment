// 各场调用的地图相机由同一套原图几何数据控制。
function finish9(frame,k=.07){
 fill(frame);if(k>0)glowGrade(frame,k)
}
render9[5]=async(t,j,p,w,d)=>{
 if(t<4.56){
   await exam10(t+7)
   cutFlare(t,4.47,blue,.073)
 }else if(t<9.68){
   await atlas9(t,'measure')
 }else if(t<14.63){
   desk10(t-9.68,0)
 }else if(t<20.69){
   await atlas9(t,'context')
 }else if(t<22.93){
   desk10(t-20.69,1)
 }else if(t<25.34){
   const a=u(t,22.93,25.34)
   finish9(await getTheater().reel(t,.045+.57*a,-.346+.386*a),.12)
 }else if(t<32.98){
   await atlas9(t,'skill')
 }else if(t<37.09){
   await atlas9(t,'judge')
 }else if(t<39.99){
   await atlas9(t,'correct')
 }else{
   await atlas9(t,'range')
   paint('#06121d',ease(t,43.37,44))
 }
}
