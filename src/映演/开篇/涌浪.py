# 为「暴风中的大海」单独拍摄的一组波面。海面和泡沫由物理位置、频谱与曲面压缩率共同驱动。
from pathlib import Path
src=Path('映演/开篇/海面布景.py').read_text(encoding='utf8')
exec(compile(src,'摄影棚','exec'))
logPrefix='[spectralBreaker 从网格到浪尖][scene=01]'
cy.max_bounces=3
cy.glossy_bounces=2
cy.diffuse_bounces=2
cy.transmission_bounces=1
scene.render.motion_blur_shutter=.246
scene.view_settings.exposure=-.29
def absolute(v):return mathop('ABSOLUTE',v)
def div(a,b):return mathop('DIVIDE',a,b)
def square(x):return mul(x,x)
def limit(x,a,b):
    return mathop('MULTIPLY_ADD',x,1./(b-a),-a/(b-a),clip=True)
def pair(a,b):return mathop('MAXIMUM',a,b)
def mulcol(a,b):return blend(1.,a,b,'MULTIPLY')
def intensity(rgb,f):return mulcol(color(rgb),f)
def combine(a,b):return blend(1.,a,b,'ADD')
def out_light(shade):
    item=node('Emission');put(item,0,shade);return item.outputs[0]
def mist(c):
    dist=node('CameraData').outputs['View Distance']
    weight=mathop('POWER',2.71828,mul(-.041,pair(0.,sub(dist,9.))))
    return blend(weight,(.167,.347,.493,1.),c)
def sky_color(v):
    u,h,b=split(v)
    uv=vecop('MULTIPLY',v,(1.7,7.5,1.3))
    n=tex(uv,1.47,7.1,.622)
    m=tex(uv,7.11,5.3,.578)
    cloud=limit(add(n,mul(.333,m)),.453,.954)
    sky=blend(cloud,(.004,.009,.017,1.),(.154,.227,.319,1.))
    warm=div(1.,add(1.,mul(39.,square(add(u,.29)))))
    glow=div(1.,add(1.,mul(73.,square(add(h,.065)))))
    sky=blend(glow,sky,(.076,.154,.213,1.))
    sun=mul(mul(warm,glow),limit(add(n,mul(.29,m)),.396,.752))
    sky=combine(sky,intensity((1.43,1.28,.951),sun))
    sky=blend(limit(absolute(h),.006,.152),(.075,.139,.188,1.),sky)
    # 云中的狭长破口在远处被水汽抹平，背光偏暖，浪谷留在靛蓝色里。
    slit=div(.923,add(1.,add(mul(37.,square(add(u,.38))),mul(142.,square(sub(absolute(h),.078))))))
    sky=combine(sky,intensity((.798,.652,.489),mul(slit,add(.138,cloud))))
    return sky
def shroud():
    global tree,nodes
    tree=scene.world.node_tree
    nodes=tree.nodes
    nodes.clear()
    sky=sky_color(node('TexCoord').outputs['Generated'])
    nodeC=node('Background');put(nodeC,0,sky);put(nodeC,1,1.21)
    root=node('OutputWorld');put(root,'Surface',nodeC.outputs[0])
shroud()
def area(name,eye,w,h,gain,tint):
    lamp=bpy.data.lights.new(name,'AREA')
    lamp.shape='RECTANGLE'
    lamp.size=w;lamp.size_y=h
    lamp.energy=gain
    lamp.color=tint
    ob=attach(name,lamp)
    ob.location=eye;ob.rotation_mode='QUATERNION'
    ob.rotation_quaternion=camquat(eye,(0.,0.,-2.))
    return ob
