import {T,group,put,mesh,block,cyl,tor,bar,sleeve,mat,flat,merge,room,skyDome,PI,TAU,cos,sin,rand,lerp,e,r,motion,vector,imageMap} from '../摄影/器材.js'
// 片名出现时看见的芯片。裸晶、连接脚、基板和穿过板层的走线分别建模。
export function etch7(house){
 const {scene,root,tools:M,main}=room(house,'night',{key:1.356,fill:.631,rim:2.056,radius:6,ibl:.552,dir:[-4,5.55,-3.741]})
 skyDome(scene,['#010717','#041022','#00040a'])
 const carrier=group(root)
 const sapphire=mat(0x00152e,.621,.239)
 const lines=group(root),hull=group(root)
 const low=mat(0x0b1d32,.634,.331),dark=mat(0x061420,.431,.683),pale=mat(0x4d788d,.927,.342),gold=mat(0xcc8540,.943,.385)
 const silicon=mat(0x132a57,.95,.17)
 const laminate=mat(0x0b3555,.646,.31)
 const optic=flat(0x3084ac,.821),fiber=flat(0x17465b,.724),warm=flat(0xec852a,1.63)
 const window=mat(0x92c6ea,.746,.113,{transparent:true,opacity:.267,depthWrite:false})
 block(hull,dark,0,-.198,0,42,.371,46,.18)
 for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++){
    if(!i&&!j)continue
    block(hull,(i+j)%2?low:dark,i*4.31,.012,j*4.31,4.275,.032,4.271)
 }
 block(hull,M.ink,0,.116,0,4.33,.184,4.33,.054)
 block(hull,M.titanium,0,.226,0,4.29,.078,4.29,.037)
 block(hull,sapphire,0,.313,0,4.11,.136,4.11,.042)
 block(carrier,laminate,0,.068,0,3.851,.114,3.851,.042)
 block(carrier,M.carbon,0,.133,0,3.686,.057,3.686,.034)
 block(carrier,silicon,0,.204,0,3.018,.138,3.018,.029)
 const top=group(carrier)
 // 用光刻风格的纹理和 3D 小裸片组合，镜头掠过时能看到层间的真实高差。
 const die=imageMap(1536,1536,(g,w,h)=>{
    g.fillStyle='#032440';g.fillRect(0,0,w,h)
    for(let y=0;y<6;y++)for(let x=0;x<6;x++){
      let c=(x+2*y)%4
      g.fillStyle=['#284559','#1f4c66','#173442','#1c4058'][c]
      g.fillRect(x*256+5,y*256+5,246,246)
      g.fillStyle='#031528'
      g.fillRect(x*256+23,y*256+21,213,211)
      for(let j=0;j<17;j++)for(let i=0;i<8;i++){
        g.fillStyle=['#a78745','#346882','#4e7493','#193d5a','#102c3c'][Math.floor(rand(x+y*13+i*97+j*2.38)*5)]
        g.fillRect(x*256+26+i*26,25+y*256+12*j,21,9)
      }
    }
 })
 mesh(top,new T.BoxGeometry(2.92,.015,2.92),mat(0xcedaea,.932,.202,{map:die}),0,.274,0)
 for(let side=0;side<4;side++){
    const strips=group(lines)
    const parts=group(hull)
    const chips=group(top)
    parts.rotation.y=strips.rotation.y=chips.rotation.y=side*PI/2
    block(chips,M.steel,0,.289,1.487,3.03,.021,.017)
    block(chips,M.ink,0,.227,1.628,3.21,.192,.194,.014,1)
    block(chips,optic,0,.331,1.641,2.919,.009,.015)
    for(let j=0;j<34;j++){
       const x=(j-16.5)*.093
       block(chips,j%3?M.ink:gold,x,.204,1.787,.067,.074,.093,.009,1)
       block(chips,M.steel,x,.245,1.798,.039,.007,.056)
       block(parts,gold,x,.462,1.877,.032,.153,.036)
    }
    for(let j=0;j<54;j++){
       const x=(j-26.5)*.071,q=rand(j+17*side)
       const len=1.12+.213*(j%9),end=2.1+len
       const slope=Math.sign(x)*(.49+(j%9)*.021+1.91*Math.abs(x))
       const p=x+slope
       const col=j%4===0?fiber:j%7===0?optic:q<.235?gold:pale
       const y=.05+.004*(j%4)
       const d=.009+q*.007
       bar(strips,col,[x,y,2.07],[x,y,end],d,6)
       bar(strips,col,[x,y,end],[p,y,end+Math.abs(slope)],d,6)
       bar(strips,col,[p,y,end+Math.abs(slope)],[p,y,14.311],d,6)
       if(j%3===0){
          cyl(strips,gold,x,.058,2.46,.031,.024,'y',12)
          cyl(strips,M.ink,x,.074,2.46,.016,.014,'y',12)
       }
       block(parts,gold,x,.231,2.149,.044,.037,.212,.012,1)
       block(parts,low,x,.138,2.246,.047,.184,.042,.016,1)
    }
    for(let j=0;j<17;j++){
       const x=(j-8)*.21
       block(parts,j===0?M.warm:M.ink,x,.116,3.473,.137,.12,.293,.018,1)
       for(let k of [-1,1])block(parts,M.titanium,x,.111,3.473+k*.147,.127,.121,.059,.009,1)
    }
    for(let x of [-1,1]){
       for(let j=0;j<13;j++){
          let c=group(parts,x*(4.41+1.03*(j%4)),.135,-2.47+Math.floor(j/4)*1.91)
          block(c,dark,0,0,0,.784,.247,1.349,.044,1)
          for(let i=0;i<13;i++)for(let sg of [-1,1])block(c,pale,.421*sg,-.043,.085*(i-6),.118,.068,.047)
       }
    }
 }
 merge(hull);merge(lines);merge(top)
 const glass=block(carrier,window,0,.401,0,3.16,.091,3.162,.029)
 // 光刻部分随芯片一起落进插座。图样由字形生成，沿芯片中心等比放大。
 const letters=imageMap(2048,640,(g,w,h)=>{
   g.fillStyle='#000';g.fillRect(0,0,w,h)
   g.font='650 422px "PingFang SC"';g.letterSpacing='18px'
   g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.fillText('单步决策',1022,302)
 })
 const film=new T.ShaderMaterial({
   transparent:true,side:T.DoubleSide,depthWrite:false,uniforms:{map7:{value:letters},head:{value:-.12}},
   vertexShader:`varying vec2 st;void main(){
     st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
   fragmentShader:`varying vec2 st;uniform sampler2D map7;uniform float head;
    void main(){
      // 整块芯片同步显影，压纹沿法线受光，字内没有横向扫描。
      float q=smoothstep(.048,.698,head);
      float size=mix(.881,1.,smoothstep(.04,.942,head));
      vec2 xy=(st-.5)/size+.5;
      float mask=texture2D(map7,xy).r;
      float side=texture2D(map7,xy+vec2(-.0017,.006)).r;
      float highlight=max(0.,mask-texture2D(map7,xy-vec2(.0013,.004)).r);
      float core=exp(-pow(abs(head-.594)*4.9,2.));
      float bed=(1.-smoothstep(.066,.51,abs(st.y-.493)))*(1.-smoothstep(.356,.51,abs(st.x-.5)));
      float a=max(max(mask,side),.576*bed)*q;
      if(a<.001)discard;
      vec3 color=mix(vec3(.002,.018,.035),vec3(1.68,.842,.262)*(.87+.234*xy.y),mask);
      color+=vec3(.394,.292,.192)*core*mask+vec3(.94,.61,.297)*highlight;
      gl_FragColor=vec4(color,a);
    }`
 })
 const signed=mesh(carrier,new T.PlaneGeometry(2.775,.981),film,0,.453,.041)
 signed.rotation.order='YXZ'
 signed.rotation.x=-PI/2
 signed.rotation.y=.303
 signed.castShadow=false
 signed.renderOrder=2

 const beams=[]
 for(let s=0;s<4;s++){
    const p=group(root);p.rotation.y=s*PI/2
    for(let k=0;k<12;k++){
       const p0=block(p,k%4?M.emitter:warm,(k-5.5)*.284,.08,2.372,.019,.017,.371)
       beams.push([p0,rand(s*37+k),k])
    }
 }
 const amber=put(scene,new T.PointLight(0xff8a37,9.17,10),-1,1.28,-2.15)
 const cold=put(scene,new T.PointLight(0x319cfe,12.446,12),3,2.796,2.85)
 const tubeLight=put(scene,new T.PointLight(0xe4f1ff,2.781,7),-.34,2.7,-2.32)
 return t=>{
    const q=e(t,0,2.19);film.uniforms.head.value=-.112+1.27*e(t,2.51,3.926);const sign=e(t,2.121,3.147);scene.environmentIntensity=.552-.388*sign;tubeLight.intensity=2.781-1.81*sign;window.opacity=.267-.226*sign;main.intensity=1.356-.76*sign;amber.intensity=9.17-5.2*sign;cold.intensity=12.446-6*sign
    carrier.position.y=.385+.74*(1-q)
    glass.position.y=.401+.46*(1-q)
    for(let [o,h,k] of beams){
       const f=(t*(.747+h*.44)+h)%1
       o.position.z=2.37+(1-f)*1.674
       o.scale.z=.45+.5*sin(f*PI)
       o.visible=f<.915
    }
    amber.position.z=-3.18+2.11*sin(.911*t)
    tubeLight.position.set(-3.46+1.14*t,3.434,-1.112-.56*t)
    main.position.x=-4.477+.53*t
    const path=motion([[0,4.45,3.45,4.428,-1.683,.429,1.04,35.187,-.187,6.29,29],[2.22,3.809,5.613,5.369,-1.577,.61,1.492,32.096,-.077,8.346,27],[5.412,2.696,6.325,6.076,-2.196,.689,.948,34.531,.038,8.611,24]],t)
    return house.shoot(scene,{...path,gain:1.074,bloom:.385,vig:.819})
 }
}
