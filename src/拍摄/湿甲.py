from pathlib import Path
def piece(name):
    path=Path('拍摄')/(name+'.py')
    exec(compile(path.read_text(encoding='utf8'),str(path),'exec'),globals())
piece('基础')
piece('海工漆')
logPrefix='[wetHull 片头湿甲][scene=01]'
random.seed(12325);rand=random.uniform
scene.view_settings.exposure=-.52
scene.render.motion_blur_shutter=.265
cy.transmission_bounces=9
cy.max_bounces=11
zeroblack()
water=clearwater('雨水',.008)
blue=armor('深海蓝面漆',(.009,.039,.089),.238,.838,'hull')
fin=armor('喷涂百叶',(.015,.048,.093),.281,.83,'paint',1.18,.12)
slate=armor('低碳钢倒角',(.081,.117,.152),.233,.913,'machined',1.15,.09)
pale=armor('镍钢切面',(.256,.289,.308),.285,.95,'nickel',1.72,.12)
black=armor('磷化处理',(.019,.028,.046),.329,.804,'gun',1.83,.068)
rubber=baseMetal('密封胶条',(.006,.007,.009),.627,.091)
dark=baseMetal('导风筋',(.026,.031,.039),.454,.743)
bronze=baseMetal('铜管',(.483,.131,.028),.296,.891)
white=baseMetal('丝印白',(.352,.336,.262),.566,.263)
ember=hot('散热内腔',(1.,.115,.011),5.46)
glint=hot('散热丝',(1.,.233,.024),15.6)
# 热源藏在背面，边缘可读出受遮挡的余光。
burn=hot('铜管余热',(1.,.095,.012),1.23)
rail=hot('内侧琥珀灯',(1.,.253,.041),7.92)
# 主装甲压缝、压紧环和内衬都有物理厚度。让扫过的条灯分别打亮切线。
block(rubber,-1,0,-1.29,42,30,.321,.04)
block(blue,-6.054,0,-.2475,11.94,21,.495,.068)
block(black,-.013,0,-.221,.154,23,.324,.029)
block(fin,-18,0,-.32,11.79,21,.627,.073)
block(slate,.184,0,-.171,.315,23,.39,.046)
block(pale,.033,0,-.051,.071,21,.139,.027)
block(black,.307,0,.002,.039,21,.053,.012)
block(black,4.07,0,-.73,7.412,23,.227,.029)
block(black,8.,0,-.18,.59,23,.46,.064)
block(fin,15,0,-.142,13.28,23,.287,.084)
for j in range(-5,6):
    y=j*1.12-.129
    block(dark,4.117,y,-.644,7.42,1.05,.34,.039)
    block(ember,4.14,y-.226,-.285,7.22,.535,.063,.025)
    block(glint,4.14,y-.327,-.221,7.02,.073,.047,.019)
    block(ember,4.14,y-.413,-.216,7.04,.088,.039,.013)
    block(bronze,4.14,y-.268,-.213,7.08,.028,.033,.013)
    for i in range(60):
        block(dark,.55+.119*i,y-.283,-.122,.032 if i%4 else .054,.481,.171,.008,-.235)
    # 相机在百叶左侧时，内壁被遮住，朝下的暖反光仍应照亮可见的内层。
    block(burn,4.14,y-.391,.019,7.216,.112,.027,.012)
    block(rail,4.14,y-.386,.046,7.155,.037,.021,.009)
    for step in range(30):
        block(black,.556+step*.242,y-.387,.091,.046 if step%5 else .076,.233,.079,.01,-.153)
        block(dark,.651+step*.242,y-.387,.077,.016,.168,.044,.005,.049)
    for u in [.235,.38,.483]:
        block(dark,4.15,y-u,-.128,7.24,.022,.066,.009)
    block(black,4.09,y+.083,-.061,7.406,.732,.41,.082,0,-.318)
    block(slate,4.09,y+.17,-.029,7.388,.612,.55,.051,0,-.318)
    block(fin,4.09,y+.12,.195,7.331,.514,.164,.043,0,-.318)
    block(pale,4.09,y-.132,.292,7.337,.049,.082,.018,0,-.318)
    block(black,4.09,y-.054,.323,7.331,.021,.026,.008,0,-.318)
    for x in [.591,3.821,7.52]:
        disk(dark,x,y+.157,.257,.076,.091,.006,32)
        disk(pale,x,y+.157,.304,.051,.028,.008,32)
        disk(black,x,y+.157,.319,.026,.004,.001,6)
for j in range(-4,5):
    y=1.12*j-.128
    disk(black,.147,y,.027,.086,.013,.004,48)
    disk(slate,.147,y,.046,.059,.036,.006,36)
    disk(dark,.147,y,.064,.032,.007,.002,6)
for j in range(-2,3):
    bolt(-.785,3.15*j+.076)
