// 立体地图与台面器材共用透视中心。摄像机与正文所用的是同一台，监视器直接取接触程序的测量结果。
import {T,environment,room,group,mesh,block,cyl,tor,tube,bar,sleeve,profile,mat,enamel,label,flat,merge,imageMap,PI,TAU,cos,sin,sqrt,e,r,lerp,vector,diffuseShadow} from '../摄影/器材.js'
import {cameraBody} from '../摄影/掌机.js'
const {min,max,round,abs,atan}=Math
const face='"PingFang SC","Helvetica Neue",sans-serif'
function display(p,x,y,z,w,h,W=1480,H=840){
 const tex=imageMap(W,H,()=>{})
 const material=flat(0xffffff,1,{map:tex})
 mesh(p,new T.PlaneGeometry(w,h),material,x,y,z)
 const ctx=tex.image.getContext('2d')
 ctx.imageSmoothingQuality='high'
 return fn=>{fn(ctx,W,H);tex.needsUpdate=true}
}
function caption(ctx,str,x,y,size,color,align='left',weight=630){
 ctx.font=weight+' '+size+'px '+face
 ctx.fillStyle=color;ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillText(str,x,y)
}
function fastening(p,M,x,y,z,R=.04){
 cyl(p,M.titanium,x,y,z,R,.028,'z',24)
 cyl(p,M.carbon,x,y,z+.016,R*.56,.013,'z',6)
}
function check(p,M){
 const panel=group(p),body=group(panel)
 block(body,M.gun,0,0,-.09,4.26,3.32,.29,.131)
 block(body,M.platinum,0,0,-.032,4.249,3.30,.237,.109)
 block(body,M.ink,0,0,.065,4.206,3.254,.107,.083)
 block(body,M.carbon,0,.054,.121,4.029,3.03,.034,.039)
 for(let sign of [-1,1]){
   for(let y of [-1.531,1.543])fastening(body,M,sign*1.977,y,.139,.048)
   for(let i=0;i<7;i++)block(body,M.titanium,sign*(.846+.113*i),-1.529,.131,.039,.096,.022,.009,1)
   for(let y of [-.571,.496]){
     cyl(body,M.ink,sign*2.12,y,-.09,.146,.149,'x')
     cyl(body,M.brass,sign*2.19,y,-.09,.151,.063,'x')
     cyl(body,M.carbon,sign*2.226,y,-.09,.119,.067,'x')
   }
 }
 tube(body,M.oxide,[[2.24,-.571,-.09],[2.54,-.49,-.075],[2.624,.01,-.166],[2.54,.408,-.08],[2.24,.496,-.09]],.066)
 for(let i=-2;i<=2;i++)block(body,i?M.steel:M.orange,i*.213,-1.529,.132,.141,.077,.042,.015,2)
 merge(body)
 const live=display(panel,0,.052,.145,3.976,2.966,1320,986)
 diffuseShadow(p,.128,.004,.089,6.6,5.4,.249)
 return {width:4.72,animate(o,plates){
   panel.rotation.order='YXZ'
   panel.rotation.x=-PI*.5+.163+.094*sin(o.travel*PI)
   panel.rotation.y=o.recheck?.143-o.travel*.263:-.148+o.travel*.233
   panel.position.set(-.183,.281+1.656*cos(panel.rotation.x),.092)
   live((g,w,h)=>{
     const {trial,final}=window.contactData
     const sample=o.passed?final:trial
     const gold='#ffab50',mint='#79f4ce',sky='#9be6f7',cream='#f4f9ff'
     // 只有所有受检时刻都通过才展示通过，单独区分未执行、复检和已完成。
     const hit=o.frame>=trial.stop&&!o.passed&&!o.standby,pass=o.passed
     const done=pass&&final.stop===null&&o.frame>=final.samples.at(-1).frame
     const co=o.standby?'#aac1cd':done?mint:hit?gold:sky
     g.fillStyle='#051426';g.fillRect(0,0,w,h)
     const photo=plates.hand
     if(photo)g.drawImage(photo,0,0,w,741)
     const fog=g.createLinearGradient(0,0,0,761)
     fog.addColorStop(0,'#041324ed');fog.addColorStop(.33,'#08122100');fog.addColorStop(.596,'#05142600');fog.addColorStop(1,'#051426')
     g.fillStyle=fog;g.fillRect(0,0,w,753)
     g.lineWidth=5;g.strokeStyle='#cce5edab'
     for(let x of [61,w-61])for(let y of [63,566]){
       let sx=x<w/2?1:-1,sy=y<300?1:-1
       g.beginPath();g.moveTo(x+sx*60,y);g.lineTo(x,y);g.lineTo(x,y+sy*57);g.stroke()
     }
     const first=trial.stop,at=hit&&!pass?first:Math.floor(o.frame)
     // 复测时保留首次曲线，新的结果从左至右重画，给观众一个可以比对的参照。
     const x=i=>78+i*1158/80
     const idx=round(max(0,o.frame-744)*4)
     const graph=(q,c,n)=>{
        g.strokeStyle=c;g.lineWidth=10;g.lineJoin='round';g.lineCap='round';g.beginPath()
        for(let i=0;i<=min(n,80);i++){
           const y=765-150*min(1,q.samples[i].drift/1.3)
           if(i)g.lineTo(x(i),y);else g.moveTo(x(i),y)
        }
        g.stroke()
     }
     for(let i=0;i<21;i++){g.fillStyle=i%5?'#b0dbfe49':'#9ccbea88';g.fillRect(x(i*4),782,3,i%5?9:18)}
     if(pass)graph(trial,'#ff973ead',57)
     graph(sample,co,idx)
     if(hit&&!pass){
        let n=round(4*(first-744)),X=x(n)
        g.fillStyle=gold;g.fillRect(X-3,593,6,192)
        g.beginPath();g.arc(X,765-150*min(1,trial.samples[n].drift/1.3),14,0,TAU);g.fill()
     }
     const status=o.standby?(o.frame<=744.001&&o.travel<.4?'准备':'修正中'):pass?(done?'通过':'复检中'):hit?(o.recheck?'滑开':'首次滑开'):'检查中'
     caption(g,'第 '+at+' 帧',69,898,102,cream)
     caption(g,status,w-68,898,104,co,'right')
     // 上一个镜头的屏幕沿着实际监视器的玻璃边缘缩回去，台面和原图同时进入视野。
     if(plates.chart){
       const a=1-o.chart
       const edge=(1.28-1.59*a)*w
       g.save();g.beginPath();g.moveTo(-2,-2);g.lineTo(edge,-2);g.lineTo(edge+256,h);g.lineTo(-2,h);g.clip()
       g.fillStyle='#061425';g.fillRect(0,0,w,h)
       g.drawImage(plates.chart,0,(h-w*.5625)*.5,w,w*.5625)
       g.restore()
       const edgeGlow=g.createLinearGradient(edge-89,h*.5+21,edge+333,h*.5-66)
       for(let [k,c]of[[0,'#37526000'],[.42,'#d4efff31'],[.5,'#ddfaffcd'],[.53,'#62e0ff59'],[1,'#85ddff00']])edgeGlow.addColorStop(k,c)
       g.fillStyle=edgeGlow;g.fillRect(0,0,w,h)
     }
   })
 }}
}

