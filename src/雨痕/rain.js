// 独立近摄机位。通过画面时间、照明角度和湿润度复算任意一帧。
(function(){
'use strict';
window.createRainStage = function(canvas) {
 const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,preserveDrawingBuffer:true});
 if(!gl)throw new Error('雨痕近景需要 WebGL 2');
 const logPrefix='[rainStage 雨痕照明对照][take=01]';
 const vertex=`#version 300 es
 out vec2 tc;
 void main(){vec2 q=vec2((gl_VertexID<<1)&2,gl_VertexID&2);tc=q;gl_Position=vec4(q*2.-1.,0.,1.);}`;
 const fs=`#version 300 es
 precision highp float;
 uniform float T,key,wet;
 uniform vec4 macroView;
 uniform float nearGlass;
 uniform vec2 res;
 uniform sampler2D grit;
 in vec2 tc;out vec4 result;
 float sat(float x){return clamp(x,0.,1.);}
 float sq(float x){return x*x;}
 float gauss(float x){return exp(-x*x);}
 vec2 turn(vec2 v,float a){float c=cos(a),s=sin(a);return vec2(c*v.x+s*v.y,-s*v.x+c*v.y);}
 float grain(vec2 p){return textureLod(grit,p*(1./512.),0.).x;}
 vec3 hash(vec2 p){
  vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
  q+=dot(q,q.yxz+33.33);
  return fract((q.xxy+q.yzz)*q.zyx);
 }
 float fractal(vec2 p){
  return grain(p)*.52+grain(turn(p*2.17,.7))*.27+grain(turn(p*4.59,1.14))*.14+grain(p*9.95)*.07;
 }
 float inside(float d,float r,float f){return 1.-smoothstep(r-f,r+f,d);}
 float box(vec2 p,vec2 size){vec2 d=abs(p)-size;return min(max(d.x,d.y),0.)+length(max(d,0.));}
 float hexagon(vec2 p){p=abs(p);return max(.866*p.x+.5*p.y,p.y);}
 float streak(vec2 p, float scale, float seed){
   vec2 w=turn(p,.21*seed+.44)*scale;
   vec2 v=vec2(w.x,w.y*36.);
   float line=grain(v+78.4)*.7+.3*grain(v*.97);
   return pow(smoothstep(.69,1.,line),2.)*grain(w*3.1);
 }
 // 固定水珠落在装甲的局部坐标上。大珠头和细小珠滴各用一层。
 float beads(vec2 uv, float scale, float coverage){
   vec2 g=uv*scale;
   vec3 u=hash(floor(g)+scale);
   vec2 d=fract(g)-(.22+.56*u.xy);
   float r=.085+.164*u.y*u.y;
   d.x*=1.03+.52*u.y;d.y*=.91+.08*u.x;
   float h=sat(1.-dot(d,d)/sq(r));
   return r*h*(.65+.35*h)*smoothstep(1.-coverage,1.04,u.z)/scale;
 }
 // 细流沿甲片下坡走，水滴头尾粗细不同，风和局部刮痕使路径偏转。
 vec2 rivers(vec2 p,float scale,float seed){
  float xx=p.x*scale+seed,y=p.y;
  float col=floor(xx);vec3 u=hash(vec2(col,seed));
  float wobble=.086*sin(10.*y+u.x*34.)+.034*sin(32.*y+u.z*13.)+.015*sin(75.*y+u.x*5.)+.014*(grain(p*vec2(8.,59.)+seed)-.5);
  float cx=.32+u.x*.36+wobble;
  float x=fract(xx)-cx;
  float travel=(.21+u.y*.38)*T*sqrt(6./scale);
  float phase=travel+u.x*64.+.03*sin(4.*travel+u.z*45.);
  float span=.74+u.x*.94;
  float w=fract((y+phase)/span+.13)*span-.13*span;
  float z=smoothstep(-.009,.009,w)*(1.-smoothstep(.02,.69*span,w));
  float width=(.037+.066*u.y)*(.8+.34*sin(y*24.+T*1.2+u.x));
  float body=gauss(x/width)*z;
  float pulse=gauss(x/(width*.84))*gauss((w-.005)*scale/.135);
  float glint=gauss(x/(width*.55))*z*(.7+.3*sin(107.*w+u.z*11.));
  float film=gauss(x/(width*2.3))*(.1+.9*z);
  return vec2((body*.021+pulse*.056+glint*.003)/scale,film)*smoothstep(.04,.49,u.z);
 }
 // 面板缝、机加倒角、沉头六角螺栓与金属槽沿。
 struct Plate {float height;float ao;float steel;float lamp;float paint;};
 Plate shell(vec2 p){
  float y=p.y,x=p.x;
  float line=y-.525-.055*x+.54*max(0.,x-.34);
  float lineB=y+.125-.11*x-.38*max(-x-.25,0.);
  float lineC=x+.578-.08*y+.38*max(.06-y,0.);
  float lineD=x-.62+.09*y-.5*max(.12-y,0.);
  float horiz=min(abs(line),abs(lineB)),vert=min(abs(lineC),abs(lineD));
  float groove=min(vert,horiz);
  float valley=inside(groove,.005,.004);
  float relief=.006*(1.-valley)-.003*gauss(groove/.026);
  float edge=max(gauss((groove-.009)/.004),.5*gauss((groove-.021)/.0025));
  float ao=1.-.89*inside(groove,.0037,.002)-.135*gauss(groove/.018);
  float steel=.68*edge;
  float rim=line+.051;
  relief+=.003*inside(abs(rim),.020,.005);
  ao*=1.-.46*gauss((rim+.027)/.006);
  steel+=.46*gauss((rim-.019)/.004);
  // 成组冲压加强筋与密封圈
  vec2 s=vec2(mod(x+.062,.124)-.062,rim);
  vec2 t=vec2(lineC-.051,mod(y+.094,.188)-.094);
  vec2 u=vec2(lineD+.053,mod(y+.125,.25)-.125);
  vec2 v=vec2(mod(x+.068,.136)-.068,lineB-.028);
  vec2 q=s;
  float r=.009;
  if(abs(t.x)<.059&&abs(t.y)<.060){q=t;r=.028;}
  if(abs(u.x)<.055&&abs(u.y)<.058){q=u;r=.023;}
  if(length(v)<.021){q=v;r=.007;}
  float d=length(q)/r;float h=hexagon(turn(q,1.03+floor(y*5.)*.3))/r;
  ao*=1.-.80*inside(d,1.16,.095)*smoothstep(.72,.86,d);
  ao*=1.-.91*inside(h,.37,.06);
  steel=max(steel,inside(d,1.22,.11));
  relief+=r*(.32*inside(d,1.42,.25)-.27*inside(d,1.1,.06)+.56*inside(h,.69,.085)-.25*inside(h,.37,.055));
  // 凹入式散热鳍片
  vec2 vent=vec2(lineD-.119,y-.176);
  float ventD=box(vent,vec2(.046,.143))-.014;
  float contour=inside(ventD,.003,.011);
  ao*=1.-.87*contour;
  relief-=.012*contour;
  steel=max(steel,.88*gauss((ventD-.006)/.007));
  vec2 blade=vec2(vent.x,mod(vent.y+.017,.034)-.017);
  float slit=box(blade,vec2(.041,.009));
  float fins=inside(slit,.001,.002)*inside(abs(vent.y),.145,.002);
  ao=mix(ao,.8,fins);
  steel=max(steel,fins);
  relief+=.011*fins;
  float amber=inside(slit,.002,.004)*inside(abs(vent.y),.143,.004);
  float lamp=inside(ventD,-.013,.004)*(1.-amber)*.8;
  float paint=inside(abs(lineC+.043),.015,.001)*inside(abs(y-.22),.35,.004);
  paint+=inside(abs(line-.067),.021,.001)*inside(abs(x+.41),.106,.001)*step(.39,fract((x-y*.65)*20.));
  return Plate(relief,ao,steel,lamp,paint);
 }
 // 天棚、灯带、侧边工作灯在弧面上的镜面反射。
 vec3 room(vec3 r,float rough,float light){
   vec3 glow=vec3(.015,.03,.05)+vec3(.19,.34,.5)*smoothstep(-.15,.96,r.y);
   float cx=mix(.03,-.26,light);
   float cy=mix(.17,.54,light);
   vec3 L=normalize(vec3(cx,cy,.99));
   vec3 S=normalize(cross(vec3(0.,1.,.55),L)),B=cross(L,S);
   vec2 spot=vec2(dot(r,S),dot(r,B));
   float back=smoothstep(.44,.76,dot(L,r));
   vec2 a=turn(spot,.18);
   float k=back*gauss(a.y/(.028+rough*.48))*gauss(a.x/(.46+rough*.6));
   float b=back*gauss(a.y/(.145+rough*.87))*gauss(a.x/(.54+rough*.66));
   float soft=back*gauss(a.y/(.54+rough))*gauss(a.x/(.82+rough));
   glow+=vec3(.43,.76,1.)*(.02+.72*light)*(.50*soft+1.1*b+4.*k/(1.+rough*26.));
   float f=dot(r,normalize(vec3(.6,.57,-.41)));
   glow+=vec3(1.,.51,.19)*(.6+3.4*light)*pow(max(f,0.),28./(.44+rough));
   float l=dot(r,normalize(vec3(-.31,.62,-.41)));
   glow+=vec3(.41,.69,1.)*(.42+2.36*light)*pow(max(l,0.),18./(.44+rough));
   float z=dot(r,normalize(vec3(.5,-.12,.72)));
   glow+=vec3(.8,.92,1.)*(.13+.8*light)*pow(max(z,0.),66./(.28+rough));
   vec2 stripe=turn(vec2(r.x-.19,r.y-.48),-.57);
   glow+=vec3(1.,.87,.59)*gauss(stripe.x/(.041+rough*.55))*gauss(stripe.y/.43)*smoothstep(.41,.73,r.z)*(.21+1.2*light);
   return glow;
 }
vec3 rain(vec2 p,float density,float t){
 vec2 f=turn(p,-.215);
 float a=0.;
 for(int j=0;j<3;j++){
   float level=float(j);
   float x=f.x*(49.+level*44.)+level*.353;
   vec3 h=hash(vec2(floor(x),level));
   float y=f.y*4.+h.z*34.+t*(5.+7.*h.y);
   float fade=gauss((fract(y)-.5)*mix(4.,12.,h.y));
   a+=gauss((fract(x)-.18-h.x*.62)*mix(5.,12.,h.z))*fade*pow(h.z,4.)*.066;
 }
 return a*vec3(.7,.85,1.)*density;
}
void main(){
 vec2 q=(gl_FragCoord.xy-.5*res)/res.y;
 float dt=T;
 // 变焦直接改变投影射线和逐像素命中点，近摄保留原始像素密度。
 if(macroView.x>0.)q=turn(q/macroView.x,macroView.w)+macroView.yz;
 vec2 axis=turn(q,-.13)+vec2(.018+.074*sin(.249*dt),.16+.028*cos(dt*.34));
 vec3 ro=vec3(0.,0.,3.2),rd=normalize(vec3(axis,-1.876+.068*cos(.259*dt)));
 vec3 radii=vec3(2.02,1.14,1.35),o=ro/radii,d=rd/radii;
 float a=dot(d,d),b=dot(o,d),c=dot(o,o)-1.,disc=b*b-a*c;
 float mag=(-b-sqrt(max(disc,0.)))/a;
 vec3 point=ro+rd*mag,nn=point/radii;
 vec3 V=-rd,N=normalize(nn/radii);
 vec2 p=vec2(atan(nn.x,nn.z)*radii.x,asin(clamp(nn.y,-1.,1.))*radii.y);
 vec3 U=normalize(vec3(N.z,0.,-N.x)),W=cross(N,U);
 float px=max(.000005,max(length(dFdx(p)),length(dFdy(p))));
 Plate m=shell(p);
 float paint=fractal(p*vec2(21.,9.)),mottle=fractal(p*vec2(137.,75.));
 float scuffs=fractal(p*vec2(168.,4.1));
 float gr=grain(p*882.);
 float brush=streak(p,24.,1.)+streak(p,14.,-3.)+streak(p,31.,.41);
 float dust=smoothstep(.58,.81,fractal(p*42.)*.58+gr*.42);
 float chip=smoothstep(.24,.67,dust*.72+brush*2.6+.26*m.steel);
 float metal=sat(m.steel+chip);
 vec3 base=mix(vec3(.009,.026,.056),vec3(.031,.105,.245),smoothstep(.23,.8,paint*.52+mottle*.48));
 base=mix(base,vec3(.45,.157,.028),m.paint*smoothstep(.27,.48,mottle));
 base=mix(base,vec3(.179,.21,.234),metal);
 base*=.68+.52*mottle+.21*gr;
 base*=.51+.63*scuffs;
 float height=m.height+.00030*gr+.00026*mottle+.00076*paint+.0005*scuffs-.0014*brush-.00024*dust;
 // 从世界坐标求水迹相对于旋转曲面的下行方向。
 vec2 flow=p;flow.x+=-.184*p.y-.046*p.x*p.y+.032*p.y*p.y;
 vec2 run=rivers(flow,5.4,5.56)+rivers(flow,10.3,11.37)*.7+rivers(flow,18.7,47.3)*.55;
 float freeDrop=beads(flow,16.2,.72)+beads(flow,37.3,.75)+beads(p,87.,.84);
 float damp=wet*sat(.38+.53*run.y+freeDrop*110.+.19*scuffs);
 float water=wet*(freeDrop*.84+run.x+.00034*grain(flow*vec2(164.,31.)-vec2(0.,dt*5.)));
 // 局部高度的偏导投到装甲切线基，反光随水膜改变。
 vec2 dx=dFdx(p),dy=dFdy(p);
 mat2 tangent=mat2(dy.y,-dy.x,-dx.y,dx.x)/max(mix(.0000001,.00000000001,nearGlass),dx.x*dy.y-dx.y*dy.x);
 vec2 slope=tangent*vec2(dFdx(height),dFdy(height));
 vec2 slopeW=tangent*vec2(dFdx(water),dFdy(water));
 // 进入浅景深时扩大镜面反差。水滴边缘弯月面会压暗蓝漆，过亮的微小刮痕通过局部粗糙度滤掉。
 slope*=mix(1.,.49,nearGlass);
 slopeW*=mix(1.,1.32,nearGlass);
 float waterEdge=smoothstep(.04,.69,length(slopeW));
 vec3 dryN=normalize(N-slope.x*U-slope.y*W);
 vec3 waterN=normalize(dryN-slopeW.x*U-slopeW.y*W);
 vec3 L=normalize(vec3(mix(.03,-.26,key),mix(.17,.54,key),.99));
 float facing=max(0.,dot(dryN,V)),rim=pow(1.-facing,3.);
 float rough=clamp(.355+.34*(scuffs-.5)+.19*(mottle-.5)-.17*metal-.107*damp,.085,.62);
 vec3 F0=mix(vec3(.099,.19,.291),vec3(.379,.406,.427),metal);
 vec3 R=reflect(rd,dryN),R2=reflect(rd,waterN);
 float nv=clamp(dot(waterN,V),.0,1.);
 float fres=.047+.81*pow(1.-nv,4.);
 vec3 under=room(R,rough,key);
 vec3 top=room(R2,.024+.033*paint,key);
 vec3 col=base*(.285+max(0.,dot(L,dryN))*.52+max(0.,dryN.y)*.15);
 col+=under*(F0+vec3(.52)*rim)*(.43+.61*sq(1.-rough));
 col*=1.-.57*damp;
 col=mix(col,top,sat(damp*(fres+.21*waterEdge)));
 col+=vec3(.36,.62,.91)*damp*waterEdge*max(.0,dot(waterN,L))*(.02+.42*key);
 // 狭长的柔光箱映在抛光漆面，水沟打断倒影，凸起水珠的边沿重新拾起亮边。
 vec3 M=normalize(N-.24*slope.x*U-.24*slope.y*W-.72*slopeW.x*U-.72*slopeW.y*W);
 vec3 refl=reflect(rd,M);
 vec3 A=normalize(cross(vec3(0.,1.,.55),L)),B=cross(L,A);
 vec2 lamp=turn(vec2(dot(refl,A),dot(refl,B)),.16);
 float band=lamp.y;
 float taper=smoothstep(.08,.60,dot(refl,L))*gauss(lamp.x/.97);
 float spread=(.163-.112*wet+.037*(scuffs-.5))*mix(1.,.642,nearGlass);
 float strength=gauss(band/spread)*(.35+2.4*wet);
 strength+=gauss(band/(spread*2.8))*(.24+.57*wet);
 strength+=gauss(band/(spread*.47))*(.4+4.4*wet);
 float cut=1.-.87*wet*smoothstep(.11,.7,run.y);
 col+=vec3(.32,.68,1.)*key*key*taper*strength*cut;
 col+=vec3(.34,.66,.95)*key*key*wet*waterEdge*pow(sat(dot(refl,L)),7.)*1.68;
 if(nearGlass>.0){
   vec3 fall=reflect(rd,normalize(N-slopeW.x*U-slopeW.y*W));
   float dark=smoothstep(.045,.45,length(slopeW));
   vec3 bounce=room(fall,.021,key);
   float creek=smoothstep(.148,.62,run.y);
   col*=mix(1.,.71,nearGlass)*(1.-dark*.6*nearGlass);
   col*=1.-.925*creek*nearGlass;
   col+=.078*vec3(.157,.334,.612)*creek*nearGlass;
   float edge=smoothstep(.062,.373,length(slopeW))*nearGlass;
   float rim=pow(1.-max(.0,dot(waterN,V)),2.8);
   col+=bounce*edge*(.174+.74*rim);
   col+=vec3(2.316,1.034,.317)*edge*pow(max(0.,dot(fall,normalize(vec3(.51,.66,-.39)))),54.);
   col+=vec3(.597,1.463,2.472)*edge*pow(max(.0,dot(fall,normalize(vec3(-.793,.56,.21)))),26.);
 }
 col*=m.ao;
 col+=vec3(1.,.31,.026)*m.lamp*1.75;
 col*=.21+.79*smoothstep(-.33,.36,p.y);
 col*=.79+.21*sat(1.-sq(p.x));
 col+=vec3(.035,.065,.083)*(1.-smoothstep(.0,.018,disc));
 vec3 fog=vec3(.016,.036,.061)+vec3(.032,.059,.071)*grain((q+vec2(dt*.012,0.))*3.7);
 fog+=vec3(.055,.16,.27)*exp(-5.*distance(q,vec2(-.69,.4)));
 col=mix(fog,col,smoothstep(.0,.00046,disc));
 col+=rain(q,wet,dt);
 col*=1.07-.43*dot(q,q);
 col=col/(col+vec3(.73));
 result=vec4(sqrt(max(col,vec3(.0))),1.);
}`;
 const post=`#version 300 es
 precision highp float;
 in vec2 tc;out vec4 result;
 uniform sampler2D src;
 uniform vec2 res;
 uniform float T;
 uniform float nearGlass;
 void main(){
    vec2 px=1./res,q=tc-.5;
    vec3 col=textureLod(src,tc,0.).rgb;
    // 光学散焦随斜切焦平面的距离变化。反光带留在焦内，前后的小水珠偏离焦面。
    float dd=abs(q.y+.21*q.x+.009);
    float bokeh=nearGlass*smoothstep(.094,.67,dd)*16.81;
    if(bokeh>.45){
       float size=max(.0,log2(bokeh*res.y/1880.));
       vec3 b=textureLod(src,tc,size).rgb;
       vec3 totalCol=b*b;
       for(int j=0;j<19;j++){
          float v=float(j)+.5;
          vec2 xy=vec2(cos(v*2.39996),sin(v*2.39996))*sqrt(v/19.);
          vec3 sampleCol=textureLod(src,tc+xy*bokeh/1080.*vec2(.5625,1.),max(0.,size-.73)).rgb;
          totalCol+=sampleCol*sampleCol;
       }
       col=mix(col,sqrt(totalCol/20.),smoothstep(.45,2.,bokeh));
    }
    float bright=smoothstep(.45,.95,col.g);
    vec3 bloom=vec3(.0);float total=.0;
    for(int i=0;i<13;i++){
      float v=float(i)+.5,angle=v*2.39996;
      vec3 s=textureLod(src,tc+vec2(cos(angle),sin(angle))*px*(v*v*.47),min(5.,v*.45)).rgb;
      float w=1./(.25+v*.074);
      bloom+=s*max(0.,s.g-.48)*w;total+=w;
    }
    col+=bloom/total*.64;
    col=mix(col,smoothstep(vec3(.035),vec3(.98),col),.39);
    float noise=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.0671105,.00583715))+T*.081));
    col+=vec3((noise-.5)*.018);
    result=vec4(col,1.);
 }`;
 function program(source){
   const pid=gl.createProgram();
   for(const [kind,code] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,source]]){
    const s=gl.createShader(kind);gl.shaderSource(s,code);gl.compileShader(s);
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(logPrefix+gl.getShaderInfoLog(s));
    gl.attachShader(pid,s);gl.deleteShader(s)
   }
   gl.linkProgram(pid);
   if(!gl.getProgramParameter(pid,gl.LINK_STATUS))throw Error(logPrefix+gl.getProgramInfoLog(pid));return pid
 }
 const mat=program(fs),tone=program(post);
 const fb=gl.createFramebuffer(),img=gl.createTexture(),rng=gl.createTexture();
 const noise=new Uint8Array(512*512);let state=935654;
 for(let i=0;i<noise.length;i++){state=(Math.imul(state,1664525)+1013904223)>>>0;noise[i]=state>>>24}
 gl.bindTexture(gl.TEXTURE_2D,rng);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,512,512,0,gl.RED,gl.UNSIGNED_BYTE,noise);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 gl.bindTexture(gl.TEXTURE_2D,img);
 for(const t of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,t,gl.CLAMP_TO_EDGE);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 let w=0,h=0;
 const uni=(p,k)=>gl.getUniformLocation(p,k);
 return function draw(time,light,wet,macroView=null,nearness=0){
  if(canvas.width!==w||canvas.height!==h){
   w=canvas.width;h=canvas.height;
   gl.bindTexture(gl.TEXTURE_2D,img);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
   gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,img,0);
  }
  gl.viewport(0,0,w,h);gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
  gl.useProgram(mat);gl.bindTexture(gl.TEXTURE_2D,rng);
  gl.uniform4fv(uni(mat,'macroView'),macroView||[0,0,0,0]);gl.uniform1f(uni(mat,'nearGlass'),nearness);
  gl.uniform1f(uni(mat,'T'),time);gl.uniform1f(uni(mat,'key'),light);gl.uniform1f(uni(mat,'wet'),wet);gl.uniform2f(uni(mat,'res'),w,h);
  gl.drawArrays(gl.TRIANGLES,0,3);
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.bindTexture(gl.TEXTURE_2D,img);gl.generateMipmap(gl.TEXTURE_2D);
  gl.useProgram(tone);gl.uniform1f(uni(tone,'nearGlass'),nearness);gl.uniform1f(uni(tone,'T'),time);gl.uniform2f(uni(tone,'res'),w,h);
  gl.drawArrays(gl.TRIANGLES,0,3);
 };
}
})();
