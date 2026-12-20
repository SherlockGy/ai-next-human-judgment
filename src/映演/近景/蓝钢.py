from pathlib import Path
scene_file = Path('映演/近景/面罩布景.py')
exec(compile(scene_file.read_text(encoding='utf8'), str(scene_file), 'exec'))
for i in frames:

    out=directory/('%04d.png'%i)
    if width>=3000:
        cy.samples=samples if i<26 else min(samples,76 if i<44 else 52)
        for o in bpy.data.objects:
            if o.name in ('额灯光束','左后轮廓的散射','背鳍后侧的散射'):o.hide_render=i>23
            if o.name in ('琥珀色背板','曲面夹层与蜂窝遮光格'):o.hide_render=i>28
    scene.frame_set(i)
    scene.render.filepath=str(out)
    t=time.perf_counter()
    bpy.ops.render.render(write_still=True)
    print(logPrefix,'输出',out.name,'耗时 %.2f 秒'%(time.perf_counter()-t),flush=True)
