# 在 Blender 的内置 Python 中运行，读取本片机甲模型的顶点、材质编号和原始法线。
import bpy,sys,math,time
import numpy as np
from pathlib import Path
from mathutils import Vector,Matrix,Quaternion
from math import sin,cos,pi
logPrefix='[blueSteel 面罩与装甲][scene=01]'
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
cy.use_adaptive_sampling=width>=3000
if cy.use_adaptive_sampling:
    # 让反光密集的蜂窝和刻痕获得更多采样，平顺的焦外背景提前收敛。
    cy.adaptive_threshold=.013
    cy.adaptive_min_samples=24
    cy.use_animated_seed=False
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
scene.render.motion_blur_shutter=.295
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

exec(compile(Path('映演/近景/夹层.py').read_text(encoding='utf8'),'夹层.py','exec'))

exec(compile(Path('映演/近景/磨痕.py').read_text(encoding='utf8'),'磨痕.py','exec'))

def finish():
    m=start('装甲 · 蓝钢、温热的面罩与反光轮廓')
    base=attr('釉色')['Color']
    metal,rough,emit=split(attr('工艺')['Color'])
    edge=attr('磨边')['Fac']
    glass=attr('面镜')['Fac']
    pos=node('NewGeometry').outputs['Position']
    shift=vecop('ADD',pos,(0,-81,0))
    frost=tex(shift,15.12,1.12)
    margin=vecop('DOT_PRODUCT',shift,(-1.,-.38,.225))
    light=node('Value').outputs[0]
    p=add(sub(light,margin),mul(.092,sub(.5,frost)))
    clay=mathop('MULTIPLY_ADD',p,1.36,.5,clip=True)
    band=mathop('SUBTRACT',1.,mul(4.7,mathop('ABSOLUTE',p)),clip=True)
    paintBody,paint,scars=aged(base,shift,edge,rough,clay,metal,glass)
    # 光学外壳只反射实际灯带，蜂窝和光源在它后面独立成像。
    spark=node('Value').outputs[0]
    radiance=mul(emit,13.26)
    lightCol=blend(1.,blend(1.,base,mul(radiance,sub(1.,clay)),'MULTIPLY'),blend(1.,(.497,.871,1.,1.),mul(band,3.7),'MULTIPLY'),'ADD')
    put(paintBody,'Emission Color',lightCol);put(paintBody,'Emission Strength',1.)
    optical=node('BsdfTransparent')
    put(optical,0,(.91,.87,.746,1.))
    reflection=node('BsdfPrincipled')
    put(reflection,'Base Color',(.088,.087,.081,1.))
    # 玻璃只保留擦拭过的痕迹，面罩不继承金属的锤痕。
    wipe=node('Bump');put(wipe,'Strength',.106);put(wipe,'Height',add(mul(.371,paint),mul(.042,scars)));put(wipe,'Distance',.0032)
    put(reflection,'Normal',wipe.outputs[0])
    put(reflection,'Metallic',.972)
    put(reflection,'Roughness',plus(.073,mul(.125,paint),mul(.221,scars)))
    window=node('AddShader')
    put(window,0,optical.outputs[0]);put(window,1,reflection.outputs[0])
    combine=node('MixShader')
    put(combine,0,mul(glass,sub(1.,clay)))
    put(combine,1,paintBody.outputs[0]);put(combine,2,window.outputs[0])
    # 测得的格线宽度随物距变化，避免近景突然变成很粗的笔触。
    splitters=node('SeparateXYZ')
    put(splitters,0,attr('网格线')['Vector'])
    aa,bb,cc=splitters.outputs
    d=mathop('MINIMUM',mathop('MINIMUM',aa,bb),cc)
    depth=node('CameraData').outputs['View Distance']
    size=mathop('MAXIMUM',.00081,mul(depth,.000593))
    wire=mathop('SUBTRACT',1.185,mathop('DIVIDE',d,size),clip=True)
    ink=blend(wire,(.00153,.00631,.01769,1.),(.188,.663,1.27,1.))
    surface=mathop('POWER',sub(1.,node('LayerWeight').outputs['Facing']),3.4)
    foil=blend(mul(wire,surface),ink,(1.58,2.73,3.21,1.))
    # 背景网格随离焦距离减光，保留肩甲前缘。避免高密度三角面成为发白的色块。
    depthGain=mathop('MAXIMUM',0.,sub(depth,7.91))
    fall=mathop('DIVIDE',1.,add(1.,mul(.095,mul(depthGain,depthGain))))
    foil=blend(fall,(.00119,.0032,.01116,1.),foil)
    ring=vecop('ADD',pos,(18.381,-78.695,-7.175))
    distance=vecop('DOT_PRODUCT',ring,(-.795,-.095,.601))
    sweep=node('Value').outputs[0]
    arc=add(sweep,add(mul(distance,-.487),vecop('DOT_PRODUCT',ring,(.288,-.647,-.247))))
    shell=mathop('MULTIPLY_ADD',arc,1.192,.5,clip=True)
    trace=mathop('SUBTRACT',1.,mul(mathop('ABSOLUTE',arc),5.84),clip=True)
    pin=node('Emission')
    put(pin,0,blend(trace,foil,(1.89,3.41,3.97,1.)));put(pin,1,1.)
    reveal=node('MixShader')
    put(reveal,0,shell);put(reveal,1,combine.outputs[0]);put(reveal,2,pin.outputs[0])

    # 在前盖转为拓扑线之后沿原孔径解开遮挡，露出为微距运镜搭建的轴内结构。
    travel=node('Value').outputs[0]
    axial=vecop('DOT_PRODUCT',ring,axis)
    radial=mathop('SQRT',mathop('MAXIMUM',0.,sub(vecop('DOT_PRODUCT',ring,ring),mul(axial,axial))))
    mask=mul(mathop('LESS_THAN',axial,.0489),mathop('LESS_THAN',radial,travel))
    cut=node('MixShader')
    put(cut,0,mask);put(cut,1,reveal.outputs[0]);put(cut,2,node('BsdfTransparent').outputs[0])
    chain(cut.outputs[0])
    return m,light,spark,sweep,travel
