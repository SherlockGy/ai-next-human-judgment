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