for x,m,w in [(-1.372,black,.042),(-1.442,slate,.012),(-7.28,bronze,.249),(-7.604,pale,.014),(-4.671,black,.035)]:
    block(m,x,0,-.0067,w,22,.026,.0056)
for j in range(-29,30):
    block(white,-4.806,.277*j,.0003,.079 if j%5 else .151,.011,.003,.001)
softbox('高侧冷窗',(-6.4,6.5,4.8),(-2,0,0),1.03,16.4,492,(.388,.708,1.),.39)
softbox('舰桥天窗',(7.,9.,3.942),(.3,0,0),14,.833,664,(.639,.82,1.),.04)
softbox('暖色边缘',(8.1,1.5,1.31),(1,0,0),1.2,10,792,(1.,.345,.064),.06)
softbox('底部光箱',(-1.,-8,3.1),(-1,0,0),9.7,.552,327,(.181,.471,.943),.137)
softbox('临海侧反射',(-6,-1,1.1),(0,0,0),.586,12,269,(.172,.434,1.),.064)
softbox('切向反光',(1.6,4.1,7.84),(-4.,1.6,0),11.3,.33,413,(.741,.857,1.),.29)
softbox('极窄镜面反射',(-4.1,-1.08,4.47),(-2,0,0),.151,7.85,158,(.701,.879,1.),.185)
band=softbox('扫过的舱灯',(8.,0.,7.42),(-2,0,0),.916,9.68,703,(.648,.91,1.),-.43)
# 亮面反射卡对摄影机不可见，窄的高光留在水珠和五金件上。
def card(name,loc,aim,w,h,tint,level,angle=0.):
    o=block(hot(name,tint,level),*loc,w,h,.015)
    o.rotation_mode='QUATERNION';o.rotation_quaternion=camquat(loc,aim,angle)
    o.visible_camera=False
    o.visible_shadow=False
    o.visible_diffuse=False
    o.data.materials[0].cycles.emission_sampling='NONE'
    return o
card('水面勾边',(-3.7,6.1,1.32),(-1.3,0,0),13.,.39,(.643,.917,1.),19.7,.24)
card('高窗对岸',(-6.7,-2.1,4.5),(-1.3,0,0),.335,6.5,(.59,.81,1.),15.4,-.31)
card('檐下灯反射',(-4.,-6.,2.4),(-1,0,0),3.6,.176,(.493,.659,1.),19.3,.31)
card('暖边条',(-.3,-6.,2.4),(-1,0,0),2.3,.133,(1.,.245,.017),12.7,.18)
# 机顶的线阵灯在水滴最上沿产生窄的冷白边。
card('顶灯',(-1.9,4.34,4.93),(-1,0,0),5.1,.198,(.847,.95,1.),12.91,-.138)
card('顶灯副条',(-2.06,4.92,4.45),(-1,0,0),4.69,.124,(.596,.887,1.),7.11,-.138)
# 从片头沿用水流与雨点接触时间，几何、镜头和材质可单独校准。
verts=[];faces=[]
def bead(x,y,z,r,length=1.,depth=.77,res=8,tilt=0.,free=False,tail=0):
    st=len(verts)
    cap=pi if free else 1.467
    h=cap/(res-1)
    for i in range(res):
        u=h*i
        a=max(.0009,sin(u))
        for j in range(res*2):
            v=pi*j/res
            dy=a*sin(v)
            q=a*cos(v)*(1-tail*.146*dy)
            scale=1+.048*tail*sin(v*4+.62+u)
            tx,ty=r*q*scale,r*length*dy*scale*(1+tail*.23*dy)
            verts.append((x+tx*cos(tilt)-ty*sin(tilt),y+tx*sin(tilt)+ty*cos(tilt),z+r*depth*(cos(u)-cos(cap) if not free else cos(u))-.001))
            if i:
                a0=st+(i-1)*res*2+j
                a1=st+(i-1)*res*2+(j+1)%(res*2)
                faces.append((a0,a0+res*2,a1+res*2,a1))
def batch(name):
    ob=geometry(name,verts,faces,water,True)
    verts.clear();faces.clear()
    return ob
# 大水珠先放，后加入的小水珠在邻域中做距离筛选，避免两套折射表面相穿。
occupied=[]
for i in range(8330):
    x=rand(-9.474,-.113);y=rand(-4.6,5.6)
    r=.0063+.111*math.exp(-.00203*i)*rand(.39,1.)
    st=rand(1.12,1.85) if r>.065 else rand(.89,1.21)
    if math.hypot(x+.769,(y+1.5)%3.15-1.576)<.423+r*st:continue
    if min(abs(x-t) for t in [-1.877,-3.273,-5.476])<.164+r:continue
    if x+r>-.144:continue
    if any((x-x1)**2+(y-y1)**2<(r*st+radius+.007)**2 for x1,y1,radius in occupied if abs(y1-y)<.816):continue
    occupied.append((x,y,r*st))
    bead(x,y,.002,r,st,rand(.74,1.07),6 if r<.047 else 13,rand(-.2,.18),.0,rand(.17,.98))
