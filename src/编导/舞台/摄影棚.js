// 共用一套真实网格和照明。正片和观众掌镜的版本都从同一幕开始。
(()=>{
const EPS=1e-6
const sub=(x,y)=>x.map((v,k)=>v-y[k]), cross=(a,b)=>a.map((v,i)=>a[(i+1)%3]*b[(i+2)%3]-a[(i+2)%3]*b[(i+1)%3])
const dot=(a,b)=>a.reduce((r,x,k)=>r+x*b[k],0)
const unit=a=>{const m=Math.max(EPS,Math.hypot(...a));return a.map(x=>x/m)}
const faceVS=`#version 300 es
precision highp float;
layout(location=0) in vec3 pos;
layout(location=1) in vec3 normal;
layout(location=2) in vec3 tag;
layout(location=3) in vec4 shadow;
uniform vec3 eye,front,right,up;
uniform float lens,ratio,hide,explode,shift;
uniform vec2 cameraDepth;
out vec3 P,N;
out vec4 shade;
flat out int mat,bone;
out float wear;
void main(){
 mat=int(tag.x+.5);bone=int(tag.y+.5);
 if(hide>.5&&bone==255){gl_Position=vec4(0.,0.,-3.,1.);return;}
 vec3 p=pos*.0025+vec3(0.,50.,0.);
 if(explode>0.){
  if(bone==16||bone==17||bone==72)p+=vec3(sign(p.x)*8.,4.,1.)*explode;
  if(bone==8||bone==9||bone==10||bone==11||(bone>=24&&bone<56))p+=vec3(sign(p.x)*4.,-2.,4.)*explode;
  if(bone==1)p+=vec3(0.,6.,0.)*explode;
  if(bone==4||bone==73)p+=vec3(0.,0.,7.)*explode;
 }
 p.z+=shift;
 P=p;N=normal;shade=shadow;wear=tag.z/255.;
 vec3 d=p-eye;float z=dot(d,front);
 gl_Position=vec4(lens*dot(d,right)/ratio,lens*dot(d,up),z*(2.*cameraDepth.x-1.)-2.*cameraDepth.y,z);
}`
const metalFS=`#version 300 es
precision highp float;
uniform vec3 eye;
uniform float rise;uniform float time,white,rail,wire,edgePass,swipe,phase,shift,relight,beam;
in vec3 P,N;
in vec4 shade;
flat in int mat,bone;
in float wear;
out vec4 pixel;
const vec3 ice=vec3(.182,.578,1.),gold=vec3(1.,.383,.095),milk=vec3(.75,.887,1.);
float sat(float x){return clamp(x,0.,1.);}
float sq(float x){return x*x;}
float strip(float a,float b){float k=a/max(.00001,b);return exp2(-k*k);}
float dotp(vec3 a,vec3 b){return max(0.,dot(a,b));}
float hash(vec3 p){p=fract(p*.1137);p+=dot(p,p.yxz+37.643);return fract((p.x+p.y)*p.z);}
float grain(vec3 p){vec3 c=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(hash(c),hash(c+vec3(1.,0.,0.)),f.x),mix(hash(c+vec3(0.,1.,0.)),hash(c+vec3(1.,1.,0.)),f.x),f.y),mix(mix(hash(c+vec3(0.,0.,1.)),hash(c+vec3(1.,0.,1.)),f.x),mix(hash(c+vec3(0.,1.,1.)),hash(c+vec3(1.,1.,1.)),f.x),f.y),f.z);}
void main(){
 vec3 n=normalize(N),v=normalize(eye-P);
 if(dot(v,n)<0.)n=-n;
 float dist=length(eye-P);
 vec3 p=P-vec3(0.,0.,shift);
 float scratches=grain(p*vec3(2.3,23.1,4.8)),patina=grain(p*1.84),m=.63*patina+.37*scratches;
 vec3 l=normalize(vec3(-.65,.95,.61)),r=normalize(vec3(.91,.39,-.757)),b=normalize(vec3(-.742,.29,-.946));
 vec3 rack=normalize(vec3(.31+.418*cos(time*.241),.2+.7*relight,1.));
 vec3 R=reflect(-v,n);
 float fres=pow(1.-sat(dot(n,v)),3.25);
 float ao=pow(sat(shade.x),.805),key=(.12+shade.y*.88),rim=.12+shade.z*.88,fill=.09+shade.w*.91;
 bool black=mat==2||mat==3||mat==4||mat==17||mat==19||mat==42||mat==45||mat==48;
 bool raw=mat==5||mat==6||mat==41||mat==27||mat==40;
 bool trim=mat==7||mat==8||mat==47||mat==10||mat==49;
 bool lit=mat==12||mat==13||mat==14||mat==15||mat==16||mat==20||mat==21||mat==29||mat==50||mat==55||mat==56;
 bool decal=mat==18||mat==22||mat==23||mat==24||mat==25||mat==26||mat==30||mat==52;
 vec3 coat=vec3(.036,.107,.201),bright=vec3(.838,.89,.93);
 if(mat==1||mat==43)coat=vec3(.062,.125,.195);
 if(decal)coat=vec3(.23,.298,.342);
 if(mat==9)coat=vec3(.83,.85,.77);
 if(raw){coat=vec3(.262,.285,.31);bright*=.65;}
 if(trim){coat=vec3(.65,.237,.049);bright=vec3(.942,.57,.16);}
 if(black){coat=vec3(.012,.023,.04);bright*=.19;}
 if(mat==11){coat=vec3(.007,.019,.043);bright*=.172;}
 if(mat==40){coat=vec3(.162,.102,.079);}
 float localWhite=sat(white+smoothstep(0.,2.6,swipe-p.y+p.x*.22));
 vec3 base=mix(coat,bright,localWhite)*(.783+.38*m+.071*wear);
 vec3 sky=mix(vec3(.16,.27,.53),vec3(.55,.81,1.03),localWhite);
 vec3 kSun=mix(vec3(1.53,1.46,1.27),vec3(1.,.968,.94),localWhite);
 vec3 c=base*(sky*(.51+.34*n.y)*ao+dotp(l,n)*kSun*key+.312*dotp(n,rack)*milk*ao);
 c+=base*(ice*1.53*rim*dotp(n,r)+gold*.784*dotp(n,b)*fill);
 float gloss=(raw?1.52:black?.67:1.)*(1.-.72*localWhite)*(.82+.35*m);
 float alpha=mix(51.,184.,m)*(raw?1.38:1.);
 vec3 a=mix(gold,vec3(.99,.76,.43),localWhite);
 // 大型条形柔光箱在曲面上产生连续的渐变。冷暖反光决定装甲的切面和转折。
 float tol=.037+.073*(1.-m)+.083*localWhite;
 float soft=strip(dot(R,l)-.96,.073)*smoothstep(-.3,.3,R.y);
 float box=strip(R.x+.41-.16*R.y,tol)*smoothstep(-.03,.38,R.y);
 float slat=strip(R.x-.61+.13*R.y,tol*.65)*smoothstep(-.44,.39,R.y);
 float warm=strip(dot(R,b)-.95,.048)+.39*strip(R.x+.836+.18*R.z,tol*.41);
 float band=strip(R.y-.026,tol)*smoothstep(.101,.94,abs(R.x));
 float line=strip(R.y-.65+.11*R.x+.08*sin(.19*time),.067)*smoothstep(-.42,.83,R.z);
 vec3 reflected=milk*((1.12*box+.75*soft)*key+.42*line)+a*.91*warm*fill+ice*rim*(1.83*slat+.71*band);
 reflected+=kSun*1.42*pow(dotp(n,normalize(v+l)),alpha)*key+milk*.57*pow(dotp(n,normalize(v+rack)),alpha*1.4);
 c+=reflected*gloss*(.23+1.39*fres)*(.4+.6*ao);
 c+=pow(dotp(n,r),4.1)*rim*ice*(.26+2.4*fres);
 c+=a*pow(dotp(n,b),4.)*fill*(.128+1.15*fres);
 c+=mix(ice*.34,milk*.14,localWhite)*fres*ao;
 if(beam>.001){
   vec3 toLight=vec3(18.,84.,-19.)-P;
   float fall=1830./(635.+dot(toLight,toLight));
   vec3 D=normalize(toLight);
   float cone=smoothstep(.64,.945,dot(D,normalize(vec3(34.,31.,-9.))));
   c+=beam*cone*fall*vec3(1.,.571,.293)*(.53*base+fres*1.42)*max(dot(n,D),0.);
   c+=beam*vec3(1.,.791,.46)*cone*fall*pow(dotp(n,normalize(v+D)),44.);
 }
 c+=a*max(0.,2.6-length(p-vec3(.13,73.6,10.3)))*.17;
 vec3 lamp=vec3(1.,.41,.065);
 if(lit){
    if(mat==14||mat==16||mat==21||mat==29||mat==55||mat==56)lamp=vec3(.325,.845,1.);
    c=lamp*(2.25+.88*relight);
    if(mat==15)c=vec3(2.,.077,.028);
 }
 if(mat==11)c+=gold*(.33+2.18*fres);
 if(bone==255){
    float frontY=rise-P.y;
    if(frontY<0.)discard;
    c=mix(c,gold*(.78+.49*dotp(n,l)+.74*fres),rail);
    c+=vec3(3.17,1.36,.155)*strip(frontY,.26);
    c+=vec3(3.463,4.13,2.89)*strip(frontY,.076);
 }
 c*=.693+.24*relight;
 float z=pow(max(0.,1.-dot(v,n)),2.33);
 c+=milk*.049*z;
 vec3 sci=vec3(.002,.018,.042)+vec3(.027,.102,.167)*(.24+key*dotp(n,l)+fres*1.54);
 if(edgePass>.5)c=mix(c,mix(vec3(.023,.209,.39),vec3(.59,1.1,1.69),z*.69+ao*.48),wire);
 else c=mix(c,sci,wire);
 if(swipe>-1.)c+=milk*1.6*strip(p.y-.22*p.x-swipe+.67,.704);
 vec3 haze=mix(vec3(.041,.127,.235),vec3(.46,.713,.86),localWhite);
 c=mix(c,haze,.45*(1.-exp(-.00195*dist)));
 pixel=vec4(max(c,vec3(0.)),1.);
}`
const postVS=`#version 300 es
out vec2 uv;
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);uv=p;gl_Position=vec4(p*2.-1.,0.,1.);}`
const hall=`
float bell(float a,float b){return exp2(-abs(a)*b);}
float gaussian(float a,float b){float q=a*b;return exp2(-q*q);}
float sat(float x){return clamp(x,0.,1.);}
const vec3 cold=vec3(.167,.58,1.),surface=vec3(.74,.882,1.),fire=vec3(1.,.375,.081);
vec3 studio(vec3 o,vec3 v){
 vec3 dir=v;
 float floorY=6.3875;
 float rayLen=(floorY-o.y)/min(-.000001,v.y);
 bool floorVisible=v.y<-.001&&rayLen<260.&&rayLen>0.;
 vec3 pos=o+v*rayLen;
 if(floorVisible){o=pos;dir.y=-dir.y;}
 // 椭圆摄影棚有六段齐高的侧壁和斜向顶部灯槽，随相机位移保留绝对视差。
 float reach=174.,a=dot(dir.xz,dir.xz)+.0001,b=dot(o.xz,dir.xz);
 float dist=(sqrt(abs(b*b+a*(reach*reach-dot(o.xz,o.xz))))-b)/a;
 vec3 h=o+dist*dir;
 float th=atan(h.x,h.z);
 float top=(122.-o.y)/max(.0001,dir.y);
 bool roof=top<dist&&dir.y>.001;
 float high=max(0.,(h.y-floorY)/115.);
 float low=exp2(-high*2.);
 float fin=th*62.+high*3.;
 float rib=.32+.68*pow(.5+.5*cos(fin),3.);
 vec3 sky=mix(vec3(.003,.007,.019),vec3(.058,.109,.187),rib);
 sky+=cold*(.183+.293*low)*pow(.5+.5*sin(th*3.+high*1.),3.);
 float side=pow(.5+.5*cos(th*6.-.9+high*.67),38.);
 vec3 lit=mix(cold,fire,smoothstep(.17,.6,sin(th*2.+.27)));
 sky+=lit*(side*.53+pow(side,7.)*1.56)*(.5+.48*high);
 sky+=surface*.054*high;
 float hbar=abs(high-.173-.099*sin(th*2.));
 sky+=cold*(bell(hbar,18.)*.146+gaussian(hbar,283.)*1.46)*(.14+.8*pow(cos(3.*th),2.));
 sky+=lit*bell(high-.008,119.)*1.91;
 if(roof){
    vec2 P=o.xz+dir.xz*top;float radius=length(P);
    float rings=min(abs(radius-49.),abs(radius-54.9));
    float light=min(rings,abs(radius-119.));
    sky=vec3(.014,.031,.06)+.09*cold*(.42+.58*cos(radius*.966));
    sky+=surface*(gaussian(light,1.23)*1.921+bell(light,.177)*.35);
    sky+=cold*bell(radius-51.,.061)*.26;
    sky+=fire*bell(radius-94.,2.75)*.726;
    sky+=cold*gaussian(sin(atan(P.y,P.x)*16.),18.)*.079;
 }
 // 从背后的缝隙进入镜头的白光。镜头绕到背面之后才见到整个光源。
 float source=max(0.,dot(dir,normalize(vec3(.367,.42,-.876))));
 sky+=surface*pow(source,44.)*.584+vec3(1.,.745,.42)*pow(source,497.)*2.35;
 float wall=mix(.72,.198,wire);
 sky*=wall;
 sky=mix(sky,vec3(.131,.251,.35)+surface*(.26+.22*high)+sky*.41,white);
 if(floorVisible){
    float r=length(pos.xz-vec2(0.,shift)),fall=1.-smoothstep(14.,34.,r);
    float R=length(pos.xz);
    float track=min(abs(R-40.),abs(R-42.1));
    float groove=min(abs(R-44.3),abs(R-76.9));
    float grain=fract(sin(dot(floor(pos.xz*vec2(.6,11.)),vec2(13.17,18.71)))*42759.);
    sky*=.116+pow(sat(1.+v.y),4.)*.42+.023*grain;
    sky+=mix(vec3(.01,.024,.052),vec3(.45,.544,.59),white)*(.54+.62*sat(1.+v.y));
    sky+=cold*(bell(track,4.)*.52+bell(track,.36)*.211);
    sky+=fire*bell(groove,4.1)*.43;
    sky*=1.-.869*fall;
    sky+=vec3(.023,.057,.106)*(1.-sat(abs(rayLen)*.019));
    // 地面位置按真实四组履带最低点确定，接触阴影随平台整体平移。
    vec2 flatP=pos.xz-vec2(0.,shift);
    vec2 wheel=abs(vec2(abs(flatP.x)-10.266,abs(flatP.y-4.937)-14.024))-vec2(2.505,3.495);
    float da=length(max(wheel,vec2(0.)))+min(max(wheel.x,wheel.y),.0);
    float edgeAO=exp(-max(.0,da)*3.14);
    float broad=exp(-max(.0,da)*.541);
    float pavement=bell(abs(fract(pos.x*.125)-.5),148.)+bell(abs(fract(pos.z*.125)-.5),146.);
    float orangeFlash=bell(abs(flatP.x)-12.7,2.31)*bell(abs(flatP.y-4.94)-14.91,.34);
    sky*=1.-.226*pavement;
    sky+=vec3(.102,.044,.019)*orangeFlash;
    sky*=1.-.407*broad;
    sky*=1.-.931*edgeAO;
 }
 return max(vec3(0.),sky);
}
`
const backFS=`#version 300 es
precision highp float;
in vec2 uv;
uniform vec3 eye,front,right,up;
uniform float lens,ratio,white,wire,shift,alt,progress,typeMix;
uniform sampler2D letters;
out vec4 outC;
`+hall+`
void main(){
 vec2 p=uv*2.-1.;
 vec3 dir=normalize(lens*front+p.x*ratio*right+p.y*up);
 vec3 c=studio(eye,dir);
 if(alt>.1){
    float factor=alt<1.5?.47:.31;
    vec3 q=normalize(dir);
    float curve=q.x-.36*q.y+.13*sin(q.z*3.+progress*.7);
    c=c*factor+vec3(.011,.014,.031);
    c+=cold*.158*bell(curve-.32,9.)+fire*.094*bell(curve+.09,22.);
    if(alt>1.5)c+=vec3(.015,.021,.035);
    c=pow(clamp(c,0.,1.),vec3(.637));
 }
 if(typeMix>.001){
    vec4 value=texture(letters,vec2(uv.x,1.-uv.y));
    c=mix(c,pow(value.rgb,vec3(2.24))*1.4,typeMix*value.a);
 }
 outC=vec4(c,1.);
}`
const polishFS=`#version 300 es
precision highp float;
uniform highp sampler2D depthMap,albedo;
uniform vec2 px;
uniform float lens,focus,aperture,ratio,exposure,quality,beam;
uniform vec3 eye,front,right,up;
in vec2 uv;
out vec4 outC;
uniform vec2 cameraDepth;
float Z(vec2 p){return cameraDepth.y/(cameraDepth.x-texture(depthMap,p).r);}
float lum(vec3 x){return dot(x,vec3(.2126,.7152,.0722));}
vec3 response(vec3 x){x=max(vec3(0.),x);return clamp((x*(2.23*x+.046))/(x*(1.97*x+.59)+.172),0.,1.);}
void main(){
 float z=Z(uv),back=step(360.,z);
 vec3 c=texture(albedo,uv).rgb;
 float b=clamp(abs(z-focus)/max(3.,z)*aperture,1.,16.);
 if(back>.5)b=quality>.5?.61:4.44;
 vec3 bloom=vec3(0),ped=vec3(0);
 float occ=0.,wt=1.;
 for(int i=0;i<22;i++){
   float n=float(i)+.5,a=n*2.39996;vec2 v=vec2(cos(a),sin(a));
   vec2 off=px*v*sqrt(n/22.);
   vec2 p=uv+off*b;
   float rel=Z(p)-z;
   float w=1.-smoothstep(.062*z,.166*z,max(0.,rel));
   c+=w*texture(albedo,p).rgb;wt+=w;
   vec2 index=uv+v*px*(1.+n*n*.087)*clamp(26./z,.29,2.);
   float dist=z-Z(index);
   occ+=smoothstep(.007*z*.35,.096*z*.28,dist)*(1.-smoothstep(.053*z,.145*z,dist));
   vec3 bright=textureLod(albedo,uv+v*px*(2.+n*n*.241),1.98+n*.115).rgb;
   bloom+=bright*smoothstep(.39,1.48,lum(bright))*.052;
   vec3 line=textureLod(albedo,uv+vec2((n-11.)*.0093,0.),2.65).rgb;
   ped+=line*smoothstep(.67,1.45,lum(line))*.046;
 }
 c/=wt;
 c*=max(.39,1.-occ*.032);
 c+=(quality>.5&&back>.5?.086:.333)*bloom+(quality>.5?.012:.059)*ped;
 vec2 q=uv-.5;
 // 水汽里的一道逆光。沿视线积分到几何表面，不让光柱透过装甲。
 if(beam>.0001){
   vec3 dir=normalize(front*lens+q.x*ratio*2.*right+q.y*2.*up);
   vec3 lamp=vec3(18.,84.,-19.);
   vec3 axis=normalize(vec3(-34.,-31.,9.)),a=lamp-eye;
   float rd=dot(dir,front),dist=z/rd;
   float proj=dot(dir,a);
   float s=max(.1,proj-49.),e=min(proj+76.,dist);
   if(s<e){
     float section=(e-s)/40.;
     float hash=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
     float acc=0.;
     for(int i=0;i<40;i++){
       vec3 b=dir*(s+(float(i)+hash)*section)-a;
       float d=dot(b,axis);
       if(d<0.)continue;
       float r2=dot(b,b)-d*d;
       float width=1.095+.118*d;
       float ratio2=r2/(width*width);
       float inter=dot(b,vec3(.843,-.55,-.074))/width;
       float cut=.65+.132*sin(inter*21.)+.134*sin(inter*5.6)+.069*sin(inter*45.);
       acc+=(exp2(-ratio2*1.46)*cut+exp2(-ratio2*.135)*.058)*exp2(-d*.0471);
     }
     c+=beam*vec3(1.,.531,.222)*acc*section*.0804;
   }
   if(proj>0.&&proj<dist+2.){
     float r=length(a-proj*dir),h=abs(dot(up,a-proj*dir));
     vec3 warm=vec3(1.,.644,.335);
     float dst=smoothstep(-2.,3.,dist-proj);
     c+=beam*dst*warm*(.25*exp2(-r*.2)+1.574*exp2(-r*1.196)+5.*exp2(-r*r*1.106)+.615*exp2(-h*5.7-r*.081));
   }
 }
 c*=max(.32,1.-.998*dot(q,q));
 float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
 c=pow(response(max(vec3(.0002),c)*exposure),vec3(.481));
 outC=vec4(c+.017*(grain-.5),1.);
}`
async function make(canvas,buf={}) {
 let gl=canvas.getContext('webgl2',{alpha:false,antialias:false,preserveDrawingBuffer:true})
 if(!gl)throw Error("需要 WebGL 2 才能显示摄影棚")
 const raw=buf.raw||await (await fetch("assets/geometry/hangar.bin")).arrayBuffer()
 const [nv,ni,step]=new Uint32Array(raw,0,3)
 if(step!==16||raw.byteLength!==16+step*nv+4*ni)throw Error("摄影棚数据不完整")
 let vbo=new Uint8Array(raw,16,nv*step),index=new Uint32Array(raw,nv*step+16,ni)
 function compile(v,f){
   let program=gl.createProgram()
   for(let [code,kind] of [[v,gl.VERTEX_SHADER],[f,gl.FRAGMENT_SHADER]]){
    let s=gl.createShader(kind);gl.shaderSource(s,code);gl.compileShader(s)
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
    gl.attachShader(program,s)
   }
   gl.linkProgram(program)
   if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
   return program
 }
 const body=compile(faceVS,metalFS),sky=compile(postVS,backFS),finish=compile(postVS,polishFS)
 const vao=gl.createVertexArray();gl.bindVertexArray(vao)
 function put(key,d){let b=gl.createBuffer();gl.bindBuffer(key,b);gl.bufferData(key,d,gl.STATIC_DRAW);return b}
 put(gl.ARRAY_BUFFER,vbo)
 for(let [i,k,type,norm,offset] of [[0,3,gl.SHORT,false,0],[1,3,gl.BYTE,true,6],[2,3,gl.UNSIGNED_BYTE,false,9],[3,4,gl.UNSIGNED_BYTE,true,12]]){
   gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,k,type,norm,step,offset)
 }
 const tris=put(gl.ELEMENT_ARRAY_BUFFER,index)
 let wireBuffer,wireCount=0;
 function makeLines(){
  if(wireBuffer)return
  const lines=new Uint32Array(Math.ceil(index.length/6)*4)
  for(let k=0;k<index.length;k+=6){
    lines[wireCount++]=index[k];lines[wireCount++]=index[k+1]
    lines[wireCount++]=index[k+1];lines[wireCount++]=index[k+2]
  }
  wireBuffer=put(gl.ELEMENT_ARRAY_BUFFER,lines)
 }
 gl.bindVertexArray(null)
 const w=buf.w||2560,h=buf.h||1440,px=[1/w,1/h]
 let fp=gl.getExtension('EXT_color_buffer_float')&&gl.getExtension('OES_texture_float_linear')
 function tex(format,hook,levels=1){
    const tt=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tt)
    gl.texStorage2D(gl.TEXTURE_2D,levels,format,w,h)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,levels>1?gl.LINEAR_MIPMAP_LINEAR:gl.NEAREST)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,levels>1?gl.LINEAR:gl.NEAREST)
    for(let d of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,d,gl.CLAMP_TO_EDGE)
    gl.framebufferTexture2D(gl.FRAMEBUFFER,hook,gl.TEXTURE_2D,tt,0)
    return tt
 }
 let fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb)
 const col=tex(fp?gl.RGBA16F:gl.RGBA8,gl.COLOR_ATTACHMENT0,6)
 const depth=tex(gl.DEPTH_COMPONENT24,gl.DEPTH_ATTACHMENT)
 if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('摄影棚浮点渲染目标无效')
 function uniforms(p,items){
  gl.useProgram(p)
  for(let [name,value] of Object.entries(items)){
    let h=gl.getUniformLocation(p,name)
    if(h==null)continue
    if(Array.isArray(value))gl['uniform'+value.length+'fv'](h,value)
    else gl.uniform1f(h,value)
  }
 }
 const labelTex=gl.createTexture()
 gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,labelTex)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([0,0,0,0]))
 gl.useProgram(sky);gl.uniform1i(gl.getUniformLocation(sky,"letters"),2)
 // 近景允许贴近栏杆，远景用包围盒支撑面计算近裁面，增加深度精度，保留钢板接缝和拾取距离。
 function cameraRange(eye,front,shift=0,explode=0){
   const center=[0,48,3.5+shift]
   const nearSupport=dot(sub(center,eye),front)-dot([21,43,23],front.map(Math.abs))-13*Math.abs(explode)
   const near=Math.min(35,Math.max(.12,nearSupport-1))
   const coefficient=390/(390-near)
   return [coefficient,near*coefficient]
 }
 function render(o={}){
   let {eye=[-51,32,123],aim=[0,47,1],lens=2.67,white=0,rail=0,hide=0,wire=0,swipe=-40,phase=0,exposure=.96,relight=.48,shift=0,roll=0,explode=0,time=0,focus=Math.hypot(...sub(aim,eye)),aperture=6}=o
   const ratio=canvas.width/canvas.height
   let front=unit(sub(aim,eye)),right=unit(cross(front,[0,1,0])),up=cross(right,front)
   if(roll){right=right.map((x,j)=>x*Math.cos(roll)+up[j]*Math.sin(roll));up=cross(right,front)}
   const cameraDepth=cameraRange(eye,front,shift,explode)
   const args={rise:o.rise??32,eye,cameraDepth,front,right,up,lens,ratio,beam:o.beam||0,hide,explode,shift,time,white,rail,wire,swipe,phase,relight,edgePass:0,typeMix:o.back?1:0}
   if(o.back){
     gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,labelTex)
     gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,o.back)
     gl.useProgram(sky);gl.uniform1i(gl.getUniformLocation(sky,"letters"),2)
   }
   gl.viewport(0,0,w,h);gl.bindFramebuffer(gl.FRAMEBUFFER,fb)
   gl.disable(gl.DEPTH_TEST);gl.clear(gl.DEPTH_BUFFER_BIT)
   uniforms(sky,args);gl.drawArrays(gl.TRIANGLES,0,3)
   gl.bindVertexArray(vao);gl.enable(gl.DEPTH_TEST)
   gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,tris)
   uniforms(body,args)
   if(wire>.003){gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.08,1)}
   gl.drawElements(gl.TRIANGLES,ni,gl.UNSIGNED_INT,0)
   if(wire>.003){
    makeLines();gl.disable(gl.POLYGON_OFFSET_FILL)
    gl.uniform1f(gl.getUniformLocation(body,"edgePass"),1)
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,wireBuffer)
    gl.drawElements(gl.LINES,wireCount,gl.UNSIGNED_INT,0)
   }
   gl.disable(gl.DEPTH_TEST);gl.bindVertexArray(null)
   gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,canvas.width,canvas.height)
   uniforms(finish,{eye,cameraDepth,front,right,up,beam:o.beam||0,lens,focus,aperture,ratio,exposure,px,quality:o.back?1:0})
   for(let [idx,tex,name] of [[0,col,'albedo'],[1,depth,'depthMap']]){
    gl.activeTexture(gl.TEXTURE0+idx);gl.bindTexture(gl.TEXTURE_2D,tex)
    if(idx===0)gl.generateMipmap(gl.TEXTURE_2D)
    gl.uniform1i(gl.getUniformLocation(finish,name),idx)
   }
   gl.drawArrays(gl.TRIANGLES,0,3)
   return canvas
 }