// 保存和再次调出同一套检查程序。读写器与可抽出的存储模块独立运动。
function drive(p,M){
 const bay=group(p),box=group(bay),cart=group(bay),plug=group(cart)
 const indigo=enamel(0x352084,.34),ceramic=enamel(0xe3ebef,.41),gold=mat(0xfbbd5c,.887,.239)
 block(box,M.ink,0,.136,.83,3.77,.226,2.033,.126)
 block(box,M.steel,0,.181,.83,3.847,.191,2.172,.092)
 block(box,M.gun,0,.278,.83,3.721,.14,2.033,.059)
 for(let d of [-1,1]){
   block(box,ceramic,d*1.69,.509,.81,.381,.517,2.126,.107)
   block(box,M.ink,d*1.614,.517,.782,.057,.139,1.63,.019)
   for(let z of [.013,1.59]){
     cyl(box,M.titanium,d*1.69,.77,z,.091,.037,'y',24)
     cyl(box,M.carbon,d*1.69,.788,z,.049,.026,'y',6)
   }
 }
 block(box,M.carbon,0,.562,1.647,3.092,.523,.347,.061)
 block(box,M.ivory,0,.858,1.599,3.216,.165,.599,.079)
 for(let i=-7;i<=7;i++)block(box,i===0?M.emitter:M.titanium,.177*i,.942,1.559,.087,.021,.259,.01,1)
 block(plug,M.ink,0,0,0,2.816,.275,2.783,.138)
 block(plug,M.steel,0,.071,-.064,2.844,.267,2.384,.123)
 block(plug,indigo,0,.148,-.123,2.734,.155,2.169,.097)
 for(let i=-8;i<=8;i++){
   block(plug,gold,i*.151,.145,1.152,.094,.036,.397,.016,2)
   if(abs(i)!==8)block(plug,M.gun,i*.153,.224,-1.02,.069,.018,.228,.012,1)
 }
 for(let x of [-1.073,1.073])for(let z of [-.738,.655]){
   cyl(plug,M.platinum,x,.224,z,.062,.035,'y')
   cyl(plug,M.ink,x,.244,z,.037,.027,'y',6)
 }
 const mark=group(plug,0,.24,-.103)
 mark.rotation.x=-PI/2
 // 与监视器里相同的两次检查，图样刻在存储体上。
 for(let i=0;i<22;i++){
   let v=i/21,x=-.777+1.55*v,y=.145+.28*e(i,5,16)
   block(mark,i<6?M.steel:M.warm,x,y-.15,.009,.052,.066,.021,.005,1)
   block(mark,flat(0x65deb8),x,-.318+.026*sin(v*6.4),.009,.05,.053,.019,.004,1)
 }
 merge(box);merge(plug)
 diffuseShadow(p,0,.012,0,5.8,6.6,.324)
 return {width:4.072,animate(o){
   let show=1.-o.travel+o.call
   bay.rotation.y=.307-.322*o.travel+.412*o.call
   bay.position.z=.47*show
   cart.position.set(.103*show,.524+.365*show,-.079-1.107*show)
   cart.rotation.x=.16*show
 }}
}