for i in range(648):
    x=rand(.493,7.69);j=random.randint(-5,5);h=rand(-.189,.201)
    r=rand(.006,.028)
    stretch=rand(1.01,1.487)
    if min(abs(x-p) for p in (.591,3.821,7.52))<.094 and h>.062:continue
    first=len(verts)
    bead(x,1.12*j-.009+h,.323-.329*h,r,stretch,.712,8)
    for idx in range(first,len(verts)):
        u,v,w=verts[idx];verts[idx]=(u,v,w-.329*(v-1.12*j+.009-h))
batch('覆于装甲的细小水珠')
# 较重的水滴不断越过较薄水膜，细小的流束在其后留下高光。

def channel(x,y,j):
    return x+.079*sin(y*1.761+j*1.92)+.021*sin(y*8.77)+.009*sin(y*18.8+j)+(y-1.3)*[.034,-.039,-.017][j]
def head(j,a,b,k):
    return mix(a,b,k/59.)+.074*sin(k/5.9+j)
trails=[]
for j,(cx,top,top0,r,depth) in enumerate([(-1.877,1.38,-3.6,.115,.483),(-3.273,5.297,.744,.102,.661),(-5.476,.661,-5.72,.133,.618)]):
    bead(0.,0.,0.,r,2.12,1.28,22,0.,False,1.17)
    ob=batch('下滑水珠 %02d'%j)
    for k in range(-1,62):
        q=k/59.
        y=head(j,top,top0,k)
        ob.location=(channel(cx,y,j),y,.005)
        anim(ob,'location',k)
    for i in range(197):
        y=top0+(6.-top0)*i/196.
        cx1=channel(cx,y,j)
        for h in range(11):
            a=pi*h/10
            w=r*(.326+.09*sin(y*16.21+j)+.07*sin(33*y)+.11*sin(y*4))
            verts.append((cx1+w*cos(a),y,.006+w*.58*sin(a)))
            if i and h:
                p=len(verts)-1
                faces.append((p-12,p-11,p,p-1))
    trail=batch('金属漆面水迹 %02d'%j)
    trails.append((trail,j,cx,top,top0,r))
def updateRunnels(k):
    for ob,j,cx,top,top0,r in trails:
        # 流束沿着已滑过的区间生长，后方水膜逐渐变薄。
        co=[]
        start=head(j,top,top0,k)
        for idx in range(197):
            y=mix(start,6.,idx/196.)
            center=channel(cx,y,j)
            thickness=r*(.518+.077*sin(y*16.21+j)+.061*sin(33*y)+.151*sin(y*3.87))*(.4+.6*math.exp(-.482*(y-start)))
            for h in range(11):
                a=pi*h/10
                co.extend((center+thickness*cos(a),y,.003+thickness*.71*sin(a)))
        ob.data.vertices.foreach_set('co',np.asarray(co,'f'))
        ob.data.update()

# 自由落下的雨滴按不同速度分层。将快门时间内的位移交给路径追踪器。
for j in range(7):
    near=j<2
    base=rand(.405,3.54) if near else rand(.42,1.15)
    for i in range(206 if near else 341):
        rr=rand(.004,.028) if i%9 else rand(.027,.064)
        x=rand(-9.41,9.83)
        bead(x,rand(-6,36),base+rand(-.309,.182),rr,rand(1.19,2.13),.942,8,.171,True)
    ob=batch('斜落雨滴 %02d'%j)
    speed=rand(.336,.612)
    for k in (-2,62):
        ob.location=(k*speed*.178,-k*speed,0.)
        anim(ob,'location',k)
# 叶片最下沿汇聚的水滴从边缘拉长、断开，落入下一道斜面。
for j in range(41):
    x=rand(.72,6.71);y=random.randint(-3,4)*1.12-.156
    radius=rand(.029,.107)
    bead(0,0,0,radius,1.17,1.,12,0,True)
    ob=batch('落水 %02d'%j)
    offset=rand(-12.,48.)
    for k in range(-1,62):
        phase=k-offset
        v=max(0,phase)
        s=1.+.673*e(phase,-11.,-.37)-.764*e(phase,.01,4.)
        ob.scale=(1.,s,1.)
        ob.location=(x+.0077*v,y-s*radius*.81-.014*v-.0124*v*v,.356+.0287*v)
        anim(ob,'location',k);anim(ob,'scale',k)

