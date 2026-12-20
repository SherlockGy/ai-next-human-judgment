# 薄层撞击的连续径向剖面。内凹面、内壁、卷起的液缘、外壁和向外传播的余波共用顶点。
import numpy as np
import functools
twopi=2*pi
strike=46.
def a01(x):return np.clip(x,0.,1.)
def ramp(x,a,b):
    t=a01((x-a)/(b-a))
    return t*t*(3.-2*t)
def pulse(t,a,b,c,d):return e(t,a,b)*(1.-e(t,c,d))
def ang(a):return np.arctan2(np.sin(a),np.cos(a))
def ringMesh(name,n,m,mat,loop=False):
    mesh=bpy.data.meshes.new(name)
    verts=n*m
    faceCount=(m-1)*n
    mesh.vertices.add(verts)
    data=np.arange(n*(m-1),dtype=np.int32)
    nxt=data+1
    nxt[n-1::n]-=n
    faces=np.stack([data,data+n,nxt+n,nxt],axis=-1).ravel()
    mesh.loops.add(len(faces))
    mesh.loops.foreach_set('vertex_index',faces)
    mesh.polygons.add(faceCount)
    mesh.polygons.foreach_set('loop_start',np.arange(0,len(faces),4,dtype=np.int32))
    mesh.polygons.foreach_set('use_smooth',np.ones(faceCount,dtype=bool))
    mesh.materials.append(mat)
    mesh.update(calc_edges=True)
    return attach(name,mesh)
def fillRing(obj,x,y,z):
    pos=np.stack(np.broadcast_arrays(x,y,z),axis=-1).astype(np.float32)
    obj.data.vertices.foreach_set('co',pos.ravel())
    obj.data.update()
def spline(P,steps=4):
    # 以环状控制点插值，避免折射轮廓出现直线段。
    a=np.stack(np.broadcast_arrays(*P),axis=0)
    u=np.arange(steps,dtype='f8').reshape((1,-1,1))/steps
    p=np.concatenate([2*a[:1]-a[1:2],a,2*a[-1:]-a[-2:-1]])
    b,c,d,f=[p[j:len(a)+j-1,None,:] for j in range(4)]
    return np.concatenate([(.5*((2*c)+u*(d-b+u*((2*b-5*c+4*d-f)+u*(-b+3*c-3*d+f))))).reshape(-1,a.shape[1]),a[-1:]],axis=0)
rng=np.random.default_rng(5307)
# 各条细丝的高度、颈缩时间和初速度相关，顶端断开后再进入抛物运动。
cones=[]
for j in range(16):
    a=(j+.463+rng.uniform(-.227,.218))*twopi/16
    peak=rng.uniform(.138,.379)
    t=rng.uniform(.423,.992)
    cones.append((a,rng.uniform(.052,.106),peak,rng.uniform(.37,.87),t,rng.uniform(-.046,.065)))
# 前景留出不等宽的两个低谷，使观众能看到内壁和水柱。
N=1152 if width>2100 else 672
ninner=98
nouter=246
nedge=204 if width>2000 else 163
axis=np.arange(N,dtype='f8')*twopi/N
cs=np.cos(axis);sn=np.sin(axis)
ones=np.ones_like(axis)
def cap(t):
    u=max(.0,t)
    amp=math.sin(pi*clamp((u/1.793)**.766))**1.19
    activation=pulse(u,0.,.173,1.443,1.864)
    base=.218+.504*math.sqrt(u+.004)+.064*e(u,.43,.848)-.257*e(u,1.061,1.912)
    base=min(base,1.016)
    H=amp*(.411+.068*np.sin(3*axis+.28+u)+.054*np.sin(6*axis+1.83-.78*u)+.03*np.cos(10*axis-u)+.016*np.cos(19*axis+.53*np.sin(9*axis)+u*3))
    baseRadius=base+amp*(.029*np.sin(3*axis+.971)+.017*np.sin(7*axis-.384+u)+.007*np.sin(23*axis+u))
    curl=.132+.059*np.cos(axis*4+u+.9)+.037*np.sin(axis*9+u*2.2)+.014*np.sin(axis*18)+.008*np.cos(axis*32-3.*u)
    tip=ones*.015
    jets=0*ones
    fingers=0*ones
    bends=0*ones
    for j,(a,st,peak,flare,release,turn) in enumerate(cones):
        phi=ang(axis-a-turn*math.sin(u*1.68))
        shape=np.exp(-.5*(phi/(st*1.47))**2)
        jet=np.exp(-.5*(phi/(st*.307))**2)
        neck=pulse(u,release-.461,release,release+.001,release+.396)
        fingers+=shape*peak*(.424+.212*neck)
        jets+=jet*peak*(.096+.308*neck)
        bends+=shape*peak*flare+jet*neck*.0272
        tip+=(shape*.005+jet*(.006+.013*neck))
    H=np.maximum(0.,H+amp*(fingers+jets))
    # 液缘周长增长时变细，碰撞后的回流在唇边积成较厚水珠。
    tip=(tip+.0019*np.sin(29*axis+u*3.8)+.0014*np.sin(53*axis+1.17))*activation*(.68+.338*e(u,.831,1.4))
    flare=amp*(curl+bends*.835+.117*H)
    radius=baseRadius+flare
    return amp,activation,H,baseRadius,radius,tip
