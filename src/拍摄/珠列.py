# 顺着水冠计算初速度。大滴先在液缘上收颈，细雾后脱离，回落采用统一重力。
g0=2.984
def edgeAt(t,a):
    amp,on,H,R,T,L=cap(t)
    j=a/twopi*N
    ix=int(math.floor(j));s=j-ix
    def sample(arr):return float(mix(arr[ix%N],arr[(ix+1)%N],s))
    r=sample(T)
    h=sample(H)+.003*on+sample(L)*.88
    return np.array([r*math.cos(a),r*math.sin(a),h])
def makeSources():
    rng=np.random.default_rng(23157)
    launches=[]
    for j,(a,span,p,flare,t,w) in enumerate(cones):
        # 每一条尖端的水珠都从曲面上采样出发，不在空中随机出现。
        for i in range(rng.integers(6,13)):
            big=i==0
            at=t if big else max(.118,t+rng.uniform(-.22,.118))
            b=a+w*math.sin(at*1.68)+(.0 if big else rng.normal(0,.068))
            origin=edgeAt(at,b)
            angle=b+(0. if big else rng.normal(0,.147))
            speed=rng.uniform(.486,.947) if big else rng.uniform(.562,1.581)
            up=rng.uniform(.796,1.55) if big else rng.uniform(.28,1.677)
            r=rng.uniform(.018,.038) if big else (.0028+rng.random()**3.2*.0155)
            launches.append((at,origin,angle,speed,up,r,rng.random()*2*pi,big))
    for j in range(91):
        b=twopi*rng.random();at=rng.uniform(.192,.79)
        origin=edgeAt(at,b)
        angle=b+rng.normal(0,.259)
        r=.0018+rng.random()**3*.0107
        launches.append((at,origin,angle,rng.uniform(.932,2.325),rng.uniform(.251,1.376),r,rng.random()*2*pi,False))
    return launches
total=makeSources()

# 用每一颗主水滴的抛物线落点产生毛细波。将波纹写入水膜，灯影直接受波面法线影响。
def landingSites():
    marks=[]
    for t0,origin,az,v,vz,r,phase,main in total:
        if not main:continue
        dt=(vz+math.sqrt(vz*vz+2*g0*origin[2]))/g0
        x=origin[0]+v*math.cos(az)*dt
        y=origin[1]+v*math.sin(az)*dt
        marks.append((t0+dt,x,y,r))
    return marks
landings=landingSites()
def addCapillaryRings(x,y,z,f):
    t=(f-strike)/24.
    if t<1.37 or t>2.93:return
    # 环心取自当帧大水珠的位置，只改落点附近的一圈顶点，避免远端纹理移动。
    i=ninner+119
    for arrival,px,py,r in landings:
        age=t-arrival
        if age<-.015 or age>.611:continue
        support=.17+.609*max(.0,age)
        angular=np.abs(ang(axis-math.atan2(py,px)))<math.asin(min(.9,support/math.hypot(px,py)))+.01
        dx=x[i:,angular]-px;dy=y[i:,angular]-py
        d=np.sqrt(dx*dx+dy*dy+.00001)
        v=d-.567*max(0.,age)
        wave=(.0037*np.sin(73.*v/(1.+.451*age)+.817)*np.exp(-np.square(v/(.058+.117*age)))*math.exp(-age*3.29))
        pit=-.0087*np.exp(-np.square(d/.047))*pulse(age,-.012,.026,.043,.12)
        fade=pulse(age,-.015,.041,.341,.607)
        delta=(wave*fade*ramp(d,.0,.018)+pit)*(r/.031)**1.28
        delta*=ramp(np.arange(len(d))[:,None],0.,9.)*(1.-ramp(d,support-.073,support))
        z[i:,angular]+=delta
# 固定网格拓扑，随轨迹拉伸。所有珠面的法线均从球顶沿着子午线向外。
def cloud(items,cols,rows,name):
    n=len(items)
    mesh=bpy.data.meshes.new(name)
    obj=attach(name,mesh)
    mesh.vertices.add(n*cols*rows)
    grid=np.arange(n*cols*rows,dtype=np.int32).reshape((n,rows,cols))[:,:-1,:]
    a=grid.ravel();b=np.roll(grid,-1,axis=2).ravel()
    corners=np.stack((a,a+cols,b+cols,b),axis=-1).ravel()
    mesh.loops.add(len(corners))
    mesh.loops.foreach_set('vertex_index',corners)
    mesh.polygons.add(len(a))
    mesh.polygons.foreach_set('loop_start',np.arange(0,len(corners),4,dtype=np.int32))
    mesh.polygons.foreach_set('use_smooth',np.ones(len(a),dtype=bool))
    mesh.materials.append(water)
    mesh.update(calc_edges=True)
    u=np.linspace(.0007,pi-.0007,rows)[None,:,None]
    v=np.linspace(0.,twopi,cols,endpoint=False)[None,None,:]
    w=np.array([t[6] for t in items])[:,None,None]
    kit=np.sin(u)*np.cos(v)
    alt=np.sin(u)*np.sin(v)
    h=np.cos(u)
    q=np.asarray([[i[0],i[1][0],i[1][1],i[1][2],i[2],i[3],i[4],i[5],i[6]] for i in items]).T
    at,sx,sy,sz,b,speed,up,radius,sigma=q[:,:,None,None]
    vx=speed*np.cos(b);vy=speed*np.sin(b)
    def timer(f):
        t=(f-strike)/24.-at
        age=np.maximum(0.,t)
        y=sz+age*(up-g0*age*.5)
        # 为最小水珠限制亮点寿命，避免低于一个像素时闪烁。
        r=radius*ramp(t,-.016,.051)*ramp(y,-.021,.048)
        r=np.maximum(.0000001,r)
        lift=np.maximum(0.,ramp(age,0.,.068)-ramp(age,.082,.239))
        k=(.039+.04*radius/.036)*np.cos(sigma+23*age)*np.exp(-age*.932)
        l=1.+lift*.421+k
        c=.296*lift*radius*(1.-h*h)
        d=r/np.sqrt(l)*(1.+.023*np.cos(3*v+sigma)*np.sin(u*3.+sigma+t*11.))
        dz=h*l*r
        theta=np.arctan2(speed,up-g0*age)
        shift=dz*np.sin(theta)+d*kit*np.cos(theta)+c
        x=sx+vx*age+shift*np.cos(b)-d*alt*np.sin(b)
        yy=sy+vy*age+shift*np.sin(b)+d*alt*np.cos(b)
        z=np.where(r<.00001,-3.,y)+dz*np.cos(theta)-d*kit*np.sin(theta)
        obj.hide_render=not np.any(r>.00001)
        if not obj.hide_render:fillRing(obj,x,yy,z)
    return timer
timesheets=[cloud([j for j in total if j[-1]],36,28,'十六束脱离的主液珠'),cloud([j for j in total if not j[-1]],14,10,'随风扩散的雾滴')]
def splinters(f):
    for fn in timesheets:fn(f)
