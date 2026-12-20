// 按独立场次写出带解码参数的 AVC 数据。每个 GOP 的起点均能独立解码。
window.shootScene=async function(n,{width=3840,start=0,end=stories[n-1].frames,bitrate=45400000}={}){
 const logPrefix='[shootScene 正式拍摄][scene='+n+']'
 if(![960,1920,3840].includes(width)||!Number.isInteger(start)||!Number.isInteger(end)||start<0||end<=start||end>stories[n-1].frames)throw RangeError(logPrefix+' 场内范围无效')
 const height=width*9/16
 const config={codec:width===3840?'avc1.640033':'avc1.640028',width,height,bitrate,framerate:24,latencyMode:'realtime',avc:{format:'avc'}}
 if(!(await VideoEncoder.isConfigSupported(config)).supported)throw Error(logPrefix+' 当前 Chrome 无法编码所选分辨率的 H.264')
 const scratch=width===3840?null:can(width,height),ctx=scratch?.getContext('2d',{alpha:false})
 if(ctx)ctx.imageSmoothingQuality='high'
 let pending=[],size=0,error,count=0
 const coder=new VideoEncoder({output:(chunk,meta)=>{
   const desc=meta.decoderConfig?.description||new ArrayBuffer(0)
   const header=new Uint32Array([chunk.byteLength,chunk.type==='key'?1:0,desc.byteLength])
   const data=new Uint8Array(chunk.byteLength)
   chunk.copyTo(data)
   pending.push(header,new Uint8Array(desc),data)
   size+=data.length+desc.byteLength+12
   count++
 },error:e=>error=e})
 async function send(){
   if(!size)return
   const packet=new Blob(pending)
   pending=[];size=0
   const content=await new Promise((resolve,reject)=>{
     const reader=new FileReader()
     reader.onload=()=>resolve(reader.result.split(',')[1])
     reader.onerror=()=>reject(reader.error)
     reader.readAsDataURL(packet)
   })
   await outBinary(content)
 }
 try{
   coder.configure(config)
   for(let i=start;i<end;i++){
     const image=await screenShot(n,i/24)
     if(ctx)ctx.drawImage(image,0,0,width,height)
     const ts=Math.round((i-start)*1e6/24)
     const frame=new VideoFrame(scratch||image,{timestamp:ts,duration:Math.round((i-start+1)*1e6/24)-ts})
     try{coder.encode(frame,{keyFrame:i===start||i%24===0})}finally{frame.close()}
     while(coder.encodeQueueSize>4&&!error)await new Promise(ok=>setTimeout(ok,2))
     if(error)throw error
     if(size>4e6)await send()
     if(i%240===0)console.log(logPrefix,i,end)
   }
   await coder.flush()
   await send()
   if(count!==end-start)throw Error(logPrefix+' 帧数异常 '+count)
   return count
 }finally{if(coder.state!=='closed')coder.close()}
}
