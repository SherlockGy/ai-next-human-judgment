import {T,group,mesh,block,cyl,tor,tube,bar,sleeve,profile,label,flat,mat,enamel,room,merge,skyDome,imageMap,PI,TAU,cos,sin,max,min,abs,lerp,e,r,rand,vector,motion} from './器材.js'
// 电影机的坐标原点在后背屏玻璃的中心，前组沿负 Z 轴伸展，便于在同一镜头里原位接上取景画面。
export function cameraBody(p,M){
 const rubber=mat(0x161b24,.23,.532),flake=mat(0x323b48,.77,.352),shell=mat(0x171e27,.68,.31)
 const red=enamel(0xa12511,.27,.68),black=mat(0x040810,.17,.54),brown=mat(0xb04918,.69,.35)
 const flange=group(p)
 const screw=(x,y,z,r=.034,axis='z',sign=1)=>{
   cyl(flange,M.titanium,x,y,z,r,.018,axis,24)
   cyl(flange,black,x+(axis==='x'?sign*.01:0),y+(axis==='y'?sign*.01:0),z+(axis==='z'?sign*.01:0),r*.54,.012,axis,6)
 }
 // 镁铝合金主体、记录仓及散热栅。相邻材质在倒角处留下两条宽度不同的反射。
 block(flange,shell,0,-.08,-1.42,2.38,2.23,2.45,.149)
 block(flange,rubber,0,-.08,-2.62,2.25,2.09,.21,.068)
 block(flange,flake,0,-.08,-2.701,2.158,2.018,.086,.043)
 block(flange,M.gun,0,-.081,-.233,2.603,1.706,.299,.084)
 block(flange,M.ink,0,-.013,-.127,2.538,1.53,.197,.062)
 block(flange,rubber,0,0,-.063,2.388,1.402,.095,.063)
 block(flange,black,0,0,-.022,2.283,1.298,.042,.023)
 for(let x of [-1.203,1.203])for(let y of [-.658,.65])screw(x,y,-.023,.027)
 block(flange,flat(0xff391d,2.92),-.912,.812,-.229,.335,.049,.116,.019)
 for(let i=0;i<5;i++){
    const x=-.784+.38*i
    block(flange,M.ink,x,-.968,-.18,.255,.144,.141,.045)
    block(flange,i===2?M.orange:M.titanium,x,-.91,-.117,.122,.012,.025,.005,1)
 }
 for(let dir of [-1,1]){
   const face=group(flange)
   if(dir<0)face.rotation.z=PI
   block(face,flake,1.151,-.096,-1.467,.123,1.923,2.141,.047)
   block(face,black,1.203,-.112,-1.519,.061,1.823,2.021,.022)
   block(face,shell,1.234,-.406,-1.566,.079,1.112,1.867,.048)
   for(let i=0;i<21;i++){
     let z=-2.425+i*.088
     block(face,flake,1.235,.486,z,.091,.483,.045,.019,2).rotation.x=.199
   }
   for(let c of [-2.433,-.711])for(let y of [-.862,-.006]){
     screw(dir*1.281,dir*y,c,.044,'x',dir)
   }
   for(let [z,r] of [[-2.108,.221],[-1.551,.134],[-1.095,.168]]){
      cyl(face,M.titanium,1.289,-.384,z,r,.116,'x',48)
      cyl(face,r>.21?red:M.ink,1.348,-.384,z,r*.852,.089,'x',48)
      cyl(face,r>.21?flat(0xf34727,1.24):M.carbon,1.394,-.384,z,r*.644,.016,'x')
      if(r>.21)tor(face,M.steel,1.387,-.384,z,r*.726,.009,'x')
   }
   // 立柱、后背控制轮与上部防护框。
   block(flange,M.ink,dir*1.169,-.088,-.442,.167,2.408,.234,.056)
   block(flange,M.ink,dir*1.169,-.088,-2.436,.167,2.397,.256,.041)
   for(let j=0;j<10;j++)screw(dir*1.26,-1+j*.204,-.442,.053,'x',dir)
   cyl(flange,M.steel,dir*1.062,-.934,-.177,.156,.116)
   cyl(flange,M.carbon,dir*1.062,-.934,-.114,.126,.069)
   for(let i=0;i<44;i++){
     const a=i*TAU/44
     block(flange,M.titanium,dir*1.062+.151*cos(a),-.934+.151*sin(a),-.162,.017,.013,.088,.003,1).rotation.z=a
   }
 }
 // SDI 走线，卡口和螺纹紧固圈分开，避免软线从侧面板中直接长出来。
 for(let dir of [-1,1]){
    let Y=dir*.132
    for(let [z,h,r,m] of [[-.463,.347,.108,M.titanium],[-.299,.131,.128,M.steel],[-.166,.153,.099,M.ink],[-.084,.119,.079,M.gun]]){
       cyl(flange,m,dir*1.371,Y,z,r,h)
    }
    block(flange,flake,dir*1.29,Y,-.538,.361,.31,.217,.06)
    tube(flange,rubber,[[1.371*dir,Y,-.021],[1.37*dir,Y,.147],[1.416*dir,Y+.344,.22],[1.64*dir,.935,.089],[1.687*dir,1.242,-.476],[1.395*dir,1.297,-1.07],[.983*dir,1.192,-1.307]],.047,78)
    cyl(flange,M.ink,dir*.98,1.14,-1.31,.11,.213,'y')
    cyl(flange,M.brass,dir*.98,1.089,-1.31,.13,.053,'y')
 }
 // 上把手中心留空，侧面安装孔沿导轨等距展开。
 block(flange,flake,0,1.037,-1.47,2.471,.156,2.273,.059)
 block(flange,M.ink,0,1.143,-1.517,1.569,.126,1.963,.049)
 for(let x of [-.605,.605])for(let i=0;i<9;i++)screw(x,1.21,-2.381+i*.216,.067,'y')
 for(let z of [-2.18,-.617])block(flange,M.ink,0,1.416,z,.459,.625,.332,.081).rotation.x=z< -1?.181:-.181
 block(flange,shell,0,1.691,-1.393,.566,.264,2.683,.107)
 block(flange,rubber,0,1.716,-1.431,.602,.215,1.385,.078)
 for(let j=0;j<12;j++)block(flange,M.ink,0,1.741,-2.022+j*.107,.62,.191,.06,.028,2)
 for(let dir of [-1,1])for(let z of [-2.557,-2.315,-.525,-.281])screw(.281*dir,1.705,z,.065,'x',dir)
 // 实体电影镜头，三个机械环分别表现对焦、光圈和变焦。
 const optic=group(flange,0,-.09,0)
 for(const [z,h,diam,material]of [[-2.765,.113,.812,M.steel],[-2.891,.161,.899,brown],[-3.069,.209,.824,M.ink],[-3.286,.233,.899,flake],[-3.579,.387,.84,shell],[-3.899,.295,.913,black],[-4.253,.423,.852,shell],[-4.658,.409,.944,rubber],[-4.934,.194,.95,shell],[-5.128,.229,.962,M.ink]]){
   cyl(optic,material,0,0,z,diam,h,'z',128)
 }
 for(let [z,R,D,n] of [[-3.287,.901,.191,102],[-3.896,.911,.274,109],[-4.633,.954,.373,122]]){
   for(let i=0;i<n;i++){
     let a=i*TAU/n
     block(optic,rubber,R*cos(a),R*sin(a),z,.069,.029,D,.006,1).rotation.z=a
   }
 }
 for(let [z,r,m]of [[-2.951,.881,M.brass],[-3.138,.833,M.steel],[-3.725,.845,M.platinum],[-4.108,.857,M.brass],[-4.433,.856,M.steel],[-4.912,.961,M.brass],[-5.185,.97,flake]]){
   tor(optic,m,0,0,z,r,.013)
 }
 for(let i=0;i<144;i++){
   let a=i*TAU/144
   for(let [radius,z] of [[.842,-3.56],[.853,-4.323]]){
     block(optic,i%18===0?M.orange:M.platinum,radius*cos(a),radius*sin(a),z,.007,.009,i%6?.062:.131).rotation.z=a
   }
 }
 for(const [k,x]of ['24','28','32','35','40','50','65','80','100','135','180','210'].entries()){
   let a=k*TAU/12
   const mark=label(optic,x,.858*cos(a),.858*sin(a),-4.192,.157,.101,'#ffe7b2','600','Menlo',.9)
   mark.rotation.order='ZXY';mark.rotation.z=a-PI/2;mark.rotation.x=-PI/2
 }
 // 镜筒内部有独立的多层镀膜、叶片和压圈。大光斑取样来自摄影棚反射。
 const glass=mat(0x0e1831,.527,.071,{envMapIntensity:1.978})
 const outer=mat(0x156082,.38,.042,{envMapIntensity:1.71,transparent:true,opacity:.257,depthWrite:false})
 const inner=mat(0x4d285c,.926,.089,{envMapIntensity:1.65,transparent:true,opacity:.34,depthWrite:false})
 sleeve(optic,M.carbon,0,0,-5.295,.775,.966,.227,.017)
 for(let i=0;i<6;i++)tor(optic,flake,0,0,-5.273-i*.023,.757+i*.004,.009)
 cyl(optic,glass,0,0,-5.249,.768,.014)
 for(let i=0;i<12;i++){
   let a=i*TAU/12
   block(optic,black,.541*cos(a),.541*sin(a),-5.267,.404,.376,.013).rotation.z=a+.306
 }
 for(const [Z,R,d,m]of [[-5.253,.614,.119,inner],[-5.234,.745,.173,outer]]){
   mesh(optic,new T.SphereGeometry(1,96,48),m,0,0,Z).scale.set(R,R,d)
 }
 sleeve(optic,M.ink,0,0,-5.408,.804,1.002,.067,.017)
 tor(optic,M.steel,0,0,-5.437,.821,.008)
 // 两根承重杆、镜头托架以及下方阻尼盘。
 for(const d of [-1,1]){
  cyl(flange,M.titanium,.581*d,-1.34,-2.802,.085,5.613)
  for(let z of [-5.593,-.006]){
   cyl(flange,M.ink,.581*d,-1.34,z,.092,.077)
   cyl(flange,black,.581*d,-1.34,z+.039*Math.sign(z+1),.068,.016)
  }
  block(flange,flake,.581*d,-1.342,-4.992,.303,.289,.236,.041)
 }
 block(flange,M.ink,0,-1.264,-4.992,1.34,.263,.215,.027)
 block(flange,M.ink,0,-1.368,-1.564,2.333,.413,2.434,.104)
 block(flange,flake,0,-1.603,-1.664,2.033,.174,2.65,.054)
 block(flange,M.carbon,0,-1.835,-1.751,1.534,.41,2.21,.151)
 for(let [y,r,h,m] of [[-2.062,.942,.192,flake],[-2.236,.83,.206,M.ink],[-2.356,.802,.067,M.brass],[-2.502,.911,.241,shell]])cyl(flange,m,0,y,-1.748,r,h,'y')
 for(let i=0;i<80;i++){
   let a=i*TAU/80
   block(flange,i%5?M.ink:M.steel,.912*cos(a),-2.49,-1.748+.912*sin(a),.021,i%5?.07:.12,.02).rotation.y=-a
 }
 merge(flange)
}


