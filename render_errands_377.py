"""Small original parcels and wax-sealed envelopes for the village errands."""
from pathlib import Path
src=Path('render_discoveries_358.py').read_text();exec(src[:src.rindex('scene.render.resolution_x=360')])
out=Path('assets-377');out.mkdir(exist_ok=True)
burlap=mat('Seed paper',(.56,.36,.18),.86)
tapes={'red':mat('Red cotton cord',(.45,.085,.045),.76),'green':mat('Green cotton cord',(.10,.31,.14),.76)}
def bag(color):
 sphere('Paper seed pouch',(0,0,.50),.50,burlap,(.85,.56,1.05))
 cube('Paper top',(0,0,1.02),(.58,.14,.29),burlap,.035)
 torus('Tied cord',(0,0,.91),.22,.042,color)
 for x in [-.18,.18]:torus('Ribbon loop',(x,-.21,.91),.17,.029,color,(pi/2,0,x*2))
 for x in [-1,1]:line('Ribbon end',[(0,-.25,.90),(x*.12,-.29,.79),(x*.16,-.31,.72)],.025,color)
 cube('Empty seed label',(0,-.28,.49),(.41,.026,.29),ivory,.015)
 for x in [-.15,.15]:line('Card trim',[(x,-.30,.40),(x,-.30,.58)],.008,gold)
def envelope():
 for i in range(3):cube('Ivory envelope',(.04*i,.035*i,.095+i*.075),(1.36,.88,.105),ivory,.024,(0,0,.035*i))
 for a,b in [((-.64,.42,.29),(0,-.10,.29)),((.64,.42,.29),(0,-.10,.29)),((-.64,-.42,.29),(-.20,-.08,.29)),((.64,-.42,.29),(.20,-.08,.29))]:line('Paper folds',[a,b],.015,oak)
 cyl('Seal',(0,-.07,.31),.16,.045,red,48);torus('Seal ring',(0,-.07,.337),.10,.013,gold)
scene.render.resolution_x=300;scene.render.resolution_y=300;scene.render.film_transparent=True;scene.cycles.samples=48;scene.cycles.use_denoising=False;scene.view_settings.exposure=-.08;cam.data.ortho_scale=1.95
for k,f,loc,target in [('seed-red',lambda:bag(tapes['red']),(1.5,-5,2.4),(0,0,.61)),('seed-green',lambda:bag(tapes['green']),(1.5,-5,2.4),(0,0,.61)),('envelopes',envelope,(2,-4,5),(0,0,.20))]:
 for o in parts:bpy.data.objects.remove(o,do_unlink=True)
 parts.clear();f();cam.location=loc;cam.rotation_euler=(Vector(target)-cam.location).to_track_quat('-Z','Y').to_euler()
 scene.render.filepath=str(out/(k+'.png'));bpy.ops.render.render(write_still=True)
print('COMPLETE 377')