# 单独建造撞击瞬间的水珠群。先有斜向入射，再按发射方向展开，重力让下侧水花更饱满。
bursts=[]
for j,(frame,x,y,z,sz) in enumerate([(1,-3.728,1.67,.007,.67),(5,-2.13,.63,.009,.59),(11,-2.857,.248,.004,1.03),(16,.959,-.103,.293,.77),(20,-.953,1.121,.008,.52),(24,-1.579,-.739,.013,.79),(28,.543,-.999,.31,.94),(32,-2.481,-.39,.008,.8),(35,1.781,-1.189,.313,.86),(42,-.87,-2.319,.013,.56),(44,.926,-.143,.311,.72),(51,1.536,-2.363,.315,1.),(56,-1.818,-1.612,.009,.91)]):
    radius=.103*sz
    bead(0.,0.,0.,radius,1.82,1.,13,.163,True)
    incoming=batch('入射水滴 %02d'%j)
    for q in [-10,0,.476,33]:
        incoming.location=(x+.067*q,y-.411*q,z-.281*q)
        incoming.scale=(.0001 if q>0 else 1.,)*3
        anim(incoming,'location',frame+q);anim(incoming,'scale',frame+q)
    loc=[]
    for i in range(72):
        a=rand(0,pi*2.)
        speed=rand(.032,.148)*sz
        vz=rand(.008,.154)*sz
        h=rand(.005,.022)*sz
        v=(cos(a)*speed+.016,-.063+speed*sin(a),vz)
        bead(*v,h,1.38,.92,6,a,True)
        loc.append(v)
    spray=batch('微型水花 %02d'%j)
    basis=np.array([p.co[:] for p in spray.data.vertices])
    # 只对位移做关键帧并将球心分离，水滴本身不会被径向放大。
    slope=np.repeat(np.asarray(loc),72,axis=0)
    spray.shape_key_add(name='溅射起点')
    end=spray.shape_key_add(name='溅射落点')
    end.data.foreach_set('co',np.asarray(basis+slope*12,'f').ravel())
    spray.location=(x,y,z)
    for q in [-1,.01,.71,1,2,3,4,5,6,7,8,9,10,11,12,13]:
        val=e(q,0.,.71)*(1.-e(q,6.,12.))
        spray.scale=(1.,1.,1.)
        spray.location=(x,y-.0017*q*q,z if q>=0 else -4.)
        end.value=clamp((q-1.)/12.)
        anim(end,'value',frame+q)
        anim(spray,'location',frame+q)
    # 将不可见阶段完全移出渲染，消退阶段在每个水珠中心做收缩。
    for q in [-30.,-.012,0.,.819,4.,6.,8.,10.,12.,13.,108.]:
        spray.hide_render=bool(q<0. or q>=12.)
        anim(spray,'hide_render',frame+q)
    decay=spray.shape_key_add(name='水珠消散',from_mix=False)
    decay.data.foreach_set('co',np.asarray(.009*basis+.991*slope,'f').ravel())
    for q,v in [(0.,.74),(1.,0.),(5.,.01),(8.,.55),(11.86,1.)]:
        decay.value=v;anim(decay,'value',frame+q)
lens=bpy.data.cameras.new('雨中微距')
cam=attach('顺着水痕推移',lens)
scene.camera=cam
cam.rotation_mode='QUATERNION'
lens.clip_start=.03
lens.dof.use_dof=True
keys=[
 (-3,-11.67,4.796,7.391,-3.1,1.51,.161,47.1,-.311,1.27),
 (14,-8.41,3.88,10.42,-2.175,.445,.071,56.1,-.177,.841),
 (30,-3.07,2.187,11.25,-1.16,-.38,.127,57.7,-.022,.72),
 (47,.422,.83,9.663,.231,-1.273,.197,50.07,.117,.737),
 (61,4.112,-.34,8.21,1.78,-1.911,.297,43.62,.163,.873)]
for k in range(-2,62):
    v=along(keys,k)
    pos,aim=vec(v[:3]),vec(v[3:6])
    cam.location=pos
    cam.rotation_quaternion=camquat(pos,aim,v[7])
    lens.lens=v[6]
    lens.dof.aperture_fstop=v[8]*1.31
    lens.dof.focus_distance=(aim-pos).length
    for ob,key in [(cam,'location'),(cam,'rotation_quaternion'),(lens,'lens'),(lens.dof,'focus_distance'),(lens.dof,'aperture_fstop')]:anim(ob,key,k)
    posL=along([(-4,14.,1.,4.93),(17,6.6,-2.5,8.447),(39,-2.,-1.,8.654),(65,-7.13,1.7,5.21)],k)
    band.location=posL
    band.rotation_quaternion=camquat(posL,(-1,0,0),-.39+.007*k)
    anim(band,'location',k);anim(band,'rotation_quaternion',k)

for k in frames:
    scene.frame_set(k)
    updateRunnels(k)
    take(k)
