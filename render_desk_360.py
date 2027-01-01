"""Original 3D detective desk and neutral dossier prop; no case-dependent clues or identity."""
from pathlib import Path
src=Path('render_evidence_355.py').read_text();exec(src[:src.index('scene.render.resolution_x=360')])
out=Path('assets-360');out.mkdir(exist_ok=True)
leather=mat('Midnight leather blotter',(.15,.19,.23),.83);stitch=mat('Brass thread',(.55,.38,.20),.77);foldercol=mat('Buff folder',(.74,.58,.34));photo=mat('Neutral photo backing',(.73,.65,.49));seal=mat('Bordeaux label',(.36,.09,.13))
scene.render.resolution_x=1000;scene.render.resolution_y=320;scene.render.film_transparent=False;scene.cycles.samples=80;scene.cycles.use_denoising=False;scene.view_settings.exposure=-.25
cam.location=(0,0,9);cam.rotation_euler=(Vector((0,0,0))-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.ortho_scale=8.2
cube('Walnut desk',(0,0,-.17),(9.2,3.8,.34),wood,.035)
cube('Leather writing insert',(0,0,.03),(7.7,2.38,.10),leather,.09)
for x in [-3.68,3.68]:cube('Vertical binding',(x,0,.087),(.028,2.12,.01),stitch,.005)
for y in [-1.03,1.03]:cube('Horizontal binding',(0,y,.087),(7.4,.026,.01),stitch,.005)
for x in [-3.65,3.65]:
 for y in [-1.0,1.0]:cyl('Brass corner tack',(x,y,.10),.047,.015,gold,20)
scene.render.filepath=str(out/'desk.png');bpy.ops.render.render(write_still=True)
for o in parts:bpy.data.objects.remove(o,do_unlink=True)
parts.clear();scene.render.resolution_x=360;scene.render.resolution_y=270;scene.render.film_transparent=True;cam.location=(1.6,-4.8,6.6);cam.rotation_euler=(Vector((0,0,.15))-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.ortho_scale=2.1
cube('Back folder',(0,0,.08),(1.38,1.0,.13),foldercol,.055,(0,0,.10));cube('Folder tab',(.42,.55,.09),(.36,.24,.13),foldercol,.025,(0,0,.10))
for i,(x,y,a) in enumerate([(-.22,.04,-.19),(.17,.00,.16)]):
 cube('Neutral identity card',(x,y,.17+i*.055),(.72,.93,.055),ivory,.025,(0,0,a))
 cube('Photo silhouette card',(x,y+.17,.204+i*.055),(.42,.42,.015),photo,.02,(0,0,a))
 for j in range(3):cube('Record ruling',(x,y-.13-j*.10,.205+i*.055),(.46-.04*(j%2),.022,.008),ink,.003,(0,0,a))
cube('Burgundy folder label',(.34,-.32,.32),(.45,.17,.04),seal,.016,(0,0,.16));cube('Label rule',(.34,-.32,.344),(.31,.022,.006),ivory,.002,(0,0,.16))
scene.render.filepath=str(out/'dossiers.png');bpy.ops.render.render(write_still=True)
print('COMPLETE 360')
