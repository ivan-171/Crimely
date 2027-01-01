"""Original collectible brass-backed wax seals, plus eight fixed-position wall frames."""
from pathlib import Path
src=Path('render_village_350.py').read_text();exec(src[:src.index("for kind in (sys.argv")])
out=Path('assets-379');out.mkdir(exist_ok=True)
wax={k:mat(k+' wax',v,.42) for k,v in {'post':(.47,.075,.055),'seeds':(.13,.35,.17),'clock':(.10,.24,.42)}.items()}
velvet=mat('Warm felt',(.26,.17,.12),.9);metal=mat('Raised gold',(.72,.49,.18),.32);paper2=mat('Cream card',(.8,.71,.52),.82)
def torus(n,loc,r,t,m,rot=None):
 bpy.ops.mesh.primitive_torus_add(major_segments=40,minor_segments=12,location=loc,major_radius=r,minor_radius=t,rotation=rot or (0,0,0));return finish(bpy.context.object,n,m,0)
def line(n,coords,r,m):
 c=bpy.data.curves.new(n,'CURVE');c.dimensions='3D';c.resolution_u=1;c.bevel_depth=r;c.bevel_resolution=3;sp=c.splines.new('POLY');sp.points.add(len(coords)-1)
 for p,co in zip(sp.points,coords):p.co=(*co,1)
 o=bpy.data.objects.new(n,c);bpy.context.collection.objects.link(o);o.data.materials.append(m);parts.append(o)
def badge(k,x=0):
 cyl('Brass mount',(x,0,.07),.51,.13,metal,48);cyl('Wax face',(x,0,.15),.46,.11,wax[k],48);torus('Gilt rim',(x,0,.207),.414,.027,metal)
 for j in range(24):
  a=j*pi/12;ball('Rim bead',(x+.383*cos(a),.383*sin(a),.208),.016,metal)
 z=.224
 if k=='post':
  cube('Envelope relief',(x,0,z),(.52,.36,.025),metal,.024)
  line('Engraved folds',[(x-.24,.16,z+.018),(x,-.03,z+.018),(x+.24,.16,z+.018)],.018,wax[k])
 elif k=='seeds':
  line('Sprig',[(x-.15,-.25,z),(x,-.06,z),(x+.12,.23,z)],.025,metal)
  for xx,yy,rot in [(-.095,-.08,-.9),(.085,.01,.9),(.02,.13,-.7),(.16,.18,.6)]:
   l=ball('Leaf',(x+xx,yy,z),.11,metal,(1.6,.65,.16));l.rotation_euler=(0,0,rot)
 else:
  torus('Clock relief',(x,0,z),.265,.028,metal)
  for j in range(12):
   a=j*pi/6;line('Hour mark',[(x+.19*sin(a),.19*cos(a),z),(x+.23*sin(a),.23*cos(a),z)],.013,metal)
  line('Clock hands',[(x,-.145,z),(x,0,z),(x+.16,.095,z)],.023,metal)
def display(mask):
 cube('Walnut outer mount',(0,0,.055),(3.86,1.35,.11),wood,.06)
 cube('Inner lip',(0,0,.114),(3.69,1.20,.06),oak,.035)
 cube('Felt tray',(0,0,.153),(3.53,1.04,.025),velvet,.025)
 for i,k in enumerate(['post','seeds','clock']):
  x=(i-1)*1.17
  torus('Empty circular recess',(x,0,.169),.48,.016,oak)
  if mask&(1<<i):badge(k,x)
def render(k,f,scale,w,h):
 for o in parts:bpy.data.objects.remove(o,do_unlink=True)
 parts.clear();f();cam.location=(0,0,8);cam.rotation_euler=(Vector((0,0,0))-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.ortho_scale=scale
 scene.render.resolution_x=w;scene.render.resolution_y=h;scene.render.filepath=str(out/(k+'.png'));bpy.ops.render.render(write_still=True)
scene.render.film_transparent=True;scene.cycles.samples=48;scene.cycles.use_denoising=False;scene.view_settings.exposure=-.08
for k in wax:render(k,lambda k=k:badge(k),1.25,300,300)
for n in range(8):render('frame-'+str(n),lambda n=n:display(n),4.15,500,180)
print('COMPLETE 379')
