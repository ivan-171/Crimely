"""Five original, neutral conversation dioramas. Neither clue art nor factual reconstruction."""
from pathlib import Path
src=Path('render_village_350.py').read_text();exec(src[:src.index("for kind in (sys.argv")])
out=Path('assets-378');out.mkdir(exist_ok=True)
wallmats={k:mat(k+' limewash',v,.8) for k,v in {'station':(.34,.44,.47),'station-night':(.24,.27,.39),'cafe':(.56,.36,.25),'garden':(.29,.43,.32),'clock':(.47,.33,.23)}.items()}
ivory=mat('Ivory linen',(.76,.67,.47));plantmat=mat('Leaf green',(.18,.37,.11));potmat=mat('Terracotta',(.63,.28,.13));glassday=mat('Frosted daylight',(.53,.69,.74));glassnight=mat('Frosted evening',(.19,.25,.44));lamp=mat('Amber shade',(.91,.67,.28));brick2=mat('Brick wine',(.39,.17,.12));gear=mat('Turned brass',(.63,.43,.15),.3)
def torus(n,loc,r,t,m,rot=None):
 bpy.ops.mesh.primitive_torus_add(major_segments=40,minor_segments=12,location=loc,major_radius=r,minor_radius=t,rotation=rot or (0,0,0));return finish(bpy.context.object,n,m,0)
def base(k):
 cube('Plaster back',(0,1.08,1.60),(7.7,.22,3.35),wallmats[k],.035);cube('Oak floor',(0,-.40,-.07),(7.7,3.30,.16),oak,.055)
 for i in range(13):
  y=-1.87+i*.24
  for x in [-2.86,-.95,.96,2.87]:cube('Floor plank',(x,y,.02),(1.89,.23,.035),oak if (i%2) else wood,.007)
 for i in range(13):cube('Wainscot vertical',(-3.59+i*.60,.93,.43),(.05,.05,.80),wood,.005)
 cube('Wainscot top',(0,.91,.85),(7.7,.11,.08),oak,.012)
def window(x,night=False):
 cube('Frosted window',(x,.91,2.14),(1.28,.045,1.24),glassnight if night else glassday,.015)
 for dx in [-.67,.67,0]:cube('Frame upright',(x+dx,.83,2.14),(.067,.10,1.37),oak,.012)
 for z in [1.50,2.15,2.78]:cube('Frame rail',(x,.83,z),(1.40,.10,.065),oak,.012)
 cube('Window sill',(x,.70,1.47),(1.48,.29,.12),oak,.02)
def counter(x,y,w=1.4,z=.85):
 cube('Tabletop',(x,y,z),(w,.62,.12),oak,.03)
 for dx in [-w*.38,w*.38]:
  for dy in [-.24,.24]:cube('Leg',(x+dx,y+dy,z/2),(.10,.10,z),wood,.015)
 return z+.09
def cup(x,y,z):
 cyl('Saucer',(x,y,z),.17,.023,ivory,32);cyl('Mug',(x,y,z+.09),.11,.16,ivory,32);torus('Handle',(x+.10,y,z+.09),.075,.022,ivory,(pi/2,0,0))
def plant(x,y,z):
 bpy.ops.mesh.primitive_cone_add(vertices=32,radius1=.19,radius2=.26,depth=.32,location=(x,y,z+.16));finish(bpy.context.object,'Flowerpot',potmat,.023)
 for j in range(7):
  a=j*2.39;zz=z+.40+j*.055;leaf=ball('Leaf',(x+.17*cos(a),y+.17*sin(a),zz),.18,plantmat,(1,.55,.3));leaf.rotation_euler=(.2,.3,a)
def station(night=False):
 base('station-night' if night else 'station');window(-2.2,night);window(2.2,night)
 for x in [-3.23,3.23]:
  cube('Station bench',(x,.3,.49),(.90,.55,.11),oak,.04);cube('Bench back',(x,.55,.75),(.90,.10,.46),oak,.04)
  for dx in [-.33,.33]:cube('Bench feet',(x+dx,.31,.23),(.10,.43,.47),wood,.015)
  cyl('Lamppost base',(x,.72,.07),.19,.14,wood,32);cyl('Lamppost',(x,.72,1.43),.055,2.70,wood,24);ball('Milk glass lamp',(x,.72,2.74),.19,lamp,(1,1,1.16))
def cafe():
 base('cafe');window(0)
 for x in [-2.85,2.85]:
  z=counter(x,.35,1.45,.95);cup(x-.27,.24,z);cup(x+.26,.25,z)
  for y in [1.40,1.71,2.02]:
   cube('Cup shelf',(x,.72,y),(1.58,.44,.07),oak,.011)
   for dx in [-.50,0,.50]:cup(x+dx,.73,y+.04)
def garden():
 base('garden')
 for x in [-2.55,0,2.55]:window(x)
 for x in [-2.85,2.85]:
  z=counter(x,.22,1.45,.87)
  for dx in [-.42,0,.42]:plant(x+dx,.22,z)
  plant(x,.55,.05)
def clockroom():
 base('clock')
 for x in [-2.75,2.75]:
  z=counter(x,.32,1.54,.92)
  for i,r in enumerate([.19,.25,.15]):
   xx=x-.44+i*.42;torus('Gear ring',(xx,.23,z+.13),r,.025,gear,(pi/2,0,0));cyl('Gear hub',(xx,.23,z+.13),r*.35,.05,gear,32,(pi/2,0,0))
   for j in range(10):
    a=j*pi/5;cube('Gear teeth',(xx+r*sin(a),.23,z+.13+r*cos(a)),(.06,.05,.08),gear,.008,(0,a,0))
  cube('Tool shelf',(x,.68,2.20),(1.28,.23,.10),oak,.02)
  for dx in [-.4,0,.4]:cyl('Tool handle',(x+dx,.64,1.98),.06,.31,wood,24)
scene.render.resolution_x=760;scene.render.resolution_y=320;scene.render.film_transparent=False;scene.cycles.samples=64;scene.cycles.use_denoising=False;scene.view_settings.exposure=-.25
cam.location=(0,-8.5,3.9);cam.rotation_euler=(Vector((0,-.1,1.50))-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.ortho_scale=7.6
for k,f in [('station',station),('station-night',lambda:station(True)),('cafe',cafe),('garden',garden),('clock',clockroom)]:
 for o in parts:bpy.data.objects.remove(o,do_unlink=True)
 parts.clear();f()
 for name,loc,power,col in [('Key',(-4,-5,6),750 if k in ['station-night','clock'] else 900,(1,.82,.62)),('Fill',(4,-4,4),330,(.78,.87,1)),('Rim',(1,-.3,4),70,(1,.92,.72))]:
  o=bpy.data.objects[name];o.location=loc;o.data.energy=power;o.data.color=col;o.rotation_euler=(Vector((0,-.3,1.1))-o.location).to_track_quat('-Z','Y').to_euler()
 scene.render.filepath=str(out/(k+'.png'));bpy.ops.render.render(write_still=True)
print('COMPLETE 378')