// 透过屏幕进入真实的子场景时，用逆向色调映射取消二次曝光，并锁定原始画幅。
function viewfinder(root){
 const screen=imageMap(f.width,f.height,()=>{})
 const surface=new T.ShaderMaterial({
    uniforms:{feed:{value:screen},mobile:{value:0}},
    vertexShader:`varying vec2 coord;void main(){coord=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 coord;
    uniform sampler2D feed;
    uniform float mobile;
    void main(){
      vec3 x=texture2D(feed,coord).rgb;
      vec3 a=2.51-2.43*x,b=.03-.59*x;
      vec3 y=(-b+sqrt(b*b+.56*a*x))/(2.*a);
      vec2 q=coord-.5;
      vec3 value=y/.91/(1.-.28*dot(q,q));
      float gleam=pow(max(0.,1.-abs(.17*coord.y+coord.x-.13)),6.);
      value+=mobile*(vec3(.028,.041,.063)*gleam+.007);
      gl_FragColor=vec4(value,1.);
    }`
 })
 mesh(root,new T.PlaneGeometry(2.24,1.26),surface)
 const ctx=screen.image.getContext('2d')
 return (pic,t,v,arriving)=>{
    ctx.save()
    ctx.setTransform(f.width/1920,0,0,f.height/1080,0,0)
    ctx.drawImage(pic,0,0,1920,1080)
    if(v>.001){
      ctx.globalAlpha=v
      ctx.lineJoin='round'
      ctx.lineWidth=4
      ctx.shadowColor='#010614bd';ctx.shadowBlur=4;ctx.shadowOffsetY=2
      ctx.strokeStyle='#f2f7ffcc'
      for(let x of [109,1811])for(let y of [117,963]){
        ctx.beginPath();ctx.moveTo(x,y<540?y+65:y-65)
        ctx.lineTo(x,y);ctx.lineTo(x<960?x+87:x-87,y);ctx.stroke()
      }
      ctx.fillStyle=arriving?'#7dfdd9':'#ff4338'
      ctx.beginPath();ctx.arc(178,176,18,0,TAU);ctx.fill()
      ctx.fillStyle='#fff'
      ctx.font='600 49px Menlo';ctx.textBaseline='middle'
      const serial=Math.max(0,Math.floor((t+7.71)*24))
      ctx.fillText(arriving?'STBY':'REC',217,178)
      ctx.fillText('24 FPS',1521,178)
      ctx.fillText('16:9',153,898)
      if(!arriving)ctx.fillText('00:00:'+String(Math.floor(serial/24)).padStart(2,'0')+':'+String(serial%24).padStart(2,'0'),1423,898)
      ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(947,540);ctx.lineTo(973,540);ctx.moveTo(960,527);ctx.lineTo(960,553);ctx.stroke()
    }
    ctx.restore()
    screen.needsUpdate=true
    surface.uniforms.mobile.value=v
 }
}
function platform(root,M){
 const p=group(root)
 block(p,M.carbon,0,-2.758,-1.751,3.371,.296,2.61,.088)
 block(p,M.gun,0,-2.935,-1.751,3.183,.157,2.26,.055)
 for(let sg of [-1,1]){
   const z=-1.771+sg*.83
   for(let x of [-1.26,1.26]){
      block(p,M.ink,x,-3.11,z,.784,.417,.741,.082)
      cyl(p,M.titanium,x,-3.132,z,.279,.803,'x')
      cyl(p,M.carbon,x,-3.132,z,.209,.874,'x')
      cyl(p,M.steel,x,-3.132,z,.177,.942,'x')
   }
   cyl(p,M.steel,0,-3.132,z,.148,35,'x',72)
   for(let i=-6;i<=6;i++){
      let x=i*2.117
      block(p,M.ink,x,-3.587,z,.33,.645,.352,.071)
      if(sg>0)block(p,M.titanium,x,-3.711,-1.771,.486,.209,2.56,.073)
      cyl(p,M.brass,x,-3.562,z+.224*sg,.083,.144,'z',28)
   }
   block(p,M.carbon,0,-3.927,z,35,.296,.37,.04)
 }
 merge(p)
}
// 实体棚顶和环形导轨负责近景视差，镜头绕背时反射会沿镜筒和金属轨道行进。
function hangar(scene,M){
 skyDome(scene,['#06101c','#152e46','#1c3547','#050814'],.56)
 const rack=group(scene)
 const rail=mat(0x17283b,.617,.369)
 cyl(rack,rail,0,-4.312,-1.82,23.1,.47,'y',156)
 const lit=flat(0xb2dbff,2.86)
 // 顶棚立柱落在弧形护墙的实心基座上，光线不穿透到下面的棚底。
 const lining=mat(0x172839,.39,.42,{side:T.DoubleSide})
 mesh(rack,new T.CylinderGeometry(18.42,18.42,24,192,1,true),lining,0,5.8,-1.8)
 for(let [y,r,t]of [[-3.912,17.59,.38],[-3.58,17.87,.14],[-2.784,18.17,.09],[.19,17.96,.088],[5.068,18.01,.129]]){
   tor(rack,rail,0,y,-1.8,r,t,'y')
 }
 for(let j=0;j<52;j++){
   const x=TAU*j/52
   const post=group(rack,18.36*cos(x),1.91,-1.8+18.36*sin(x))
   post.rotation.y=-x+PI/2
   block(post,M.ink,0,0,-.19,.053,12.702,.352,.016,1)
 }
 for(let y of [-4.071,-.05,6.25,8.97]){
   const R=y< -4?8.12:17.137
   tor(rack,M.ink,0,y-.146,-1.8,R,.137,'y')
   tor(rack,y<0?M.gun:M.titanium,0,y+.068,-1.8,R,.037,'y')
   for(let i=0;i<6;i++){
     const o=tor(rack,(i%3===0)?M.warm:lit,0,y+.111,-1.8,R,.033,'y',.717)
     o.rotateZ(i*TAU/6)
   }
 }
 for(let i=0;i<32;i++){
   const a=i*TAU/32,R=17.48
   const q=group(rack,R*sin(a),0,-1.8+R*cos(a))
   q.rotation.y=a
   block(q,rail,0,2.17,.371,.24,13.36,.53,.057)
   block(q,M.titanium,0,2.406,.067,.084,13.12,.157,.032)
   block(q,i%4?M.ink:M.orange,0,.963,-.021,.118,i%4?.471:2.48,.037,.011)
   if(i%4===0){
     block(q,M.carbon,.451,5.1,-.324,1.741,.628,.373,.036)
     for(let j=0;j<7;j++)block(q,lit,-.277+.243*j,5.127,-.523,.191,.463,.026,.012)
   }
 }
 merge(rack)
}
// 过渡两端屏幕占满画幅，开始从背后退出，结尾绕过镜头另一侧切入。两次开合不倒放。
export function director(house){
 const {scene,root,tools:M,main,rim}=room(house,'night',{key:2.03,dir:[-6.1,7.35,-2.19],rim:3.24,ibl:.823,radius:6.917})
 main.color.set(0xffdda9)
 rim.position.set(4.12,5.08,3.07)
 hangar(scene,M)
 cameraBody(root,M);platform(root,M)
 const screen=viewfinder(root)
 const home=.63/Math.tan(17*PI/180)
 const depart=[
   [0,0,0,home,0,0,0,34,0,home,3],
   [.37,-.046,.021,2.273,-.008,.008,-.002,34,-.002,2.27,6],
   [1.18,-.853,.465,3.443,-.065,-.053,-.16,32.77,-.026,3.57,9],
   [2.42,-5.251,1.896,5.983,-.093,-.281,-1.475,32.55,-.043,8.16,14],
   [3.99,-9.809,2.979,2.814,.039,-.324,-2.316,30.8,.036,10.937,16]
 ]
 const approach=[
   [0,1.24,.481,-9.488,0,-.14,-5.114,27.83,-.111,4.36,16],
   [.594,5.63,1.44,-8.687,.204,-.255,-3.997,28.74,-.068,6.54,11],
   [1.299,9.26,2.217,-2.611,.136,-.313,-2.223,31.33,.046,9.61,11],
   [1.906,6.33,1.71,4.207,.087,-.17,-1.268,32.76,.032,7.83,12],
   [2.451,1.519,.529,4.489,.032,-.044,-.164,33.85,-.018,4.721,9],
   [2.981,.014,.014,2.109,.003,0,-.002,34,-.001,2.105,4],
   [3.16,0,0,home,0,0,0,34,0,home,3]
 ]
 return (t,pic,arriving=false,offset=0,shared=null)=>{
   const out=arriving?1-e(t,2.451,3.001):e(t,.035,.774)
   screen(pic,t,out,arriving)
   const shot=shared??motion(arriving?approach:depart,t+offset)
   return house.shoot(scene,{...shot,gain:.91,bloom:.234*out,vig:.28+.243*out,chroma:1+.032*out,grain:.004*out})
 }
}
