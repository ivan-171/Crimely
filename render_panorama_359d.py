"""Bramblewick panorama, original Blender diorama. Matching the existing village miniatures."""
from pathlib import Path
src=Path('render_village_350.py').read_text();exec(src[:src.index("for kind in (sys.argv")])
out=Path('assets-359d');out.mkdir(exist_ok=True)
grass=mat('Meadow felt',(.22,.32,.20));paving=mat('Old stone lane',(.50,.45,.37));pathstone=mat('Small limestone sett',(.57,.53,.45));hill=mat('Hill sage',(.22,.36,.25));hill2=mat('Hill distant',(.30,.43,.36));snow=mat('Snow dust',(.78,.80,.77),.9);fir=mat('Winter fir',(.10,.23,.17));lantern=mat('Amber glass',(.98,.55,.18),.35,False);bunting=mat('Winter red',(.48,.12,.10));sky=mat('Blue grey distant mist',(.38,.47,.47),1,False)
def translated(kind,dx,dy):
 i=len(parts);gable_build(kind)
 for o in parts[i:]:o.location.x+=dx;o.location.y+=dy
def tree(x,y,h=1.6):
 cyl('Trunk',(x,y,h*.32),.065,h*.57,wood,12)
 for a in range(3):ball('Rounded foliage',(x+.12*cos(a*2),y+.08*sin(a*2),h*.67+a*.12),h*.38,green if a%2 else darkgreen,(.85,.86,1.08))
def fir_tree(x,y,h=1.7):
 cyl('Trunk',(x,y,h*.24),.08,h*.45,wood,12)
 for i in range(3):
  z=h*(.4+i*.22);r=h*(.32-i*.06)
  bpy.ops.mesh.primitive_cone_add(vertices=18,radius1=r,radius2=.04,depth=h*.47,location=(x,y,z));finish(bpy.context.object,'Fir crown',fir,.025)
def lamp(x,y):
 cyl('Iron lamp post',(x,y,.58),.035,1.16,wood,12);cube('Lamp foot',(x,y,.045),(.18,.18,.09),slate,.015);cube('Lamp box',(x,y,1.20),(.20,.20,.25),lantern,.02);cube('Lamp roof',(x,y,1.35),(.26,.26,.055),wood,.015)
 for xx in [-.10,.10]:
  for yy in [-.10,.10]:cube('Lantern iron',(x+xx,y+yy,1.20),(.025,.025,.27),wood,.004)
def setlight(n,energy,color):
 o=bpy.data.objects[n];o.data.energy=energy;o.data.color=color
def add_emission(m,col,strength):
 p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Emission Color' if 'Emission Color' in p.inputs else 'Emission'].default_value=(*col,1);p.inputs['Emission Strength'].default_value=strength
# Slate and meadow fill the bottom, low fog-softened distant hills and a coherent lane.
cube('Meadow foundation',(0,0,-.17),(26,22,.3),grass,.1)
cube('Cobbled main street',(0,-2.05,.01),(16.4,1.65,.12),paving,.055)
rng=random.Random(359)
for i in range(46):
 for j in range(4):
  x=-8.0+i*.35+(j%2)*.12;y=-2.60+j*.35
  m=pathstone if rng.random()>.35 else paving;cube('Hand laid sett',(x,y,.08),(.30,.29,.035),m,.025,(0,0,rng.uniform(-.08,.08)))
for kind,x,y in [('office',-5.8,0.12),('cafe',-2.85,.30),('clock',0,.55),('post',2.85,.28),('archive',5.82,.22)]:
 translated(kind,x,y)
 door_edge=y-(1.14 if kind=='archive' else .79);lane_edge=-1.24;cube('Door approach',(x+(.70 if kind=='cafe' else 0),(door_edge+lane_edge)/2,.040),(.70,door_edge-lane_edge+.06,.08),pathstone,.025)
for x,y in [(-7.65,.65),(-4.3,1.4),(1.4,1.8),(4.35,1.5),(7.7,.65),(-7.6,-.6),(7.7,-.6)]:tree(x,y,1.65)
for x in [-7.0,-4.47,-1.45,1.51,4.40,6.99]:lamp(x,-1.03)
for x,y in [(-3.8,-1.12),(2,-1.1),(6.86,-1.15)]:pot(x,y,.10)
for x,y,z,s in [(-7,6.2,-.55,4.8),(.2,7,-.55,6.2),(7.4,6.1,-.60,4.7)]:ball('Distant layered hill',(x,y,z),s,hill if x!=.2 else hill2,(1.2,.65,.38))
# A pair of low benches along the lane.
for x in [-3.9,3.8]:
 cube('Bench seat',(x,-3.0,.25),(.85,.25,.07),oak);cube('Bench back',(x,-2.88,.43),(.85,.07,.29),wood)
 for xx in [-.31,.31]:cube('Bench leg',(x+xx,-3.0,.13),(.07,.22,.26),wood)
