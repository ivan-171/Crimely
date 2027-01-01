"""Front-facing clock WITHOUT hands, for overlaying the report's exact time."""
from pathlib import Path
src=Path('render_village_350.py').read_text();exec(src[:src.index("for kind in (sys.argv")])
out=Path('assets-355');out.mkdir(exist_ok=True)
cyl('Clock casing',(0,0,0),1,.25,wood,64,(pi/2,0,0))
cyl('Brass rim',(0,-.16,0),.96,.07,gold,64,(pi/2,0,0))
cyl('Ivory face',(0,-.215,0),.87,.04,cream,64,(pi/2,0,0))
for i in range(12):
 a=i*pi/6;cube('Hour marker',(sin(a)*.75,-.242,cos(a)*.75),(.035,.015,.11 if i%3==0 else .075),wood,.004,(0,a,0))
# Flat camera: the hand pivots added in SVG must be mathematically exact.
cam.location=(0,-6,0);cam.rotation_euler=(Vector((0,0,0))-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.ortho_scale=2.3
scene.render.resolution_x=320;scene.render.resolution_y=320;scene.render.film_transparent=True;scene.cycles.samples=88;scene.cycles.use_denoising=False;scene.view_settings.exposure=-.25
scene.render.filepath=str(out/'clockface.png');bpy.ops.render.render(write_still=True)
print('CLOCK 355 COMPLETE')
