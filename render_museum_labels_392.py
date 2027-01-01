"""Original 3D museum donations; no donor or answer information in images."""
from pathlib import Path
src=Path('render_village_350.py').read_text();exec(src[:src.index("for kind in (sys.argv")])
out=Path('assets-392');out.mkdir(exist_ok=True)
brass=mat('Antique brass',(.63,.42,.13),.32);cream=mat('Ivory porcelain',(.90,.86,.72),.27);blue=mat('Cobalt glaze',(.08,.27,.39),.34);paper=mat('Ivory paper',(.82,.73,.53),.73);dark=mat('Dark walnut',(.20,.11,.07),.45);rust=mat('Burnished copper',(.47,.22,.11),.38);glass=mat('Pale warm glass',(.76,.67,.40),.28)
def clear():
 for o in parts:bpy.data.objects.remove(o,do_unlink=True)
 parts.clear()
def compass():
 cyl('Compass rim',(0,0,.15),.62,.24,brass,64)
 cyl('Ivory dial',(0,0,.285),.54,.035,paper,64)
 for i in range(12):
  a=i*2*pi/12; o=cube('Dial mark',(cos(a)*.47,sin(a)*.47,.312),(.08,.025,.018),dark,.003);o.rotation_euler.z=a
 mesh('North needle',[(0,.4,.34),(-.10,-.04,.34),(.10,-.04,.34)],[(0,1,2)],rust)
 mesh('South needle',[(0,-.4,.34),(-.10,.04,.34),(.10,.04,.34)],[(0,1,2)],blue)
 cyl('Pivot',(0,0,.347),.055,.03,brass,24)
def cup():
 cyl('Saucer',(0,0,.07),.68,.105,cream,64)
 cyl('Foot',(0,0,.18),.36,.16,blue,48)
 # Lathed ceramic wall with rounded volume and visible hollow.
 profile=[(.29,.2),(.36,.25),(.44,.55),(.46,.79),(.445,.85),(.414,.85),(.409,.79),(.385,.57),(.30,.30),(.20,.26),(0,.26)]
 verts=[(r*cos(t*2*pi/64),r*sin(t*2*pi/64),z) for r,z in profile for t in range(64)]
 faces=[(j*64+i,j*64+(i+1)%64,(j+1)*64+(i+1)%64,(j+1)*64+i) for j in range(len(profile)-1) for i in range(64)]
 obj=mesh('Porcelain cup',verts,faces,cream); 
 if obj:
  for f in obj.data.polygons:f.use_smooth=True
 bpy.ops.mesh.primitive_torus_add(major_radius=.23,minor_radius=.052,location=(.48,0,.55),rotation=(pi/2,0,0),major_segments=40,minor_segments=12)
 ob=bpy.context.object;ob.data.materials.append(cream);parts.append(ob)
def musicbox():
 cube('Music box',(0,0,.25),(1.15,.85,.48),dark,.06)
 cube('Lid',(0,0,.507),(1.18,.88,.12),oak,.045)
 cube('Brass front plate',(0,-.44,.27),(.46,.035,.15),brass,.012)
 cyl('Small key',(.55,0,.5),.08,.12,brass,24)
 for x in [-.42,.42]:
  for y in [-.29,.29]:ball('Foot',(x,y,.04),.08,brass,(1,1,.6))
def lantern():
 cyl('Foot',(0,0,.12),.45,.18,rust,48)
 cyl('Amber window',(0,0,.54),.35,.67,glass,48)
 for i in range(4):
  a=i*pi/2+pi/4;cyl('Window frame',(cos(a)*.35,sin(a)*.35,.55),.038,.70,rust,16)
 cyl('Top ring',(0,0,.91),.44,.10,rust,48)
 bpy.ops.mesh.primitive_cone_add(vertices=48,radius1=.40,radius2=.12,depth=.22,location=(0,0,1.05));ob=bpy.context.object;ob.data.materials.append(rust);parts.append(ob)
 bpy.ops.mesh.primitive_torus_add(major_radius=.13,minor_radius=.035,location=(0,0,1.20),rotation=(pi/2,0,0),major_segments=32,minor_segments=12)
 ob=bpy.context.object;ob.data.materials.append(brass);parts.append(ob)
cam.location=(3,-4.5,4);cam.rotation_euler=(Vector((0,0,.45))-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.ortho_scale=2
scene.render.resolution_x=240;scene.render.resolution_y=240;scene.render.film_transparent=True;scene.cycles.samples=48;scene.cycles.use_denoising=False;scene.view_settings.exposure=-.08
for key,fn in [('compass',compass),('cup',cup),('musicbox',musicbox),('lantern',lantern)]:
 clear();fn();scene.render.filepath=str(out/(key+'.png'));bpy.ops.render.render(write_still=True)
print('COMPLETE four original museum donations')
