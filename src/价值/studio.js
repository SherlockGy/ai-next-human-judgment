import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {sketchPage, makeStrip} from './paper.js'
// 这几个场景共用一个摄影机、一个可更新的银幕和一个离屏缓冲。每个时刻都可单独复算。
export function buildStudio(){
 const {PI,sin,cos}=Math, V=(...a)=>new T.Vector3(...a)
 const noise=i=>{let v=Math.sin(i*24.392+21.7)*4612.73;return v-Math.floor(v)}
 const canvas=can(),render=new T.WebGLRenderer({canvas,preserveDrawingBuffer:true,antialias:true,alpha:false})
 render.setSize(3840,2160,false)
 const lens=new T.PerspectiveCamera(37,16/9,.035,160)
 const add=(p,o,x=0,y=0,z=0)=>{p.add(o);o.position.set(x,y,z);return o}
 const group=(p,...a)=>add(p,new T.Group(),...a)
 const mat=(color,metalness=.16,roughness=.48)=>new T.MeshStandardMaterial({color,metalness,roughness})
 const solid=(color,o={})=>new T.MeshBasicMaterial({color,...o})
 const mesh=(p,geo,m,...a)=>add(p,new T.Mesh(geo,m),...a)
 const box=(p,m,x,y,z,w,h,d,r=0)=>mesh(p,r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d),m,x,y,z)
 const disc=(p,m,x,y,z,r,h,n=28)=>mesh(p,new T.CylinderGeometry(r,r,h,n),m,x,y,z)
 const ball=(p,m,x,y,z,w,h,d)=>{let a=mesh(p,new T.SphereGeometry(1,16,10),m,x,y,z);a.scale.set(w,h,d);return a}
 const pane=(p,m,x,y,z,w,h)=>mesh(p,new T.PlaneGeometry(w,h),m,x,y,z)
 const screenImage=can(3840,2160),film=screenImage.getContext('2d',{alpha:false})
 function tex(c){const a=new T.CanvasTexture(c);a.colorSpace=T.SRGBColorSpace;a.anisotropy=4;return a}
 const feed=tex(screenImage),projection=solid(0xffffff,{map:feed})
 const warm=solid(0xffbc6a),ice=solid(0xa5daff),iron=mat(0x202332,.47),golden=mat(0xd29144,.58,.35),black=mat(0x0d1622,.14),silver=mat(0xb7bbc0,.55)
 const lamp=(s,c,b,x,y,z)=>add(s,new T.DirectionalLight(c,b),x,y,z)
 const point=(s,c,b,x,y,z,d)=>add(s,new T.PointLight(c,b,d,1.8),x,y,z)
 // 静物批量绘制，独立保留屏幕贴图与运动部件。
 function batch(p){
   p.updateMatrixWorld(true)
   const inv=new T.Matrix4().copy(p.matrixWorld).invert(), sets=new Map()
   p.traverse(o=>{if(!o.isMesh)return
     const geo=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()
     geo.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld))
     if(!sets.has(o.material))sets.set(o.material,[])
     sets.get(o.material).push(geo)
   })
   p.clear()
   for(const [m,shapes] of sets){mesh(p,mergeGeometries(shapes),m);for(const geo of shapes)geo.dispose()}
 }
 function plate(t,c){if(!c)return;film.drawImage(c,0,0,3840,2160);feed.needsUpdate=true}
 function scene(s,eye,aim,angle,roll=0){
   lens.position.set(...eye);lens.lookAt(...aim);lens.rotateZ(roll);lens.fov=angle;lens.updateProjectionMatrix()
   render.render(s,lens);return canvas
 }
 // 暖色墙灯、冷色银幕边光与尘埃体积光。
 const haloMap=can(192,192),h=haloMap.getContext('2d'),gl=h.createRadialGradient(96,96,0,96,96,96)
 gl.addColorStop(0,'#fff');gl.addColorStop(.19,'#ffffff89');gl.addColorStop(.55,'#ffffff24');gl.addColorStop(1,'#fff0')
 h.fillStyle=gl;h.fillRect(0,0,192,192)
 const haloTex=tex(haloMap)
 function bulb(s,color,a,x,y,z,w,d){
   const spot=add(s,new T.Sprite(new T.SpriteMaterial({color,map:haloTex,opacity:a,transparent:true,blending:T.AdditiveBlending,depthWrite:false})),x,y,z)
   spot.scale.set(w,d,1);return spot
 }
 function particles(s,n,w,y,z,dep){
   let geom=new T.BufferGeometry(),pts=[]
   for(let j=0;j<n;j++)pts.push(w*(noise(44*j)-.5),y*noise(j*8),z+dep*noise(j))
   geom.setAttribute('position',new T.Float32BufferAttribute(pts,3))
   return add(s,new T.Points(geom,new T.PointsMaterial({color:0xf9dcb0,size:.018,transparent:true,opacity:.51,depthWrite:false,blending:T.AdditiveBlending})))
 }
 function theatre(){
   let s=new T.Scene(),walls=group(s);s.background=new T.Color(0x100f18);s.fog=new T.FogExp2(0x0e2133,.012)
   const fabric=mat(0x5f1e2a,.02,.85),velvet=mat(0x8b3342,.01,.93),wood=mat(0x834731),navy=mat(0x232437)
   add(s,new T.HemisphereLight(0x8b97ba,0x4b3145,.35))
   lamp(s,0xbfe3ff,1.79,-2,4,-5)
   lamp(s,0xff9b45,.42,9,3,1)
   point(s,0xb4e2ff,116,0,6,2,20);point(s,0xfb8543,42,-8,6,9,18);point(s,0xff6b44,42,8,6,8,19)
   box(walls,navy,0,5.8,-.9,22,15,.6)
   box(walls,black,0,5.5,-.3,15.05,8.69,.54,.10)
   pane(walls,projection,0,5.5,.015,14.4,8.1)
   box(walls,iron,0,.53,0,17,1.06,4)
   for(const k of [-1,1]){
    box(walls,wood,k*10.2,5.95,11,.5,12,26)
    for(let n=0;n<32;n++)box(walls,n%4?fabric:velvet,k*(7.66+n*.084),5.9,-.23+.09*sin(n*.88),.136,12,.32,.048)
    for(let n=0;n<108;n++)box(walls,n%2?iron:navy,k*9.87,6,n*.21,.34,12,.12,.02)
    for(let j=0;j<6;j++){
      let z=j*4+.41
      for(let n of [-1,1])box(walls,golden,k*9.55,6,z+n*.14,.08,11,.08)
      box(walls,warm,k*9.54,6,z,.1,9,.034)
      bulb(s,0xffa651,.48,k*9.32,6,z,1.8,10)
    }
    for(let j=0;j<16;j++)box(walls,j%6===1?warm:wood,k*(1+j*.56),11,11,.04,.05,27)
   }
   for(let j=0;j<12;j++){
     let z=4.05+j*1.51,y=.23+j*.305
     box(walls,fabric,0,y-.24,z,21,.57,1.57)
     for(const k of [-1,1]){
       box(walls,black,k*.89,y+.063,z,.16,.1,1.48)
       box(walls,warm,k*.89,y+.12,z,.07,.026,1.17)
       for(let n=0;n<8;n++){
         let x=k*(1.48+.998*n),dz=x*x*.009
         const chair=group(walls,x,y+.05,z-dz);chair.rotation.y=Math.atan(x*.040)
         box(chair,black,0,.23,0,.78,.43,.73,.08)
         box(chair,fabric,0,.46,0,.85,.2,.8,.07)
         box(chair,velvet,0,.825,.36,.887,1.055,.243,.12).rotation.x=.123
         box(chair,fabric,0,.819,.43,.83,.98,.18,.09).rotation.x=.123
         for(let side of [-1,1])box(chair,black,side*.44,.60,0,.112,.156,.72,.05)
         const r=235*j+2*n+k+1
         if(noise(r+15)<.28)continue
         let a=group(chair,(noise(r)-.5)*.18,0,-.135),height=1.539+.168*noise(r+3)
         const coat=r%3===0?navy:black
         ball(a,coat,0,1.016,.025,.422,.425,.22)
         disc(a,black,0,height-.224,0,.133,.32,12)
         ball(a,iron,.188,height+.058,-.021,.044,.097,.064)
         ball(a,black,0,height,0,.209,.258,.214)
         ball(a,black,0,height+.081,.04,.218,.191,.193)
         if(noise(173+r)>.6)ball(a,iron,0,height+.18,.19,.121,.125,.14)
         if(noise(16+r)>.64)ball(a,black,0,height-.041,.116,.234,.294,.169)
         a.rotation.z=(noise(r+26)-.50)*.116
       }
     }
   }
   batch(walls)
   // 以银幕四边连接放映孔，空气中的光束与真实透视同向。
   const beam=solid(0x78b5f2,{transparent:true,opacity:.007,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide})
   for(let n=0;n<8;n++){
     let f=.912+.011*n,points=[-7*f,1.5,.15,7*f,1.5,.15,7*f,9.5,.15,-7*f,9.5,.15,0,9.7,24]
     const shape=new T.BufferGeometry()
     shape.setAttribute('position',new T.Float32BufferAttribute(points,3));shape.setIndex([0,1,4,1,2,4,2,3,4,3,0,4]);mesh(s,shape,beam)
   }
   bulb(s,0x6894bb,.13,0,6,.3,20,12)
   const dust=particles(s,1400,16,8,.3,16);dust.position.y=2
   return (t,c,z,x,y,aim=4.6,fov=40,roll=0)=>{
     plate(t,c);dust.position.x=.523*sin(.154*t);dust.position.y=2+.23*cos(t*.21)
     const frame=scene(s,[x,y,z],[0,aim,.9],fov,roll)
     // 将真实银幕的观察矩阵交给纸面取景片，衔接时两边看到同一束投影。
     frame.auditorium={view:lens.matrixWorldInverse.toArray(),focal:540/Math.tan(fov*PI/360)}
     return frame
   }
 }
 // 调色台的主监看器、推子、轨迹球、键盘和胶卷盘都在同一空间里。
 function suite(){
   const s=new T.Scene(),p=group(s);s.background=new T.Color(0x0c121c)
   const wall=mat(0x464454),desk=mat(0x38445b),rubber=mat(0x101621,.1,.82)
   lamp(s,0x95bcea,1.12,-1,4,1);lamp(s,0xfe9b60,1.45,4,1,.8)
   point(s,0x94d4ff,8,0,1.78,-.78,5);point(s,0xff9f46,8,3,2.5,-2.86,4);point(s,0xee6742,6,-3,.72,-2.65,3)
   add(s,new T.AmbientLight(0x58618a,.34))
   box(p,wall,0,2,-3.04,14,6,.17)
   for(let j=-40;j<=40;j++){
     box(p,j%17?desk:golden,j*.15,2,-2.88,.067,7,.18)
     if(Math.abs(j)%22===4)box(p,warm,j*.15,2,-2.776,.021,7,.03)
   }
   box(p,desk,0,.24,0,11,.25,4.77,.04)
   box(p,rubber,0,.393,.39,6,.046,2.9,.018)
   box(p,iron,0,1,-2.04,.61,1.23,.26,.073)
   box(p,black,0,2.13,-1.75,4.21,2.48,.17,.09)
   pane(p,projection,0,2.15,-1.65,4.08,2.295)
   box(p,ice,0,.948,-1.645,.13,.015,.017)
   for(const side of [-1,1]){
     const sp=group(p,side*2.705,1.31,-1.52);sp.rotation.y=-side*.21
     box(sp,rubber,0,0,0,.952,1.86,.824,.095)
     for(let [y,r] of [[-.302,.351],[.49,.18]]){
       for(const [z,k,m] of [[.42,1,silver],[.432,.965,black],[.443,.819,desk],[.459,.442,black]])disc(sp,m,0,y,z,k*r,.016,44).rotation.x=Math.PI/2
     }
     box(sp,warm,0,-.81,.416,.067,.011,.02)
   }
   box(p,black,-.43,.499,.34,2.65,.21,1.46,.039)
   for(let i=0;i<6;i++)for(let j=0;j<16;j++){
     let x=-1.62+.154*j,z=-.192+.184*i
     if(i===5&&j>3&&j<11)continue
     box(p,(j+2*i)%7===0?wall:iron,x+(i===5&&j===3?.536:0),.617,z,(i===5&&j===3?1.22:.142),.104,.167,.016)
     box(p,silver,x,.671,z,.035,.005,.013)
   }
   for(let j=0;j<11;j++){
     let x=j*.163-1.248
     if(j<9){
       box(p,desk,x,.492,1.241,.147,.152,.793,.015)
       box(p,black,x,.58,1.241,.029,.02,.526)
       box(p,silver,x,.605,1.129+.269*noise(j),.118,.051,.176,.014)
       box(p,j%3?ice:warm,x,.58,.915,.095,.018,.031)
     }
     for(let m=0;m<2;m++){
       disc(p,iron,1.168+.202*m,.556,-.078+.149*j,.069,.199)
       disc(p,(j+2*m)%3?ice:warm,1.168+.202*m,.66,-.078+.149*j,.026,.02)
     }
   }
   const dial=group(s,1.961,.482,.49)
   for(let [y,r,m] of [[.005,.446,rubber],[.085,.428,silver],[.106,.417,black],[.163,.355,desk],[.199,.295,iron]])disc(dial,m,0,y,0,r,.063,72)
   for(let j=0;j<64;j++){
     let a=j*PI/32
     box(dial,j%8?silver:warm,.381*cos(a),.145,.381*sin(a),.038,.016,.008).rotation.y=-a
   }
   disc(dial,black,.219,.236,0,.064,.008)
   for(let j=0;j<3;j++){
     let x=.596+.486*j
     disc(p,black,x,.552,1.424,.202,.197)
     disc(p,[warm,ice,warm][j],x,.62,1.424,.205,.018)
     ball(p,[golden,silver,desk][j],x,.639,1.424,.183,.16,.183)
   }
   batch(p);batch(dial)
   bulb(s,0xff9547,.37,3.357,2.7,-2.54,2.82,2.82)
   bulb(s,0x559aff,.092,0,2.44,-1.58,6.4,4.6)
   return (t,c,a,x,y,z=1.42)=>{
     plate(t,c);dial.rotation.y=.83*sin(t*1.76)
     return scene(s,[x,y,z],[0,2.15-.28*a,-1.65],36+6*a,.014*a)
   }
 }
 // 分镜本的纸张沿书脊弯曲。逐列积分纸面切向，翻页过程维持纸页长度。
 function notebook(){
   const s=new T.Scene(),still=group(s)
   s.background=new T.Color(0x15222b)
   add(s,new T.HemisphereLight(0xd7ebff,0xffcca6,1.18))
   lamp(s,0xfff0c9,1.33,-4,4,-3);point(s,0xffdfa5,5,-1.8,2.85,-1.17,7)
   lamp(s,0xc1e4ff,.33,2,4,0)
   const desk=mat(0x294452,.02,.59),edge=mat(0xcb9f76),cover=mat(0x3d2923),leather=mat(0x723e29),stitch=mat(0xc7ae84)
   box(still,desk,0,-.36,0,48,.61,32)
   for(let j=-90;j<91;j++)box(still,iron,0,-.07,j*.156,30,.033,.0017)
   const matpaper=Array.from({length:4},(_,i)=>{
     const t=tex(sketchPage(i))
     if(i===0){t.repeat.set(-1,1);t.offset.set(1,0)}
     return new T.MeshStandardMaterial({map:t,side:i===0?T.BackSide:T.FrontSide,roughness:.91})
   })
   const shadow=solid(0x070b11,{map:haloTex,transparent:true,opacity:.76,depthWrite:false})
   const contact=(x,y,z,w,h,theta)=>{let a=pane(still,shadow,x,y,z,w,h);a.rotation.x=-PI/2;a.rotation.z=theta;return a}
   contact(.2,-.048,.11,12.9,8.13,0)
   box(still,cover,.016,.005,.016,6.79,.11,4.81,.051)
   box(still,leather,0,.065,0,6.741,.051,4.777,.022)
   for(let k of [-1,1]){
     for(let j=0;j<16;j++)box(still,j%5===0?edge:stitch,k*1.68,.102+j*.0087,.006+noise(j)*.038,3.251+.01*sin(j),.009,4.512)
     box(still,cover,k*.02,.15,0,.046,.137,4.611)
     for(let j=0;j<50;j++)box(still,stitch,k*3.336,.099,-2.264+j*.092,.008,.005,.057)
   }
   for(let k=0;k<3;k++){
    let a=group(still,-.37+k*.414,.258,-2.294)
    box(a,[golden,mat(0x8d3634),mat(0x256d77)][k],0,-.052,0,.34,.024,.514,.009)
   }
   for(const k of [-1,1]){
    let a=group(still,k*3.82,.031,.175-.24*k);a.rotation.order="YXZ";a.rotation.x=-PI/2;a.rotation.y=k*.137
    disc(a,k===1?mat(0x9b2f1f):golden,0,.08,0,.072,3.69,6)
    for(let j=0;j<3;j++)disc(a,k===1?stitch:silver,0,-1.523+j*.051,0,.074,.021,6)
    mesh(a,new T.CylinderGeometry(0,.072,.299,6),stitch,0,2.05,0)
    mesh(a,new T.CylinderGeometry(0,.026,.101,6),black,0,2.226,0)
   }
   batch(still)
   const paper=(idx,x,top)=>{
     let geo=new T.PlaneGeometry(3.27,4.51,88,8)
     let obj=mesh(s,geo,matpaper[idx],0,top,0)
     let buf=geo.attributes.position
     const bend=q=>{
       let columns=[]
       for(let j=0;j<=88;j++){
         let frac=j/88,v=frac*3.27,margin=.070*(1-Math.exp(-v*4))-.018*frac
         if(x===-1)columns.push([v-3.27-.031,.070*(1-Math.exp(-(3.27-v)*4))-.018*(1-frac)])
         else if(x===1)columns.push([v+.031,margin])
         else if(j===0)columns.push([.031*cos(q*PI),.002])
         else{
          const [xx,yy]=columns.at(-1),theta=PI*q+.52*sin(PI*q)*(1.25-2.01*frac)
          columns.push([xx+3.27/88*cos(theta),yy+3.27/88*sin(theta)])
         }
       }
       for(let k=0;k<buf.count;k++){
         const j=k%89,u=columns[j],v=Math.floor(k/89)/8-.5
         const pop=x===0?.078*(1-Math.exp(-j/7))-.022*j/88:0
         buf.setXYZ(k,u[0],u[1]+pop,4.51*v)
       }
       buf.needsUpdate=true;geo.computeVertexNormals();geo.computeBoundingSphere()
     }
     bend(0);return {bend,obj}
   }
   paper(2,-1,.257);paper(1,1,.257)
   const leaf=paper(3,0,.276),back=mesh(s,leaf.obj.geometry,matpaper[0],0,.276,0)
   const dust=particles(s,241,16,3,-3,6)
   return(t,a,turn,x,z,high,roll)=>{
     // 红笔只在写下时刷新，保持纸面与批注的透视、卷曲和阴影统一。
     const note=matpaper[3].map
     if(note.image.remark((t-4.49)/.83))note.needsUpdate=true
     dust.position.x=.33*sin(t*.21);leaf.bend(turn)
     return scene(s,[x+.28*sin(PI*a),high,z+1.76-1.15*a],[x,.23,z],35,roll)
   }
 }
 async function reel(){
   const s=new T.Scene();s.background=new T.Color(0x07111c);s.fog=new T.FogExp2(0x0d3144,.045)
   const stock=tex(await makeStrip());stock.wrapS=T.RepeatWrapping
   const frame=solid(0xffffff,{map:stock,side:T.DoubleSide,alphaTest:.22})
   const geometry=new T.PlaneGeometry(29,2.376,202,9)
   const strip=mesh(s,geometry,frame)
   const v=geometry.attributes.position
   for(let k=0;k<v.count;k++){let x=v.getX(k);v.setY(k,v.getY(k)+.39*sin(x*.41));v.setZ(k,-.074*x*x+.55*sin(x*.55))}
   geometry.attributes.uv.array.forEach((v,j,b)=>{if(j%2===0)b[j]=v*1.078})
   geometry.computeVertexNormals();geometry.computeBoundingSphere();strip.rotation.z=.058
   const dust=particles(s,2100,24,8,-7,8);dust.position.y=-4
   bulb(s,0x4287a3,.84,-3.55,1.96,-3,20,12);bulb(s,0xd19c51,.51,3.55,-1.55,-3,12,9)
   return(t,a,phase)=>{
     stock.offset.x=phase;dust.position.y=-4+.3*sin(t*.66)
     return scene(s,[3.2-4.7*a,1.22-.82*a,6.74-3.51*a],[.02,.08,0],38,-.149+.22*a)
   }
 }
 // 链板在节圆上无缝回转；同一条履带侧面的拨齿、轮芯、压条跟相同进度走。
 function chain(){
   const s=new T.Scene();s.background=new T.Color(0x0d2230);s.fog=new T.FogExp2(0x1d3b54,.053)
   add(s,new T.HemisphereLight(0x8fbedf,0xa56836,.77))
   lamp(s,0xbedbff,3.02,-4,7,5)
   lamp(s,0xffad52,3.36,4,9,-1)
   const light=point(s,0xfdb772,11,0,2,2,7)
   const parts=group(s),wheels=[],shoes=[],rim=mat(0x364151,.78,.34),bolt=mat(0x9da5a3,.62,.32),paint=mat(0xa96327,.39,.45)
   const R=1.143,L=9.61,per=2*L+2*PI*R,steps=64,span=per/steps
   const face=(p,m,x,y,z,r,d,n)=>{let a=disc(p,m,x,y,z,r,d,n);a.rotation.x=PI/2;return a}
   box(parts,iron,0,0,0,L,.81,1.23)
   for(let n=0;n<9;n++){
     const a=group(s,-L*.5+n*L/8,n>0&&n<8?-.432:0,0),r=n===0||n===8?1:.575
     face(a,rim,0,0,0,r,1.22,56)
     for(let [d,f,m] of [[.621,.92,bolt],[.633,.89,rim],[.654,.822,black],[.672,.698,paint],[.695,.647,iron],[.709,.401,bolt],[.736,.358,rim],[.762,.26,black],[.778,.208,silver]])face(a,m,0,0,d,r*f,.032,48)
     for(let j=0;j<16;j++){
       let rot=j*PI/8
       face(a,silver,.512*r*cos(rot),.512*r*sin(rot),.725,.062*r,.052,6)
       face(a,black,.762*r*cos(rot),.762*r*sin(rot),.675,.066*r,.052,12)
       if(r===1)box(a,iron,1.012*cos(rot),1.012*sin(rot),0,.11,.156,.791).rotation.z=rot
     }
     batch(a);wheels.push([a,r])
   }
   const part=group(s)
   box(part,rim,0,.029,0,span*.974,.142,2.24,.029)
   box(part,iron,0,.107,0,span*.724,.057,2.18,.018)
   for(let z of [-.65,.65]){
     box(part,bolt,0,-.052,z,span*.75,.133,.22,.016)
     face(part,rim,-span*.44,-.063,z,.079,.57,14)
     face(part,silver,-span*.44,-.063,z+.32,.056,.12,6)
   }
   box(part,bolt,-span*.278,.101,0,.042,.139,2.212,.008)
   batch(part)
   for(let j=0;j<steps;j++){let a=j?part.clone():part;shoes.push(a);if(j)s.add(a)}
   for(let j=0;j<32;j++){
    let x=j*.54-8
    box(parts,iron,x,1.641,0,.52,.313,2.731)
    if(j%7===2)box(parts,warm,x,1.64,1.376,.31,.041,.062)
   }
   box(parts,black,0,-1.45,0,56,.28,34)
   batch(parts)
   const dust=particles(s,1200,19,7,-5,9);dust.position.y=-2
   bulb(s,0xff9b48,.53,-4,2,1.733,7,4)
   return(t,a)=>{
     const f=t*1.67
     for(const [w,r] of wheels)w.rotation.z=-f/r
     for(let j=0;j<steps;j++){
       const v=(f+j*span)%per,o=shoes[j]
       let x,y,rot
       if(v<L){x=v-L/2;y=R;rot=0}
       else if(v<L+PI*R){rot=-(v-L)/R;x=L/2-R*sin(rot);y=R*cos(rot)}
       else if(v<2*L+PI*R){rot=-PI;x=L/2-(v-L-PI*R);y=-R}
       else{rot=-PI-(v-2*L-PI*R)/R;x=-L/2-R*sin(rot);y=R*cos(rot)}
       o.position.set(x,y,0);o.rotation.z=rot
     }
     light.position.x=-6+12*a;dust.position.x=-1.4*a
     return scene(s,[-7.4+6.8*a,1.27-1.45*a,3.51+2.17*a],[-4.71+4.72*a,.05,0],33,-.046*(1-a))
   }
 }
 const bank={}
 return {
   theatre:(...a)=>(bank.theatre??=theatre())(...a),
   suite:(...a)=>(bank.suite??=suite())(...a),
   notebook:(...a)=>(bank.notebook??=notebook())(...a),
   reel:async(...a)=>(await(bank.reel??=reel()))(...a),
   chain:(...a)=>(bank.chain??=chain())(...a)
 }
}

let suite;window.getTheater=()=>suite??=buildStudio();
