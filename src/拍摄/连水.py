# 交接时水滴和水膜共用一张曲面。仅在接触、拉伸分离和二次回落的帧上增加近轴采样。
import numpy as np
import math
weldedFrames=(*range(46,52),*range(88,93),*range(116,120))
extraSamples=144

def loopAt(radius,height,x=0.,y=0.,s=1.,tilt=0.,z0=0.):
    # 角度和入射水珠的旋转一致。弯月面处渐渐抵消倾角。
    radial=cs*radius
    return np.stack((x+radial*math.cos(tilt)+(height-z0)*math.sin(tilt),y+sn*radius*s,
                     ones*height-radial*math.sin(tilt)))

def capRows(radius,z,height,angle,n,xc=0.,yc=0.,s=1.,tilt=0.):
    # 旋转后的椭球按水平面求截环。斜切的底面不能伸到水面以下。
    sinB,cosB=math.sin(tilt),math.cos(tilt)
    rz=math.hypot(radius*sinB,height*cosB)
    rx=radius*height/rz
    dx=(height*height-radius*radius)*sinB*cosB/rz
    return [loopAt(rx*math.sin(a),z+rz*math.cos(a),xc+dx*math.cos(a),yc,s*radius/rx)
            for a in np.linspace(.00004,math.radians(angle),n)]

def continuous(rows,finish,num):
    # 以弦长分配采样，使用相邻截面的一阶导数拼接，环状液缘处加密。
    controls=np.stack(rows+[finish[0],finish[1]],axis=0)
    delta=np.diff(controls,axis=0)
    lengths=np.maximum(1.e-6,np.sqrt(np.mean(np.sum(delta**2,axis=1),axis=1)))
    d=np.cumsum(np.r_[0.,lengths])
    sl=delta/lengths[:,None,None]
    deriv=(sl[:-1]*lengths[1:,None,None]+sl[1:]*lengths[:-1,None,None])/(lengths[:-1]+lengths[1:])[:,None,None]
    front=2*sl[0]-deriv[0]
    front[2]=0.
    tangents=np.concatenate((front[None],deriv,sl[-1:]),axis=0)
    grid=np.cumsum(np.r_[0.,lengths**.633])
    sample=np.linspace(0.,grid[-2],num,endpoint=False)
    i=grid.searchsorted(sample,side='right')-1
    u=((sample-grid[i])/(grid[i+1]-grid[i]))[:,None,None]
    result=controls[i]+(u*u*(3.-2.*u))*delta[i]+(u*(1.-u))*lengths[i,None,None]*((1.-u)*tangents[i]-u*tangents[i+1])
    return result.transpose(1,0,2)

def firstContact(f):
    # 外侧上卷的液片保持不动，水滴底部的凹槽从接触点向外扩展。
    if f<=47:
        a=e((f-46.)/24.,-.005,.234)
        b=.266*(1+.29*a)
        rad=b*(.992+.017*math.sin(f*.26))
        z=1.465-.01884*f-.000159*f*f-.151*a
        h=.277*(1-a)*(1.+.018*math.cos(f*.264))
        rows=capRows(rad,z,h,151 if f==46 else 133,36,s=(b*(1.+.017*math.sin(f*.26)))/rad,tilt=.104*math.sin(f*.219))
    if f==46:
        bottom=[(.115,.0114),(.110,.0057),(.1127,.0021),(.12,.0009),(.132,.0003)]
        stop=120
    if f==47:
        bottom=[(.188,.024),(.187,.011),(.196,.004),(.214,.0008),(.23,.0)]
        stop=126
    if f==48:
        rows=capRows(.281,.151,.1916,119,31,s=1.006,tilt=-.012)
        bottom=[(.230,.037),(.231,.018),(.242,.006),(.257,-.0007)]
        stop=114
    if f==49:
        rows=capRows(.274,.043,.155,87,30,s=1.014)
        bottom=[(.279,.024),(.283,.01),(.291,.002),(.301,-.001)]
        stop=110
    if f>=50:
        # 质心已低于液面，中心平滑下陷。保留与后帧相同的低频流场。
        rows=[]
        depth,rest,scale=(.052,-.036,.283) if f==50 else (-.031,-.052,.25)
        for a in np.linspace(.00004,1.,26):
            rows.append(loopAt(a*scale,rest+(depth-rest)*(.5+.5*math.cos(a*math.pi))))
        bottom=[]
        stop=103 if f==50 else 98
    return rows+[loopAt(r,h) for r,h in bottom],stop