def bed(u,r,a,outer):
    # 压力波随距离衰减，外层短波先行，中心向内回流形成空腔。
    t=max(0.,u)
    start=e(t,0.,.159)
    rt=r*(1.+.012*np.sin(a*5.+.113)+.008*np.sin(a*9.+1.41))
    v=rt-.25-.943*t
    wave=np.sin(24.*v/(.825+.31*t)+.389)*np.exp(-((v+.053)/(.193+.334*t))**2)
    wave+=.29*np.sin(42.*v/(.92+.13*t)-.354)*np.exp(-((v-.033)/(.161+.314*t))**2)
    v=rt-.61-1.08*(t-1.34)
    w2=np.sin(v*17.-t*.82)*np.exp(-(v/.546)**2)
    strength=(start*.021*math.exp(-.486*t))
    h=wave*strength+.018*w2*pulse(t,1.24,1.8,2.23,3.45)
    cavity=-.079*pulse(t,0.,.33,.86,1.534)
    if not outer:
        h=h*ramp(r,.18,.44)*.406+cavity*np.exp(-np.power(r/.568,4))
        h+=.033*pulse(t,1.09,1.44,1.689,2.47)*np.exp(-(r/.32)**2)
        h+=.014*math.sin(18*t)*pulse(t,2.32,2.75,3.,3.91)*np.exp(-(r/.61)**2)
    # 雨滴尚未接触时，波纹不能从撞击点提前发出。
    x=r*np.cos(a);y=r*np.sin(a)
    ambient=.00072*np.sin(9*x+1.3*np.sin(4*y)+1.67*u)+.00031*np.sin(12*y+21*x+1.87*u)+.00019*np.sin(26*y-41*x+.21*np.sin(39*y)+.64*u)
    return h+ambient+start*(.0012*np.sin(13*r+3.72*np.sin(7*a)+3.16*t)+.00079*np.sin(26.*r+1.23*np.sin(21*a)+t*2.862))*ramp(r,.278,.881)
