// 尺寸参照实验独立用白模，后续的雨、雾与反射试件在摄影棚生成。
const railview=[[-1,-35.12,16.21,6.41,-11.69,16.79,3.74,2.69,-.021],[0,-37.38,14.44,-3.23,-10.68,16.48,3.14,2.94,.0],[1,-37.38,14.44,-3.23,-10.68,16.48,3.14,2.94,.0],[2,-25,13,5.31,-13.78,14.32,5.33,2.51,.016],[3,-20.99,12.32,7.38,-13.4,14.37,5.11,2.12,-.048]]
const railTrack=[
 [13.296,1],[14.572,1.235],[16.43,1.518],[17.801,1.785],
 [18.66,1+2*(18.66-16.41)/4.08],[19.752,1+2*(19.752-16.41)/4.08],[20.49,3]
]
render9[2]=async(t,j,p,w,d)=>{
 if(t<6.877 || t>=20.49)throw Error("超出楼梯实验时段")
 if(t<15){
   const v=t<11.09?mix(-1,0,ease(t,6.877,11.09)):u(t,11.09,16.41)
   const cam=cam9(railview,v,{white:1,hide:t<12.8?1:0,rail:ease(t,12.81,13.245),relight:.31,aperture:4.3})
   const frame=await hallShot(cam)
   let q=1.04+.031*u(t,6.87,16.41)
   fill(frame,q,.525,.528)
   cutFlare(t,6.88,blue,.414)
   if(t>12.815&&t<13.984){
    let a=u(t,12.815,13.984)
    shaft9(1132+162*a,743-276*a,honey,Math.sin(a*pi)*.41)
   }
 }else if(t<18.66){
   // 从楼梯全景推到脚边，沿轨道恢复俯仰角和焦距。
   const rig=path9(railTrack,t)[0]
   const cam=cam9(railview,rig,{
      white:1,hide:0,rail:1-.04*ease(t,15.91,16.52),
      rise:8.68+8.421,relight:.31,wire:.42*ease(t,17.66,20.49),
      aperture:4.3+.9*ease(t,14.1,16.41)
   })
   const x=ease(t,16.41,18.24)
   const mag=1.04+.031*u(t,6.87,16.41)-.071*x
   const bias=1-ease(t,14.49,18.55)
   cam.aim[1]-=1.884*bias
   cam.aim[2]-=2.494*bias
   fill(await hallShot(cam),mag,.525-.025*x,.528-.028*x)
 }else{
   let phase=mix(1,3,u(t,16.41,20.49))
   let q=1.071-.071*ease(t,16.41,18.24)
   let view=cam9(railview,phase,{rail:.96,white:1,wire:.42*ease(t,17.66,20.49),aperture:5.2,relight:.31})
   fill(await hallShot(view),q,.5+.025*(q-1)/.071,.5+.028*(q-1)/.071)

 }
}
