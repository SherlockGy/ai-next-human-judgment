from pathlib import Path
def piece(name):
    path=Path('拍摄')/(name+'.py')
    exec(compile(path.read_text(encoding='utf8'),str(path),'exec'),globals())
piece('基础')
piece('海工漆')
logPrefix='[dropStudy 液面微距][scene=02]'
scene.render.use_motion_blur=False
if cy.device=='CPU':
    cy.denoising_use_gpu=False
    scene.render.threads_mode='FIXED';scene.render.threads=14
scene.view_settings.exposure=-.177
cy.max_bounces=19
cy.transmission_bounces=16
cy.transparent_max_bounces=24
cy.glossy_bounces=11
cy.sample_clamp_indirect=27
cy.blur_glossy=.045
zeroblack()
water=clearwater('雨滴与水膜',.0061)
piece('液面')
piece('珠列')
def look(loc,dest,tilt=0.):
    back=(vec(loc)-vec(dest)).normalized()
    x=Vector((0,0,1)).cross(back).normalized()
    y=back.cross(x)
    return Matrix([x,y,back]).transposed().to_quaternion() @ Quaternion((0,0,1),tilt)
def lightbox(name,loc,width,height,c,gain,twist=.0,visible=False,aim=(0.,0.,.27)):
    m=hot(name,c,gain)
    m.cycles.emission_sampling='NONE'
    o=block(m,*loc,width,height,.008)
    o.rotation_mode='QUATERNION'
    o.rotation_quaternion=look(loc,aim,twist)
    o.visible_shadow=False;o.visible_camera=visible
    o.visible_diffuse=False
    return o
# 反射卡在水膜和悬空水滴中都有倒像，冷暖都由同一套场景灯光给出。
def setLights():
    lightbox('高侧柔光',(-4.62,2.6,2.481),1.077,6.2,(.31,.763,1.),11.61,.11)
    lightbox('高侧窄条',(-4.11,3.94,2.31),.21,6.3,(.971,.999,1.),13.9,.13)
    lightbox('青色顶棚',(-.91,.232,6.54),5.41,2.24,(.44,.736,1.),2.6,.05)
    lightbox('右后轮廓',(3.97,4.04,1.82),.569,6.03,(.797,.937,1.),8.67,-.219)
    lightbox('右后条灯',(4.61,3.19,2.21),.169,6.51,(.57,.866,1.),9.91,-.21)
    lightbox('琥珀边',(4.46,.27,1.194),.638,4.03,(1.,.296,.092),18.1,.28)
    lightbox('橙色倒映',(4.34,-.376,1.63),.139,4.31,(1.,.386,.08),7.39,.28)
    lightbox('两侧舷窗',(-.82,6.46,2.37),4.513,.126,(.68,.87,1.),4.77,.207)
    lightbox('右侧钨丝灯',(3.668,3.171,1.976),.316,2.14,(1.,.206,.047),9.4,-.285)
    lightbox('窗边极窄反光',(-3.816,-2.709,1.8),.116,3.41,(.962,.986,1.),12.37,-.032)
    lightbox('反光板背面',(2.91,5.611,1.173),1.287,2.58,(.037,.331,.551),1.917,-.151)
    lightbox('遮光檐下',(.28,-3.742,1.33),4.13,.632,(.353,.742,1.),1.51,.078)
    softbox('天幕漫光',(-2.7,-.8,5.12),(.31,0,0),4.3,3.62,61,(.462,.679,1.))
    softbox('侧后天光',(-2.,4.1,.463),(0,0,0),5.4,.61,58,(.239,.512,1.))
    softbox('槽边返光',(3.,.1,.6),(0,0,0),1.2,3.8,21,(1.,.436,.183))
    # 舷窗与铜管先缩映进主水滴，随后在背光里融成失焦的光斑。
    for j in range(7):
        lightbox('玻璃窗肋',(-1.292+j*.588,5.349,.954), .043 if j%3 else .226,2.42,(.128,.494,.723),.237,-.289)
    lightbox('背面暖气槽',(-1.05,4.781,.319),2.639,.061,(1.,.278,.027),3.18,.237)
    lightbox('右舱取光',(-2.682,3.268,1.061),.432,1.827,(.691,.861,1.),6.816,-.31)
    # 手动排列远离焦点的工作灯，它们为中景提供尺度与暗部变化。
    for i,(x,z,r,tint,gain) in enumerate([(-3.41,.47,.19,(.13,.44,.94),.56),(-1.84,.84,.129,(.46,.799,1.),.79),(-1.34,.78,.089,(.411,.759,1.),.47),(.459,.31,.144,(.119,.519,1.),.153),(2.23,.791,.107,(1.,.302,.063),2.37),(2.58,.792,.063,(1.,.273,.031),2.),(4.22,1.345,.29,(1.,.411,.134),.32)]):
        lamp=hot('远处钨丝灯',tint,gain)
        lamp.cycles.emission_sampling='NONE'
        obj=disk(lamp,0,0,0,r*.778,.036,.011,48)
        obj.location=(x,8.517,z+.153)
        obj.rotation_euler=(1.54,.01,.17)
        obj.visible_diffuse=False