// 单点采样最后绘制的深度，还原被点击位置在摄影棚里的坐标。
const rayShader=compile(postVS,`#version 300 es
precision highp float;
uniform highp sampler2D depthMap;
uniform vec2 where,cameraDepth;
out vec4 outC;
void main(){
 float z=texture(depthMap,where).r;
 float d=cameraDepth.y/(cameraDepth.x-z);
 float pack=floor(min(d,383.)*128.);
 outC=vec4(floor(pack/256.)/255.,mod(pack,256.)/255.,0.,1.);
}`)
render.pickPoint=(x,y,o)=>{
 const {eye,aim,lens,roll=0}=o
 let front=unit(sub(aim,eye)),right=unit(cross(front,[0,1,0])),up=cross(right,front)
 if(roll){right=right.map((v,j)=>v*Math.cos(roll)+up[j]*Math.sin(roll));up=cross(right,front)}
 const uv=[x,1-y],z=new Uint8Array(4)
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,1,1)
 gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,depth)
 uniforms(rayShader,{where:uv,cameraDepth:cameraRange(eye,front,o.shift,o.explode)});gl.uniform1i(gl.getUniformLocation(rayShader,"depthMap"),1)
 gl.drawArrays(gl.TRIANGLES,0,3);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,z)
 gl.viewport(0,0,canvas.width,canvas.height)
 const d=(z[0]*256+z[1])/128
 if(d>315||d<.36)return
 return eye.map((v,k)=>v+d*(front[k]+(2*x-1)*16/9*right[k]/lens+(1-2*y)*up[k]/lens))
}


 return render
}
// 碎件和手部的局部摄影使用同样的弧形灯架。每个虚拟镜头独立计算光源视差。
window.setStudioBackdrop=(gl,program)=>{
 const prog=program(postVS,backFS)
 gl.useProgram(prog);gl.uniform1i(gl.getUniformLocation(prog,"letters"),3)
 gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([0,0,0,0]))
 gl.activeTexture(gl.TEXTURE0);
 return (eye,front,right,up,lens,time,alt,white,wire)=>{
   gl.disable(gl.DEPTH_TEST);gl.useProgram(prog)
   const args={eye:[eye[0],eye[1]+13,eye[2]-67],front,right,up,lens,ratio:16/9,white,wire,shift:0,alt,progress:time}
   for(const [k,v] of Object.entries(args)){
      const field=gl.getUniformLocation(prog,k)
      if(typeof v=="number")gl.uniform1f(field,v)
      else gl.uniform3fv(field,v)
   }
   gl.drawArrays(gl.TRIANGLES,0,3)
   gl.enable(gl.DEPTH_TEST)
 }
}
window.makeVirtualStage=make
})()
