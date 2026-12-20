import {T,room,group,mesh,block,cyl,tor,bar,sleeve,mat,flat,merge,skyDome,PI,TAU,cos,sin,rand,lerp,e,r,motion,vector,imageMap,put} from '../摄影/器材.js'
import {shotArt,cueArt} from './分镜.js'
// 放映机里的胶带有真实曲率与透孔。处在同一段上的相邻画格使用同一空间曲线，以免穿帮。
const spacing=6.4
export function editor7(house){
 const {scene,root,tools:M,main,rim}=room(house,'night',{key:1.712,fill:.41,rim:2.135,ibl:.77,dir:[-6.,6.,1.78],radius:12,map:2048})
 skyDome(scene,['#02050c','#10304e','#062537','#010614'],.54)
 const hardware=group(root),wheels=[]
 const coal=mat(0x102131,.81,.349),onyx=mat(0x0f1928,.72,.267)
 const cold=flat(0x9addff,2.82),warm=flat(0xffae56,3.4)
 const glint=put(scene,new T.PointLight(0xa6efff,34,23.,1.78),3.1,4.7,-2.752)
 const edge=put(scene,new T.PointLight(0xf18939,17,19,1.68),-4.8,-4.499,-4.7)
 // 黄铜压环、钢轴和光栅门位于不同焦面，亮部由送料速度带动。
 for(let j=-3;j<=3;j++){
   const holder=group(root,j*4.2,0,-3.096+cos(j*2.27)*.227)
   const track=group(holder)
   cyl(track,onyx,0,0,0,.914,5.613,'y',112)
   for(let side of [-1,1]){
     cyl(track,M.steel,0,side*2.61,0,.953,.281,'y',120)
     cyl(track,M.brass,0,side*2.81,0,.92,.097,'y',112)
     cyl(track,M.ink,0,side*3.81,0,.614,1.887,'y',96)
     cyl(track,M.gun,0,side*3.604,0,1.114,.717,'y',96)
     tor(track,side<0?cold:warm,0,side*3.357,0,1.116,.029,'y')
     tor(track,M.titanium,0,side*3.465,0,1.13,.076,'y')
     for(let k=0;k<46;k++){
       const w=group(track,0,0,0)
       w.rotation.y=k*TAU/46
       block(w,k%4?M.titanium:M.brass,.945,side*2.61,0,.016,.143,.033)
       block(w,coal,1.11,side*3.843,0,.112,.208,.084)
     }
     let box=group(hardware,j*4.2,side*5.826,-3.43)
     block(box,coal,0,0,0,3.819,2.513,1.96,.222)
     block(box,M.titanium,0,0,.961,3.55,2.36,.125,.062)
     block(box,M.ink,0,0,1.063,3.41,2.257,.147,.065)
     block(box,j%2?cold:warm,0,side*-.867,1.192,2.621,.039,.035)
     for(let p=0;p<17;p++)block(box,M.gun,-1.61+p*.201,side*.105,1.16,.11,1.247,.16,.036,1)
     for(let x of [-1,1]){
        cyl(box,M.steel,1.55*x,side*-.859,1.181,.11,.08,'z',32)
        cyl(box,M.ink,1.55*x,side*-.859,1.221,.069,.033,'z',6)
     }
   }
   merge(track);wheels.push(holder)
 }
 for(let side of [-1,1]){
   for(let k=0;k<3;k++)block(hardware,[M.steel,M.brass,onyx][k],0,side*(2.335+k*.165),-2.85,36,.085,.23,.041,1)
   block(hardware,side>0?cold:warm,0,side*1.993,-2.86,36,.038,.194)
   block(hardware,M.ink,0,side*7.223,-5.02,42,3.746,3,.178,1)
 }
 block(hardware,onyx,0,0,-6.217,48,40,.296)
 for(let i=-14;i<=14;i++){
   block(hardware,coal,i,0,-6.05,.916,22,.417,.074,1)
   block(hardware,i%4?M.gun:cold,i-.5,0,-5.77,.038,22,.08)
 }
 merge(hardware)
 const films=group(root),pieces=[]
 const maps=new Map()
 function view(k){
   if(!maps.has(k)){
     const pic=k>=30?shotArt(k%10,false,2):k>=20?shotArt(k%10,true):k>=10?shotArt(k%10):cueArt(k)
     pic.anisotropy=8
     maps.set(k,pic)
   }
   return maps.get(k)
 }
 const nx=72,ny=10
 for(let i=0;i<30;i++){
    const m=new T.MeshStandardMaterial({color:new T.Color(.352,.411,.432),emissive:0xffffff,
      roughness:.247,metalness:.396,alphaTest:.5,side:T.DoubleSide,envMapIntensity:.322})
    const q=mesh(films,new T.PlaneGeometry(spacing,3.6,nx,ny),m)
    q.frustumCulled=false
    q.castShadow=false;q.receiveShadow=false
    pieces.push(q)
 }
 let cursor=0
 function film(id,cx,cy,bow,rot,halo,dim,ripple,centerZ=0,slide=0,fold=0){
    let q=pieces[cursor++],geo=q.geometry,m=q.material
    q.visible=true
    if(m.userData.index!==id){
       m.map=m.emissiveMap=view(id);m.userData.index=id;m.needsUpdate=true
    }
    m.emissiveIntensity=dim
    m.color.setRGB(.39*dim,.46*dim,.5*dim)
    const pos=geo.attributes.position
    for(let i=0;i<=nx;i++){
      const x=cx+(i/nx-.5)*spacing
      const lift=fold*e(x,-3,10)
      const z=centerZ-bow*x*x+Math.sin(.471*x+ripple)*.21+lift
      const p=cy+x*slide+.14*sin(x*.411+ripple-.751)
      const tilt=rot+.128*sin(.351*x+ripple)
      const sa=sin(tilt),ca=cos(tilt)
      for(let j=0;j<=ny;j++){
        let v=(.5-j/ny)*3.6
        pos.setXYZ(j*(nx+1)+i,x+.016*v*sin(x*.287+.298)*v,p+v*ca,z+v*sa)
      }
    }
    pos.needsUpdate=true;geo.computeVertexNormals()
 }
 const trajA=[
  [14.03,-2.061,-.581,6.78,0,.033,0,33.69,.063,6.9,6.12],
  [14.81,-1.267,.263,7.878,-.03,-.069,0,33.415,.056,7.76,4.1],
  [15.91,.774,1.54,9.114,-.086,.076,0,32.071,-.037,9.188,6.412],
  [16.593,2.041,2.229,11.488,.441,.112,0,32.811,-.193,11.689,11.1],
  [17.28,1.884,1.32,7.127,.13,.031,0,33.422,-.071,7.265,7.224],
  [18.25,.251,-.16,6.564,-.056,.041,0,33.264,.001,6.439,5.217],
  [18.877,-1.221,-1.847,8.339,.0,.189,0,33.491,.163,8.726,9.263],
  [19.63,-.273,-.071,7.673,.0,.114,0,33.68,.081,7.583,6.98],
  [20.568,-1.249,.581,8.143,.241,.071,0,33.18,-.021,8.134,9.16],
  [21.556,-.263,1.66,7.98,.427,-.081,0,33.347,-.039,7.877,7.14],
  [22.595,.982,.723,7.493,.114,-.091,0,33.79,-.007,7.518,5.19],
  [23.461,1.03,-.722,7.315,-.191,.034,0,33.9,.031,7.425,5.976],
  [23.975,1.251,-.55,7.751,.16,.034,0,34.43,.045,7.531,6.991],
  [24.703,1.91,1.64,18.01,0,-.032,-.776,35.293,-.083,18.7,6.316],
  [25.58,2.477,1.954,18.33,0,-.073,-.733,35.496,-.061,19.541,5.718]]
 const trajB=[
  [36.1,-6.37,2.98,8.841,-3.25,.318,-.13,34.62,-.121,9.51,8.442],
  [37.6,-4.53,4.13,13.427,-.728,.019,-.09,35.21,-.111,14.13,9.21],
  [39.04,-1.533,3.419,15.956,0,-.079,-.187,36.321,-.013,16.204,7.11],
  [40.5,2.61,2.855,16.853,.179,.293,-.248,35.581,.04,17.269,5.413],
  [41.71,4.29,2.18,15.981,1.981,.241,-.468,34.184,.033,16.32,5.267]]
 const trajC=[
  [65.5,1.479,3.363,17.697,-.191,-.124,.06,35.395,-.034,18.27,5.42],
  [66.62,2.727,2.901,17.361,.0,.061,.099,35.12,-.055,17.66,5.92],
  [67.023,4.403,.487,15.12,4.01,.477,.448,34.58,.074,14.818,7.21],
  [67.412,3.753,.164,13.452,2.65,1.129,1.82,34.74,.007,10.861,7.62],
  [67.996,-4.166,.251,13.081,-4.241,1.116,1.59,35.16,-.095,10.689,6.09],
  [68.315,-6.37,.846,12.992,-4.892,1.063,.451,35.47,-.044,11.67,7.414],
  [69.07,-6.65,-.571,10.87,-4.389,.184,.0,34.7,.036,10.788,6.734]]
 // 原句只规定故事事件。沿第二卷带依次读出任务拆分、先试动作、临时写工具。
 const trajD=[
  [92.67,-2.987,4.671,15.73,-.24,3.991,-.711,35.26,-.038,16.68,2.28],
  [93.193,-.741,4.505,17.671,.057,3.763,-.67,35.132,.022,18.377,2.188],
  [93.454,-.895,4.002,17.222,.011,3.477,-.715,34.893,.041,18.021,2.29],
  [94.217,-6.818,1.179,10.09,-6.241,.216,-.316,34.324,-.022,10.348,1.64],
  [95.093,-6.484,.856,9.801,-6.08,.141,-.291,34.213,-.037,10.232,1.514],
  [95.541,-.627,.39,9.251,-.366,-.211,.03,34.31,-.012,9.316,1.3],
  [96.641,.559,.35,9.179,.235,-.212,.0,34.41,.008,9.193,1.32],
  [97.44,6.744,.855,10.493,6.08,.047,-.347,34.147,.031,10.957,1.47],
  [98.746,6.913,.139,8.505,6.25,.151,-.5,34.28,.038,9.07,1.414],
  [99.342,6.327,.21,8.665,6.06,.161,-.457,34.26,.014,9.174,1.331],
  [100.103,1.991,1.242,18.089,-.148,.113,-.19,35.45,-.04,18.531,1.71],
  [101.011,.287,1.021,18.155,-.004,.084,-.493,35.317,.007,18.668,1.67],
  [101.615,.09,-.149,5.559,.031,.069,0,34.05,.0,5.618,1.34],
  [101.7,0,.06,4.133,0,0,0,35.034,.0,4.141,1.4]
 ]
 return function(t){
    cursor=0
    const A=t<30,B=t>30&&t<50,C=t>56&&t<80,D=t>85
    const sweep=A?e(t,16.002,16.933)+e(t,18.191,19.194)+e(t,20.196,20.759)+e(t,21.41,21.96)+e(t,22.48,23.16)-e(t,23.981,24.715):0
    const p=t*.247-.18*sweep
    const order=[30,32,0,1,2,10,11,12,31,30]
    if(A){
      const slot=2+sweep
      let a=e(t,23.995,24.717)
      for(let j=0;j<order.length;j++){
         const x=(j-slot)*spacing
         if(Math.abs(x)>16.9)continue
         let dim=(j>=5&&j<=7?.96:1-.935*a)*(.13+.84*Math.exp(-((Math.max(0,Math.abs(x)-.83)/3.938)**2)))
         dim=lerp(dim,.936,a*+(j>=5&&j<=7))
         film(order[j],x,.0,.018-.008*a,-.078,.72,dim,p)
      }
      for(let side of [-1,1]){
        let distance=3.421+e(t,18.672,20.378)*.419
        for(let j=-2;j<=2;j++)film((side>0?[32,31,30,32,31]:[31,32,31,30,32])[j+2],j*spacing+side*(.21*t-4.34),side*distance,.008,side*.25,0,.21-.098*a,.331*t+side,-1.462,side*.052)
      }
    }else if(B){
      for(let j=0;j<3;j++){
        let when=e(t,37.731+.232*j,38.346+.232*j)
        film((when>.5?20:10)+j,(j-1)*spacing,.041,.012,-.12,0,1+2.2*sin(PI*when)**4,p,0.,.033)
      }
    }else if(C){
      // 先抬离桌面、再平移。越过另外两格后，最后一个动作进入第一个测试位。
      const k=e(t,66.882,68.332),rise=e(t,66.369,66.933)-e(t,67.976,68.71)
      const light=e(t,65.84,66.417)
      for(let j=0;j<2;j++)film(10+j,(j-1+k)*spacing,0,.009,-.152,0,.91-.702*light,p,0,.026)
      film(12,spacing-12.8*k,.0+1.116*rise,.009,-.15+.316*rise,.7,.94+light*.298,p,2.623*rise,.027-.175*rise)
    }else if(D){
      const descend=e(t,93.495,94.216)
      const together=e(t,99.104,99.989)
      const exposure=[1-e(t,95.052,95.548),e(t,95.052,95.548)-e(t,96.591,97.394),e(t,96.591,97.394)]
      for(let j=-1;j<=1;j++){
        const x=j*spacing,frame=j+1
        const a=.988-.908*descend
        film(10+frame,x,3.994,.008,.006,0,a,p+.448,-.387,-.005)
        const dim=lerp(.041,lerp(.066+exposure[frame]*1.013,frame===0?.225:1.049,together),descend)
        film([9,3,6][frame],x,0,.009,-.037,0,dim,p)
      }
    }
    while(cursor<pieces.length)pieces[cursor++].visible=false
    wheels.forEach((wheel,i)=>wheel.rotation.y=i*.919+t*.689+sweep*6.58)
    glint.position.x=8*sin(.826*t);edge.position.x=-9*cos(.57*t)
    main.position.set(-4.026+3.162*cos(.783*t),6.15,3.173+.781*sin(t*.82))
    const lens=motion(A?trajA:B?trajB:C?trajC:trajD,t)
    if(A||B||C)lens.iris=Math.min(lens.iris,3.4)
    return house.shoot(scene,{...lens,gain:.943,vig:.78,bloom:.219,chroma:1.071,grain:.006})
 }
}