// 轨上摄影机。前组瞄准方向随取景角变化；轨道停在原图上，滑车与机身一起走。
function camera(p,M){
 const bed=group(p),base=group(p),yaw=group(base),tilt=group(yaw,0,2.83,0)
 const device=group(tilt,0,0,1.748)
 cameraBody(device,M)
 const under=group(base),sled=group(p)
 for(let i of [-1,1]){
    cyl(bed,M.steel,0,.166,i*.915,.125,10.212,'x')
    for(let sign of [-1,1]){
       cyl(bed,M.oxide,sign*5.17,.166,i*.915,.139,.151,'x')
       cyl(bed,M.ink,sign*5.26,.166,i*.915,.129,.036,'x')
    }
    for(let x of [-1.,1.]){
       cyl(under,M.carbon,x,-.246,i*.911,.289,.35)
       cyl(under,M.steel,x,-.246,i*1.093,.178,.062)
       cyl(under,M.oxide,x,-.246,i*1.139,.11,.062)
    }
 }
 for(let i=-4;i<=4;i++)block(bed,M.gun,i*1.17,.055,0,.224,.082,2.29,.032)
 block(under,M.titanium,0,.012,0,2.97,.228,2.69,.082)
 block(under,M.ink,0,.14,0,2.49,.12,2.33,.059)
 merge(bed);merge(under)
 diffuseShadow(p,0,.013,.18,6.11,4.17,.269)
 return {width:6.062,device,animate(o){
   base.position.set(.871*sin(o.turn),o.rail?.826:.056,.923*cos(o.turn))
   under.visible=bed.visible=!!o.rail
   if(o.rail){
     bed.position.x=2-4*o.travel;bed.position.z=base.position.z
   }
   yaw.rotation.y=o.turn
   tilt.rotation.x=o.lean||0
   // 校正倾斜后的底座高度，使它固定在台面。
   tilt.position.y=2.62+.87*abs(sin(o.lean||0))
 }}
}

