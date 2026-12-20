// 按帧解码大分辨率底片，释放每一帧的图像句柄。
async function plate11(src){
  const logPrefix='[loadPlate 单帧载入][src='+src+']'
  const obj=new Image()
  obj.decoding='async'
  obj.src=src.replace(/^映演\//,'/plates/')
  try{
    await obj.decode()
    const bitmap=await createImageBitmap(obj)
    obj.removeAttribute('src')
    return bitmap
  }catch(e){throw Error(logPrefix+' 解码失败 '+e.message)}
}
// 开场从独立微距渲染回到原编辑器。帧编号与实体相机、快门、拟音均使用 24fps。
const opening11=(()=>{
  const lens=can(640,360),p=lens.getContext('2d',{alpha:false})
  const stencil=can(480,270),ink=stencil.getContext('2d',{alpha:false})
  const ui=can(f.width,f.height),uiPaint=ui.getContext('2d',{alpha:false})
  const shoot='慢镜4K'
  // 重新渲染的第一秒使用相同的快门和投影，第二秒起复用原来的机位与镜头光效。
  const reframe=[0,0.3333333333333333,0.6666666666666666,1,1.3333333333333333,1.6666666666666667,2,2.3333333333333335,2.6666666666666665,3,3.3333333333333335,3.6666666666666665,4,4.337770061728395,4.700617283950618,5.109375,5.580246913580247,6.124807098765433,6.75,7.458140432098766,8.246913580246913,9.109375,10.033950617283951,11.004436728395062],reproject=[[1091.8841,200.1283,20.7728],[1091.1215,200.7613,20.6299],[1090.2641,201.4281,20.4797],[1089.3521,202.1072,20.3268],[1088.43,202.7873,20.1748],[1087.5022,203.4677,20.0237],[1086.5579,204.1541,19.8722],[1085.5869,204.8474,19.7198],[1084.5915,205.5471,19.5666],[1083.5787,206.2508,19.4131],[1082.5567,206.9588,19.2596],[1081.527,207.6686,19.1063],[1080.4915,208.3824,18.9531],[1079.4375,209.1061,18.7982],[1078.3045,209.8866,18.6322],[1077.0331,210.7652,18.4459],[1075.5811,211.7766,18.2324],[1073.9155,212.9445,17.9877],[1072.0479,214.2764,17.7099],[1070.0805,215.7773,17.3988],[1067.8122,217.4122,17.0618],[1065.9153,219.1863,16.6968],[1068.535,220.934,16.287],[1078.3443,222.5833,15.8202]]
  // 光轴坐标由同一台三维相机投影得到。只对额灯产生轻微的横向眩光，保留面罩细节。
  const lamp=[[1091.884,200.128,20.773],[1089.352,202.107,20.327],[1086.558,204.154,19.872],[1083.579,206.251,19.413],[1080.491,208.382,18.953],[1077.372,210.53,18.496],[1074.296,212.678,18.044],[1071.335,214.808,17.6],[1068.556,216.907,17.166],[1066.027,218.958,16.744],[1068.285,220.882,16.302],[1078.295,222.575,15.822],[1093.848,223.953,15.326],[1112.943,224.979,14.831],[1133.843,225.743,14.353],[1155.088,226.465,13.901],[1175.461,227.479,13.485],[1193.929,229.187,13.112],[1212.168,232.066,12.774],[1232.302,235.953,12.46],[1254.066,240.289,12.168],[1277.224,244.423,11.897],[1301.583,247.591,11.645],[1326.994,248.91,11.414],[1353.322,247.375,11.205],[1385.71,234.175,11.067],[1427.858,202.471,11.031]]
  function lensCast(no,frame){
    if(no>23.29)return
    let [x,y,r]=frame<24?reproject[frame]:lamp[no]
    const fac=(1-ease(no,16.3,23.19))*(.889+.153*Math.cos(.22*no-.234))
    const warm='#ffd99d'
    over(()=>{
       glow(x,y,6.1*r,5.4*r,warm,.23*fac)
       glow(x,y,2.78*r,2.67*r,'#ffeebd',.37*fac)
       glow(x,y,1.27*r,1.27*r,'#fff9ed',.561*fac)
       glow(x,y,25.8*r,.613*r,'#d5e4ff',.171*fac)
       glow(x,y,32.9*r,.086*r,'#b1dcff',.24*fac)
       glow(x,y,8.28*r,.194*r,'#fff6de',.376*fac)
       glow(x,y,r*13.78,r*8.8,'#f5c279',.083*fac)
    })
  }
  function aura(src,no){
    // 提取本帧亮部，光晕跟随金属高光的实时位置。宽条散射只占高光能量的一小部分。
    p.drawImage(src,0,0,lens.width,lens.height)
    ink.save()
    ink.filter='contrast(236%) brightness(91%) saturate(139%)'
    ink.drawImage(lens,0,0,480,270)
    ink.restore()
    g.save()
    g.globalCompositeOperation='screen'
    const scale=f.width/W
    for(const [b,energy] of [[4.21,.128],[24.6,.119],[69.3,.147]]){
      g.filter='blur('+(b*scale)+'px)'
      g.globalAlpha=energy*(.81+.49*ease(no,46,54))
      g.drawImage(stencil,0,0,W,H)
    }
    g.restore()
    // 宽银幕镜头的柱状反射，基于真实亮区沿水平方向扩散。
    p.save();p.filter='blur(1.7px)';p.drawImage(stencil,0,0,640,360);p.restore()
    g.save();g.globalCompositeOperation='screen'
    for(const s of [-1,1]){
      for(let i=1;i<=10;i++){
        g.globalAlpha=.013*Math.pow(1-i/11,1.4)
        g.drawImage(lens,i*i*3.6*s,0,W,H)
      }
    }
    g.restore()
    const vignette=g.createRadialGradient(960,499,397,960,508,1158)
    vignette.addColorStop(0,'#01081800');vignette.addColorStop(.58,'#00092009');vignette.addColorStop(1,'#00071d8c')
    paint(vignette,.77)
  }
  async function intro(t){

    const frame=Math.round(t*24)
    const no=frame<24?reframe[frame]:frame-12
    const curtain=ease(no,81.61,93.99)
    const rise=ease(no,75.18,84.68)
    let cursor,source,progress=0,zoom=1
    if(no>81.61){
      window.paintCursor11=true
      try{requestView(Math.max(4.528,t))}finally{window.paintCursor11=false}
      uiPaint.drawImage(f,0,0)
      cursor=window.cursor11
      progress=ease(no,82.7,98.)
      zoom=1+.506*(1-progress)+2.425*(1-ease(no,81.9,97.08))**2.2
    }
    if(no<84){
      const id=String(frame).padStart(4,'0')
      source=await plate11('映演/'+shoot+'/'+id+'.png')
      fill(source);aura(source,no);lensCast(no,frame);source.close()
    }else paint('#020717')
    if(no<66)return
    // 第五层叶片露出一根线。轴向放大到最大时，摄影机带着线本身进入输入框。
    let x=960,y=540
    let length=path9([[65,1],[68,14],[73,32],[78,63],[81,126],[83,183],[84,184]],no)[0]
    if(cursor){
      x=mix(960,cursor.x,progress);y=mix(540,cursor.y,progress)
      let travel=ease(no,82,85.17)
      length=mix(length,cursor.k*49*zoom,travel)
      // 经过光标附近时让窗口从焦外进入焦内，保持笔画与主要文字的位置连续。
      if(curtain>0){
        g.save()
        g.translate(x,y)
        g.scale(zoom,zoom)
        g.globalAlpha=curtain
        let blur=(1-ease(no,82,91))*11*f.width/W
        if(blur>.17)g.filter='blur('+blur+'px)'
        g.drawImage(ui,-cursor.x,-cursor.y,W,H)
        g.restore()
      }
    }
    const start=ease(no,65.8,69.32)
    const k=(1-ease(no,82.98,93.4))*start
    const thickness=Math.max(1.71,Math.min(12.67,length*3.3/49))
    if(k>0){
      over(()=>{
        glow(x,y,length*1.83,length*1.217,'#186aff',k*.34)
        glow(x,y,thickness*5.48,length*.91,'#39acff',k*.47)
        glow(x,y,thickness*1.374,length*.78,'#9deaff',k*.6)
        if(no>79.5)glow(x,y,W*.718*rise,H*.943,'#3172cb',.24*k*rise)
      })
    }
    const shade=ease(no,82.28,91.4)
    const rgb=[219,248,255].map((v,i)=>Math.round(mix(v,[29,110,235][i],shade)))
    paint('rgb('+rgb.join(',')+')',start*.98,x-thickness*.5,y-length*.5,thickness,length)
  }
  window.lensLight11=aura
  return intro
})()