def dropBreak(f):
    # 从液柱凸起到夹颈。最后一帧的上半椭球和分离后的自由水滴位置、半径、倾斜连贯。
    shape={
        88:(.077,.541,.107,.057,.0005,111,[(.064,.477,.048),(.059,.443,.042)]),
        89:(.080,.559,.109,.059,.0010,124,[(.056,.470,.048),(.052,.438,.043)]),
        90:(.083,.575,.114,.062,.0016,139,[(.044,.466,.052),(.045,.442,.047),(.051,.409,.040)]),
        91:(.086,.590,.118,.065,.0020,151,[(.029,.466,.056),(.029,.450,.051),(.040,.432,.045),(.052,.400,.037)]),
        92:(.089,.605,.1175,.0696,.0025,164,[(.0145,.485,.066),(.009,.477,.062),(.014,.469,.056),(.03,.456,.047),(.045,.432,.040),(.054,.400,.035)])
    }
    r,z,h,cx,cy,angle,knots=shape[f]
    rows=capRows(r,z,h,angle,34,cx,cy)
    for r,q,p in knots:
        rows.append(loopAt(r,q,p,cy*e(q,.40,.50)))
    return rows,33

def reentry(f,old):
    # 水珠沿偏离中心的抛物线回落。把反射接回真实落点，避免水下还保留一层球壳。
    dt=(f-87.)/24.
    cx,cy=(.044+.123*dt,.012*dt)
    if f==116:
        rows=capRows(.089,.0476,.0912,105,23,cx,cy)
        rows.extend(loopAt(r,h,cx,cy) for r,h in ((.087,.015),(.094,.008),(.107,.005)))
    elif f==117:
        rows=capRows(.092,-.015,.084,76,24,cx,cy)
        rows.extend(loopAt(r,h,cx,cy) for r,h in ((.094,-.004),(.105,-.009),(.117,-.009)))
    else:
        # 二次回落压出的凹坑逐步恢复，入射球壳在水下没有独立的折射界面。
        return [old[:,i] for i in range(57)],57
    anchor=rows[-1]
    stop=83
    # 外圈沿余波原坐标恢复高程，保留入水点以外的细节和真实传播相位。
    for t in np.linspace(.031,.969,31):
        line=anchor*(1.-t)+old[:,stop]*t
        ax=np.arctan2(line[1],line[0])%twopi
        radius=np.hypot(line[0],line[1])
        v=radius/np.hypot(old[0,ninner-1,0],old[1,ninner-1,0])*(ninner-1)
        q=ax*N/twopi
        i=np.floor(v).astype(int)
        j=np.floor(q).astype(int)%N
        v=v-i
        q=q-np.floor(q)
        space=old[2]
        z=space[i,j]*(1-q)*(1-v)+space[i+1,j]*(1-q)*v+space[i,(j+1)%N]*q*(1-v)+space[i+1,(j+1)%N]*q*v
        line[2]=anchor[2]+e(t,0.,.11)*(z-anchor[2])
        rows.append(line)
    return rows,stop

def connected(f,x,y,z):
    assert f in weldedFrames
    orig=np.stack((x,y,z))
    if f<=51:rows,stop=firstContact(f)
    elif f<=92:rows,stop=dropBreak(f)
    else:rows,stop=reentry(f,orig)
    part=continuous(rows,[orig[:,stop],orig[:,stop+1]],stop+extraSamples)
    return np.concatenate([part,orig[:,stop:]],axis=1)