area('迎面破云的天光',(8.1,6.69,-26.37),8.7,1.12,21900,(.861,.951,1.))
area('浪背的冷光',(-7.92,6.3,-8.7),3.5,3.1,1470,(.384,.691,.924))
area('波峰之上',(-4.7,14.61,7.6),19.46,2.67,778,(.218,.456,.781))
def sea():
    mat=start('海水、泡沫线和波面拓扑')
    position=node('NewGeometry').outputs['Position']
    normal=node('NewGeometry').outputs['Normal']
    x,y,z=split(position)
    uv=attr('静止坐标')['Vector']
    reset=node('SeparateXYZ');put(reset,0,uv)
    a,b,c=reset.outputs
    foam=attr('泡沫')['Fac']
    crest=attr('波心')['Fac']
    j=tex(uv,1.27,4.31,.617)
    s=tex(uv,8.72,3.87,.611)
    m=tex(vecop('MULTIPLY',uv,(1.46,1.,.72)),29.92,3.19,.61)
    chunks=mul(.65,add(sub(j,.5),mul(.71,sub(s,.5))))
    agitation=add(foam,add(mul(.36,sub(m,.48)),chunks))
    churn=tex(vecop('MULTIPLY',uv,(3.2,1.14,6.4)),1.343,5.42,.68)
    lace=node('TexVoronoi',feature='DISTANCE_TO_EDGE');put(lace,'Vector',uv);put(lace,'Scale',12.32)
    strand=limit(lace.outputs[0],.098,.003)
    agitation=add(agitation,add(mul(.877,sub(churn,.536)),mul(.62,sub(s,.467))))
    layer=limit(agitation,.288,.675)
    bubble=mul(layer,add(mul(.297,strand),add(.291,mul(.881,m))))
    # 波峰处透出的水色和细泡白沫在同一个连续材料里变化。
    seafoam=blend(add(mul(.68,m),mul(.29,j)),(.18,.376,.5,1.),(.81,.941,1.,1.))
    tint=blend(limit(y,-1.1,3.42),(.0012,.009,.026,1.),(.003,.046,.077,1.))
    under=blend(bubble,tint,seafoam)
    # 近场的二级微波沿主波面运动，避免反射条纹在世界坐标中滑动。
    height=add(add(mul(.141,s),mul(.038,m)),mul(.451,j))
    ripple=node('Bump')
    put(ripple,'Strength',.76)
    put(ripple,'Distance',.128)
    put(ripple,'Height',height)
    body=node('BsdfPrincipled')
    put(body,'Normal',ripple.outputs[0])
    put(body,'Base Color',under)
    put(body,'Roughness',add(.096,add(mul(.27,bubble),mul(.067,m))))
    put(body,'Metallic',mul(.237,sub(1.,bubble)))
    put(body,'IOR',1.333)
    put(body,'Coat Weight',mul(.86,sub(1.,bubble)))
    put(body,'Coat Roughness',.075)
    hill=mul(pair(0.,sub(1.,bubble)),mul(crest,add(.27,mul(.84,j))))
    ambient=combine(intensity((.003,.081,.142),hill),intensity((.137,.203,.247),bubble))
    put(body,'Emission Color',ambient);put(body,'Emission Strength',1.)
    # 细分线以参数域排布，随海水水平运动一同压缩，逐渐淡出。
    line=mathop('MINIMUM',absolute(mathop('SINE',mul(a,5.35))),absolute(mathop('SINE',mul(c,5.35))))
    facing=absolute(vecop('DOT_PRODUCT',normal,node('NewGeometry').outputs['Incoming']))
    ink=mul(limit(line,.096,.009),add(.25,mul(.75,facing)))
    surface=blend(ink,(.0033,.017,.049,1.),(.196,1.02,2.13,1.))
    cut=node('Value').outputs[0]
    travel=sub(add(x,mul(.651,z)),cut)
    progress=limit(travel,.341,-.614)
    grid=out_light(blend(limit(absolute(travel),.28,.028),surface,(.698,1.891,2.692,1.)))
    optical=node('MixShader')
    put(optical,0,progress);put(optical,1,grid);put(optical,2,body.outputs[0])
    far=limit(node('CameraData').outputs['View Distance'],14.,54.)
    hull=node('MixShader')
    ray=node('NewGeometry').outputs['Incoming']
    horizon=sky_color(vecop('MULTIPLY',ray,(-1.,-1.,-1.)))
    fog=blend(limit(node('CameraData').outputs['View Distance'],44.,83.),(.066,.131,.181,1.),mulcol(horizon,(1.21,1.21,1.21,1.)))
    put(hull,0,far);put(hull,1,optical.outputs[0]);put(hull,2,out_light(fog))
    chain(hull.outputs[0])
    return mat,cut

material,front=sea()
rng=np.random.default_rng(25887)
# 波数空间的复随机幅值只初始化一次；每帧沿深水重力波色散关系推进相位。
N=768
extent=69.5
kx=np.fft.fftfreq(N,d=extent/N)[None,:]*2*np.pi
kz=np.fft.fftfreq(N,d=extent/N)[:,None]*2*np.pi
km=np.maximum(.0001,np.hypot(kx,kz))
heading=(.33*kx+.943*kz)/km
amp=np.exp(-.73*(.62/km)**2-.000778*km**2)*(.117+.883*heading**2)*np.where(heading>0.,1.,.091)/km**4
noise=(rng.normal(size=(N,N))+1j*rng.normal(size=(N,N)))*np.sqrt(amp)
gain=.466/np.std(np.fft.ifft2(noise).real)
wavevectors=np.stack([np.ones_like(km),-1j*kx/km,-1j*kz/km,km])
def ocean(when):
    h=noise*np.exp(-1j*when*np.sqrt(9.81*km))
    return np.fft.ifft2(wavevectors*h).real*gain
