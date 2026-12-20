# 在实体表面坐标系中分层。凹痕进入底材和底漆，表面水膜只改变最外层反射。
def armor(name,rgb,rough=.31,metal=.68,mode='paint',scale=1.,seal=.25):
    m=start(name)
    geo=node('NewGeometry')
    wp=geo.outputs['Position']
    v=vecop('MULTIPLY',wp,(scale,scale,scale))
    normal=geo.outputs['Normal']
    # 分布在凸缘的破漆和紧邻裸钢的底漆都随几何转动。
    X=dot(v,(1,0,0));Y=dot(v,(0,1,0));Z=dot(v,(0,0,1))
    nick,gouge,ding=box(v,.176)
    grit,scuff,pit=box(vecop('ADD',v,(1.84,-.21,.854)),.371)
    roll=tex(vecop('MULTIPLY',v,(.31,21.9,3.1)),4.19,2.51,.612)
    broad=tex(v,1.32,5.46,.651)
    pat=tex(v,6.32,5.33,.646)
    chip=tex(v,29.41,4.17,.62)
    micro=tex(v,142.12,1.79,.58)
    drip=tex(vecop('MULTIPLY',v,(12.71,.84,1.7)),1.57,4.39,.63)
    seep=tex(vecop('MULTIPLY',v,(16.72,.58,2.1)),.581,3.18,.675)
    # 从车床切边、冲压槽到平面，按位置区分磨损强度。
    edge=clip(sub(1.,absolute(dot(normal,(0,0,1)))),.002,.289)
    grime=clip(plus(mul(.49,seep),mul(.441,broad),mul(.32,drip),mul(.22,pat)),.793,.211)
    hard=clip(plus(mul(.55,nick),mul(.47,gouge),mul(.26,grit),mul(.25,scuff),mul(.69,ding),mul(.41,pit)),.011,.29)
    # 擦痕沿旧漆过渡区域成簇，细纹主要进粗糙度，极少露出钢芯。
    zone=smooth(plus(mul(.62,broad),mul(.27,seep),mul(.36,pat)),.64,.829)
    hard=mul(hard,add(.197,mul(.742,zone)))
    chipPattern=plus(mul(.29,pat),mul(.21,broad),mul(.376,chip),mul(.19,micro),mul(.081,roll))
    chisel=plus(mul(.812,hard),mul(.127,grime),mul(.204,chip))
    if mode=='hull':
        # 机械探伤标在漆内。让掉漆穿透橙色油墨和蓝漆两层。
        move=add(mul(sub(chip,.5),.012),mul(sub(pat,.5),.017))
        u=plus(mul(.959,add(X,3.604)),mul(-.283,sub(Y,.4)),move)
        t=plus(mul(.283,add(X,3.604)),mul(.959,sub(Y,.4)),move)
        bars=maximum(*[within(t,.349*k,.10,.004) for k in (-1,0,1)])
        side=clip(plus(mul(.42,pat),mul(.299,chip),mul(.29,drip),mul(.176,pit)),.375,.101)
        ink=times(bars,within(u,0,.538,.004),side)
        joint=absolute(add(X,.101))
        # 接缝和圆形螺栓座附近有压痕与深色腐蚀，漆面在缝边断开。
        rad=mathop('SQRT',plus(mathop('POWER',absolute(add(X,.785)),2),mathop('POWER',absolute(sub(mathop('FLOORED_MODULO',add(Y,1.499),3.15),1.575)),2)))
        rim=maximum(clip(sub(.163,joint),.039,.071),within(rad,.394,.061,.077),within(X,-1.409,.043,.047))
        stain=maximum(clip(sub(.417,joint),.01,.38),within(rad,.381,.09,.288),within(X,-1.409,.03,.157))
        grime=maximum(grime,mul(stain,add(.28,mul(.84,pat))))
        edge=maximum(edge,mul(rim,.786))
        chipPattern=plus(chipPattern,mul(.089,ink))
    elif mode=='plate':
        ink=mul(0.,broad)
    else:ink=mul(0.,broad)
    bare=plus(chipPattern,mul(.182,edge),mul(.066,grime),mul(.099,chisel))
    redlead=clip(bare,.768,.074)
    worn=maximum(clip(bare,.837,.077),clip(chisel,.455,.57))
    brushed=mode in ['machined','gun','nickel']
    # 漆层的蓝色来自色料。露底处向中性冷灰过渡，擦痕保留窄高光。
    base=blend(ink,color(rgb),(.826,.249,.026,1.))
    sheen=plus(.21,mul(.742,broad),mul(.29,pat),mul(.422,roll),mul(.199,drip),mul(.163,micro))
    base=dye(base,sheen)
    ox=clip(plus(mul(.57,grime),mul(.38,drip),mul(.273,pat),mul(.26,chip)),.941,.28)
    base=blend(mul(.77,grime),base,(.003,.009,.016,1))
    base=blend(mul(.71,ox),base,(.173,.064,.019,1))
    base=blend(mul(.81,redlead),base,(.082,.097,.109,1))
    base=blend(worn,base,dye((.238,.269,.312,1),plus(.09,mul(.97,roll),mul(.82,chip))))
    base=blend(times(.50,hard,sub(1,worn)),base,(.081,.115,.139,1))
    if mode=='hull':
        # 接缝和手工补漆处有几道较长的抛擦，避开大面积均匀划痕。
        line=plus(mul(.718,grit),mul(.582,scuff),mul(.593,gouge))
        scratch=times(clip(line,.137,.51),maximum(mul(.56,rim),mul(zone,.77),mul(.97,ink)))
        base=blend(scratch,base,(.106,.119,.128,1.))
        worn=maximum(worn,scratch)
    # 轧制钢、喷涂橘皮和灰尘的高光宽度各自独立，漆面法线保留点蚀。
    gloss=pin(plus(rough,mul(.286,sub(broad,.5)),mul(.254,sub(pat,.5)),mul(.149,sub(roll,.5)),mul(.175,grime),mul(.045,ink),mul(-.086,worn)),.118,.65)
    form=plus(mul(.32,broad),mul(.29,pat),mul(.089,drip))
    under=bumpOn(form,(.021 if brushed else .032)/scale,.542,normal)
    tooth=plus(mul(.43,chip),mul(.162,micro),mul(.334 if brushed else .142,roll),mul(.194,drip),mul(-.21,hard),mul(-.291,redlead),mul(-.442,worn),mul(-.26,ding),mul(.183,ink))
    minute=bumpOn(tooth,(.0033 if brushed else .0039)/scale,.57,under)
    wet=clip(plus(mul(.439,seep),mul(.41,broad),mul(.21,pat),mul(.131,drip)),.432,.221)
    mottle=plus(mul(.483,broad),mul(.354,seep),mul(.097,drip),mul(.132,chip))
    film=bumpOn(mottle,.017/scale,.443,under)
    p=node('BsdfPrincipled')
    put(p,'Base Color',base)
    put(p,'Normal',minute)
    put(p,'Metallic',mixsc(mul(metal,sub(1.,mul(.67,ink))),.969,worn))
    put(p,'Roughness',gloss)
    put(p,'Coat Normal',film)
    put(p,'Coat Weight',pin(add(seal,mul(.47,wet)),.01,1.))
    put(p,'Coat Roughness',sub(.181,mul(.12,wet)))
    put(p,'Coat IOR',1.333)
    if brushed:
        put(p,'Anisotropic',.34)
        put(p,'Tangent',vecop('CROSS_PRODUCT',normal,(0.,1.,.01)))
    chain(p.outputs[0])
    return m

