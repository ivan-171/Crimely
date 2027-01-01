"""Original 3D exterior station set with narrative-dependent restoration and train."""
from pathlib import Path
src=Path('render_village_350.py').read_text();exec(src[:src.index("for kind in (sys.argv")])
out=Path('assets-353');out.mkdir(exist_ok=True)
grass=mat('Meadow',(.28,.40,.23));stone=mat('Platform stone',(.57,.50,.37));steel=mat('Rail steel',(.18,.21,.23),.37);black=mat('Cast iron',(.06,.08,.08));trainGreen=mat('Heritage locomotive',(.10,.24,.20),.45);trainRed=mat('Coach maroon',(.38,.095,.105),.48);sky=mat('Misty sky',(.39,.60,.69),.65,False)
# Exterior composition: track sits between station and foreground walkway.
cube('Sky',(0,5.5,2.0),(18,.2,8),sky)
cube('Meadow',(0,0,-.11),(14,11,.20),grass)
for i,(x,y,z,sz) in enumerate([(-4,3.8,.0,2.8),(-1.5,4.2,0,2.3),(1.2,4,0,2.5),(4.1,4.2,0,3.0)]):ball('Rolling hill',(x,y,z),sz,green if i%2 else darkgreen,(1.6,.7,.56))
for x,y in [(-4.3,1.8),(4.28,1.65),(3.8,2.5),(-3.9,3.1)]:
 cyl('Tree trunk',(x,y,.57),.085,1.14,wood,12);ball('Tree canopy',(x,y,1.38),.53,green,(.9,.8,1.25));ball('Canopy highlight',(x-.15,y-.09,1.56),.35,darkgreen)
cube('Platform bank',(0,.48,.12),(10.2,1.1,.24),stone,.02);cube('Platform edge',(0,-.10,.18),(10.2,.09,.13),cream,.01)
for i in range(20):cube('Paving joint',(-4.8+i*.49,.48,.25),(.018,1.05,.012),sand,.001)
for i in range(35):cube('Rail sleeper',(-4.95+i*.30,-.85,.02),(.12,1.0,.085),wood,.015)
for y in [-1.17,-.55]:cube('Steel rail',(0,y,.10),(10.4,.085,.12),steel,.008)
cube('Foreground path',(0,-2.16,.045),(10.4,1.55,.09),stone,.015)
for y in [-2.7,-2.33,-1.96,-1.59]:
 for i in range(21):
  cube('Setts',(-4.9+i*.48+(int(y*10)%2)*.12,y,.10),(.455,.34,.03),sand if i%3 else cream,.006)
# Station building scaled separately from the train, left side.
x=-2.65;y=1.18
cube('Station plinth',(x,y,.18),(3.42,1.50,.22),sand,.03)
cube('Station house',(x,y,.95),(3.3,1.39,1.60),cream,.03)
roof(x,y,1.76,3.3,1.39,.65,terra,terra2)
door(x+.62,y-.70,.80,.52,1.18,teal);win(x-.63,y-.70,1.11,.88,.66)
cube('Station canopy',(x,y-.95,1.70),(3.50,.75,.13),slate,.025)
for xx in [x-1.42,x+1.42]:cube('Canopy post',(xx,y-1.15,.84),(.105,.105,1.66),wood,.015)
cube('Station sign',(x,y-.78,1.53),(1.34,.065,.22),teal,.02)
# Main sign text physically set, no dynamic claim or riddle.
bpy.ops.object.text_add(location=(x,y-.825,1.48),rotation=(pi/2,0,0));o=bpy.context.object;o.data.body='BRAMBLEWICK';o.data.align_x='CENTER';o.data.size=.15;o.data.extrude=.003;finish(o,'Station letters',white)
clock(x+1.14,y-.78,1.40,.20)
# Lamp and waiting bench.
for lx in [-.45,3.92]:
 cyl('Lamp post',(lx,.15,.87),.045,1.74,steel,16);cube('Lantern',(lx,.15,1.76),(.21,.21,.30),window,.02);roof(lx,.15,1.93,.25,.25,.16,black,black)