# Clumps of flowers at the edge frame the view without covering the doors.
for x,y in [(-7.3,-3.65),(-5.4,-3.65),(-1.6,-3.85),(1.6,-3.75),(5.4,-3.9),(7.2,-3.6)]:
 for i in range(4):
  a=i*2.35;xx=x+.22*cos(a);yy=y+.15*sin(a);ball('Low meadow foliage',(xx,yy,.12),.16,green,(1.2,.9,.65));ball('Small flower',(xx,yy,.24),.036,flowers,(1,1,.75))
scene.render.resolution_x=1200;scene.render.resolution_y=435;scene.render.film_transparent=False;scene.cycles.samples=96;scene.cycles.use_denoising=False;scene.view_settings.exposure=-.08
cam.location=(3.6,-19,8.0);cam.rotation_euler=(Vector((0,-.2,1.0))-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.ortho_scale=16.8
scene.world.use_nodes=True;bg=scene.world.node_tree.nodes.get('Background');bg.inputs['Color'].default_value=(.51,.64,.78,1);bg.inputs['Strength'].default_value=.55;scene.view_settings.look='AgX - Medium High Contrast'
setlight('Key',1720,(1,.85,.67));bpy.data.objects['Key'].location=(-6,-7,11);bpy.data.objects['Key'].data.size=9
setlight('Fill',1000,(.72,.88,1));bpy.data.objects['Fill'].location=(6,-6,9);bpy.data.objects['Fill'].data.size=11
setlight('Rim',1500,(1,.95,.8));bpy.data.objects['Rim'].location=(0,8,11);bpy.data.objects['Rim'].data.size=10

# Night variant: same street, warm windows in contrast to soft moonlight.
setlight('Key',470,(.45,.57,1.));setlight('Fill',320,(.53,.68,1.));setlight('Rim',630,(.52,.68,1.));bg.inputs['Color'].default_value=(.045,.075,.16,1);bg.inputs['Strength'].default_value=.8
add_emission(window,(1,.50,.13),1.25);add_emission(lantern,(1,.43,.12),2.6)

# Festival: illuminated wintry street, draped bunting and snow piles, no clue or solution.
setlight('Key',780,(1,.72,.48));setlight('Fill',570,(.59,.73,1));setlight('Rim',800,(.74,.81,1));bg.inputs['Color'].default_value=(.16,.19,.30,1);bg.inputs['Strength'].default_value=.7
for x in [-6,-3.4,-.6,2.4,5.3,7.2]:
 for y in [-.8,-3.5]:ball('Snow mound',(x,y,.02),.44,snow,(1.3,1,.26))
for x in [-7.4,7.4]:fir_tree(x,-1.1,2.05)
for a,b in [(-7,-4.47),(-4.47,-1.45),(-1.45,1.51),(1.51,4.4),(4.4,6.99)]:
 for j in range(9):
  x=a+(b-a)*j/8;z=1.39-.3*sin(pi*j/8)
  cube('Bunting cord',(x,-1.04,z),(.20,.024,.024),wood,.002)
  if j%2==0:mesh('Festival pennant',[(x-.13,-1.06,z),(x+.13,-1.06,z),(x,-1.08,z-.22)],[(0,1,2)],bunting if (j//2)%2 else cream)
# Original festive market stalls, with visible goods, roof stripes and lanterns.
def market_stall(x,y,accent):
 for xx in [-.54,.54]:
  for yy in [-.32,.32]:cube('Market timber post',(x+xx,y+yy,.59),(.075,.075,1.18),wood,.015)
 cube('Counter front',(x,y-.30,.37),(1.19,.13,.68),oak,.025)
 cube('Counter top',(x,y,.72),(1.29,.70,.08),wood,.025)
 for i in range(8):
  xx=x-.57+i*.16
  cube('Canvas canopy strip',(xx,y,1.24),(.16,.88,.045),cream if i%2 else accent,.015,(.12,0,0))
  cube('Awning scallop',(xx,y-.45,1.18),(.16,.045,.13),cream if i%2 else accent,.014)
 for j in range(5):sphere=ball('Market pastry',(x-.43+j*.21,y-.18,.80),.093,terra,(1.1,.9,.42))
 for j in range(3):cyl('Market preserve jar',(x-.35+j*.32,y+.18,.84),.082,.16,glass,16);cyl('Jar lid',(x-.35+j*.32,y+.18,.93),.087,.035,gold,16)
for x,y,m in [(-5.3,-3.3,bunting),(0,-3.2,teal),(5.0,-3.3,bunting)]:market_stall(x,y,m)
scene.render.filepath=str(out/'town-festival.png');bpy.ops.render.render(write_still=True)
print('COMPLETE 359')
