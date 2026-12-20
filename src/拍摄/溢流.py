# 表面小水滴贴合钢板。水舌经过时被带走，不在大水面下残留。
def sessile():
    rng=np.random.default_rng(71367)
    fixed=[]
    randomlist=[]
    for i in range(1830):
        x=rng.uniform(-5.42,5.72)
        y=rng.uniform(-2.82,4.46)
        d=math.hypot(x,y)
        r=rng.uniform(.008,.017)+.084*math.exp(-.00387*i)*rng.uniform(.21,1.)
        a=math.atan2(y,x)
        if d<=shore(54,a)+.097+r or x>4.14 or x<-3.52:continue
        if any(math.hypot(x-u,y-v)<r+p+.016 for u,v,p in randomlist if abs(x-u)<.213):continue
        randomlist.append((x,y,r))
        fixed.append([x,y,d,a,r,rng.uniform(.73,.981),rng.uniform(.39,.894),rng.uniform(-.19,.19),rng.uniform(.0,2.*pi)])
    n1,n2=22,11
    # 为不同球冠分别建索引，表面在基底以下收口。
    data=bpy.data.meshes.new('钢板上凝聚的露珠')
    obj=attach('钢板上凝聚的露珠',data)
    data.materials.append(water)
    v=len(fixed)*n1*n2
    data.vertices.add(v)
    p=np.arange(v,dtype=np.int32).reshape(len(fixed),n2,n1)[:,:-1,:]
    p1=np.roll(p,-1,axis=2)
    f=np.stack((p,p+n1,p1+n1,p1),axis=-1).ravel()
    data.loops.add(len(f));data.loops.foreach_set('vertex_index',f)
    data.polygons.add(len(f)//4)
    data.polygons.foreach_set('loop_start',np.arange(0,len(f),4,dtype=np.int32))
    data.polygons.foreach_set('use_smooth',np.ones(len(f)//4,dtype=bool))
    data.update(calc_edges=True)
    x,y,d,a,r,b,h,twist,phase=np.array(fixed).T[:,:,None,None]
    lat=np.linspace(.001,pi*.5,n2)[None,:,None]
    s=np.arange(n1)[None,None,:]*twopi/n1
    def update(k):
        q=ramp(d-shore(k,a),-r*.53,r*1.167)
        p=np.sin(lat)*(1+np.cos(s*3+phase)*.0402+np.sin(6*s+phase)*.017)
        x1=x+np.cos(s)*p*r+np.sin(s)*r*twist*np.sin(lat)-(1.-q)*.417*r
        y1=y+np.sin(s)*p*b*r
        z1=r*h*np.cos(lat)*q-.109-.113*(1.-q)**2
        fillRing(obj,x1,y1,z1)
    return update
catchDrops=sessile()
# 低处的刻线在水膜下发生折射。光带越过试片，形成与下一镜工作灯相同大小的倒像。
railmat=armor('钢板接缝',(.058,.081,.121),.312,.924,'gun',.823,.09)
carrier=baseMetal('金属压纹',(.19,.22,.253),.234)
rivetMat=baseMetal('氧化镀层',(.013,.023,.037),.331)
for x in [-3.63,4.27]:
    block(railmat,x,0.,-.122,.074,12.,.041,.013)
    block(carrier,x+.028,0.,-.098,.011,12,.014,.005)
    block(rivetMat,x-.025,0.,-.101,.021,12,.015,.006)
    for j in range(-4,4):
        disk(rivetMat,x+.139,j*1.31+.312,-.107,.085,.024,.006,48)
        disk(railmat,x+.139,j*1.31+.312,-.088,.067,.024,.011,48)
        disk(rivetMat,x+.139,j*1.31+.312,-.074,.028,.009,.004,6)
# 入射卡远离视锥，只有经过反射或折射的光线可见。
whitehot=hot('下一镜灯芯',(.934,.979,1.),72.83)
whitehot.cycles.emission_sampling='NONE'
projector=disk(whitehot,0,0,0,.438,.015,.004,132)
projector.rotation_mode='QUATERNION'
projector.visible_camera=False
projector.visible_diffuse=False
projector.visible_shadow=False
def projection(f):
    az,alt,d,wid,x,y,z,fnum,pull,tilt=along(cameraKeys,float(f))
    theta=az+(1.-e(f,125.,168.))*.571-.009
    angle=alt-.0014+.124*(1-e(f,123.,167.))
    m=vec((-sin(theta)*cos(angle),cos(theta)*cos(angle),sin(angle)))
    aim=vec((x,y,z))
    projector.location=aim+m*5.7
    projector.rotation_quaternion=look(projector.location,aim)
    projScale=e(f,129.,154.)*.985+.001
    projector.scale=(projScale,.944*projScale,projScale)
    projector.hide_render=f<122.