cube('Bench seat',(2.95,.36,.53),(1.40,.42,.12),oak,.02);cube('Bench back',(2.95,.54,.79),(1.40,.08,.45),teal,.025)
for xx in [2.4,3.5]:cube('Bench leg',(xx,.36,.32),(.10,.36,.55),wood,.02)
# State 0: empty tracks. 1: preparations. 2: restored train and bell.
before=len(parts)
def stage_one():
 cube('Historic map board',(1.18,.56,1.12),(1.16,.08,.67),wood,.025)
 cube('Recovered map',(1.18,.50,1.12),(1.04,.03,.55),paper,.012)
 for i in range(6):cube('Map lines',(.79+i*.15,.477,1.12+.09*((i%3)-1)),(.13,.01,.025),teal,.002,(0,.35*(i%3-1),0))
 for xx in [.75,1.61]:cube('Map board leg',(xx,.58,.52),(.08,.11,1.05),oak,.01)
 cube('Preparation crate',(2.05,.53,.42),(.57,.45,.52),oak,.025)
def train():
 # Locomotive boiler along rail x axis, facing right, hand-carved geometry.
 tx=2.25;ty=-.83
 cube('Engine chassis',(tx,ty,.48),(2.6,.79,.24),black,.03)
 cyl('Boiler',(tx+.16,ty,.95),.39,1.60,trainGreen,48,(0,pi/2,0))
 cyl('Smokebox front',(tx+.95,ty,.95),.38,.18,black,48,(0,pi/2,0));cyl('Brass face',(tx+1.055,ty,.95),.30,.04,steel,40,(0,pi/2,0))
 cyl('Chimney',(tx+.63,ty,1.48),.13,.45,black,24);cyl('Chimney lip',(tx+.63,ty,1.72),.18,.07,black,24)
 sphere=ball('Dome',(tx-.04,ty,1.37),.19,gold,(1,1,1))
 cube('Driver cab',(tx-.83,ty,1.12),(.69,.75,.90),trainGreen,.045);cube('Cab shade',(tx-.83,ty,1.64),(.85,.96,.16),black,.035)
 cube('Cab window',(tx-.83,ty-.39,1.25),(.44,.035,.43),window,.015)
 for xx in [tx-1,tx-.30,tx+.40,tx+.95]:
  for side in [-1,1]:
   yy=ty+side*.42;cyl('Locomotive wheel',(xx,yy,.37),.26,.11,steel,32,(pi/2,0,0));cyl('Wheel hub',(xx,yy+side*.07,.37),.09,.035,oak,24,(pi/2,0,0))
 cube('Locomotive stripe',(tx,ty-.415,.55),(2.56,.055,.085),gold,.007)
 cx=-.27
 cube('Coach chassis',(cx,ty,.42),(2.22,.81,.21),black,.025);cube('Wooden carriage',(cx,ty,.93),(2.20,.84,.88),trainRed,.035);cube('Coach roof',(cx,ty,1.42),(2.34,1.00,.15),slate,.04)
 for xx in [cx-.72,cx-.24,cx+.24,cx+.72]:cube('Carriage pane',(xx,ty-.43,1.10),(.36,.035,.39),window,.015);cube('Window trim',(xx,ty-.46,.91),(.4,.055,.05),gold,.008)
 for xx in [cx-.72,cx+.72]:
  for side in [-1,1]:cyl('Coach wheel',(xx,ty+side*.42,.29),.23,.1,black,24,(pi/2,0,0))
 cyl('Engine coupling',(tx-1.43,ty,.43),.06,.36,steel,16,(0,pi/2,0))
# Position camera for readable silhouette and retained foreground room for people.
scene.render.resolution_x=960;scene.render.resolution_y=472;scene.render.film_transparent=False;scene.cycles.samples=88;scene.cycles.use_denoising=False;scene.view_settings.exposure=-.44
cam.location=(0,-13,5.6);cam.rotation_euler=(Vector((0,.1,1.02))-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.ortho_scale=10.4
for stage in ([2] if 'stage2' in sys.argv else range(3)):
 for o in parts[before:]:bpy.data.objects.remove(o,do_unlink=True)
 del parts[before:]
 if stage==1:stage_one()
 if stage==2:
  train();stage_one()
  cube('Bell support',(3.92,.17,1.53),(.47,.08,.07),wood,.015)
  bpy.ops.mesh.primitive_cone_add(vertices=32,radius1=.19,radius2=.075,depth=.24,location=(3.91,.15,1.39));finish(bpy.context.object,'Restored brass bell',gold,.016);ball('Bell clapper',(3.91,.15,1.25),.044,gold)
  for lx in [-.45,3.92]:
   cube('Lit lantern',(lx,.024,1.76),(.16,.02,.23),window,.01)
 scene.render.filepath=str(out/('station-'+str(stage)+'.png'));bpy.ops.render.render(write_still=True)
print('STATION 353 COMPLETE')