setLights()
# 镜头沿掠射方向推进一次。眩光由外层弯曲水膜拾起，底面的钢纹独立反光。
metal=armor('湿蓝钢基底',(.016,.072,.147),.33,.751,'plate',.514,.062)
block(metal,0.,-1.,-.24,17.2,12.,.264,.062)
lens,cam=setupCamera('微距跟焦')
cameraKeys=[
 (-1,-.226,.139,5.89,1.512,.0,0.,1.449,.575,.008,.039),
 (21,-.097,.137,5.81,2.217,.0,0.,1.071,.529,.024,.029),
 (38,-.033,.226,5.842,2.422,.0,0.,.538,.583,.027,.019),
 (46,.004,.277,5.912,2.758,.0,0.,.236,.676,.129,.009),
 (54,.081,.263,6.17,3.227,.0,0.,.237,.821,.241,-.016),
 (66,.203,.207,6.73,3.687,.0,.0,.347,.729,.311,-.027),
 (79,.332,.221,6.814,3.364,.0,.0,.324,.696,.241,-.029),
 (95,.528,.382,6.356,3.067,.039,.0,.333,.834,.121,-.046),
 (110,.729,.576,5.377,2.806,.157,-.004,.247,.727,.059,-.065),
 (124,.832,.53,5.018,2.615,.582,-.052,.062,.758,.042,-.084),
 (139,.787,.389,4.537,2.177,2.451,-.255,.018,.78,.062,-.104),
 (150,.551,.32,4.211,1.873,3.224,-.281,.002,.852,.057,-.092),
 (170,.311,.489,3.899,1.631,3.371,-.304,-.016,.696,.04,-.048)]
def shot(f):
    az,alt,d,wid,x,y,z,fnum,pull,tilt=along(cameraKeys,float(f))
    direction=vec((sin(az)*cos(alt),-cos(az)*cos(alt),sin(alt)))
    target=vec((x,y,z))
    cam.location=target+direction*d
    cam.rotation_quaternion=look(cam.location,target,tilt)
    lens.lens=36.*d/wid
    lens.dof.focus_distance=d-pull+(5.7+pull)*e(f,156.5,168.)
    lens.dof.aperture_fstop=fnum
def orb(name,detail=48):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=detail,ring_count=max(detail//2,12))
    o=bpy.context.object
    o.name=name
    o.data.materials.append(water)
    o.data.polygons.foreach_set('use_smooth',np.ones(len(o.data.polygons),dtype=bool))
    return o
drop=orb('入射水珠',112)
tip=orb('回弹水珠',84)
def drops(f):
    t=(f-strike)/24.
    a=e(t,-.005,.234)
    rad=.266*(1+.29*a)
    z=1.465-.01884*f-.000159*f*f
    drop.hide_render=t>.222
    drop.location=(.0,.0,max(-.034,z)-.151*a)
    drop.scale=(rad*(.992+.017*math.sin(f*.26)),rad*(1.+.017*math.sin(f*.26)),.277*(1-a)*(1.+.018*math.cos(f*.264)))
    drop.rotation_euler=(0.,.104*math.sin(f*.219),.0)
    t=(f-87.)/24.
    tip.hide_render=t<0 or t>1.371
    tip.location=(.044+.123*t,.012*t,.486+.767*t-.935*t*t)
    r=.089*e(t,.0,.213)
    tip.scale=(r,r,.99*r*(1.+.41*pulse(t,.0,.19,.214,.399)+.075*math.sin(t*23.)))
piece('溢流')
if '连水' in args:piece('连水')
def move(f):
    shot(f)
    poolAt(f)
    drops(f)
    if '连水' in args:
        drop.hide_render=True
        tip.hide_render=True
    splinters(f)
    catchDrops(f)
    projection(f)
for k in frames:
    scene.frame_set(k)
    move(k)
    take(k)
