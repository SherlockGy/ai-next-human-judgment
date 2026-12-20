// 保留最近三格的纹理。倒片和首次播放使用同一条原片，倒片不会产生额外的静帧文件。
(()=>{
  const recent=new Map()
  let cinema
  async function load() {
    const v=document.createElement('video')
    v.preload='auto'
    v.muted=true
    v.playsInline=true
    const loaded=event(v,'loadeddata')
    v.src='/reference.mp4'
    await loaded
    if(v.videoWidth!==3840||v.videoHeight!==2160||Math.round(v.duration*24)!==1344)
      throw Error('引用视频应为 3840×2160、24 fps、56 秒')
    return v
  }
  function event(v,name) {
    return new Promise((resolve,reject)=>{
      const abort=new AbortController()
      const done=fn=>()=>{abort.abort();fn()}
      v.addEventListener(name,done(resolve),{signal:abort.signal})
      v.addEventListener('error',done(()=>reject(Error('无法读取《出击》，请先执行 npm run reference'))),{signal:abort.signal})
    })
  }
  window.referenceFrame=async i=>{
    if(!Number.isInteger(i)||i<0||i>=1344)throw RangeError('原片帧号越界 '+i)
    if(recent.has(i))return recent.get(i)
    const v=await (cinema??=load())
    const target=(i+.28)/24
    if(Math.abs(v.currentTime-target)>.00001){
      const done=event(v,'seeked')
      v.currentTime=target
      await done
    }
    const pic=await createImageBitmap(v)
    recent.set(i,pic)
    if(recent.size>3){
      const first=recent.keys().next().value
      recent.get(first).close()
      recent.delete(first)
    }
    return pic
  }
})()
