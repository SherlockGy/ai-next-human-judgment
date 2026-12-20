// 首映已结束。回到剪辑台倒带，在机库停下，再沿着同一架升降车进到摄影棚。
(()=>{
 const before=render9[7],{clip,strip}=window.reel9
 // 剪辑台时间码的零点在《出击》第 8 秒，胶片左端的负刻度仍属于同一条原片。
 const images=new Map()
 async function frame(i){
   if(!images.has(i)){
      images.set(i, referenceFrame(i + reel9.originFrame))
   }
   return images.get(i)
 }
 // 把仅供时间线使用的副片缩小存放，避免主画面倒片时在显存里维护一整排原图。
 let thumbs
 async function prepare(){
   const cards=[]
   for(const id of strip){
     const src=await frame(id)
     const small=can(368,207)
     const h=small.getContext('2d')
     h.imageSmoothingQuality='high';h.drawImage(src,0,0,368,207)
     cards.push(small)
     images.delete(id)
   }
   return cards
 }
 const W9=f.width,H9=f.height
 const stage=can(W9,H9),screen=stage.getContext('2d',{alpha:false})
 screen.imageSmoothingQuality='high'
 // 末端的位置、视野角和各方向的速度与原始机位相接，保持连贯的下摇。
 const prior=[[-2.26,-36.184,9.352,1.68,-10.08,15.22,3.337,3.219,.002],
    [-2.081,-36.673,9.508,2.117,-10,15.328,3.392,3.265,.002],
    [-1.904,-37.748,10.16,3.115,-9.886,15.728,3.524,3.246,.004],
    [-1.264,-41.37,16.351,15.178,-9.041,18.843,4.721,2.926,.022],
    [-.517,-34.176,21.017,31.94,-7.062,21.286,7.031,2.39,.027],
    [-.286,-33.319,20.778,32.159,-6.892,21.071,7.59,2.376,.024],
    [0,-33,20.1,31.78,-6.8,20.77,7.9,2.349,.019],
    [1.47,-31.1,14.9,28.8,-6.16,15.46,10.1,2.203,-.02],
    [2.91,-26.01,8.9,26.95,-10.23,9.56,17.81,2.486,-.027],
    [4.84,-18.8,8.11,23.28,-11.83,8.4,20.73,2.05,.031]]
 const room9=async when=>hallCam9({...cam9(prior,when,{relight:.38+.21*ease(when,-2.1,-1.462),aperture:2.15+1.15*ease(when,-2.025,-.75),exposure:.804+.156*ease(when,-2.1,-1.683)}),time:Math.max(0,when)})
 render9[7]=async (t,j,p,words,d,s)=>{
    // 提前半秒接住原片淡出，镜头拉远时显出边框与镜片反光。
    t-=.5
    const openingTime=t+.5*(1-ease(t,-.5,1.375))
    const st=t-8
    if(st>=0){
       if(st<4.84)fill(await room9(st))
       else await before(st,j-1,p,words.slice(1).map(a=>a-8),d-8,s)
       return
    }
    const index=Math.max(0,Math.round(t*24))
    const id=index<104?clip[index]:29+Math.min(37,index-104)
    const cards=await(thumbs??=prepare())
    // 在铰链轮心、甲板上沿和扶梯重合处换片，杜绝两个角度叠化成双边。
    const unlock=+(index>=142)
    const camera=unlock>0?await room9(st):null
    screen.fillStyle='#020408';screen.fillRect(0,0,W9,H9)
    if(unlock<1){
        const source=await frame(id)
        // 快退时只压短片内跳切的峰值，相邻的胶片时间码仍逐格真实倒行。
        const rush=ease(t,.79,1.638)-ease(t,3.227,4.19)
        screen.globalAlpha=ease(t,-.185,.582)*(1-.34*rush)
        screen.drawImage(source,0,0,W9,H9)
        if(index>0&&rush>.02&&clip[index-1]!==id){
           const prev=await frame(clip[index-1])
           screen.globalAlpha=.136*rush
           screen.drawImage(prev,0,0,W9,H9)
        }
        for(let key of images.keys())if(key!==id&&key!==clip[index-1])images.delete(key)
    }
    if(camera){screen.globalAlpha=unlock;screen.drawImage(camera,0,0,W9,H9)}
    screen.globalAlpha=1
    if(t<7.91){
         const view=newStage('replay9',t,id,stage,cards,openingTime)
         fill(view)
         if(camera&&t>=7.566)blend(ease(t,7.566,7.875),()=>fill(camera))
         if(t<-.28)paint('#03060d',1-ease(t,-.5,-.29))
    }else fill(camera)
 }
})()
