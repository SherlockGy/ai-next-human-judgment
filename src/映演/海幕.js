// 以输入框中正在生长的横线为地平线。海浪与散热口都是新场景，在两个标点之间插入。
const oceanInsert11=(()=>{
  const directory=['涌浪4K','雨幕4K']
  const writing=can(f.width,f.height)
  const screen=writing.getContext('2d',{alpha:false})
  const surface=can(f.width,f.height)
  const surf=surface.getContext('2d',{alpha:false})
  const field=can(f.width,f.height)
  const wash=field.getContext('2d')
  const ratio=f.width/W
  async function material(i,k){
    const route='映演/'+directory[i]+'/'+String(k).padStart(4,'0')+'.png'
    const frame=await plate11(route)
    fill(frame);lensLight11(frame,i?21:68)
    frame.close()
  }
  function liquid(c,time){
     const {x,y}=c
     const feed=ease(time,140,152.74)
     const spread=ease(time,140,145.51)
     const lift=ease(time,142.4,152.71)
     const zoom=1.+.429*feed*feed
     g.save();g.translate(x,y)
     g.scale(zoom,zoom);g.translate(-x,-y)
     if(feed>.01)g.filter='blur('+(feed*13.5*ratio)+'px)'
     fill(writing)
     g.restore()
     const height=mix(y+24.5,412,ease(time,142,151.25))
     const x0=mix(x,0,spread),x1=mix(x+2,W,spread)
     const ridge=(X,j)=>{
       let a=(X-x)/W
       let rising=lift*(1-lift)*4
       let foam=8*Math.sin(.0156*X+time*.07)+4.8*Math.sin(.041*X+time*.51)+1.98*Math.sin(.098*X+time*.413)
       return height+((j===0?-1:1)*(2.11+(j===0?636:788)*lift**1.682)+rising*(69*Math.sin(a*5+.97+.104*(time-141))+51*a+foam))
     }
     const rows=[[],[]]
     for(let n=0;n<=181;n++){
       let X=mix(x0,x1,n/181)
       for(let j=0;j<2;j++)rows[j].push([X,ridge(X,j)])
     }
     g.save();g.beginPath()
     for(let a of [...rows[0],...rows[1].reverse()])g.lineTo(...a)
     g.closePath();g.clip()
     let offset=(height-326)*(1-lift)**2.1*.77
     g.translate(0,offset);fill(surface,1+.063*(1-lift))
     g.restore()
     for(let edge of rows){
        g.save();g.beginPath()
        for(let a of edge)g.lineTo(...a)
        g.lineWidth=1.86;g.strokeStyle='#bdedff'
        g.shadowColor='#2376e8';g.shadowBlur=(5.+lift*13.)*ratio;g.stroke()
        g.restore()
     }
     if(time<149.22){
       const k=Math.sin(pi*spread)
       over(()=>{glow(x1,height,286,33,'#7ae4ff',k*.681);glow(x1,height,62,52,'#c7edff',k*.87)})
     }
  }
  function flare(t,a,b,angle){
    let x=1.-Math.abs(2.*ease(t,a,b)-1.)
    if(x<=0)return
    g.save()
    g.translate(W*.54,H*.5);g.rotate(angle)
    over(()=>{
      glow(-176,-96,1482,646,'#8ebedf',x*.299)
      glow(58,-77,1753,66,'#ddf8ff',x*.229)
    })
    g.restore()
  }
  function writeAgain(t){
    let q=ease(t,236.72,248.95),k=1-q
    const zoom=1+.249*k*k
    g.save();g.translate(774,554);g.scale(zoom,zoom);g.translate(-774,-554)
    if(k>.01)g.filter='blur('+(k*k*10*ratio)+'px)'
    fill(writing);g.restore()
    // 沿甲片的左移方向回到光标。带状暖反光落在字的边缘后逐渐消失。
    const x=2214-2595*q
    wash.setTransform(ratio,0,0,ratio,0,0)
    wash.globalCompositeOperation='copy'
    wash.drawImage(surface,0,0,W,H)
    wash.globalCompositeOperation='destination-in'
    const width=84+126*Math.sin(q*pi)
    const fade=wash.createLinearGradient(x-width,540,x+width,540+width*.389)
    fade.addColorStop(0,'#000');fade.addColorStop(.35,'#000e');fade.addColorStop(1,'#0000')
    wash.fillStyle=fade;wash.fillRect(0,0,W,H)
    wash.globalCompositeOperation='source-over'
    g.save();g.translate(x-58*q,540);g.scale(1+.051*q,1+.091*q);g.translate(-x,-540)
    if(q>.24)g.filter='blur('+((q-.24)*13*ratio)+'px)'
    fill(field)
    g.restore()
    g.save();g.translate(x,540);g.rotate(.197)
    let a=Math.sin(pi*q)
    over(()=>{
       glow(0,114,104,1120,'#ffb275',a*.37)
       glow(0,-36,23,966,'#fff6ce',a*.44)
    })
    g.restore()
  }
  return async function(t){
    const i=Math.round(t*24)

    let c
    if(i<153||i>=237){
       requestView(t)
       c=window.cursor11
       screen.drawImage(f,0,0)
    }
    if(i<=197){
       await material(0,i-140)
       if(i<153||i>=190)surf.drawImage(f,0,0)
       if(i<153)liquid(c,i)
    }
    if(i>=190){
       await material(1,i-190)
       if(i<198){
          const a=ease(i,189.75,197.3)
          blend(1-a,()=>fill(surface,1+.173*a,.414,.649,.414,.649))
          flare(i,189.18,198.1,-.159)
       }
       if(i>=237){surf.drawImage(f,0,0);writeAgain(i)}
    }
    window.brightFrame=i<146||i>242
  }
})()