def interpolate(field,x,z):
    X=(x*N/extent)%N;Z=(z*N/extent)%N
    a=X.astype(np.int32);b=Z.astype(np.int32)
    dx=X-a;dz=Z-b
    right=(a+1)%N;down=(b+1)%N
    return (field[:,b,a]*(1-dx)+field[:,b,right]*dx)*(1-dz)+(field[:,down,a]*(1-dx)+field[:,down,right]*dx)*dz
def breaker(field,time,x,z):
    h,sx,sz,cr=interpolate(field,x,z)
    phase=z+.327*x+6.31-time*4.52-.446*np.sin(x*.721+time*.52)
    bend=phase/2.94
    strength=np.exp(-((x+.83)/17.05)**2)*(.887+.148*np.cos(x*.61-time*.33))
    peak=np.exp(-bend*bend)
    crest=strength*peak
    wave=3.821*crest-1.42*np.exp(-((bend-1.47)/.91)**2)*strength
    # 限制波面水平位移使波峰陡峭，前缘向镜头倾斜。
    X=x+sx*.782+.48*crest
    Z=z+sz*.973+3.28*crest-.75*strength*np.sin(phase*.93)*peak
    Y=h*1.127+wave+.087*np.sin(x*.939+z*4.77-time*4.06)+.0198*np.sin(x*8.3+z*6.05-time*6.78)
    aeration=np.maximum(.0,.551*(cr-.397))+np.clip(1.-np.abs(bend+.074)*2.713,0.,1.)*(.537+.598*strength)
    return X,Y,Z,aeration,crest

def basegrid(name,nv,index,m):
    face=index.shape[1]
    mesh=bpy.data.meshes.new(name)
    mesh.vertices.add(nv)
    mesh.loops.add(index.size)
    mesh.loops.foreach_set('vertex_index',np.asarray(index,dtype='i').ravel())
    mesh.polygons.add(len(index))
    mesh.polygons.foreach_set('loop_start',np.arange(0,index.size,face,dtype='i4'))
    mesh.polygons.foreach_set('use_smooth',np.ones(len(index),dtype='?'))
    mesh.materials.append(m)
    mesh.update()
    return attach(name,mesh).data
rx,rz=(901,713) if width>1800 else (577,427)
a=np.linspace(-1.,1.,rx)
b=np.linspace(-1.,1.,rz)
x,z=np.meshgrid(22.*a+51.*a**7,18.*b+67.*np.minimum(b,0.)**5)
j=np.arange(x.size,dtype='i').reshape(x.shape)[:-1,:-1].ravel()
grid=basegrid('风压下的海面',x.size,np.stack((j,j+rx,j+rx+1,j+1),axis=1),material)
for title,domain in [('泡沫','FLOAT'),('波心','FLOAT'),('静止坐标','FLOAT_VECTOR')]:
    grid.attributes.new(title,domain,'POINT')
def heightmap(field,t):
    X,Y,Z,F,C=breaker(field,t,x,z)
    grid.vertices.foreach_set('co',np.asarray(np.stack([X,Y,Z],axis=2),'f').ravel())
    grid.attributes['静止坐标'].data.foreach_set('vector',np.asarray(np.stack((x-.164*t,Y*.113,z-.83*t),axis=2),'f').ravel())
    grid.attributes['泡沫'].data.foreach_set('value',np.asarray(F,'f').ravel())
    grid.attributes['波心'].data.foreach_set('value',np.asarray(C,'f').ravel())
    grid.update()
# 浪尖气溶胶。水花脱离时保留流体分速度，随后受横风和重力影响。
count=132710
angle=rng.uniform(0,2*pi,count)
birthX=rng.uniform(-16.,16.,count)
life=rng.uniform(.32,1.02,count)
clock=rng.uniform(0.,1.,count)
vel=rng.gamma(1.71,1.,count)
speedX=2.07+.879*vel+rng.normal(0.,1.,count)
speedY=.86+vel*.584
speedZ=.476+vel*.591
radius=np.clip(rng.gamma(1.04,.00382,count),.00085,.0162)
omega=rng.normal(.0,.32,count)
origins={}
# 每粒水微滴建模为低多边形球，方向和尺寸独立。近镜头处用焦外扩散代替硬边。
def sprayMat():
    m=start('背光海沫')
    facing=absolute(vecop('DOT_PRODUCT',node('NewGeometry').outputs['Normal'],node('NewGeometry').outputs['Incoming']))
    base=blend(mul(facing,facing),(.747,1.035,1.253,1.),(.037,.077,.164,1.))
    glint=attr('透亮')['Fac']
    glow=mulcol(base,add(.36,mul(glint,1.32)))
    reflect=node('BsdfPrincipled')
    put(reflect,'Base Color',(.076,.138,.26,1.))
    put(reflect,'Roughness',.147)
    put(reflect,'Metallic',.432)
    put(reflect,'Emission Color',glow)
    put(reflect,'Emission Strength',.87)
    chain(reflect.outputs[0])
    return m
