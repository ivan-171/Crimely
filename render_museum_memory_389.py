"""Original commemorative museum keepsake, a decorative token only."""
from pathlib import Path
src=Path('render_village_350.py').read_text();exec(src[:src.index("for kind in (sys.argv")])
out=Path('assets-389');out.mkdir(exist_ok=True)
brass=mat('Antique brass',(.69,.46,.14),.29);paper2=mat('Warm card stock',(.84,.72,.53),.85);ink2=mat('Deep mineral ink',(.10,.24,.25),.68)
for o in parts:bpy.data.objects.remove(o,do_unlink=True)
parts.clear()
cube('Commemorative card',(0,0,.065),(1.2,1.52,.11),paper2,.04)
cube('Printed museum label', (0,.26,.13),(.96,.54,.018),ink2,.026)
# Gold museum emblem: pediment and three columns, raised and readable at small scale.
mesh('Pediment',[(-.36,.39,.158),(.36,.39,.158),(0,.64,.158)],[(0,1,2)],brass)
for x in [-.24,0,.24]:cube('Column',(x,.21,.162),(.085,.29,.036),brass,.012)
cube('Base',(0,.03,.164),(.74,.055,.036),brass,.012)
for y in [-.21,-.37,-.53]:cube('Decorative ruled line',(0,y,.13),(.79,.025,.01),ink2,.005)
cyl('Keeper seal',(.39,-.58,.157),.16,.065,terra,48)
ball('Seal relief',(.39,-.58,.20),.065,brass,(1,1,.22))
cam.location=(2.2,-4.0,4.5);cam.rotation_euler=(Vector((0,0,.07))-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.ortho_scale=2.2
scene.render.resolution_x=240;scene.render.resolution_y=240;scene.render.film_transparent=True;scene.cycles.samples=48;scene.cycles.use_denoising=False;scene.view_settings.exposure=-.08
scene.render.filepath=str(out/'museum-card.png');bpy.ops.render.render(write_still=True)
print('COMPLETE original museum keepsake')
