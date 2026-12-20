import {T,room,group,mesh,vector,e,r,sin,PI,cos,lerp} from '../摄影/器材.js'
import outlines from '../映演/五字.json'
// 把接触检查器的两条曲线作为材质贴图。字幕、波形与监视器取自同一批实测帧。
function sampling(data){
 const pixels=new Uint8Array(256*4)
 data.trial.samples.forEach((v,i)=>{
    pixels[4*i]=Math.round(v.drift/3.28*255)
    pixels[4*i+1]=Math.round(data.final.samples[i].drift/3.28*255)
    pixels[4*i+3]=255
 })
 const tex=new T.DataTexture(pixels,256,1,T.RGBAFormat)
 tex.magFilter=T.LinearFilter
 tex.minFilter=T.LinearFilter
 tex.needsUpdate=true
 return tex
}
function shapeOf(commands){
 let path=new T.ShapePath()
 for(let [verb,...v] of commands){
   const a=v.map((x,j)=>(x-(j%2===0?500:363))/1000)
   if(verb===0)path.moveTo(...a)
   if(verb===1)path.lineTo(...a)
   if(verb===2)path.quadraticCurveTo(...a)
   if(verb===3)path.bezierCurveTo(...a)
   if(verb===4)path.currentPath.closePath()
 }
 return new T.ExtrudeGeometry(path.toShapes(false),{depth:.086,bevelEnabled:true,bevelSize:.004,bevelThickness:.007,bevelSegments:3,curveSegments:12})
}
export function relief(scene,data){
 const mount=group(scene),holder=group(mount)
 const tex=sampling(data)
 const letters=outlines.map((o,i)=>{
   const shade=new T.ShaderMaterial({
     transparent:true,depthWrite:true,
     uniforms:{chart:{value:tex},index:{value:i},sec:{value:0}},
     vertexShader:`varying vec3 raw,N,V;
       void main(){
          raw=position;N=normalize(normalMatrix*normal);
          vec4 pos=modelViewMatrix*vec4(position,1.);
          V=-pos.xyz;gl_Position=projectionMatrix*pos;
       }`,
     fragmentShader:`varying vec3 raw,N,V;
       uniform sampler2D chart;
       uniform float sec,index;
       float bell(float x){return exp2(-x*x);}
       void main(){
         vec3 n=normalize(N),v=normalize(V);
         vec2 p=vec2((raw.x+.5+index)*.2,raw.y+.5);
         vec2 sampleV=texture2D(chart,vec2(p.x,.5)).rg;
         float wave=.116+.741*sampleV.r;
         float fix=.116+.741*sampleV.g;
         // 让位移曲线同时在五个字上显影。整词只经历一次由钢蓝到银白的材质变化。
         float alpha=smoothstep(.36,.762,sec)*(1.-smoothstep(3.469,4.084,sec));
         if(alpha<.002)discard;
         float mat=smoothstep(.421,1.086,sec);
         float tag=raw.z/.086;
         float trim=pow(1.-max(0.,dot(n,v)),1.68);
         float rim=abs(n.z);
         vec3 R=reflect(-v,n);
         float w=p.x-.031*p.y;
         float light=bell((sec-1.316)*2.8)*.178;
         float value=bell((sec-1.427)*1.63)*.494;
         float brightness=(.51+.43*p.y)+.113*sin(21.*w+sec*1.4+R.x*.2)+.031*sin(26.*p.y);
         // 磨砂铝正面、钢青侧壁和琥珀色的中层互相独立。
         vec3 tone=vec3(.546,.91,1.291)*brightness;
         tone+=vec3(1.92,1.621,.97)*light+vec3(.513,.839,1.21)*value;
         tone+=vec3(.117,.191,.266)*bell((p.y-.72-.06*cos(w*6.+sec)) *11.);
         vec3 edge=vec3(.024,.072,.149)+vec3(.394,.991,1.4)*bell((R.x-.48)*8.);
         edge+=vec3(1.8,.672,.097)*bell((tag-.358)*10.);
         vec3 c=mix(edge,tone,smoothstep(.73,.985,rim));
         c+=vec3(.28,.52,.83)*trim;
         float grid=bell(sin((p.y-.5)*34.)*3.7);
         vec3 flux=vec3(.009,.055,.118)+vec3(.063,.313,.423)*grid;
         flux+=vec3(1.,.383,.055)*bell((p.y-wave)*22.)*4.+vec3(.11,1.,.89)*bell((p.y-fix)*29.)*3.;
         float heat=bell((sec-.753)*4.6);
         c=mix(flux*.42+vec3(.081,.317,.464),c,.287+.713*mat)+vec3(.07,.249,.358)*heat;
         c+=vec3(.643,.248,.062)*bell((p.y-wave)*31.)*bell((sec-1.549)*1.71);
         gl_FragColor=vec4(c,alpha);
       }`
   })
   const letter=mesh(holder,shapeOf(o),shade,i-2,0,0)
   return letter
 })
 // 开始时，第一次试拍得到的位移曲线贯穿字面，金属完成闭合后才收束。
 const ribbon=new T.BufferGeometry(),xs=[]
 for(let i=0;i<256;i++){
   const {drift}=data.trial.samples[i],x=(i/255-.5)*5.186
   xs.push(x,-.393+.741*drift/3.28-.008,.145,x,-.393+.741*drift/3.28+.008,.145)
 }
 const faces=[]
 for(let i=0;i<510;i+=2)faces.push(i,i+2,i+1,i+1,i+2,i+3)
 ribbon.setIndex(faces);ribbon.setAttribute('position',new T.Float32BufferAttribute(xs,3))
 const beam=new T.MeshBasicMaterial({color:0xff9b3c,transparent:true,blending:T.AdditiveBlending,side:T.DoubleSide,depthWrite:false})
 beam.color.multiplyScalar(3.736)
 const trace=mesh(holder,ribbon,beam)
 const proxy=new T.PerspectiveCamera(33,16/9,.08,120)
 return (t,cam)=>{
   mount.visible=t>.312&&t<4.164
   if(!mount.visible)return
   proxy.fov=cam.fov;proxy.position.set(...cam.eye);proxy.lookAt(...cam.aim);proxy.rotateZ(cam.roll||0)
   proxy.updateProjectionMatrix();proxy.updateMatrixWorld()
   mount.position.copy(proxy.position);mount.quaternion.copy(proxy.quaternion)
   let inTime=e(t,.34,1.55),endTime=e(t,3.07,4.17)
   let d=cam.focus*.796,px=d*Math.tan(PI*cam.fov/360)/540
   holder.position.set((-960+407+12*inTime-22*endTime)*px,(540-461+13*inTime)*px,-d)
   beam.opacity=(e(t,.395,.87)-e(t,1.218,1.925))*.477
   // 两端同时呈现试拍数据，保留数值的原始方向。
   ribbon.setDrawRange(0,255*6)
   holder.rotation.set(.054-.046*inTime,.067-.105*inTime,-.019+.032*inTime)
   holder.scale.setScalar(px*(114+13.9*inTime-8*endTime))
   for(let i=0;i<5;i++){
     let glyph=letters[i],a=1-e(t,.329,1.119),b=e(t,3.373,4.11)
     glyph.rotation.set(-.078*a+.099*b,-.228*a+.186*b+.019*sin(t*2.733+i*.228),-.04*a+.024*b)
     glyph.position.set((i-2)*1.036,.134*a-.195*b,.207*a-.133*b)
     glyph.material.uniforms.sec.value=t
   }
 }
}
