import {T} from '../摄影/器材.js'
// 按实物三角形逐像素判断遮挡。可见的外形画实线，后面的结构只保留少量淡色虚线。
export function traceParts(ctx,form,camera,index){
  const ratio=2.5,scale=ratio,board=document.createElement('canvas')
  const W=board.width=1600*ratio,H=board.height=1280*ratio
  const comp=board.getContext('2d'),image=comp.createImageData(W,H),rgba=image.data
  const depth=new Float32Array(W*H);depth.fill(Infinity)
  const parts=[],bounds=new T.Box3(),cam=new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
  const v=new T.Vector3(),light=new T.Vector3(-.31,.45,.836).normalize()
  // 由真实投影包围盒计算制图比例，图形与图签、尺寸表互不相交。
  form.traverse(o=>{
    if(!o.isMesh)return
    const p=o.geometry.getAttribute('position')
    const mat=new T.Matrix4().multiplyMatrices(cam,o.matrixWorld)
    for(let i=0;i<p.count;i++)bounds.expandByPoint(v.fromBufferAttribute(p,i).applyMatrix4(mat))
    parts.push({o,p,mat})
  })
  const center=bounds.getCenter(new T.Vector3()),size=bounds.getSize(new T.Vector3())
  const mul=Math.min(1340/size.x,750/(size.y*.8))*ratio
  const project=(v,p,i,mat)=>{
    v.fromBufferAttribute(p,i).applyMatrix4(mat)
    v.x=(v.x-center.x)*mul+800*ratio
    v.y=(center.y-v.y)*mul*.8+622*ratio
    v.z*=50
    return v
  }
  const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),d=new T.Vector3(),n=new T.Vector3()
  for(const {o,p,mat} of parts){
    const ix=o.geometry.index
    const count=ix?ix.count:p.count
    const pigment=o.material.color
    const warm=pigment.r>pigment.b*1.4
    for(let j=0;j<count;j+=3){
       const ia=ix?ix.getX(j):j,ib=ix?ix.getX(j+1):j+1,ic=ix?ix.getX(j+2):j+2
       project(a,p,ia,mat);project(b,p,ib,mat);project(c,p,ic,mat)
       const x1=Math.ceil(Math.min(a.x,b.x,c.x)),x2=Math.floor(Math.max(a.x,b.x,c.x))
       const y1=Math.ceil(Math.min(a.y,b.y,c.y)),y2=Math.floor(Math.max(a.y,b.y,c.y))
       if(x1>x2||y1>y2)continue
       const dx=b.x-a.x,dy=b.y-a.y,ex=c.x-a.x,ey=c.y-a.y,dz=b.z-a.z,ez=c.z-a.z,det=dx*ey-dy*ex
       if(Math.abs(det)<1e-6)continue
       const normal=n.set(dx,-dy,-dz*mul/5.081).cross(d.set(ex,-ey,-ez*mul/5.081)).normalize()
       const intensity=normal.dot(light),opacity=warm?133:27+60*(1-Math.max(0,intensity))
       for(let y=y1;y<=y2;y++){
          const k=y*W
          for(let x=x1;x<=x2;x++){
             const u=((x-a.x)*ey-(y-a.y)*ex)/det
             if(u<0||u>1)continue
             const w=((y-a.y)*dx-(x-a.x)*dy)/det
             if(w<0||u+w>1)continue
             const z=a.z+u*dz+w*ez
             if(z>=depth[k+x])continue
             depth[k+x]=z
             const m=(k+x)*4
             rgba[m]=warm?181:38;rgba[m+1]=warm?93:99;rgba[m+2]=warm?29:142;rgba[m+3]=opacity
          }
       }
    }
  }
  // 曲面、倒角和分离的轴套使用深度轮廓，避免铰链圆弧在小尺寸下消失。
  for(let j=W*250*ratio;j<W*1004*ratio;j++){
     let z=depth[j]
     if(z===Infinity)continue
     if(z+.078<Math.max(depth[j-3],depth[j+3],depth[j+W*3],depth[j-W*3])){
         const k=j*4;rgba[k]=11;rgba[k+1]=51;rgba[k+2]=81;rgba[k+3]=228
     }
  }
  comp.putImageData(image,0,0)
  ctx.drawImage(board,0,0,1600,1280)
  const shown=new Path2D(),hidden=new Path2D()
  for(const {o,mat}of parts){
    const ed=new T.EdgesGeometry(o.geometry,15),verts=ed.attributes.position
    for(let i=0;i<verts.count;i+=2){
       project(a,verts,i,mat);project(b,verts,i+1,mat)
       const len=Math.hypot(b.x-a.x,b.y-a.y)
       if(len<2.5)continue
       const N=Math.max(1,Math.ceil(len/2.2))
       let last=null
       for(let j=0;j<N;j++){
          v.lerpVectors(a,b,(j+.5)/N)
          const z=depth[Math.round(v.y)*W+Math.round(v.x)]
          const line=v.z<=z+.013?shown:hidden
          if(line!==last){v.lerpVectors(a,b,j/N);line.moveTo(v.x/scale,v.y/scale)}
          if(line!==last&&last)last.lineTo(v.x/scale,v.y/scale)
          last=line
       }
       if(last)last.lineTo(b.x/scale,b.y/scale)
    }
    ed.dispose()
  }
  ctx.save()
  ctx.strokeStyle='#205c8150';ctx.lineWidth=1.47;ctx.setLineDash([8,7]);ctx.stroke(hidden)
  ctx.setLineDash([]);ctx.lineJoin='round';ctx.strokeStyle='#0a3252ec';ctx.lineWidth=2.65;ctx.stroke(shown)
  ctx.restore()
  board.width=board.height=1
  return [(0-center.x)*mul/ratio+800,(center.y-0)*mul*.8/ratio+622]
}
