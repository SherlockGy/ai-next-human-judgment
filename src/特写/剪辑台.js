import {T,group,mesh,put,block,tor,cyl,bar,sleeve,profile,merge,mat,enamel,flat,imageMap,skyDome,room,PI,TAU,cos,sin,min,max,rand,e,r,motion,vector,diffuseShadow} from '../摄影/器材.js'
// 银幕从画幅边缘退入一台剪辑机，时间码、卷片速率与监看窗共用同一个真实帧号。
export function replay9(house){
 const {scene,root,tools:M,main,rim,fill}=room(house,'night',{bg:0x040815,key:1.73,color:0xe4f6ff,base:.21,
    dir:[-2.78,6.9,2.4],radius:8.8,ibl:.73,rim:.94,fill:.73})
 const navy=mat(0x101c2d,.716,.34),blank=mat(0x05080c,.41,.461)
 const grey=mat(0x39495b,.87,.26),steel=mat(0x8094a6,.94,.276),black=mat(0x090f19,.71,.285)
 const milled=mat(0x25364a,.93,.296),keytop=mat(0x203449,.68,.236),lip=mat(0x6d5943,.92,.27)
 const amber=flat(0xff9a3e,1.847),milk=flat(0xc1e3f4,1.091),ice=flat(0x7edefc,2.046),dull=flat(0x81b4d4,.51)
 const plate=group(root),knob=group(root,-5.955,-.965,.147)
 const sun=put(scene,new T.PointLight(0x89d9ff,26,16,1.924),-7.1,4.7,2.612)
 const lamp=put(scene,new T.PointLight(0xff9134,9,9,1.862),-4.79,-2.4,1.892)
 const right=put(scene,new T.PointLight(0x98c4ff,9,17,1.612),5.2,1.747,1.783)
 function bolt(p,x,y,z,r=.044){
   cyl(p,blank,x,y,z,r*1.3,.019,'z',24)
   cyl(p,steel,x,y,z+.011,r,.026,'z',30)
   cyl(p,black,x,y,z+.027,r*.514,.008,'z',6)
 }
 function well(p,x,y,w,h,z0=-.03){
   block(p,grey,x,y,z0-.12,w+.108,h+.102,.216,.05,3)
   block(p,M.ink,x,y,z0-.06,w+.059,h+.058,.146,.046,4)
   block(p,blank,x,y,z0-.038,w,h,.121,.023,4)
 }
 function face(p,m,x,y,z,w,h){
   const o=mesh(p,new T.PlaneGeometry(w,h),m,x,y,z)
   o.castShadow=false;o.receiveShadow=false;return o
 }
 // 一体铣削的外壳、通风栅、显示器内衬与压条。
 block(plate,black,0,0,-2.65,43,22,1.02,.593)
 for(let j=-15;j<=15;j++){
    block(plate,navy,j*.931,.1,-2.08,.854,18,.445,.043)
    block(plate,grey,j*.931+.428,.1,-1.925,.025,12,.177)
 }
 block(plate,milled,-.948,-.299,-.934,13.529,7.43,1.62,.231)
 block(plate,M.ink,-.948,-.299,-.415,13.416,7.321,.933,.169)
 block(plate,grey,-.932,-.292,-.387,13.303,7.231,.845,.11)
 block(plate,navy,-.932,-.292,-.32,13.281,7.193,.75,.115)
 block(plate,black,.008,-.149,-.187,9.062,5.721,.543,.113)
 // 监看窗的四边分别包边，开放中心的透光区域。
 for(const side of [-1,1]){
   block(plate,milled,0,2.524*side,.071,8.874,.18,.093,.021)
   block(plate,steel,0,2.472*side,.098,8.74,.016,.052,.006)
   block(plate,black,0,2.45*side,.104,8.671,.027,.024,.007)
   block(plate,milled,4.401*side,0,.078,.153,4.982,.091,.022)
   block(plate,steel,4.364*side,0,.098,.017,4.951,.051,.006)
   block(plate,black,4.337*side,0,.099,.025,4.911,.029,.005)
   block(plate,black,side>0?4.525:-4.53,-.325,.057,.037,6.94,.018,.008)
   for(let j=0;j<3;j++)bolt(plate,4.431*side,-2.55+j*2.544,.121,.038)
 }
 // 屏幕在机身最外层，避免共面深度闪烁。
 const depth=.103,fw=8.64,fh=4.86
 for(let j=-46;j<=46;j++){
    block(plate,black,.09*j,2.905,.047,.044,.349,.049,.015,2)
    if(j%6===0)block(plate,grey,.09*j+.024,2.906,.064,.009,.324,.01)
 }
 for(let x of [-7.34,-4.413,4.453,5.388])for(let y of [-3.656,3.06])bolt(plate,x,y,.06,.057)
 // 右侧推子和防误触护栏。
 for(let j=0;j<3;j++){
    let x=4.755+j*.276
    well(plate,x,-.553,.115,4.081,.073)
    for(let k=-22;k<=22;k++)block(plate,k%5?dull:milk,x-.079,-.553+.087*k,.1,k%5?.021:.056,.009,.008)
    const y=[.509,.147,.727][j]
    block(plate,M.ink,x,y,.146,.261,.664,.16,.046)
    block(plate,steel,x,y,.219,.198,.511,.111,.04)
    block(plate,j===1?amber:ice,x,y,.277,.187,.022,.009)
 }
 // 快退轮外侧的刻度固定在金属面板上，内圈滚花与手柄随卷盘旋转。
 const cx=knob.position.x,cy=knob.position.y
 cyl(plate,blank,cx,cy,.057,1.352,.049,'z',160)
 sleeve(plate,steel,cx,cy,.086,1.284,1.35,.08,.017,176)
 sleeve(plate,navy,cx,cy,.114,1.014,1.296,.082,.02,160)
 for(let j=0;j<120;j++){
   const ang=TAU*j/120,heavy=j%10===0,x=cx+1.219*sin(ang),y=cy+1.219*cos(ang)
   block(plate,heavy?(j>90||j<20?amber:milk):dull,x,y,.16,heavy?.023:.012,heavy?.146:.059,.013).rotation.z=-ang
 }
 tor(plate,lip,cx,cy,.166,1.119,.022)
 cyl(knob,M.ink,0,0,.201,1.071,.387,'z',192)
 sleeve(knob,steel,0,0,.353,.859,1.048,.171,.023,193)
 sleeve(knob,M.brass,0,0,.399,.817,.872,.083,.016,141)
 cyl(knob,grey,0,0,.376,.841,.117,'z',166)
 for(let j=0;j<131;j++){
   const a=j*TAU/131
   block(knob,j%3?milled:grey,1.074*sin(a),1.074*cos(a),.284,.02,.041,.237,.006,1).rotation.z=-a
 }
 for(let i=0;i<32;i++)tor(knob,i%4===0?milled:navy,0,0,.439,.139+.021*i,.0048)
 block(knob,amber,0,.944,.448,.056,.133,.019,.008)
 cyl(knob,black,.0,.575,.461,.197,.055,'z',68)
 sleeve(knob,M.titanium,0,.575,.481,.152,.194,.043,.008,84)
 cyl(knob,navy,.0,.575,.488,.154,.012,'z',72)
 cyl(knob,steel,0,0,.461,.122,.06,'z',66)
 cyl(knob,black,0,0,.493,.076,.024,'z',8)
 // 独立的时间码窗和三个有行程的机械控制键。
 well(plate,cx,1.797,2.534,1.257,.078)
 for(let j=0;j<4;j++){
    const x=cx+(j-1.5)*.632
    well(plate,x,.697,.532,.463,.08)
    block(plate,j===1?lip:keytop,x,.697,.171,.51,.435,.159,.038,3)
 }
 function tri(x,y,sign,m){
    profile(plate,m,[[x-.052*sign,y-.088],[x+.074*sign,y],[x-.052*sign,y+.088]],.257,.01,.002)
 }
 for(let i of [-1,1])tri(cx-.948+i*.078,.698,-1,milk)
 tri(cx+.314,.698,1,milk)
 for(let i of [-1,1])block(plate,milk,cx+.948+i*.053,.697,.256,.054,.159,.014)
 block(plate,amber,cx-.316,.697,.258,.148,.155,.013)
 for(let i=0;i<4;i++){
    const x=cx-.945+i*.634
    block(plate,keytop,x,-2.995,.175,.471,.504,.267,.066,4)
    block(plate,i===1?amber:dull,x,-3.378,.071,.295,.048,.023,.007,2)
    block(plate,milled,x,-2.994,.303,.331,.378,.04,.037)
 }
 well(plate,0,-3.148,8.688,.94,.078)
 merge(knob)
 merge(plate)
 // 经过显示器的画面与其余机身接受不同的光照，逆映射高光，回到全画幅时与摄影棚色彩一致。
 const clock=imageMap(1136,492,()=>{}),strip=imageMap(3976,384,()=>{})
 const panel=(map,x,y,z,w,h)=>face(root,flat(0xffffff,1.,{map}),x,y,z,w,h)
 panel(clock,cx,1.8,.109,2.421,1.095)
 panel(strip,0,-3.144,.122,8.56,.843)
 const dash=clock.image.getContext('2d'),track=strip.image.getContext('2d')
 function drawDeck(id,cards,t){
   const x=8*24+id,secs=Math.floor(x/24),frames=x%24
   const tc='00:00:'+String(secs).padStart(2,'0')+':'+String(frames).padStart(2,'0')
   const fast=t>.7&&t<4.27
   dash.fillStyle='#030b13';dash.fillRect(0,0,1136,492)
   dash.fillStyle='#91b6c6';dash.font='500 68px Menlo'
   dash.fillText('TC',52,105);dash.fillText('24 FPS',823,105)
   dash.fillStyle=fast?'#ffac4d':'#83dffa';dash.font='600 154px Menlo'
   dash.fillText(tc,55,305)
   dash.fillStyle='#276477';dash.fillRect(46,371,1044,6)
   dash.fillStyle=fast?'#ffac4d':'#83dffa';dash.fillRect(46,365,1044*(x/1344),18)
   dash.fillRect(46+1044*(x/1344),346,9,57)
   clock.needsUpdate=true
   const w=3976,h=384
   track.fillStyle='#081321';track.fillRect(0,0,w,h)
   const s=(id+168)/47
   for(let j=Math.floor(s)-6;j<Math.floor(s)+7;j++){
      const dx=Math.round(w/2-215+(j-s)*430),img=cards[Math.max(0,Math.min(cards.length-1,j))]
      if(j>=0&&j<cards.length)track.drawImage(img,dx+5,84,420,237)
      for(let k=0;k<10;k++){
         track.fillStyle=(j%2||k)?'#518296':'#adcfdf'
         track.fillRect(dx+43*k,13,4,k%5?18:44)
         track.fillStyle='#20617a'
         track.fillRect(dx+43*k,341,34,19)
      }
   }
   track.fillStyle='#ff9937';track.fillRect(w/2-5,0,10,h)
   track.fillRect(w/2-43,0,86,32)
   strip.needsUpdate=true
 }
 const display=new T.ShaderMaterial({
   uniforms:{picture:{value:null},reflection:{value:0.},mixing:{value:0.}},
   vertexShader:`varying vec2 p;void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
   fragmentShader:`varying vec2 p;uniform sampler2D picture;uniform float reflection,mixing;
    vec3 compensate(vec3 c){
       vec3 a=vec3(2.51)-2.43*c;
       vec3 b=vec3(.03)-.59*c;
       return (sqrt(max(vec3(0.),b*b+.56*c*a))-b)/(2.*a);
    }
    void main(){
       vec3 c=texture2D(picture,p).rgb;
       float q=p.x-.3*p.y;
       vec3 light=vec3(.13,.223,.286)*(.4+.6*p.y)*pow(max(0.,1.-abs(q-reflection)),10.);
       light+=vec3(.027,.058,.091)*p.y*p.y;
       c=mix(c,c*.976+light,mixing);
       gl_FragColor=vec4(compensate(pow(clamp(c,0.,.976),vec3(2.2)))/.912,1.);
    }`,depthWrite:true,side:T.FrontSide
 })
 face(root,display,0,0,depth,fw,fh)
 const stop=depth+.5*fh/Math.tan(33*PI/360)
 let canvas
 const positions=[
    [0,0,0,stop-.014,0,0,.103,33,0,stop-.103,2],
    [.727,-.754,.299,stop+.949,-.257,-.112,.103,33.17,-.028,9.047,3.1],
    [1.681,-3.485,1.809,11.628,-1.59,-.441,.105,34.92,-.036,11.714,4.13],
    [3.652,-4.385,1.391,12.714,-1.294,-.375,.102,35.754,-.047,12.844,4.572],
    [4.883,-3.394,.795,12.364,-1.023,-.305,.104,35.47,-.018,12.434,3.16],
    [5.991,-1.713,.348,10.831,-.49,-.217,.103,34.494,.01,10.79,2.12],
    [7.619,0,0,stop,0,0,depth,33,0,stop-.103,.5],
    [8,0,0,stop,0,0,depth,33,0,stop-.103,.5]]
 return (t,id,picture,cards,travel)=>{
   if(!canvas){
      canvas=new T.CanvasTexture(picture)
      canvas.colorSpace=T.NoColorSpace;canvas.generateMipmaps=false;canvas.minFilter=T.LinearFilter
      display.uniforms.picture.value=canvas
   }
   drawDeck(id,cards,t)
   canvas.needsUpdate=true
   const glass=e(t,-.47,.256)-e(t,5.41,7.51)
   display.uniforms.reflection.value=-.125+.815*e(t,-.48,5.16)
   display.uniforms.mixing.value=glass*(.433+1.278*(1-e(t,-.15,.662)))
   knob.rotation.z=.675+(id-1139)*.01049
   sun.position.x=-6.949+8.13*e(t,1.24,7.22)
   main.position.x=-3.043+4.23*e(t,0,7.566)
   lamp.intensity=7.18+7.775*(e(t,.75,1.362)-e(t,3.566,4.57))
   right.position.y=.53+1.181*sin(t*.721)
   const view=motion(positions,travel)
   return house.shoot(scene,{...view,gain:.912,bloom:.116*glass,vig:.711*glass,grain:.0041*glass,chroma:1+.054*glass})
 }
}
