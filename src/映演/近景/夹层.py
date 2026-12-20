# 将现有的折角面镜展开为弧长和真实高度。内衬与前玻璃之间的余量只有几厘米。
def visorLayers(head,normals):
    order=np.vstack([np.r_[0,1,np.arange(4,184,2)],np.r_[3,2,np.arange(5,184,2)],
                     np.arange(184,552).reshape(4,92)[:,[1,0,*range(2,92)]]])
    grid=np.hstack([order[:,::-1],order[:,1:]+552])
    pos=head[grid]
    nrm=normals[grid]
    assert np.max(abs(np.diff(pos,axis=1)))<.07
    lo=pos[0,:,1].copy()
    hi=pos[-1,:,1].copy()
    lengths=np.linalg.norm(np.diff(pos[3][:,[0,2]],axis=0),axis=1)
    arc=np.r_[0.,np.cumsum(lengths)];arc-=arc[91]
    # 两侧曲率不同，按当前的局部法线放置每个金属孔壁，保持转动时的视差。
    def place(x,y,depth):
        x=np.clip(x,arc[0],arc[-1]);index=np.interp(x,arc,np.arange(len(arc)))
        a=np.clip(index.astype('i'),0,len(arc)-2)
        u=index-a
        def edge(array):return array[a]*(1.-u)+array[a+1]*u
        b,h=edge(lo),edge(hi)
        y=np.clip(y,b,h)
        v=np.clip((y-b)/(h-b)*5,0.,5.)
        r=np.clip(v.astype('i'),0,4);f=(v-r)[...,None];u=u[...,None]
        def remap(data):
            return ((1.-u)*data[r,a]+u*data[r,a+1])*(1-f)+((1.-u)*data[r+1,a]+u*data[r+1,a+1])*f
        pts=remap(pos)-remap(nrm)*np.asarray(depth)[...,None]
        coords=np.stack([y-b,h-y,x],axis=-1)
        return pts,coords
    def sheet(name,points,faces,profile,mat):
        mesh=bpy.data.meshes.new(name)
        mesh.from_pydata(points.reshape(-1,3).tolist(),[],faces.tolist())
        mesh.update()
        mesh.attributes.new('封边','FLOAT_VECTOR','POINT').data.foreach_set('vector',np.ascontiguousarray(profile.ravel(),dtype='f4'))
        mesh.materials.append(mat)
        return attach(name,mesh)
    def glowInk(name,metal):
        mat=start(name)
        nd=node('SeparateXYZ');put(nd,0,attr('封边')['Vector'])
        low,top,s=nd.outputs
        def down(distance,gain):return mathop('EXPONENT',mul(distance,-gain))
        def spot(x,o,period):
            u=mul(sub(x,o),1./period)
            return mathop('DIVIDE',1.,add(1.,mul(u,u)))
        spot0=spot(s,-2.47,.31);spot1=spot(s,1.67,.42)
        hot=add(add(mul(1.56,spot0),mul(1.14,spot1)),add(mul(.58,spot(s,-.945,.187)),mul(.96,spot(s,.864,.273))))
        rim=add(add(mul(9.61,down(low,13.9)),mul(8.12,down(top,19.8))),mul(5.9,down(sub(3.573,mathop('ABSOLUTE',s)),23)))
        feather=add(mul(.4,down(low,4.6)),mul(.275,down(top,5.1)))
        pos=node('NewGeometry').outputs['Position']
        noise=add(.168,mul(1.43,tex(pos,3.959,3.1,.53)))
        energy=node('Value').outputs[0]
        for frame,amount in [(0,.981),(4,1.137),(12,1.243),(20,1.031),(27,.93)]:
            change(energy,amount,frame)
        base=add(.038,add(mul(.068,hot),add(feather,mul(2.92,mul(down(low,4.93),hot)))))
        if metal:
            cell=add(mul(.153,hot),mul(.381,base))
            beam=add(mul(rim,.861),add(.217,cell))
            out=blend(1.,(1.,.486,.098,1.),mul(beam,mul(noise,energy)),'MULTIPLY')
            extra=blend(1.,(1.,.824,.343,1.),mul(.739,rim),'MULTIPLY')
        else:
            light=mul(energy,mul(noise,add(.008,mul(.647,base))))
            out=blend(1.,(1.,.279,.012,1.),light,'MULTIPLY')
            extra=blend(1.,(1.,.629,.103,1.),mul(.642,rim),'MULTIPLY')
        paint=node('BsdfPrincipled')
        put(paint,'Base Color',(.287,.178,.035,1) if metal else (.025,.013,.003,1))
        put(paint,'Metallic',.855 if metal else .32)
        put(paint,'Roughness',.32 if metal else .46)
        put(paint,'Emission Color',blend(1.,out,extra,'ADD'))
        put(paint,'Emission Strength',1.)
        chain(paint.outputs[0])
        return mat
    # 背面按孔距布设导光层，黑框压在其后。
    x,y=np.meshgrid(arc,np.arange(22)/21.)
    y=lo+y*(hi-lo)
    back,uvw=place(x,y,.0214)
    b=np.arange(x.size,dtype='i').reshape(x.shape)[:-1,:-1].ravel()
    w=x.shape[1]
    faces=b[:,None]+np.array([0,1,w+1,w])
    sheet('琥珀色背板',back,faces,uvw,glowInk('琥珀背板的分区导光',False))
    # 挤出六边形蜂窝壁。外缘、斜切面、内壁各有自己的厚度与掠射方向。
    pitch=.1251
    rows,cols=np.meshgrid(np.arange(-13,13),np.arange(-30,31))
    tx=(cols+(rows%2)*.5)*pitch
    ty=rows*(math.sqrt(3)*.5*pitch)+84.21
    inside=(tx>arc[0]-pitch)&(tx<arc[-1]+pitch)&(ty>np.interp(tx,arc,lo)-pitch)&(ty<np.interp(tx,arc,hi)+pitch)
    xs=tx[inside][:,None,None];ys=ty[inside][:,None,None]
    theta=(np.arange(6)/3.+1./6.)*pi
    radius=pitch/math.sqrt(3)*np.array([1.000,.963,.918,.916])[None,:,None]
    x=xs+radius*np.cos(theta);y=ys+radius*np.sin(theta)
    depth=np.array([.009,.0074,.0091,.0192])[None,:,None]
    pane,attri=place(x,y,depth)
    faces=[]
    for i in range(3):
        for j in range(6):
            j1=(j+1)%6
            faces.append([i*6+j,i*6+j1,i*6+j1+6,i*6+j+6])
    faces=(np.arange(len(xs))[:,None,None]*24+np.asarray(faces)).reshape(-1,4)
    span=pane.reshape(-1,3)[faces]
    a=np.linalg.norm(np.cross(span[:,1]-span[:,0],span[:,3]-span[:,0]),axis=1)
    sheet('曲面夹层与蜂窝遮光格',pane,faces[a>.000000012],attri,glowInk('蜂窝金属镀层',True))
    print(logPrefix,'面罩展开长',arc[-1]-arc[0],'蜂窝单元',len(xs),'金属侧面',np.sum(a>1.2e-8),flush=True)