apex=vec((-18.381,78.695,7.175))
axis=vec((-.795,-.095,.601)).normalized()
cy.transparent_max_bounces=46
armor,front,power,scan,travel=finish()

# 从打包的顶点中提取出上半身。既保留几何的原法线，也保留镀层及灯具的语义。
def model():
    file=Path('../assets/geometry/hangar.bin')
    nv,ni,stride,film=map(int,np.fromfile(file,dtype='<u4',count=4))
    assert stride==16
    raw=np.memmap(file,dtype='u1',mode='r',offset=16,shape=(nv,stride))
    index=np.memmap(file,dtype='<u4',mode='r',offset=16+nv*stride,shape=(ni//3,3))
    points=raw[:,:6].copy().view('<i2').astype('f')/400.
    points[:,1]+=50.
    good=(points[:,1]>64.5)&(raw[:,10]!=255)
    tri=index[good[index].any(axis=1)]
    # 模型左右两面镜在中间各有一层端盖，重合面只在透视内衬时可见。
    glassid=np.where(good&(raw[:,9]==11)&(raw[:,10]==1))[0]
    caps=(glassid[::552,None]+1288+np.arange(12)).ravel()
    assert len(caps)==24 and np.all(raw[caps,9]==1) and np.all(abs(points[caps,0]-.223)<.01)
    assert np.all(abs(raw[caps,6].copy().view('i1'))>=124)
    wall=np.zeros(nv,dtype='?');wall[caps]=True
    hide=wall[tri].all(axis=1)
    assert hide.sum()==20
    tri=tri[~hide]
    mask=np.zeros(nv,dtype=np.bool_)
    mask[tri]=True
    ix=np.arange(nv,dtype='i')[mask]
    ids=np.cumsum(mask,dtype='i')-1
    tri=ids[tri]
    points=points[mask]
    t=raw[mask]
    norm=t[:,6:9].copy().view('i1').astype('f')/127.
    norm/=np.maximum(.0001,np.linalg.norm(norm,axis=1,keepdims=True))
    mats=t[:,9]
    head=points[mats==11]
    print(logPrefix,'面罩边界',head.min(0),head.max(0),flush=True)

    # 修正双面草图中反向的三角面，避免反光带在相邻片上倒向。
    a,b,c=points[tri[:,0]],points[tri[:,1]],points[tri[:,2]]
    cross=np.cross(b-a,c-a)
    flip=np.einsum('ij,ij->i',cross,norm[tri[:,0]])<0.
    tri[flip]=tri[flip,::-1]
    geo=bpy.data.meshes.new('头盔、肩甲及传动轴')
    geo.vertices.add(len(points))
    geo.vertices.foreach_set('co',points.ravel())
    geo.loops.add(tri.size)
    geo.loops.foreach_set('vertex_index',tri.ravel())
    geo.polygons.add(len(tri))
    geo.polygons.foreach_set('loop_start',np.arange(0,tri.size,3,dtype='i'))
    geo.update(calc_edges=True)
    geo.polygons.foreach_set('use_smooth',np.ones(len(tri),dtype='?'))
    geo.normals_split_custom_set_from_vertices(norm.tolist())

    # 用面内真实距离收放线框，过滤平面四边形中间的剖分线。
    sides=np.stack((np.linalg.norm(c-b,axis=1),np.linalg.norm(a-c,axis=1),np.linalg.norm(b-a,axis=1)),axis=1)
    area=np.linalg.norm(cross,axis=1)
    high=area[:,None]/np.maximum(sides,.0001)
    remove=(sides==sides.max(axis=1,keepdims=True))&(sides**2>.483*(sides**2).sum(axis=1,keepdims=True))
    high[flip]=high[flip,::-1]
    remove[flip]=remove[flip,::-1]
    distance=np.zeros((len(tri),3,3),dtype='f4')
    for j in range(3):
        distance[:,j,j]=high[:,j]
        distance[remove[:,j],:,j]=10.
    geo.attributes.new('网格线','FLOAT_VECTOR','CORNER').data.foreach_set('vector',distance.ravel())
    paint=np.zeros((64,4),'f')
    alloy=np.zeros_like(paint)
    def coat(k,rgb,m=.77,r=.285,l=0.):
        paint[k]=(*rgb,1.)
        alloy[k]=(m,r,l,1.)
    coat(slice(None),(.018,.053,.107),.868,.285)
    coat([1,43],(.047,.097,.165),.77,.294)
    coat([2,3,17,19,42,45,48],(.009,.015,.026),.82,.327)
    coat(4,(.012,.017,.022),.09,.52)
    coat([5,6,41,27],(.264,.309,.336),.961,.248)
    coat(40,(.136,.084,.063),.845,.369)
    coat([7,47,10,49],(.706,.238,.039),.823,.26)
    coat(8,(.197,.019,.012),.672,.365)
    coat(9,(.693,.753,.839),.542,.257)
    coat([18,22,23,24,25,26,30,52],(.137,.202,.279),.77,.213)
    coat(11,(.23,.031,.0015),.937,.196)
    coat([12,13,15,21,50],(.883,.091,.008),.456,.236,.728)
    coat([14,16,20,29,55,56],(.286,.698,1.),.421,.173,.83)
    for title,palette in [('釉色',paint),('工艺',alloy)]:
        geo.attributes.new(title,'FLOAT_COLOR','POINT').data.foreach_set('color',palette[mats].ravel())
    for title,value in [('磨边',t[:,11]/255.),('面镜',mats==11),('遮蔽',t[:,12]/255.),('散热片',(t[:,10]==0)&(points[:,2]<3.6)&np.isin(mats,[0,1,2,18])),('外壳',np.isin(mats,[0,1,8,18,24,25]))]:
        geo.attributes.new(title,'FLOAT','POINT').data.foreach_set('value',value.astype('f4'))
    geo.materials.append(armor)
    ob=attach('危险流浪者 · 用户原始网格',geo)
    print(logPrefix,'顶点',len(points),'三角形',len(tri),flush=True)
    visorLayers(head,norm[mats==11])
    return ob
hero=model()

# 纵深保留深色环境，所有沿漆面滑出的高光都由实体灯具反射生成。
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
aim=(-5,81,4)
softbox('颊部天光反射',(-17.11,79.13,11.1),(.1,83,6),1.771,2.61,245,(.481,.754,1.),-.142)
softbox('远侧额角银边',(2.42,90.83,2.64),(.1,83,6),.78,5.17,459,(.829,.991,1.),-.613)
softbox('擦过脸颊的暖光',(-9,85.4,14.41),(.1,84,6),1.421,4.1,384,(1.,.474,.164),.64)
lamp=softbox('右侧掠过的长条',(-1,90,17),aim,.728,16,2940,(.633,.818,1.))
softbox('天窗',(-2,102,7),aim,12.41,2.14,1015,(.986,.783,.556),.13)
softbox('头盔右边缘',(-13,94,-3),(.1,84,6),.68,8.47,3327,(.343,.611,1.),.66)
softbox('远侧灯',(14,91,2),(.2,83.4,7),.73,13.92,2130,(1.,.883,.694),.36)
softbox('近侧冷光',(-32,84,6),(-16,78,5),2.81,10.47,1605,(.187,.56,1.),.07)
softbox('肋部反光',(-11,69,17),aim,21,1.54,719,(.21,.41,.743),.1)
softbox('肩甲轮廓',(-20,83,-11),(-16,78,4),2.6,18.47,5504,(1.,.523,.227),-.36)
softbox('暗部提亮',(-7,82,23),aim,13.1,9.1,584,(.353,.652,.984),-.25)

exec(compile(Path('映演/近景/棚光.py').read_text(encoding='utf8'),'棚光.py','exec'))
# 左肩轴承的法向和圆心来自前缘环。景深焦点从面罩平滑移到开口，随后沿轴线进入。
apex=vec((-18.381,78.695,7.175))
axis=vec((-.795,-.095,.601)).normalized()
camera=attach('低机位 · 掠肩',bpy.data.cameras.new('变焦微距'))
scene.camera=camera
camera.rotation_mode='QUATERNION'
lens=camera.data
lens.sensor_width=36
lens.clip_start=.01
lens.clip_end=200.
lens.dof.use_dof=True
keys=[
 (-3,-3.86,81.08,14.71,.234,84.389,6.49,3.241,.048,.274),
 (9,-6.961,80.197,15.614,.352,83.976,6.487,3.193,-.031,.249),
 (17,-9.51,79.69,16.847,-.933,83.513,5.741,3.022,-.079,.247),
 (24,-12.157,80.7,17.67,-3.03,83.073,5.342,2.88,-.049,.253),
 (31,-15.175,81.827,15.662,-8.431,80.941,5.5,2.722,-.177,.381),
 (38,-19.663,81.132,14.354,-14.598,78.815,5.939,2.571,-.176,.399),
 (45,-23.223,79.637,11.854,-17.928,78.713,7.144,2.686,-.081,.39),
 (51,*(apex+axis*5.09),*apex,2.685,.01,.657),
 (61,*(apex+axis*2.98),*apex,2.58,.093,1.37),
 (69,*(apex+axis*1.41),*apex,2.499,.049,2.3),
 (76,*(apex+axis*(-1.12)),*(apex-axis*2.74),2.37,-.156,2.7),
 (87,*(apex+axis*(-4.61)),*(apex-axis*6.66),2.195,0.,3.4),
]
for i in range(-2,90):
    v=along(keys,i)
    if i==49:print(logPrefix,'机位',v,flush=True)
    p,look=vec(v[:3]),vec(v[3:6])
    if i>=51:
        p=apex+axis*along([(49,5.677),(51,5.09),(57,3.886),(62,2.844),(67,1.869),(72,.368),(78,-1.972),(86,-4.588),(90,-5.7)],i)[0]
        look=p-axis
    camera.location=p
    camera.rotation_quaternion=camquat(p,look,v[7])
    anim(camera,'location',i);anim(camera,'rotation_quaternion',i)
    lens.lens=v[6]*10.125
    lens.dof.aperture_fstop=v[8]
    visor=vec((-.81,84.25,7.15))
    middle=(p-look).length
    focus=mix(middle,(p-apex).length,e(i,28,35))
    lens.dof.focus_distance=mix((p-visor).length,focus,e(i,15,30))
    for item,key in [(lens,'lens'),(lens.dof,'aperture_fstop'),(lens.dof,'focus_distance')]:anim(item,key,i)
    if i>50:
        lens.dof.focus_distance=along([(50,5.379),(55,4.437),(62,3.13),(68,1.912),(74,1.26),(85,1.042)],i)[0]
        anim(lens.dof,'focus_distance',i)
    change(travel,along([(-2,-.03),(50,-.03),(52,.327),(56,.821),(58,.829),(85,.829)],i)[0],i)
    change(front,along([(-1,-25),(16,-9.8),(23,-1.9),(29,7.9),(36,17.82),(43,28),(69,50)],i)[0],i)
    change(scan,along([(-1,-135),(33,-37),(38,-17),(43,-5.41),(49,-.293),(55,3.83),(62,21.),(69,35.)],i)[0],i)
    change(power,along([(-1,.82),(8,1.534),(22,1.137),(29,1.)],i)[0],i)
    loc=along([(-3,11.1,92.,12.3,.13),(10,-.537,89.3,17.,.146),(23,-17.6,85.7,14.9,-.116),(36,-25,89,12.86,.075),(52,-29.,88.,14.,.112)],i)
    lamp.location=loc[:3]
    lamp.rotation_quaternion=camquat(loc[:3],(-3-11*e(i,15,36),81,5),loc[-1])
    anim(lamp,'location',i);anim(lamp,'rotation_quaternion',i)
    lamp.data.energy=2382.-1480.*e(i,16,36)
    anim(lamp.data,'energy',i)

# 肩部侧逆光在摄影机掠过背鳍时转亮，增强前盖与滚柱之间的分离。
graze=softbox('肩甲内环侧光',(-27,87,18),apex,3.27,11.5,1278,(1.,.883,.712),-.22)
for key,val in [(0,0),(29,8.1),(43,1894),(48,2197),(54,132)]:
    graze.data.energy=val
    anim(graze.data,'energy',key)
exec(compile(Path('映演/开篇/轴内.py').read_text(encoding='utf8'),'轴内.py','exec'))
