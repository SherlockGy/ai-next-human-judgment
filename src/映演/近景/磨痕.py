# 以四米钢板为单位在材质空间内生成刮痕。它们会改变法线与粗糙度，受光时才明显。
def abrasion():
    size=2048
    rng=np.random.default_rng(8137)
    masks=np.zeros((size,size,4),np.float32)
    masks[:,:,3]=1
    def stamps(layer,x,y,width,strength):
        origin_x=np.floor(x).astype('i');origin_y=np.floor(y).astype('i')
        reach=int(np.ceil(np.max(width)))
        for i in range(1-reach,reach+1):
            for j in range(1-reach,reach+1):
                dx,dy=origin_x+i,origin_y+j
                ink=strength*np.maximum(0.,1.-((dx-x)**2+(dy-y)**2)/(width*width))
                np.maximum.at(masks[:,:,layer],(dy%size,dx%size),ink)
    def mark(layer,num,count,spread,abraded):
        # 每道刻痕两端收细；较长的擦伤成簇，方向相关但不会完全平行。
        copies=3 if abraded else 1
        base=rng.random((num,1,1))*size;top=rng.random((num,1,1))*size
        angle=rng.uniform(-1.55,1.55,(num,1,1))
        if layer==1:angle*=.146
        angle+=rng.normal(0,.03,(num,1,1))
        index=(num,copies,1)
        angle=angle+rng.normal(0,.014,index)
        xcoord=rng.uniform(-3,3,index)
        ycoord=rng.uniform(-4,4,index)
        amp=rng.random(index)
        power=rng.uniform(.24,.97,index)**1.3
        t=np.linspace(-1.,1.,count,dtype=np.float32)
        p=t*count*(.05+.402*amp)
        q=rng.uniform(-.019,.019,index)*t*t*(count*.3)+rng.normal(0.,.171,(num,copies,count))
        x=base+np.cos(angle)*p-np.sin(angle)*q+xcoord
        y=top+np.sin(angle)*p+np.cos(angle)*q+ycoord
        fade=(1.-t*t)**.42
        force=power*fade*rng.uniform(.49,1.,(num,copies,count))
        radius=spread*(.621+.56*amp)*(.59+fade*.41)
        stamps(layer,x,y,radius,force)
    mark(0,138,303,1.51,True)
    mark(0,713,148,1.42,False)
    mark(0,3267,67,1.1,False)
    mark(1,228,197,1.91,True)
    mark(1,1147,81,1.21,True)
    for total,extent in [(6731,2.21),(1371,3.89)]:
        stamps(2,rng.random(total)*size,rng.random(total)*size,rng.uniform(1.25,extent,total),rng.random(total)**1.8)
    img=bpy.data.images.new(name='钢板 · 伤痕凹槽、横向擦拭、蚀点',width=size,height=size,float_buffer=True)
    img.colorspace_settings.name='Non-Color'
    img.pixels.foreach_set(masks.ravel())
    img.update()
    return img
patina=abrasion()

def box(v,f):
    p=node('TexImage',projection='BOX',projection_blend=.484,interpolation='Linear',image=patina)
    put(p,0,vecop('MULTIPLY',v,(f,f,f)))
    return tuple(split(p.outputs[0]))
def plus(*layers):
    y=layers[0]
    for x in layers[1:]:y=add(y,x)
    return y
def clip(v,origin,extent):
    return mathop('MULTIPLY',sub(v,origin),1./extent,clip=True)
def times(*layers):
    y=layers[0]
    for x in layers[1:]:y=mul(y,x)
    return y
def dye(rgb,k):return blend(1.,rgb,k,'MULTIPLY')
def plusRgb(*layers):
    q=layers[0]
    for v in layers[1:]:q=blend(1.,q,v,'ADD')
    return q
