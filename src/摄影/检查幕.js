// 程序校验台的后幕固定在工件坐标系内。相机绕行时，近处的细纹与远处的反光带产生不同的视差。
window.inspection10=(gl,compile)=>{
 const prog=compile(`#version 300 es
 out vec2 uv;
 void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);uv=p;gl_Position=vec4(p*2.-1.,0.,1.);}`,
 `#version 300 es
 precision highp float;
 uniform vec3 eye,front,right,up;
 uniform float lens,dial,offset,second;
 in vec2 uv;
 out vec4 outCol;
 float box(float x,float k){return exp(-x*x*k);}
 float grid(vec2 p){
  vec2 width=max(vec2(.00012),fwidth(p));
  vec2 a=abs(fract(p-.5)-.5)/width.xy;
  float z=1.-min(1.,min(a.x,a.y));
  return z*(1.-smoothstep(.2,.6,max(width.x,width.y)));
 }
 void main(){
   vec2 st=(uv-.5)*2.;
   st.x-=offset;
   vec3 ray=normalize(front+(st.x*1.77778*right+st.y*up)/lens);
   vec3 a=eye-vec3(-3.4,25.,75.6);
   vec3 d=ray;
   float u=dot(a,d),dist=sqrt(u*u-dot(a,a)+2500.)-u;
   vec3 p=a+dist*d;
   float ag=atan(p.x,p.z);
   vec2 pos=vec2(ag*50.,p.y);
   float w=grid(pos*.359);
   float q=grid(pos*.0718);
   float t=second*.074;
   float frosted=smoothstep(.36,.89,dial)*(1.-smoothstep(1.65,1.98,dial));
   vec3 hot=mix(vec3(.932,.38,.072),vec3(.167,.734,1.),smoothstep(1.21,1.96,dial));
   float rim=1.-smoothstep(.07,1.09,length(st*vec2(.62,.931)));
   float halo=pow(max(0.,rim),2.);
   vec3 steel=vec3(.031,.076,.122)+vec3(.148,.266,.312)*halo;
   float soft=box(sin(ag*4.+.619*t-.491),22.);
   float edge=box(sin(ag*9.+t-.62),51.);
   float side=box(sin(ag*3.+1.89+.206*t),11.);
   float ring=box(length(st*vec2(1.7778,1.))-.873,267.);
   steel+=vec3(.184,.423,.643)*soft*.267;
   steel+=vec3(.142,.272,.484)*edge*.129;
   steel+=vec3(.129,.373,.516)*(w*.184+.229*q)*(.21+.79*halo);
   steel+=hot*side*.121+vec3(.139,.278,.298)*ring*.08;
   if(frosted>.001){
      vec3 pale=vec3(.532,.646,.722)+vec3(.297,.259,.231)*rim+.048*(w+q)+.091*edge;
      steel=mix(steel,pale,frosted);
   }
   if(dial>1.99){
     float fall=box(p.y+7.,.00136);
     float shade=box(fract(p.x*.017+.31)-.5,52.);
     steel=vec3(.008,.051,.076)+vec3(.046,.272,.39)*fall*(.32+.49*shade)+vec3(.368,.762,.839)*(.064*w+.163*q);
     float clock=sin(ag*14.+.6*second);
     steel+=hot*box(clock,80.)*(.051+.027*cos(p.y*.172));
   }
   outCol=vec4(steel,1.);
 }`)
 return (eye,front,right,up,lens,dial,offset,second)=>{
    gl.useProgram(prog)
    for(let [k,v] of Object.entries({eye,front,right,up}))gl.uniform3fv(gl.getUniformLocation(prog,k),v)
    for(let [k,v] of Object.entries({lens,dial,offset,second}))gl.uniform1f(gl.getUniformLocation(prog,k),v)
    gl.disable(gl.DEPTH_TEST);gl.drawArrays(gl.TRIANGLES,0,3);gl.enable(gl.DEPTH_TEST)
 }
}