// 双支架卷扬机，滚筒的绳长随载重块上升而缩短。
function winch(p,M){
 const bench=group(p)
 const frame=group(bench),roller=group(bench,0,.94,-.246),hook=group(bench)
 const yellow=enamel(0xe97507,.31),dark=mat(0x16314b,.61,.342)
 block(frame,dark,0,.169,-.286,4.626,.326,1.732,.102)
 for(let d of [-1,1]){
   const side=group(frame,d*1.128,0,-.314);side.rotation.y=PI/2
   profile(side,yellow,[[-.813,.264],[.736,.264],[.358,1.237],[.114,1.44],[-.262,1.44],[-.496,1.314]],0,.214,.036)
   cyl(frame,M.ink,d*1.255,.94,-.246,.316,.24,'x')
   cyl(frame,M.brass,d*1.39,.94,-.246,.224,.087,'x')
   cyl(frame,M.steel,d*1.456,.94,-.246,.166,.071,'x',6)
   for(let j of [-1,1]){
     block(frame,M.titanium,d*2.121,.263,-.286+j*.687,.747,.237,.365,.047)
     cyl(frame,M.ink,d*2.28,.419,-.286+j*.687,.103,.084,'y',6)
   }
   cyl(roller,M.gun,d*.904,0,0,.647,.123,'x')
   cyl(roller,yellow,d*.938,0,0,.656,.069,'x')
   for(let i=0;i<12;i++){
      let a=i*TAU/12
      cyl(roller,M.steel,d*.981,.537*cos(a),.537*sin(a),.051,.056,'x',6)
   }
 }
 cyl(roller,dark,0,0,0,.422,1.779,'x')
 for(let i=-12;i<=12;i++)tor(roller,M.steel,i*.066,0,0,.427,.034,'x')
 for(let d of [-1,1]){
   cyl(frame,M.gun,d*1.706,.81,-.288,.438,.601,'x')
   cyl(frame,d>0?yellow:M.steel,d*2.131,.81,-.288,.379,.303,'x')
   for(let i=0;i<20;i++){
     let a=i*TAU/20
     block(frame,M.titanium,d*1.725,.807+.429*cos(a),-.288+.429*sin(a),.534,.061,.069,.015,1).rotation.x=a
   }
 }
 const wires=[]
 for(let s of [-1,1]){
   bar(frame,M.gun,[s*.632,.863,.087],[s*.632,1.629,.766],.081)
   cyl(frame,M.brass,s*.632,1.627,.771,.187,.167,'x')
   for(let d of [-1,1])cyl(frame,M.titanium,s*.632+d*.092,1.627,.771,.215,.049,'x')
   bar(frame,M.ink,[s*.632,1.357,-.244],[s*.632,1.818,.773],.038)
   wires.push(bar(bench,M.ink,[s*.632,0,0],[s*.632,0,1],.034))
   tor(hook,M.gun,s*.632,0,-.122,.126,.042,'y')
 }
 block(hook,M.ink,0,0,.277,2.076,.413,.713,.077)
 block(hook,yellow,0,.201,.277,2.126,.136,.725,.042)
 for(let i=-3;i<=3;i++)block(hook,M.carbon,i*.268,.277,.277,.137,.019,.646,.008,1).rotation.y=-.374
 merge(frame);merge(roller);merge(hook)
 diffuseShadow(p,0,.01,0,6.1,3.42,.41)
 return {width:5.139,animate(o){
    const q=o.travel
    bench.rotation.y=-.35+.619*q
    bench.position.z=-.581
    roller.rotation.x=q*4.1
    hook.position.set(0,1.637,2.337-.871*q)
    for(let w of wires){w.position.y=1.637;w.position.z=(.947+hook.position.z-.151)*.5;w.scale.y=hook.position.z-.151-.947}
 }}
}

