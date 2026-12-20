# 两条镜头共用光学参数、色彩管理与帧号。水膜与装甲共用节点函数。
from pathlib import Path
import os,sys,math,time,random
# 在 Blender 的内置 Python 中运行，读取本片机甲模型的顶点、材质编号和原始法线。
import bpy,sys,math,time
import numpy as np
from pathlib import Path
from mathutils import Vector,Matrix,Quaternion
from math import sin,cos,pi
logPrefix='[traceIntro 机甲微距][scene=01]'
args=sys.argv[sys.argv.index('--')+1:]
width,samples=int(args[0]),int(args[1])
directory=Path(args[3]).resolve()
directory.mkdir(exist_ok=True,parents=True)
frames=[]
for group in args[2].split(','):
    ends=list(map(int,group.split(':')))
    frames.extend(range(ends[0],ends[1]+1) if len(ends)>1 else ends)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.render.engine='CYCLES'
prefs=bpy.context.preferences.addons['cycles'].preferences
# 优先使用硬件加速，无可用 GPU 时由 Cycles 在 CPU 上计算。
import os
found_gpu = False
backend = os.environ.get('CYCLES_DEVICE', 'METAL')
if backend != 'CPU':
    try:
        prefs.compute_device_type = backend
        prefs.refresh_devices()
        for device in prefs.devices:
            device.use = device.type == backend
            found_gpu |= device.use
    except (TypeError, ValueError, RuntimeError):
        found_gpu = False
cy=scene.cycles
cy.device='GPU' if found_gpu else 'CPU'
cy.samples=samples
cy.max_bounces=4
cy.glossy_bounces=3
cy.diffuse_bounces=2
cy.transmission_bounces=2
cy.use_denoising=True
cy.denoising_use_gpu=found_gpu
cy.use_adaptive_sampling=False
cy.sample_clamp_indirect=4.5
cy.blur_glossy=.55
scene.render.use_persistent_data=True
scene.render.fps=24
scene.render.resolution_x=width
scene.render.resolution_y=int(width*9/16)
scene.render.resolution_percentage=100
scene.render.image_settings.file_format='PNG'
scene.render.image_settings.color_mode='RGB'
scene.render.image_settings.color_depth='8'
scene.render.image_settings.compression=10
scene.render.use_motion_blur=True
scene.render.motion_blur_shutter=.31
scene.view_settings.view_transform='AgX'
scene.view_settings.look='AgX - Medium High Contrast'
scene.view_settings.exposure=-.36
scene.world=bpy.data.worlds.new('深海蓝穹顶')
scene.world.color=(.005,.009,.026)

def clamp(x):return min(1.,max(0.,x))
def e(t,a,b):
    p=clamp((t-a)/(b-a))
    return p*p*(3.-2.*p)
def mix(a,b,x):return a+(b-a)*x
def vec(x):return Vector(tuple(float(v) for v in x))
def attach(name,data):
    ob=bpy.data.objects.new(name,data)
    scene.collection.objects.link(ob)
    return ob
def anim(obj,name,i):
    obj.keyframe_insert(data_path=name,frame=i)
def camquat(p,at,angle=0.):
    back=(vec(p)-vec(at)).normalized()
    side=Vector((0,1,0)).cross(back).normalized()
    up=back.cross(side)
    return Matrix([side,up,back]).transposed().to_quaternion() @ Quaternion((0,0,1),angle)
def along(keys,t):
    if t<=keys[0][0]:return list(keys[0][1:])
    if t>=keys[-1][0]:return list(keys[-1][1:])
    j=max(i for i,value in enumerate(keys) if value[0]<=t)
    p,q=keys[j:j+2]
    dt=q[0]-p[0]
    v=(t-p[0])/dt
    def axis(i):
        def slope(k):return (keys[k+1][i]-keys[k][i])/(keys[k+1][0]-keys[k][0])
        def drift(k):
            if k==0:return .728*slope(0)
            if k==len(keys)-1:return .62*slope(k-1)
            a,b=slope(k-1),slope(k)
            return 2*a*b/(a+b) if a*b>0 else 0.
        return mix(p[i],q[i],v*v*(3.-2.*v))+dt*v*(1-v)*((1-v)*drift(j)-v*drift(j+1))
    return [axis(i) for i in range(1,len(p))]