def poolData(f):
    u=(f-strike)/24.
    amp,on,H,R,T,L=cap(u)
    # 电影时间在撞击前后减速。水平向外的速度随时间下降。
    w=.164+.031*amp
    inner=R-w;outer=R+w
    r0=np.linspace(.000001,1,ninner)[:,None]*inner
    z0=bed(u,r0,axis,False)
    r1=outer+np.linspace(0.,1.,nouter)[:,None]*(1.944-outer)
    z1=bed(u,r1,axis,True)
    h0=z0[-1];h1=z1[0]
    top=H+.003*on
    # 收拢时唇边厚度随剩余水柱下降，限制回卷处的切向反折和自相交。
    L=np.minimum(L,top*.073)
    # 接触初期水珠压扁，回弹后同一网格长出细颈水柱，顶端在分离时收拢。
    spread=pulse(u,0.,.068,.118,.331)
    jet=pulse(u,.962,1.756,1.831,2.528)
    pinch=pulse(u,1.66,1.921,1.968,2.236)
    bulb=pulse(u,1.238,1.57,1.824,1.969)
    h=.542*jet+.047*math.sin(u*12.1)*jet
    jetR=.942+.13*math.cos(u*12.72)
    az=ones*0
    if jet>0:
        wob=.011*np.sin(4*axis+u*6.3)+.004*np.sin(9*axis-u*3.74)
        k=np.linspace(0.,1.,ninner)[:,None]
        rawx=[0.,.048,.086,.102,.094,.073,.061,.067,.08,.102,.14,.19,.25,.32,.4,.49,.57]
        rawz=[1.02,.999,.951,.864,.77,.685,.585,.492,.392,.297,.213,.131,.073,.035,.016,.005,.0]
        # 颈部凹进，顶部液珠从细颈分离。
        for j in range(1,8):
            rawx[j]*=1-.76*pinch*(1-j/9.)
        rawx[0]=.00002
        rawx[-1]=float(np.min(inner))*.971
        rawx[-2]=min(rawx[-1]-.029,.486)
        rawx[-3]=min(rawx[-2]-.043,.401)
        radius=np.interp(k,np.linspace(0,1,len(rawx)),rawx)
        height=np.interp(k,np.linspace(0,1,len(rawz)),rawz)
        # 轴向使用三次插值，压低条带状反射。
        def curve(controls):
            u=spline([np.array([x]) for x in controls],8).ravel()
            return np.interp(k,np.linspace(0.,1.,len(u)),u)
        radius=curve(rawx);height=curve(rawz)
        rampJet=pulse(u,.922,1.242,2.123,2.531)
        rf=radius*(1.+(jetR-1.)*height+height*wob)
        rf+=(inner-rawx[-1])*k**8
        r0=(1.-rampJet)*r0+rampJet*rf
        z0=bed(u,r0,axis,False)+h*height*(1+.015*np.sin(5.*axis+u)*ramp(r0,.02,.17))
        h0=z0[-1]
    # 从内侧到外侧沿子午线移动。液缘为圆截面，外壁曲率独立于内壁。
    W=T-R
    # 在薄壁上加入随时间上移的浅波纹，不把噪声烘在镜头上。
    ripple=amp*(.0058*np.sin(17*axis+u*2.8)+.0043*np.cos(23*axis-1.4*u)+.0014*np.sin(41*axis+.34))
    foot=(h0+h1)*.5
    pR=[inner, R-.115, R-.071, R-.041, R-.023+W*.022, R-.016+W*.061+ripple, R-.012+W*.171+ripple*.92, R-.011+W*.34+ripple, R-.011+W*.59+ripple*.61, R-.01+W*.796, T-L*.78-.022*amp, T-L*.911, T-L, T-.866*L,T-.5*L,T,T+.5*L,T+.866*L,T+L,T+.948*L,T+.82*L-.012*amp,R+.009+W*.793,R+.009+W*.59+ripple*.61,R+.011+W*.34+ripple, R+.014+W*.171+ripple*.92, R+.018+W*.061+ripple,R+.025+W*.022,R+.045,R+.071,R+.114,outer]
    pH=[h0,h0*.862+.009*top,h0*.691+.036*top,h0*.451+.091*top,h0*.234+.156*top,h0*.061+.251*top,.391*top,.557*top,.733*top,.853*top,.921*top,top-L*.473,top,top+.5*L,top+.866*L,top+L,top+.866*L,top+.5*L,top,top-.43*L,.947*top,.861*top,.739*top,.561*top,.386*top,h1*.061+.248*top,h1*.243+.159*top,h1*.465+.083*top,h1*.686+.038*top,h1*.871+.0081*top,h1]
    pR=np.stack(pR);pH=np.stack(pH)
    # 中段薄膜被外翻的液缘向前拖曳，沿流向抬起两层错开的毛细波。内外壁同时偏移。
    phase=(pH-foot)/np.maximum(.003,top-foot)
    brush=np.square(np.sin(np.clip(phase,0,1)*pi))**.428
    err=.0064*np.sin(phase*7.9+5*axis+np.sin(9*axis)-u*7.76)+.0048*np.sin(phase*12.1-13*axis+np.cos(11*axis+u*2.65)-u*5.4)+.0031*np.sin(39*axis+7.43*phase+np.sin(21*axis)-4.89*u)
    pR+=amp*brush*err
    pH+=amp*brush*(.00482*np.sin(27.*axis+8.617*phase+u*3.859)+.0056*np.cos(12*axis-5.216*phase+u*5.31))
    # 顶部附近保持轻微的表面张力振荡，在受光时改变卷边高光。
    pR+=amp*(.00298*np.cos(53.*axis+13.1*u+3*phase)+.0013*np.sin(86*axis-9.53*u+2.*phase))*ramp(phase,.33,.987)
    # 在没有立起薄壁的时候，原位置仍保留连续的平面和余波。
    step=np.linspace(0.,1.,len(pR))[:,None]
    flat=inner+2.*w*step
    pR=flat+(pR-flat)*on
    world=bed(u,flat,axis,True)
    world+=(h0-world[0])*(1-step)**3
    pH=world*(1-on)+pH*on
    rm=spline(pR,4)[1:-1]
    zm=spline(pH,4)[1:-1]
    # 远端水膜在钢板纹理上收边，右手边保留一条倾斜的浅刻槽。
    rim=shore(f,axis)
    t=np.linspace(0.,1.,nedge+1)[1:,None]
    edgeR=1.944+(rim-1.944)*(1.-(1.-t)**1.36)
    gap=rim-edgeR
    head=e(f,105.,146.)*np.exp(-.5*(ang(axis+.1)/.271)**2)
    # 水边不是整层等速移动。前缘在沟槽附近抬高，中间留下一层薄水。
    bend=.0215*np.exp(-np.square((gap-.101)/.134))
    curl=head*(bend-.011*np.exp(-np.square((gap-.332)/.162)))
    tiny=(.00127*np.cos(axis*84+u)+.00057*np.sin(139*axis+u*1.631))*np.exp(-gap*5.216)
    zn=bed(u,edgeR,axis,True)*(1-ramp(t,.11,.87))
    edgeZ=zn+(.0063*np.sin(17*axis+6.19*u)*np.exp(-gap*15)+tiny+curl)*ramp(t,.101,.601)-.134*np.exp(-gap/.069)
    edgeZ-=.016*ramp(t,.21,.64)
    # 较薄的平坦部位逐渐平复，最后可以在水中看清整盏工作灯。
    calm=e(f,146.,166.)*ramp(gap,.11,.34)
    stage=-.016+.00011*np.sin(edgeR*14+4*axis+2*u)
    edgeZ=edgeZ+(stage-edgeZ)*calm*ramp(t,.022,.282)
    rr=np.concatenate([r0,rm,r1,edgeR])
    zz=np.concatenate([z0,zm,z1,edgeZ])
    # 再入水滴拉出二次同心波，从回落位置单独向外传播。
    dx2=rr*cs-.196;dy2=rr*sn-.019
    dt=u-2.929
    if dt>-.06:
        rippleDistance=np.sqrt(dx2*dx2+dy2*dy2)
        v=rippleDistance-1.016*dt
        w2=np.sin(24.2*v/(1+.3*dt)+1.217)*np.exp(-np.power(v/(.133+.257*dt),2))
        zz+=.026*w2*pulse(dt,-.048,.117,.317,1.84)-.044*pulse(dt,-.048,.062,.145,.346)*np.exp(-np.power(rippleDistance/.117,2))
    # 细小轴倾随惯性偏移。冲击点、反弹和水池只建一张连续曲面。
    dx=.057*ramp(zz,.009,.672)*jet*(1.-ramp(rr,.174,.523))
    return rr*cs+dx,rr*sn,zz
def shore(f,a):
    # 撞击带来的压力与重力排水共同推动水舌。相邻液缘速度不同，避免整片平移。
    theta=ang(a+.104)
    w=np.exp(-.5*np.square(theta/.591))
    base=2.621+.193*np.cos(3*a+.023)+.116*np.sin(6*a+.814)+.064*np.cos(13*a+.811)+.024*np.sin(29*a+1.72)
    phase=f/24.
    advance=e(f,97.,185.)
    head=np.exp(-.5*np.square((theta+.029*math.sin(phase*3.1))/.193))
    wet=.04*np.sin(17.*a+phase*.91)+.031*np.cos(44*a+phase*1.4)+.018*np.cos(87*a+1.35*phase)+.006*np.sin(153*a+3*phase)
    return np.maximum(2.062,base-w*.429)+(.161*head+.023)*e(f,73.,108.)+1.637*advance*head+wet*(.71+.29*head)
pool=ringMesh('带弯月面的连通水膜',N,ninner+nouter+119+nedge+(144 if "连水" in args else 0),water)
def poolAt(f):
    x,y,z=poolData(f)
    addCapillaryRings(x,y,z,f)
    if "连水" in args:
        x,y,z=connected(f,x,y,z)
    fillRing(pool,x,y,z)
