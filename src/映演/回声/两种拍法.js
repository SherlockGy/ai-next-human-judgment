// 影院和纸面样张沿用同一对镜头的连续轨迹。银幕上是两次取景，脱离银幕后是两张实体样片。
const projection20={}
async function twoTakes20(t){
 const a=u(t,20.96,30.1)
 const wide=cam9([
    [0,-90,48,97.4,-.3,45,1,2.453,-.038],
    [.412,-64.71,41.5,124,0,44.1,1.5,2.599,.003],
    [.84,-26.74,48.7,132.4,.47,44.4,2,2.494,.016],
    [1,-15.55,51.4,135.1,.31,43.84,3.51,2.517,.01]
 ],a,{relight:.614,aperture:2.5,beam:.153})
 const low=cam9([
    [0,24.67,11.4,28.13,3.7,56.72,5.5,1.99,.029],
    [.368,20.98,13.87,28.97,2.39,64.26,5.35,2.099,.016],
    [.81,12.8,15.74,28.7,1.76,68.8,6.62,2.243,-.017],
    [1,6.09,16.04,28.63,.5,69.29,6.84,2.371,-.033]
 ],a,{beam:.332,relight:.74,aperture:3.3})
 if(projection20.t!==t){
    for(const [key,cam] of [['wide',wide],['low',low]]){
      const live=await hallCam9(cam)
      const film=projection20[key]??=can(live.width,live.height)
      film.getContext('2d').drawImage(live,0,0)
    }
    projection20.t=t
 }
 return projection20
}
async function screenPair20(t){
 const {wide,low}=await twoTakes20(t)
 const screen=projection20.screen??=can(wide.width,wide.height)
 const w=screen.width,h=screen.height
 const ctx=screen.getContext('2d'),enter=ease(t,20.97,21.728)
 const split=Math.round(w*(1-.5*enter))
 // 相同的满高视窗，从第一种取景平移让出第二种取景。
 ctx.drawImage(wide,Math.round((w-split)/2),0,split,h,0,0,split,h)
 if(split<w){
    ctx.drawImage(low,Math.round(split/2),0,w-split,h,split,0,w-split,h)
    ctx.fillStyle='#d5efff'
    ctx.fillRect(split-2*w/1920,0,4*w/1920,h)
 }
 if(t>23.77){
    ctx.save();ctx.globalAlpha=ease(t,23.77,23.972)
    ctx.fillStyle='#121d2a';ctx.fillRect(0,0,w,h);ctx.restore()
 }
 return screen
}
// 旧放映厅留在背后，纸张从投影的左右边缘向外展开。整段无需停帧。
async function theatre20(t){
 const a=u(t,20.96,24.26)
 const clip=await screenPair20(t)
 const film=getTheater().theatre(t,clip,14.38+6.15*a,-1.66+2.83*a,5.49+.72*a,4.87-.27*a,39.31,-.016+.035*a)
 finish9(film,.106)
 if(t>=23.59){
    const screen=projection20.hall??=can(f.width,f.height)
    screen.getContext('2d').drawImage(f,0,0)
    return {screen,...film.auditorium}
 }
}