# 材质节点。光带沿物体空间推进；边缘磨损、拉丝和漆面粗糙度都附着模型。
def start(name):
    global tree,nodes
    mat=bpy.data.materials.new(name)
    mat.use_nodes=True
    tree=mat.node_tree
    nodes=tree.nodes
    nodes.clear()
    return mat
def node(s,**attrs):
    item=nodes.new('ShaderNode'+s)
    for k,v in attrs.items():setattr(item,k,v)
    return item
def put(k,i,x):
    if isinstance(x,bpy.types.NodeSocket):tree.links.new(x,k.inputs[i])
    else:k.inputs[i].default_value=x
def mathop(kind,*args,clip=False):
    n=node('Math',operation=kind,use_clamp=clip)
    for j,v in enumerate(args):put(n,j,v)
    return n.outputs[0]
def add(a,b):return mathop('ADD',a,b)
def mul(a,b):return mathop('MULTIPLY',a,b)
def sub(a,b):return mathop('SUBTRACT',a,b)
def blend(x,a,b,kind='MIX'):
    n=node('MixRGB',blend_type=kind)
    put(n,0,x);put(n,1,a);put(n,2,b)
    return n.outputs[0]
def tex(v,scale,detail=2,rough=.52):
    n=node('TexNoise');put(n,'Vector',v);put(n,'Scale',scale);put(n,'Detail',detail);put(n,'Roughness',rough)
    return n.outputs['Fac']
def color(a):return (*a,1)
def vecop(cmd,a,b):
    n=node('VectorMath',operation=cmd);put(n,0,a);put(n,1,b)
    return n.outputs['Value' if cmd=='DOT_PRODUCT' else 'Vector']
def chain(material):
    out=node('OutputMaterial')
    put(out,'Surface',material)
def split(color):
    n=node('SeparateColor');put(n,0,color)
    return tuple(n.outputs[:3])
def attr(n):return node('Attribute',attribute_name=n).outputs
def change(pin,v,f):
    pin.default_value=v
    anim(pin,'default_value',f)

# 天幕有较暗的中心，摄影机绕行时两侧的偏色也会随之更换。
def cyclorama():
    global tree,nodes
    tree=scene.world.node_tree
    nodes=tree.nodes
    nodes.clear()
    direction=node('TexCoord').outputs['Generated']
    x,y,z=split(direction)
    def halo(x,c,spread):
        a=mathop('DIVIDE',sub(x,c),spread)
        return mathop('DIVIDE',1.,add(1.,mul(a,a)))
    soft=halo(add(x,mul(.19,y)),-.703,.287)
    sky=blend(soft,(.0021,.0069,.0223,1.),(.024,.104,.224,1.))
    sky=blend(halo(add(x,mul(.097,y)),-.957,.038),sky,(.255,.413,.53,1.))
    out=node('OutputWorld')
    light=node('Background')
    put(light,0,sky)
    put(light,1,.77)
    put(out,'Surface',light.outputs[0])
cyclorama()

def softbox(name,pos,aim,w,h,energy,tint,angle=0):
    light=bpy.data.lights.new(name,'AREA')
    light.energy=energy
    light.shape='RECTANGLE'
    light.color=tint
    light.size=w
    light.size_y=h
    o=attach(name,light)
    o.location=pos
    o.rotation_mode='QUATERNION'
    o.rotation_quaternion=camquat(pos,aim,angle)
    return o

def geometry(name,pos,tris,m,smooth=False):
    data=bpy.data.meshes.new(name)
    data.from_pydata(pos,[],tris)
    data.materials.append(m)
    data.update()
    if smooth:data.polygons.foreach_set('use_smooth',np.ones(len(tris),dtype='?'))
    return attach(name,data)
def soften(ob,d):
    if d>0:
        rim=ob.modifiers.new('边缘弧度','BEVEL')
        rim.width=d;rim.segments=5;rim.harden_normals=True
        n=ob.modifiers.new('面法线','WEIGHTED_NORMAL')
        n.keep_sharp=True
    return ob
def shellplate(name,poly,z,d,m,b=.0):
    points=[(x,y,z+s) for s in (-d*.5,d*.5) for x,y in poly]
    n=len(poly)
    faces=[tuple(range(n-1,-1,-1)),tuple(range(n,2*n))]
    for i in range(n):
        j=(i+1)%n
        faces.append((i,j,j+n,i+n))
    return soften(geometry(name,points,faces,m,True),b)
