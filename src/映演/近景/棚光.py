# 以灯具和薄雾构成空间。没有使用影片中的机库、雨景或成片贴图。
def sweep(mat,frames):
    for frame,x in frames:change(mat,x,frame)
    return mat
def dome():
    back=start('蓝钢天幕 · 冷暖雾幕')
    pos=node('NewGeometry').outputs['Position']
    rel=vecop('ADD',pos,(0.,-84.,0.))
    def projection(v):
        return vecop('DOT_PRODUCT',rel,v)
    def band(c,w,x):
        v=mul(1./w,sub(x,c))
        return mathop('DIVIDE',1.,add(1.,mul(v,v)))
    # 柔光幕顺着机甲的轮廓留白，前景穿过暗区时保留一圈背光。
    x=projection((1.,-.178,-.337))
    y=projection((0.,1.,0.))
    cloud=tex(vecop('MULTIPLY',rel,(.064,.102,.07)),1.81,5.7,.63)
    film=tex(rel,.336,4.56,.653)
    bruise=plus(.092,mul(.516,cloud),mul(.251,film))
    l=times(band(2.,6.08,x),band(10.2,14.,y),bruise)
    r=times(band(58.,16.09,x),band(14.1,17.,y),bruise)
    j=times(band(19.,2.14,x),band(4.,8.3,y),bruise)
    d=projection((.767,-.67,-.053))
    thin=times(add(band(19.,.42,d),mul(.37,band(20.14,.14,d))),r)
    rgb=plusRgb((.002,.005,.011,1.),dye((.082,.194,.341,1.),l),dye((.197,.231,.26,1.),r),dye((.107,.238,.412,1.),j),dye((.18,.232,.294,1.),thin))
    visible=node('Emission')
    put(visible,0,rgb)
    sweep(visible.inputs[1],[(0,1.),(14,.916),(28,.29),(40,.031),(51,0)])
    chain(visible.outputs[0])
    mesh=bpy.data.meshes.new('摄影棚无缝天幕')
    mesh.from_pydata([(-280,-38,-28),(320,-38,-28),(320,370,-28),(-280,370,-28)],[],[(0,1,2,3)])
    mesh.materials.append(back)
    ob=attach('光幕',mesh)
    ob.visible_shadow=False;ob.visible_diffuse=False;ob.visible_glossy=False
    ob.visible_transmission=False
    return ob
def fogbeam(title,origin,forward,length,narrow,wide,tone,amount,falloff,loft=.192):
    # 光锥局部坐标。横截面按半径渐弱，沿传播方向随距离衰减。
    origin=vec(origin)
    axis=vec(forward).normalized()
    m=start(title+' · 单次散射')
    pos=node('NewGeometry').outputs['Position']
    rel=vecop('SUBTRACT',pos,origin)
    depth=vecop('DOT_PRODUCT',rel,axis)
    rad2=mathop('MAXIMUM',0.,sub(vecop('DOT_PRODUCT',rel,rel),mul(depth,depth)))
    r=add(narrow,mul((wide-narrow)/length,depth))
    theta=mathop('DIVIDE',rad2,mul(r,r))
    center=mathop('EXPONENT',mul(-6.13,theta))
    air=mathop('EXPONENT',mul(-1.07,theta))
    fog=mul(add(mul(.833,center),mul(loft,air)),clip(sub(1.,theta),0,.54))
    fade=mathop('EXPONENT',mul(-falloff,depth))
    end=clip(sub(length,depth),0,.238*length)
    boost=sweep(node('Value').outputs[0],[(0,amount*.763),(8,amount),(17,amount*.67),(22,amount*.256),(23,0.)])
    grain=add(.61,mul(.71,tex(rel,3.71,3.12,.618)))
    scatter=times(fog,fade,end,boost,grain,clip(depth,0,.119*length) if '额灯' not in title else 1.0)
    shade=node('VolumePrincipled')
    put(shade,'Density',0.)
    put(shade,'Emission Color',tone)
    put(shade,'Emission Strength',scatter)
    out=node('OutputMaterial');put(out,'Volume',shade.outputs[0])
    # 用实心闭合几何限制体积着色范围，摄影机掠过后仍能正确遮挡。
    bpy.ops.mesh.primitive_cone_add(vertices=48,radius1=narrow,radius2=wide,depth=length,end_fill_type='NGON',location=origin+axis*length*.5)
    vol=bpy.context.object
    vol.rotation_mode='QUATERNION';vol.rotation_quaternion=axis.to_track_quat('Z','Y')
    vol.name=title
    vol.data.materials.append(m)
    vol.visible_shadow=False;vol.visible_glossy=False;vol.visible_diffuse=False
    return vol
dome()
fogbeam('额灯光束',(.225,85.864,7.912),(.105,.308,1.),8.391,.373,2.243,(1.,.786,.394,1.),7.95,1.071,.432)
fogbeam('左后轮廓的散射',(-6.38,81.86,-2.94),(.171,.378,1.),14.98,.941,5.061,(.396,.704,1.,1.),.521,.291,.294)
fogbeam('背鳍后侧的散射',(12.73,87.506,-.78),(-.557,.307,1.),21.61,1.17,6.31,(1.,.67,.32,1.),.324,.241,.228)