function sheet(p,M,width,height,ivory=false){
 const a=group(p)
 block(a,ivory?M.ivory:M.gun,0,0,-.041,width,height,.079,.04)
 block(a,ivory?M.platinum:M.ink,0,0,-.011,width-.053,height-.059,.039,.02)
 const photo=display(a,0,0,.013,width-.151,height-.156,1600,900)
 return {a,show(src,unfold=1){
   if(!src)return
   photo((g,w,h)=>{
     const width=src.width*(.5+.5*unfold)
     g.drawImage(src,(src.width-width)*.5,0,width,src.height,0,0,w,h)
   })
 }}
}
// 备选机位在两张取景片上同时活动。选定的那张沿长回线跟随镜头，直到落在偏好一侧。
function shots(p,M,kind){
 const dual=kind==='question'||kind==='archive'
 const paper=sheet(p,M,4,2.32,true)
 const other=dual?sheet(p,M,4,2.32,false):null
 diffuseShadow(p,.13,.004,.087,5.8,3.91,.263)
 return {width:dual?4.582:4,animate(o,plates,eye){
    const v=o.travel??o.turn??0
    if(dual){
      const swing=kind==='archive'?1.-e(v,.39,1):.671+.32*sin(v*PI)
      const w=.21+.59*swing
      for(let [j,a]of [other.a,paper.a].entries()){
         let sign=j?1:-1
         a.rotation.order='YXZ'
         a.rotation.x=-PI/2+.13
         a.rotation.y=sign*(.095+.137*swing)-.18*(1-v)
         a.position.set(sign*.187*w,.388+j*.248,sign*w)
      }
      other.show(plates.wide)
      paper.show(plates.low)
    }else{
      let roll=o.roll??0
      const lift=(o.lift||0)/o.w*4
      const a=paper.a
      a.position.set(0,.22+lift,0)
      a.rotation.order='YXZ';a.rotation.y=roll
      a.rotation.x=-PI/2+.073+.159*sin(v*PI)
      a.matrixAutoUpdate=true
      paper.show(plates[kind],o.unfold??1)
      if(plates.hall&&o.unfold<1){
         // 从影院的相机空间出发。两套透视焦距不同，还需扣除地图预留给字幕的 57 像素。
         p.updateWorldMatrix(true,false)
         eye.updateMatrixWorld()
         a.updateMatrix()
         const z=kind==='wide'?-1:1
         const m=plates.hall.focal/(1920*1.491),d=.683
         const lens=new T.Matrix4().set(m*d,0,0,0, 0,m*d,57*d/(1920*1.491),0, 0,0,d,0, 0,0,0,1)
         const from=p.matrixWorld.clone().invert().multiply(eye.matrixWorld).multiply(lens)
          .multiply(new T.Matrix4().fromArray(plates.hall.view))
          .multiply(new T.Matrix4().makeTranslation(z*3.6,5.5,.015))
          .multiply(new T.Matrix4().makeScale(7.2/3.849,8.1/2.164,2))
          .multiply(new T.Matrix4().makeTranslation(0,0,-.013))
         const q=o.unfold,arc=Math.sin(q*PI)
         a.matrixAutoUpdate=false
         const row=a.matrix.elements
         for(let j=0;j<16;j++)row[j]=lerp(from.elements[j],row[j],q)
         row[12]+=z*arc*.54
         row[13]+=arc*.52
         row[14]-=arc*.33
         a.matrixWorldNeedsUpdate=true
      }
    }
 }}
}

function book(p,M){
 const binder=group(p)
 const ink=mat(0x223648,.276,.414),card=mat(0xfff9ea,.017,.73)
 const leaves=[],photos=[]
 for(let sign of [-1,1]){
    block(binder,ink,sign*1.163,.081,0,2.319,.151,2.714,.067)
    for(let i=0;i<6;i++)block(binder,card,sign*1.163,.17+i*.029,0,2.18-.009*i,.025,2.568,.013,1)
    const page=group(binder,sign*.133,.326,0)
    const slip=group(page,1.059*sign,0,0)
    block(slip,card,0,0,0,2.122,.043,2.565,.028)
    let upright=group(slip,0,.024,0);upright.rotation.x=-PI/2
    for(let j of [-1,1])photos.push(display(upright,0,j*.599,.012,1.846,1.038,800,450))
    leaves.push(page)
 }
 for(let j=-6;j<=6;j++)tor(binder,M.gun,0,.338,j*.197,.192,.031)
 diffuseShadow(p,.12,.01,.13,6.19,4.81,.359)
 let ready=false
 return {width:4.82,animate(o,plates){
    binder.rotation.y=.256-.38*o.travel
    leaves[0].rotation.z=-1.52*(1-e(o.travel,.14,.886))-.063
    leaves[1].rotation.z=.04+.113*sin(o.travel*PI)
    if(ready||!plates.pages)return
    photos.forEach((draw,i)=>draw((g,w,h)=>{
       g.fillStyle='#eee9dc';g.fillRect(0,0,w,h)
       g.globalCompositeOperation='multiply';g.filter='grayscale(1) contrast(1.4) brightness(1.56)'
       g.drawImage(plates.pages[i],0,0,w,h)
    }))
    ready=true
 }}
}