def block(m,x,y,z,w,h,d,b=.0,roll=0.,pitch=0.):
    a=w*.5;c=h*.5
    ob=shellplate(m.name,[(-a,-c),(a,-c),(a,c),(-a,c)],0,d,m,b)
    ob.location=(x,y,z)
    ob.rotation_euler=(pitch,0.,roll)
    return ob
def disk(m,x,y,z,r,h,b=.01,n=56,rot=0.):
    return shellplate(m.name,[(x+r*cos(i*2*pi/n+rot),y+r*sin(i*2*pi/n+rot)) for i in range(n)],z,h,m,b)
# 以四米钢板为单位在材质空间内生成刮痕。它们会改变法线与粗糙度，受光时才明显。
def abrasion():
    size=2048
    rng=np.random.default_rng(8137)
    masks=np.zeros((size,size,4),np.float32)
    masks[:,:,3]=1
    def stamps(layer,x,y,width,strength):
        origin_x=np.floor(x).astype('i');origin_y=np.floor(y).astype('i')
        reach=int(np.ceil(np.max(width)))
        for i in range(1-reach,reach+1):
            for j in range(1-reach,reach+1):
                dx,dy=origin_x+i,origin_y+j
                ink=strength*np.maximum(0.,1.-((dx-x)**2+(dy-y)**2)/(width*width))
                np.maximum.at(masks[:,:,layer],(dy%size,dx%size),ink)
    def mark(layer,num,count,spread,abraded):
        # 每道刻痕两端收细；较长的擦伤成簇，方向相关但不会完全平行。
        copies=3 if abraded else 1
        base=rng.random((num,1,1))*size;top=rng.random((num,1,1))*size
        angle=rng.uniform(-1.55,1.55,(num,1,1))
        if layer==1:angle*=.146
        angle+=rng.normal(0,.03,(num,1,1))
        index=(num,copies,1)
        angle=angle+rng.normal(0,.014,index)
        xcoord=rng.uniform(-3,3,index)
        ycoord=rng.uniform(-4,4,index)
        amp=rng.random(index)
        power=rng.uniform(.24,.97,index)**1.3
        t=np.linspace(-1.,1.,count,dtype=np.float32)
        p=t*count*(.05+.402*amp)
        q=rng.uniform(-.019,.019,index)*t*t*(count*.3)+rng.normal(0.,.171,(num,copies,count))
        x=base+np.cos(angle)*p-np.sin(angle)*q+xcoord
        y=top+np.sin(angle)*p+np.cos(angle)*q+ycoord
        fade=(1.-t*t)**.42
        force=power*fade*rng.uniform(.49,1.,(num,copies,count))
        radius=spread*(.621+.56*amp)*(.59+fade*.41)
        stamps(layer,x,y,radius,force)
    mark(0,138,303,1.51,True)
    mark(0,713,148,1.42,False)
    mark(0,3267,67,1.1,False)
    mark(1,228,197,1.91,True)
    mark(1,1147,81,1.21,True)
    for total,extent in [(6731,2.21),(1371,3.89)]:
        stamps(2,rng.random(total)*size,rng.random(total)*size,rng.uniform(1.25,extent,total),rng.random(total)**1.8)
    img=bpy.data.images.new(name='钢板 · 伤痕凹槽、横向擦拭、蚀点',width=size,height=size,float_buffer=True)
    img.colorspace_settings.name='Non-Color'
    img.pixels.foreach_set(masks.ravel())
    img.update()
    return img
patina=abrasion()

def box(v,f):
    p=node('TexImage',projection='BOX',projection_blend=.484,interpolation='Linear',image=patina)
    put(p,0,vecop('MULTIPLY',v,(f,f,f)))
    return tuple(split(p.outputs[0]))
def plus(*layers):
    y=layers[0]
    for x in layers[1:]:y=add(y,x)
    return y
def clip(v,origin,extent):
    return mathop('MULTIPLY',sub(v,origin),1./extent,clip=True)
def times(*layers):
    y=layers[0]
    for x in layers[1:]:y=mul(y,x)
    return y