def baseMetal(name,tint,rough,metal=.96):
    m=start(name)
    p=node('BsdfPrincipled')
    put(p,'Base Color',color(tint));put(p,'Metallic',metal)
    put(p,'Roughness',rough)
    chain(p.outputs[0])
    return m

# 对每个底面做圆、六角或带花键的孔，轮廓截面从外圈到孔底连续。
def mill(name,x,y,profile,mat,count=96,phase=.275):
    verts=[];faces=[]
    for ring,(r,z,kind) in enumerate(profile):
        for j in range(count):
            a=2*pi*j/count+phase
            off=1.
            if kind=='六角':off=math.cos(pi/6)/math.cos(a%(pi/3)-pi/6)
            if kind=='滚花':off=1.+.022*math.cos(36*a)
            verts.append((r*off*math.cos(a)+x,r*off*math.sin(a)+y,z))
            if ring:
                p=ring*count+j;q=ring*count+(j+1)%count
                faces.append((p-count,q-count,q,p))
    return geometry(name,verts,faces,mat,True)
def bolt(x,y):
    m=mill('外圈压环',x,y,[(.405,-.053,''),(.404,.004,''),(.393,.014,''),(.356,.022,''),(.338,.021,''),(.332,.016,''),(.314,.015,''),(.304,.008,''),(.304,-.009,'')],black)
    mill('车削面',x,y,[(.35,.009,''),(.336,.031,''),(.323,.048,''),(.287,.048,''),(.281,.043,''),(.273,.043,''),(.26,.048,''),(.25,.048,''),(.244,.034,''),(.243,-.024,'')],pale)
    disk(rubber,x,y,.007,.254,.013,.002,84)
    mill('沉孔内六角',x,y,[(.227,.009,''),(.221,.074,''),(.209,.092,''),(.196,.099,''),(.161,.096,''),(.144,.1,''),(.111,.098,'六角'),(.096,.081,'六角'),(.094,.068,'六角'),(.094,.023,'六角')],slate,132)
    disk(rubber,x,y,.019,.101,.013,.004,64)
    for j in range(8):
        t=2*pi*j/8+.358
        r=.296
        block(black,x+r*cos(t),y+r*sin(t),.0481,.033,.008,.00174,.0006,t)
