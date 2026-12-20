import {T,group,put,mesh,block,cyl,tor,bar,tube,profile,sleeve,mat,enamel,flat,merge,skyDome,room,motion,PI,TAU,cos,sin,e,lerp,max,sqrt} from './器材.js'

// 装甲试件的坐标原点放在铰链正中。叉耳与中间的转臂分处不同的轴向区间。
const modelFit={fork:.739,ear:.316,eye:.974,shaft:.316,bushIn:.329,bushOut:.426,aperture:.485,bevel:.029}
export function safety(){
 const {fork,ear,eye,shaft,bushIn,bushOut,aperture,bevel}=modelFit
 const gaps=[fork-ear*.5-eye*.5,bushIn-shaft,aperture-bevel-bushOut]
 if(Math.min(...gaps)<.01)throw Error('轴承装配空间不足')
 return gaps
}
function slot(p,m,x,y,z,w,r,b=.016){
 block(p,m,x,y,z,w,r,.023,b,2)
}
function bigPin(p,M,x,y,z,scale=.068){
 cyl(p,M.ink,x,y,z,scale*1.146,.016,'z',36)
 cyl(p,M.titanium,x,y,z+.013,scale,.027,'z',32)
 cyl(p,M.carbon,x,y,z+.027,scale*.504,.004,'z',6)
}
// 端部的圆弧围绕轴孔同心绘制，外壳的轮廓与活动件各自成型。
function clevisOutline(L,R){
 const pts=[[-L,-.54],[-L+.271,-.793],[-2.286,-.793],[-1.869,-.541],[-1.329,-.541]]
 for(let i=0;i<=62;i++){let a=-2.416+4.832*i/62;pts.push([R*cos(a),R*sin(a)])}
 pts.push([-1.329,.541],[-1.869,.541],[-2.286,.793],[-L+.271,.793],[-L,.54])
 return pts
}
export function hingeModel(root,M,white){
 safety()
 const shell=white?mat(0xe2ebed,.126,.372):mat(0x263d52,.854,.271)
 const edge=white?mat(0xbacbda,.495,.317):M.gun
 const trim=white?mat(0x899eae,.621,.26):M.ink
 const bearing=mat(0xce8940,.92,.209)
 const top=group(root),arms=[],mid=group(root),fixed=group(top),axis=group(top)
 // 中心运动臂只占中间 0.974 米。两个叉耳的内表面在正负 0.581 米之外。
 const {fork,ear,eye,shaft,bushIn,bushOut,aperture,bevel}=modelFit
 const base=group(mid);base.rotation.z=PI
 profile(base,edge,clevisOutline(4.037,.985),0,eye,bevel,[[0,0,aperture]])
 sleeve(base,bearing,0,0,0,bushIn,bushOut,1.033,.009)
 sleeve(base,M.steel,0,0,0,.427,.448,.991,.005)
 for(let dir of [-1,1]){
    const plate=group(base);plate.rotation.y=dir===1?0:PI
    const det=group(plate);det.rotation.z=dir===1?0:PI
    profile(det,shell,[[-4.21,-.562],[-3.947,-.895],[-2.335,-.895],[-1.64,-.458],[-1.366,-.454],[-1.259,-.277],[-1.259,.32],[-1.721,.513],[-2.333,.887],[-3.847,.887],[-4.21,.611]],.596,.219,.036)
    for(let i=0;i<7;i++){
      let x=-3.446+.179*i
      block(det,trim,x,.042,.712,.101,.917,.033,.014,2).rotation.z=.273
    }
    for(let x of [-3.943,-2.537])for(let y of [-.636,.636])bigPin(det,M,x,y,.721,.061)
    for(let y of [-.518,.548])block(det,M.brass,-3.771,y,.712,.113,.128,.032,.012,1)
    const lead=group(top)
    lead.rotation.y=dir>0?0:PI
    const forkPlate=group(lead)
    forkPlate.rotation.z=dir>0?0:PI
    // 叉耳圆孔向外贯通，销轴和衬套分开进场。
    profile(forkPlate,shell,clevisOutline(4.286,1.116),0,ear,bevel,[[0,0,aperture]])
    sleeve(forkPlate,trim,0,0,.166,.461,.949,.059,.014)
    sleeve(forkPlate,shell,0,0,.205,.582,.83,.062,.012)
    sleeve(forkPlate,bearing,0,0,.241,.688,.762,.024,.003)
    sleeve(forkPlate,M.titanium,0,0,.239,.778,.836,.019,.003)
    for(let i=0;i<16;i++){
      const a=TAU*i/16
      if(i%2===0)bigPin(forkPlate,M,.893*cos(a),.893*sin(a),.207,.041)
      else block(forkPlate,M.steel,.892*cos(a),.892*sin(a),.201,.074,.023,.016).rotation.z=a
    }
    for(let y of [-.304,0,.304])slot(forkPlate,trim,-2.716,y,.173,1.471,.061)
    for(let y of [-.538,.538])slot(forkPlate,M.brass,-3.266,y,.17,.421,.065)
    for(let x of [-3.934,-2.426])for(let y of [-.562,.562])bigPin(forkPlate,M,x,y,.17,.049)
    const strip=group(forkPlate)
    profile(strip,edge,[[-1.924,-.429],[-1.252,-.392],[-1.124,-.26],[-1.124,.248],[-1.272,.394],[-1.924,.427]],.188,.048,.009)
    for(let j=0;j<4;j++)slot(strip,trim,-1.79+.16*j,.013,.216,.065,.476,.008)
    const brg=group(lead),cap=group(lead),collar=group(lead)
    sleeve(brg,bearing,0,0,0,bushIn,bushOut,.428,.018)
    sleeve(brg,M.titanium,0,0,.266,bushIn,.527,.088,.007)
    sleeve(brg,M.ink,0,0,.314,.447,.478,.012,.003)
    sleeve(collar,M.steel,0,0,0,.332,.517,.064,.009)
    sleeve(collar,trim,0,0,.034,.381,.414,.012,.004)
    cyl(cap,trim,0,0,0,.544,.114,'z',96)
    cyl(cap,M.steel,0,0,.071,.468,.058,'z',12)
    sleeve(cap,M.ink,0,0,.102,.353,.39,.018,.004)
    cyl(cap,M.titanium,0,0,.112,.331,.057,'z',8)
    cyl(cap,M.carbon,0,0,.144,.187,.014,'z',6)
    cyl(cap,bearing,0,0,.154,.133,.012,'z',6)
    for(let o of [forkPlate,brg,cap,collar])merge(o)
    arms.push({forkPlate,brg,cap,collar,lead,dir})
 }
 // 固定端的主体在旋转包络之外。没有共面的装饰片，活动臂的两侧保持空隙。
 block(fixed,trim,-3.264,0,0,1.921,1.206,1.062,.144,3)
 for(let i=0;i<6;i++)block(fixed,M.steel,-3.91+.261*i,0,0,.132,1.469,1.093,.044,2)
 cyl(axis,M.steel,0,0,0,shaft,2.238,'z',128)
 for(let k of [-1,1]){
   cyl(axis,M.brass,0,0,k*1.125,.252,.024,'z')
   cyl(axis,M.ink,0,0,k*1.146,.162,.023,'z',6)
 }
 merge(base);merge(fixed);merge(axis)
 return {root,mid,top,arms,axis,set(t,angle,dist,face=0){
   // 两边的端盖相背平移，主轴留在中心。加速时保持连接关系。
   const spread=1.14*dist
   mid.rotation.z=angle
   top.rotation.z=-.081+.047*sin(t*.49)
   arms.forEach(({forkPlate,brg,cap,collar})=>{
     forkPlate.position.z=fork+spread
     brg.position.z=.739+1.744*spread
     collar.position.z=1.111+2.194*spread
     cap.position.z=1.234+2.86*spread+face
     cap.rotation.z=dist*PI*.697
   })
 }}
}
export function assemble(h,t){
 const k=.689*(e(t,.58,2.889)-e(t,3.655,5.622))
 const a=e(t,5.67,6.91)
 h.set(t,-.36+.344*e(t,0,2.86)+a*.689,k,.195*k)
 return k
}
export function hinge(house){
 const {scene,root,main,tools:M}=room(house,'white',{key:1.914,ibl:.682,base:.662,dir:[2.42,6.482,4.04],radius:5.56,fillColor:0xf8e7cf})
 skyDome(scene,['#7d92af','#cee4ed','#95b0c8'],1.0)
 const h=hingeModel(root,M,true)
 const key=put(scene,new T.PointLight(0xffd3a4,8.9,12),-2.13,2.45,4.5)
 const mount=[
  [0,-3.228,1.483,7.734,-.361,.02,.089,31.78,.192,7.49,16],
  [1.26,-2.89,4.193,8.27,-.26,.068,.56,34.04,.023,8.76,11],
  [2.34,-1.52,7.833,7.011,-.19,-.248,.72,40.965,-.14,10.271,8],
  [3.41,.757,9.473,3.725,.082,-.248,.587,44.63,-.122,10.113,7],
  [4.38,2.869,8.076,5.613,.058,-.231,.92,39.12,-.068,9.37,11],
  [5.63,2.247,3.715,6.771,-.121,.003,.438,32.53,.109,6.898,13],
  [6.88,-.534,1.594,6.428,-.247,-.079,.617,31.083,.239,5.67,12]
 ]
 return t=>{
    const k=assemble(h,t)
    main.position.set(2.412-2.114*k,6.37,4.168)
    key.position.x=-2.13+1.684*t
    return house.shoot(scene,{...motion(mount,t),gain:.828,bloom:.117,vig:.447,chroma:1.05})
 }
}