def dye(rgb,k):return blend(1.,rgb,k,'MULTIPLY')
def plusRgb(*layers):
    q=layers[0]
    for v in layers[1:]:q=blend(1.,q,v,'ADD')
    return q
def hot(name,col,gain):
    m=start(name)
    light=node('Emission')
    put(light,0,color(col));put(light,1,gain)
    chain(light.outputs[0])
    return m
cy.max_bounces=14
cy.transmission_bounces=12
cy.glossy_bounces=6
cy.diffuse_bounces=2
cy.transparent_max_bounces=12
cy.use_animated_seed=False
if hasattr(cy,'use_auto_tile'):cy.use_auto_tile=False
cy.blur_glossy=.12
cy.sample_clamp_direct=0
cy.sample_clamp_indirect=19.
cy.caustics_reflective=False
cy.caustics_refractive=False
cy.use_adaptive_sampling=samples>=64
cy.adaptive_threshold=.0135
cy.adaptive_min_samples=max(20,samples//4)
cy.pixel_filter_type='BLACKMAN_HARRIS'
scene.render.filter_size=1.19
scene.render.use_persistent_data=True
scene.render.image_settings.compression=21
scene.render.dither_intensity=.62
scene.view_settings.view_transform='AgX'
scene.view_settings.look='AgX - Very High Contrast' if '重色' in args else 'AgX - Medium High Contrast'
scene.render.motion_blur_shutter=.224
scene.render.use_file_extension=True
scene.render.use_overwrite=False
scene.render.film_transparent=False
scene.frame_start=0
scene.frame_end=204
def bumpOn(height,depth,weight,normal=None):
    b=node('Bump')
    put(b,'Height',height)
    put(b,'Distance',depth)
    put(b,'Strength',weight)
    if normal is not None:put(b,'Normal',normal)
    return b.outputs[0]
def absolute(v):return mathop('ABSOLUTE',v)
def pin(k,a,b):return mathop('MINIMUM',b,mathop('MAXIMUM',a,k))
def within(x,c,r,feather=.003):return clip(sub(r,absolute(sub(x,c))),-.5*feather,feather)
def maximum(*args):
    a=args[0]
    for v in args[1:]:a=mathop('MAXIMUM',a,v)
    return a
def smooth(v,a,b):
    x=clip(v,a,b-a)
    return times(x,x,sub(3,mul(2,x)))
def mixsc(a,b,u):return add(a,mul(u,sub(b,a)))
def dot(a,b):return vecop('DOT_PRODUCT',a,b)
def zeroblack():
    global tree,nodes
    tree=scene.world.node_tree;nodes=tree.nodes
    nodes.clear()
    bg=node('Background')
    put(bg,'Color',(.012,.025,.052,1))
    put(bg,'Strength',.43)
    out=node('OutputWorld');put(out,'Surface',bg.outputs[0])
def clearwater(name='极清雨水',r=.008):
    m=start(name)
    main=node('BsdfGlass')
    put(main,'Roughness',r)
    put(main,'IOR',1.333)
    put(main,'Color',(.998,.999,1.,1.))
    pale=node('BsdfTransparent')
    put(pale,0,(.83,.875,.91,1.))
    choose=node('MixShader')
    put(choose,0,node('LightPath').outputs['Is Shadow Ray'])
    put(choose,1,main.outputs[0]);put(choose,2,pale.outputs[0])
    chain(choose.outputs[0])
    return m
def setupCamera(name):
    lens=bpy.data.cameras.new(name)
    cam=attach(name,lens)
    scene.camera=cam
    cam.rotation_mode='QUATERNION'
    lens.clip_start=.008
    lens.clip_end=480.
    lens.dof.use_dof=True
    lens.dof.aperture_blades=9
    lens.dof.aperture_rotation=.23
    lens.dof.aperture_ratio=1.05
    return lens,cam
def take(k):
    logPrefix='[shootFrame 原生光追][镜头='+Path(__file__).stem+'][帧=%04d]'%k
    out=directory/('%04d.png'%k)
    if out.exists():raise FileExistsError(out)
    scene.render.filepath=str(out.resolve())
    t=time.perf_counter()
    bpy.ops.render.render(write_still=True)
    print(logPrefix,'输出',out.name,'耗时 %.2f 秒'%(time.perf_counter()-t),flush=True)
