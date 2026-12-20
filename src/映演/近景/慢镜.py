# 继承蓝钢的网格、灯光及材质，按物理时钟重采样镜头，渲染器会重算快门内的速度和反射。
from pathlib import Path
import json
sourcePath=Path('映演/近景/面罩布景.py')
sourceCode=sourcePath.read_text(encoding='utf8')

exec(compile(sourceCode,str(sourcePath),'exec'))
logPrefix='[reframeVisor 面罩慢移][scene=01]'

# 起步用三分之一速度，后半秒无加速度突变地回到原机位速度。
def sourceFrame(q):
    if q<=12:return q/3.
    if q>=24:return q-12.
    u=(q-12)/12.
    return q/3.+8*(u**3-.5*u**4)

timeline=list(range(-3,31))
fractions=[sourceFrame(q) for q in timeline]
nCurves=0
for action in bpy.data.actions:
    for layer in action.layers:
        for strip in layer.strips:
            for bag in strip.channelbags:
                for curve in bag.fcurves:
                    values=[curve.evaluate(q) for q in fractions]
                    points=curve.keyframe_points
                    points.clear()
                    points.add(len(timeline))
                    points.foreach_set('co',np.column_stack((timeline,values)).astype('f').ravel())
                    for key in points:key.interpolation='LINEAR'
                    curve.update()
                    nCurves+=1

assert nCurves>=18
for i in frames:
    assert 0<=i<24
    out=directory/('%04d.png'%i)
    scene.frame_set(i)
    scene.render.filepath=str(out)
    t=time.perf_counter()
    bpy.ops.render.render(write_still=True)
    print(logPrefix,'输出',out.name,'耗时 %.2f 秒'%(time.perf_counter()-t),flush=True)