const models={check,drive,winch,camera,book,wide:shots,low:shots,archive:shots,question:shots}
let lab
function setup(d){
 const gpu=new T.WebGLRenderer({alpha:true,preserveDrawingBuffer:true,antialias:true,powerPreference:'high-performance'})
 gpu.setClearColor(0,0)
 gpu.setPixelRatio(1);gpu.setSize(1920*d,1080*d,false)
 gpu.toneMapping=T.ACESFilmicToneMapping;gpu.toneMappingExposure=1.157
 gpu.shadowMap.enabled=true;gpu.shadowMap.type=T.PCFShadowMap
 const {scene,root,tools:M}=room({env:environment(gpu,d>1)},'white',{map:2048,radius:8.8,ibl:1.11,key:3.13,rim:2.15,dir:[-5.8,10.2,-4.32]})
 scene.background=null
 const plane=mesh(root,new T.PlaneGeometry(80,80),new T.ShadowMaterial({color:0x263e59,opacity:.196}))
 plane.rotation.x=-PI/2;plane.receiveShadow=true
 const eye=new T.PerspectiveCamera(24,16/9,.159,113),items={}
 return ({shot,density,plates,cam,focal})=>{
   if(gpu.domElement.width!==1920*density)gpu.setSize(1920*density,1080*density,false)
   for(let {p} of Object.values(items))p.visible=false
   const [x,z,width,a,y]=cam,sy=sin(a),cy=cos(a),sa=sin(y),ca=cos(y)
   const R=focal*width/192000
   eye.fov=2*atan(540/focal)*180/PI
   eye.position.set(sa*sy*R,cy*R,ca*sy*R);eye.up.set(-sa*cy,sy,-ca*cy)
   eye.lookAt(0,0,0);eye.updateProjectionMatrix()
   for(let o of shot.models){
     if(!items[o.kind]){
       const p=group(root)
       items[o.kind]={p,...models[o.kind](p,M,o.kind)}
     }
     let {p,width:nativeWidth,animate}=items[o.kind]
     p.visible=true
     p.scale.setScalar(.01*o.w*o.k/nativeWidth)
     p.position.set((o.x-x)*.01,(o.alt||0)*.01,(o.y-z)*.01)
     animate(o,plates,eye)
   }
   // 从同一台摄影机出发或抵达。在三维空间改变观察位置，保证过切时镜片与机壳的投影重合。
   if(shot.match>.0001){
     const approach=shot.part==='turn',q=shot.match
     const body=items.camera.device
     body.updateWorldMatrix(true,false)
     const mapEye=eye.position.clone(),mapTarget=vector(0,0,0)
     const eyeAt=approach?[1.24-.845*(1-q),.481,-9.488]:[-9.809,2.979,2.814]
     const targetAt=approach?[0,-.14,-5.114]:[.039,-.324,-2.316]
     const closeEye=body.localToWorld(vector(...eyeAt)),closeTarget=body.localToWorld(vector(...targetAt))
     const startDir=mapEye.clone().sub(closeTarget),endDir=closeEye.clone().sub(closeTarget)
     const reach=Math.exp(lerp(Math.log(startDir.length()),Math.log(endDir.length()),q))
     const dir=startDir.normalize().lerp(endDir.normalize(),q).normalize().multiplyScalar(reach)
     eye.position.copy(closeTarget).add(dir)
     let look=mapTarget.lerp(closeTarget,1.-(1.-q)**1.19)
     const upward=vector(0,1,0).transformDirection(body.matrixWorld)
     eye.up.lerp(upward,q).normalize()
     eye.lookAt(look);eye.rotateZ((approach?-.111:.036)*q)
     eye.fov=lerp(2*atan(540/focal)*180/PI,approach?27.83:30.8,q)
     eye.clearViewOffset()
     eye.updateProjectionMatrix()
     if(plates.sameEye){
       // 同一透视的观察点、光轴与滚转角，转换到独立摄影棚的机身局部坐标再作二次布光。
       eye.updateMatrixWorld()
       const inv=body.matrixWorld.clone().invert()
       const local=eye.position.clone().applyMatrix4(inv)
       const aim=look.clone().applyMatrix4(inv),axis=local.clone().sub(aim).normalize()
       const right=vector(0,1,0).cross(axis).normalize()
       const vertical=axis.clone().cross(right)
       const up=vector(0,1,0).transformDirection(eye.matrixWorld).transformDirection(inv)
       const roll=Math.atan2(-up.dot(right),up.dot(vertical))
       plates.full=plates.sameEye({eye:local.toArray(),aim:aim.toArray(),roll,fov:eye.fov,focus:local.distanceTo(aim),iris:16})
     }
   }else eye.clearViewOffset()
   // 灯箱刚离开银幕时投影很散，靠近桌面才收束成清楚的实影。
   plane.material.opacity=.196*(shot.part==='missing'?e(shot.t,24.27,24.75):1)
   gpu.render(scene,eye)
   return gpu.domElement
 }
}
window.tabletop11=props=>(lab??=setup(props.density))(props)