phi=(1.+math.sqrt(5.))/2
ico=np.asarray([(-1,phi,0),(1,phi,0),(-1,-phi,0),(1,-phi,0),(0,-1,phi),(0,1,phi),(0,-1,-phi),(0,1,-phi),(phi,0,-1),(phi,0,1),(-phi,0,-1),(-phi,0,1)],dtype='f')/math.sqrt(1+phi*phi)
ii=np.asarray([[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]],dtype='i')
spray=basegrid('被风吹出的飞沫',count*12,(ii[None,:,:]+np.arange(count,dtype='i')[:,None,None]*12).reshape(-1,3),sprayMat())
spray.attributes.new('透亮','FLOAT','POINT').data.foreach_set('value',np.repeat(rng.uniform(.04,1.,count),12).astype('f'))
def whitewater(field,t,i):
    age=(clock+t/life)%1.*life
    u=birthX
    tb=t-age
    z=4.52*tb-.327*u-6.31+.446*np.sin(u*.721+tb*.52)+omega
    # 使用真实的出生位置，减少大风下粒子跟随相邻波形漂移的现象。
    shot=np.floor(tb*10.).astype(int)
    rem=tb*10.-shot
    base=np.empty((count,3),'f')
    for birth in np.unique(shot):
        mask=shot==birth
        for k in [birth,birth+1]:
            if k not in origins:origins[k]=ocean(k/10.).astype('f')
        p=breaker(origins[birth],tb[mask],u[mask],z[mask])
        q=breaker(origins[birth+1],tb[mask],u[mask],z[mask])
        base[mask]=np.stack([p[j]+rem[mask]*(q[j]-p[j]) for j in range(3)],axis=1)
    for k in list(origins):
        if k<min(shot)-3:del origins[k]
    X,Y,Z=base.T
    X+=age*(speedX+1.32*age)
    Y+=speedY*age-4.905*age*age+.04
    Z+=age*(speedZ+3.81)
    opacity=np.clip(.19+(X+.651*Z-front.default_value)*(-.93),0.,1.)*np.clip((t-.41)*3.473,0.,1.)*np.minimum(1.,age*21.)*np.clip((1.-age/life)*2.3,0.,1.)
    center=np.stack([X,Y,Z],axis=1)
    dist=np.linalg.norm(center-np.asarray(cam.location)[None,:],axis=1)
    radius_here=np.minimum(radius,dist*.00153)
    dots=center[:,None,:]+ico[None,:,:]*(opacity*radius_here)[:,None,None]
    dots[:,:,0]+=(speedX*.092*radius_here*opacity)[:,None]*ico[None,:,0]
    spray.vertices.foreach_set('co',dots.astype('f').ravel())
    spray.update()
lens=bpy.data.cameras.new('贴浪飞行')
lens.clip_start=.026;lens.clip_end=600;lens.sensor_width=36
cam=attach('虚拟海上机位',lens);cam.rotation_mode='QUATERNION'
scene.camera=cam
keys=[(-2,-4.74,8.094,18.57,-.319,.187,-6.31,28.5,-.069),
 (10,-3.617,6.64,16.82,-.34,1.38,-3.035,29.2,-.044),
 (21,-.736,3.611,14.3,.241,2.25,-1.08,29.6,.036),
 (34,1.833,2.78,11.17,.41,2.63,1.63,27.71,.059),
 (46,3.518,3.604,9.708,.326,3.368,3.791,25.61,-.063),
 (58,4.863,4.227,7.86,2.685,3.94,4.84,22.74,-.173)]
for i in range(-2,60):
    v=along(keys,i)
    cam.location=v[:3]
    cam.rotation_quaternion=camquat(v[:3],v[3:6],v[7])
    lens.lens=v[6]
    lens.dof.use_dof=True
    lens.dof.aperture_fstop=.324
    lens.dof.focus_distance=along([(-2,20.),(12,15.),(24,12.4),(34,8.5),(42,5.61),(49,4.661),(57,5.21)],i)[0]
    anim(lens.dof,'focus_distance',i)
    anim(cam,'location',i);anim(cam,'rotation_quaternion',i);anim(lens,'lens',i)
    change(front,along([(-2,-95.),(4,-30.),(10,-14.63),(14,-7.62),(18,-2.21),(21,2.148),(25,7.94),(28,14.38),(34,54.),(59,97.)],i)[0],i)
for i in frames:
    out=directory/('%04d.png'%i)
    scene.frame_set(i)
    start_time=time.perf_counter()
    when=i/24.
    field=ocean(when)
    heightmap(field,when)
    whitewater(field,when,i)
    scene.render.filepath=str(out)
    bpy.ops.render.render(write_still=True)
    print(logPrefix,'输出',out.name,'耗时 %.2f 秒'%(time.perf_counter()-start_time),flush=True)
