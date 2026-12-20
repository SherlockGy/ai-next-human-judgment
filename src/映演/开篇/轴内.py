# 该文件由成像.py 在同一 Blender 场景内执行。沿原有轴线制作内环、齿圈与径向辐板。
def chapter():
    mount=attach('传动轴纵深',None)
    mount.location=apex
    mount.rotation_mode='QUATERNION'
    mount.rotation_quaternion=camquat(apex+axis,apex)
    def lightmat(name,base):
        m=start(name)
        emit=node('Emission')
        put(emit,0,color(base))
        chain(emit.outputs[0])
        return m
    inks=[lightmat('暗部',(.00179,.00591,.0164)),
          lightmat('冷轧钢',(.00614,.025,.0599)),
          lightmat('厚度',(.019,.0736,.1361)),
          lightmat('光学蓝镀层',(.074,.281,.546)),
          lightmat('冰蓝投影线',(.237,.874,1.91)),
          lightmat('琥珀', (2.19,.686,.138)),
          lightmat('轮廓光',(.897,2.57,3.97)),
          lightmat('暗位',(.00331,.00813,.02247))]
    def build(name,z,speed,offset=.0):
        body=bpy.data.meshes.new(name)
        vert=[]
        rings=[]
        slots=[]
        def pos(radius,radians,depth):
            return (radius*cos(radians),radius*sin(radians),depth)
        def cell(q,t):
            i=len(vert)
            vert.extend(q)
            rings.append(tuple(range(i,i+len(q))))
            slots.append(t)
        def band(r,R,a,b,d,D,t,n=1):
            for j in range(n):
                x=mix(a,b,j/n)
                y=mix(a,b,(j+1)/n)
                cell([pos(r,x,d),pos(R,x,D),pos(R,y,D),pos(r,y,d)],t)
        def rim(r,R,d,t,depth=0):
            band(r,R,0.,pi*2,d,d-depth,t,256)
        def boss(r,R,d,h,t,lines,n=256):
            band(r,R,0,2*pi,d,d,t,n)
            band(r,r,0,2*pi,d-h,d,1,n)
            band(R,R,0,2*pi,d,d-h,0,n)
            rim(r,r+.0037,d+.0006,lines)
            rim(R-.0024,R,d+.0006,lines)
            rim(r,r+.0024,d-h,3)
        def vane(r,R,a,cut,offset,d,D,t,wall=2):
            u=a+offset
            A=[pos(r,a,d),pos(R,u,d),pos(R,u+cut,d),pos(r,a+cut,d)]
            B=[(x,y,D) for x,y,_ in A]
            cell(A,t)
            for k in range(4):
                cell([A[k],A[k-1],B[k-1],B[k]],wall)
            x=.00213
            def edge(r,a,d,b,off=0):
                return pos(r,a+b+off,d+.00048)
            for k in [0,cut-.005]:
                cell([edge(r,a,d,k),edge(R,u,d,k),edge(R,u,d,k,.005),edge(r,a,d,k,.005)],4)
            band(r,r+x,a,a+cut,d+.0007,d+.0007,4,3)
            band(R-x,R,u,u+cut,d+.0007,d+.0007,4,3)
            band(r,r+x,a,a+cut,D,D,3,3)
        def bake():
            body.from_pydata(vert,[],rings)
            for mat in inks:body.materials.append(mat)
            body.polygons.foreach_set('material_index',np.asarray(slots,'i4'))
            body.update()
            unit=attach(name,body)
            unit.parent=mount
            unit.location=(0,0,z)
            for i in range(47,91):
                unit.rotation_euler=(0,0,offset+speed*((i-48)*.0238+.149*e(i,59,76)))
                anim(unit,'rotation_euler',i)
            return unit
        return band,rim,boss,vane,bake

    band,rim,boss,vane,bake=build('固定套筒和深色端面',.006,0.)
    rim(.819,.819,.003,0,6.73)
    rim(0.,.831,-6.55,7)
    for i in range(48):
        h=i*2*pi/48
        band(.814,.814,h,h+.004,0.,-4.62,3 if i%4 else 4)
        for j in range(5):
            D=-.046-j*.87
            band(.811,.811,h+.027,h+.08,D,D-.513,1)
            band(.81,.81,h+.032,h+.077,D-.129,D-.132,4)
    bake()
    for j,(z,r,speed,teeth) in enumerate([(-.023,.659,-.84,42),(-.294,.548,1.12,24),(-.911,.522,-1.32,29),(-1.376,.448,.52,16),(-2.018,.387,1.09,24),(-2.662,.419,-.62,42),(-3.144,.341,-1.24,21),(-3.637,.268,.28,12)]):
        band,rim,boss,vane,bake=build('剖面环 %02d'%j,z,speed,j*.239)
        R=.813
        boss(r,R,.0,.089 if j else .171,1,4)
        rim(r+.017,r+.021,.001,3)
        rim(r+.034,r+.046,.002,4 if j in [1,4,7] else 2)
        rim(R-.054,R-.047,.003,3)
        for k in range(teeth):
            step=2*pi/teeth
            a=k*step
            band(r+.024,R-.033,a,a+.00361,.0034,.0034,3)
            band(R-.037,R-.015,a+.006,a+step*.67,.005,.005,5 if k%7==1 and j%2==0 else 2,4)
            # 逐层错开内排齿面，末层渐收以衬托光标。
            if j in (0,2,4,6):
                vane(r-.067,r+.025,a+.026,step*.55,.029,.008,-.073,1,2 if k%4 else 3)
                band(r+.057,R-.056,a+step*.41,a+step*.64,.004,.004,3,3)
            elif j in (1,3,5):
                vane(r-.037,r+.037,a+.012,step*.37,-.009,.008,-.127,2,1)
                if j==3:band(r+.082,.71,a+step*.21,a+step*.81,.004,.004,4,6)
            else:
                band(r+.112,R-.066,a+step*.217,a+step*.426,.009,.009,4,10)
        if j==7:
            rim(r+.001,r+.017,.021,6)
        bake()
        if j in (1,3,5):
            band,rim,boss,vane,bake=build('斜齿叶片 %02d'%j,z-.171,-speed*1.14,j*.791)
            for k in range(24):
                vane(r-.083,.801,k*pi/12,.13,.33,.012,-.016,1,2)
            boss(r-.173,r-.078,.015,.082,1,4)
            rim(r-.158,r-.151,.017,5 if j==3 else 3)
            bake()
    # 中央留白。光标由合成镜头在这个中心接力，尺寸及颜色同编辑框共享。
    print(logPrefix,'传动轴剖面',len(mount.children),'层',flush=True)
chapter()
