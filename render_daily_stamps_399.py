"""Original 3D daily journal stamps. Each stamp shows its lifetime threshold."""
from pathlib import Path
src=Path('render_village_350.py').read_text();exec(src[:src.index("for kind in (sys.argv")])
out=Path('assets-399');out.mkdir(exist_ok=True)
velvet=mat('Warm felt',(.27,.18,.12));metal=mat('Raised brass',(.74,.49,.17),.30);ivory=mat('Cream enamel',(.85,.76,.53),.45);ink=mat('Midnight enamel',(.13,.25,.35),.38)
def torus(n,loc,r,t,m):
 bpy.ops.mesh.primitive_torus_add(major_segments=64,minor_segments=12,location=loc,major_radius=r,minor_radius=t);return finish(bpy.context.object,n,m,0)
def text(n,body,loc,size,m):
 bpy.ops.object.text_add(location=loc);ob=bpy.context.object;ob.data.body=str(body);ob.data.align_x='CENTER';ob.data.align_y='CENTER';ob.data.size=size;ob.data.extrude=.013;return finish(ob,n,m)
colors=[(1,(.44,.14,.13)),(3,(.38,.22,.11)),(7,(.13,.37,.31)),(14,(.16,.27,.46)),(30,(.39,.14,.31)),(100,(.56,.36,.15))]
cam.location=(0,-1.8,5.5);cam.rotation_euler=(Vector((0,0,.14))-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.ortho_scale=2.2
scene.render.resolution_x=200;scene.render.resolution_y=200;scene.render.film_transparent=True;scene.cycles.samples=48;scene.cycles.use_denoising=False;scene.view_settings.exposure=-.08
for j,(n,c) in enumerate(colors):
 for o in parts:bpy.data.objects.remove(o,do_unlink=True)
 parts.clear();wax=mat('Stamp '+str(n),c,.39)
 cyl('Stamped brass collar',(0,0,.075),.74,.148,metal,64)
 cyl('Enamel face',(0,0,.161),.65,.08,wax,64);torus('Outer engraving',(0,0,.212),.60,.022,metal)
 # Seven tiny punched stars at the edge, with number of stars earned represented by tier only.
 for i in range(7):
  a=pi*.14+i*pi*.12
  ball('Raised bead',(cos(a)*.47,sin(a)*.47,.226),.035,ivory if i<=j else metal,(1,1,.36))
 # Calendar page and the earned lifetime count.
 cube('Calendar plaque',(0,-.045,.23),(.78,.68,.045),ivory,.046)
 for x in [-.23,.23]:cube('Binder ring',(x,.31,.264),(.07,.17,.055),metal,.018)
 cube('Calendar header',(0,.17,.267),(.69,.09,.024),ink,.012)
 text('Threshold text',n,(0,-.13,.269),.36 if n<100 else .27,ink)
 scene.render.filepath=str(out/(str(n)+'.png'));bpy.ops.render.render(write_still=True)
print('COMPLETE original daily journal seals')
