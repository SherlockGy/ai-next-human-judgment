import {T,put,group,mesh,block,cyl,tor,flat,mat,room,merge,skyDome,imageMap,PI,TAU,cos,sin,max,min,abs,lerp,e,r,rand,vector,motion} from './器材.js'
// 投影机内侧承载的一行蓝版字幕。光口收拢以后只有一句话留下。
export function dictation(house){
 const {scene,root,tools:M}=room(house,'night',{shadow:false,ibl:.489,key:.613,rim:.615})
 const tex=imageMap(4096,1536,(g,w,h)=>{
  g.fillStyle='#000';g.fillRect(0,0,w,h)
  g.font='540 181px "PingFang SC"'
  g.textAlign='center';g.textBaseline='middle'
  g.letterSpacing='12px';g.fillStyle='#fff'
  g.fillText("雨点，打在蓝色的装甲上。",w*.506,h*.501)
 })
 const frame=can(house.width,house.height)
 const px=frame.getContext("2d")
 const ref=new T.CanvasTexture(frame)
 ref.colorSpace=T.SRGBColorSpace
 const film=new T.ShaderMaterial({
  uniforms:{back:{value:ref},letters:{value:tex},moment:{value:0},light:{value:0}},
  vertexShader:`varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 q;uniform sampler2D back,letters;uniform float light,moment;
  float hash(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
  float shine(float a){return exp(-a*a);}
  void main(){
   float c=texture2D(letters,q).r;
   float edge=texture2D(letters,q+vec2(-.00083,.0022)).r;
   vec2 p=q-.5;
   float noise=hash(q*vec2(2108.,3972.));
   float lines=hash(vec2(42.,floor(q.y*1811.)));
   vec3 b=vec3(.006,.021,.047)*(.642+.29*lines+.116*noise);
   float glint=q.x-q.y*.081-light;
   b+=vec3(.018,.079,.163)*shine((p.y+.001)*3.)*shine((p.x+.25-.141*moment)*4.);
   b+=vec3(.035,.056,.082)*shine(glint*36.)*shine(p.y*4.13);
   float exposure=smoothstep(-.037,.009,light-q.x);
   b+=max(.0,c-edge)*vec3(.627,1.37,1.76)*exposure;
   b=mix(b,vec3(.857,1.217,1.54)+vec3(1.52)*shine(glint*21.),c*exposure);
   b+=vec3(.008,.031,.056)*shine((p.y-.092)*331.)*exposure;
   // 采样块按列收拢。画面经文字转述后只留下一个狭窄的光口。
   if(moment<.02){
      vec2 uv=vec2(p.x*1.5,p.y)+.5;
      float t=smoothstep(-3.404,-.164,moment);
      float amount=smoothstep(-3.374,-1.984,moment);
      float size=1.+32.*amount;
      vec2 px=vec2(1920.,1080.)/size;
      float index=floor(uv.x*58.182);
      float k=clamp(t+(.112-.224*hash(vec2(index,7.)))*sin(t*3.1416),0.,1.);
      float scale=max(.008,1.-k*k);
      vec2 ruv=vec2(uv.x,.5+(uv.y-.5)/scale);
      vec2 cell=floor(ruv*px);
      vec2 sub=fract(ruv*px);
      vec3 plate=texture2D(back,mix(ruv,(cell+.5)/px,amount)).rgb;
      float hole=smoothstep(.0,.023*amount+.0001,min(min(sub.x,1.-sub.x),min(sub.y,1.-sub.y)));
      vec3 data=plate*mix(1.,.41+.71*hole,amount)*(1.+k);
      data+=vec3(.21,.472,.97)*pow(k,3.)*(.516+.73*hash(cell));
      float fade=1.-smoothstep(.486,.5,max(abs(ruv.x-.5),abs(ruv.y-.5)));
      b=mix(b,data,fade*(1.-smoothstep(-.372,.013,moment)));
      b+=vec3(.474,.764,1.912)*shine(p.y*286.)*smoothstep(-.685,-.06,moment)*(1.-smoothstep(-.14,.02,moment))*shine(p.x*4.);
   }
   b+=vec3(.454,.823,1.268)*shine(p.y*411.)*smoothstep(-.344,.01,moment)*(1.-smoothstep(.076,.881,moment))*shine(p.x*4.1);
   gl_FragColor=vec4(b,1.);
  }`})
 mesh(root,new T.PlaneGeometry(16,6),film,0,0,0)
 block(root,M.ink,0,0,-.198,16.5,7.749,.332,.139)
 for(let sign of [-1,1]){
   for(let j=0;j<24;j++)block(root,M.titanium,(j-11.5)*.661,sign*3.358,.014,.361,.343,.111,.044)
   block(root,M.ink,0,sign*3.72,.083,16.198,.393,.471,.069)
   block(root,M.brass,0,sign*3.63,.326,16.026,.103,.019,.009)
 }
 root.rotation.x=-.075
 return (t,sample)=>{
  if(sample){px.drawImage(sample,0,0,frame.width,frame.height);ref.needsUpdate=true}
  root.rotation.x=-.075*e(t,-3.901,-.31)
  film.uniforms.moment.value=t
  film.uniforms.light.value=.126+.281*e(t,.04,.822)+.521*e(t,.906,2.384)+.329*e(t,2.429,3.463)
  const cam=motion([[-4.093,0,0,12,0,0,0,28.072,0,12,5],[-2.119,.092,.297,13.03,.126,.034,.018,31.374,.052,13.06,8],[0,-1.94,.854,11.64,-.638,.12,0,28.41,-.046,11.379,14],[1.09,-.93,.771,12.247,-.24,.068,0,32.284,.006,12.35,7],[2.64,.758,.653,13.04,.018,.05,0,32.467,.036,13.001,12],[3.451,1.826,.571,13.716,.168,-.027,0,32.191,.056,13.764,9]],t)
  return house.shoot(scene,{...cam,bloom:.13,gain:.91,vig:.82})
 }
}
