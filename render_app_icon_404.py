"""Original hand-crafted 3D icon: notebook and brass magnifier."""
from pathlib import Path
src=Path('render_village_350.py').read_text();exec(src[:src.index('for kind in (sys.argv')])
for ob in list(parts):bpy.data.objects.remove(ob,do_unlink=True)
parts.clear()
base=mat('Burgundy leather',(.23,.055,.075),.56);page=mat('Ivory pages',(.82,.72,.52),.55);cover=mat('Forest blue notebook',(.11,.20,.27),.43);brass=mat('Warm polished brass',(.83,.51,.15),.29);wood2=mat('Dark walnut grip',(.20,.075,.035),.50);ink=mat('Blue writing',(.15,.23,.33),.65)
def torus(n,loc,r,t,m):
 bpy.ops.mesh.primitive_torus_add(major_segments=80,minor_segments=20,location=loc,major_radius=r,minor_radius=t);return finish(bpy.context.object,n,m,0)
cube('Full icon background',(0,0,-.17),(4,4,.28),base,.06)
a=-.15
# Closed detective notebook, placed on the background; all detail lies inside the safe central region.
cube('Leather back',(-.22,.05,.035),(1.32,1.52,.11),cover,.07,(0,0,a))
cube('Paper block',(-.22,.05,.125),(1.22,1.42,.14),page,.04,(0,0,a))
cube('Ivory front cover',(-.22,.05,.235),(1.32,1.52,.10),page,.06,(0,0,a))
cube('Notebook spine',(-.84,.14,.245),(.14,1.43,.105),cover,.04,(0,0,a))
for j,l in enumerate([.70,.57,.67]):cube('Ink line',(-.28,.49-j*.15,.298),(l,.028,.012),ink,.004,(0,0,a))
cube('Small bookmark',(-.20,-.77,.16),(.15,.24,.03),brass,.012,(0,0,a))
# Brass lens rim, transparent center represented by the notebook and paper underneath.
for z,r,t in [(.42,.43,.075),(.48,.43,.042)]:torus('Magnifier rim',(.22,.15,z),r,t,brass)
# Handle follows the lower-right diagonal, ending distinctly within the safe area.
cube('Brass neck',(.58,-.25,.39),(.15,.40,.12),brass,.04,(0,0,.72))
cube('Walnut handle',(.80,-.49,.38),(.21,.56,.18),wood2,.08,(0,0,.72))
cube('Brass handle cap',(.96,-.68,.38),(.22,.13,.18),brass,.035,(0,0,.72))
cam.location=(0,-.7,6.6);cam.rotation_euler=(Vector((0,0,.05))-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.ortho_scale=2.75
scene.render.resolution_x=512;scene.render.resolution_y=512;scene.render.film_transparent=False;scene.cycles.samples=128;scene.cycles.use_denoising=False;scene.view_settings.exposure=-.08
scene.render.filepath=str(Path('icon-512.png'));bpy.ops.render.render(write_still=True)