def aged(base,shift,edge,rough,clay,metal,glass):
    ao=attr('遮蔽')['Fac']
    coat=attr('外壳')['Fac']
    abrade,score,pit=box(shift,.216)
    slash,grind,bit=box(vecop('ADD',shift,(.843,.187,.567)),.433)
    stain=tex(shift,1.735,5.15,.64)
    patch=tex(shift,4.19,4.39,.635)
    scuff=tex(shift,21.14,2.76,.574)
    tooth=tex(shift,89.64,1.84,.56)
    salt=tex(vecop('MULTIPLY',shift,(16.7,.721,13.2)),1.63,2.42,.62)
    mill=tex(vecop('MULTIPLY',shift,(.832,29.713,1.437)),4.71,2.74,.59)
    streak=tex(vecop('MULTIPLY',shift,(7.79,.473,4.86)),1.61,3.58,.56)
    # 真实倒角给伤痕定边。凹槽积垢，凸棱和划痕处露出底材。
    geom=node('NewGeometry')
    bevel=node('Bevel',samples=5)
    put(bevel,'Radius',.0102)
    put(bevel,'Normal',geom.outputs['Normal'])
    rim=clip(sub(1.,vecop('DOT_PRODUCT',bevel.outputs[0],geom.outputs['Normal'])),.00041,.0643)
    face=add(mul(.64,coat),.353)
    rust=clip(plus(mul(.358,stain),mul(.299,streak),mul(.193,patch),mul(.161,salt),mul(.048,sub(1.,ao))),.597,.132)
    polish=clip(plus(mul(.4,patch),mul(.3,streak),mul(.3,mill)),.33,.32)
    nick=clip(plus(mul(.397,patch),mul(.319,scuff),mul(.251,tooth),mul(.145,stain),mul(.132,edge),mul(.211,rim)),.692,.158)
    slice1=clip(plus(mul(.812,abrade),mul(.474,slash),mul(.543,score),mul(.521,grind),mul(.979,pit),mul(.46,bit)),.034,.612)
    scratch=mul(face,clip(plus(mul(.91,nick),mul(.818,slice1),times(rim,add(.14,mul(.53,scuff)))),.034,.947))
    dust=clip(plus(mul(.281,patch),mul(.319,scuff),mul(.263,streak),mul(.167,sub(1.,ao))),.491,.216)
    # 轧痕只影响金属层，漆面的高光跟着片状氧化和擦伤一起移动。
    colorGain=times(add(.612,mul(.421,ao)),add(.34,plus(mul(.701,stain),mul(.534,polish),mul(.32,mill))))
    shade=dye(base,colorGain)
    shade=blend(mul(.774,rust),shade,(.115,.046,.019,1))
    shade=blend(mul(.627,dust),shade,(.015,.017,.019,1))
    shade=blend(scratch,shade,(.327,.35,.362,1))
    fin=attr('散热片')['Fac']
    shade=dye(shade,sub(1.,mul(.453,fin)))
    pigment=blend(clay,shade,(.402,.437,.487,1.))
    bright=add(metal,mul(sub(.963,metal),scratch))
    reflection=plus(rough,mul(.187,fin),mul(.212,sub(scuff,.5)),mul(.368,sub(stain,.5)),mul(.114,sub(salt,.5)),mul(-.128,sub(polish,.5)),mul(.113,dust),mul(-.087,scratch))
    metalness=add(mul(bright,sub(1.,clay)),mul(.304,clay))
    gloss=add(mul(clay,.385),mul(sub(1.,clay),mathop('MAXIMUM',.154,reflection)))
    # 低频锤痕、粗糙法线和千分之几米的细缝分层叠加。
    def toothMap(height,distance,strength,normal):
        bump=node('Bump')
        put(bump,'Strength',mul(strength,sub(1.,clay)))
        put(bump,'Distance',distance);put(bump,'Height',height);put(bump,'Normal',normal)
        return bump.outputs['Normal']
    a=toothMap(plus(mul(.71,patch),mul(1.52,stain),mul(.38,streak)),.0189,.411,bevel.outputs[0])
    b=toothMap(plus(mul(.49,scuff),mul(.214,salt),mul(.204,mill),mul(.213,tooth),mul(-.29,scratch),mul(-.18,pit)),.0071,.51,a)
    paint=node('BsdfPrincipled')
    put(paint,'Base Color',pigment)
    put(paint,'Normal',b);put(paint,'Coat Normal',b)
    put(paint,'Metallic',metalness);put(paint,'Roughness',gloss)
    put(paint,'Coat Weight',times(.182,sub(1.,mul(.754,dust)),sub(1.,mul(.763,fin))))
    put(paint,'Coat Roughness',add(.143,mul(.11,stain)))
    return paint,patch,slice1
