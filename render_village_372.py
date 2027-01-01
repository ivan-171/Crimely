"""Original map terrain for Bramblewick, normalized 100×100 alignment with VILLAGE_FOOT and routes."""
from pathlib import Path
src=Path('render_village_350.py').read_text();exec(src[:src.index("for kind in (sys.argv")])
out=Path('assets-372');out.mkdir(exist_ok=True)
random.seed(372)
grass=mat('Meadow felt',(.25,.39,.18));grassDark=mat('Hedge sage',(.11,.24,.10));gravel=mat('Old stone mortar',(.43,.36,.25));stoneA=mat('Warm limestone',(.64,.53,.36));stoneB=mat('Pale setts',(.72,.60,.42));stoneC=mat('Old gray setts',(.48,.43,.33));stoneD=mat('Weathered sand',(.57,.46,.32));water2=mat('Fountain turquoise',(.15,.43,.45),.23);petal1=mat('Ochre blossom',(.78,.45,.12));petal2=mat('Mauve blossom',(.55,.19,.25));lampGold=mat('Amber glass light',(.85,.55,.18),.25,False)
# Pixel-proportional orthographic coordinates: horizontal and vertical routes are exact.
def xy(x,y):return ((x-50)*.16,(50-y)*.11)
def at(x,y,z):return (*xy(x,y),z)
def rect(n,x1,y1,x2,y2,z,h,m):
 return cube(n,at((x1+x2)/2,(y1+y2)/2,z),(abs(x2-x1)*.16,abs(y2-y1)*.11,h),m,.014)
rect('Meadow',0,0,100,100,-.08,.14,grass)
segments=[(13,39,87,39),(6,60,94,60),(37,39,37,60),(63,39,63,60),(13,30,13,39),(37,30,37,39),(63,30,63,39),(87,30,87,39),(6,60,6,87),(36,60,36,87),(94,60,94,87),(6,87,94,87),(19,84,19,87),(50,84,50,87),(81,84,81,87)]
# Paving occupies a connected union, aligned to the actual route vertices.
def paved(x,y):
 for x1,y1,x2,y2 in segments:
  if min(x1,x2)-2.5<=x<=max(x1,x2)+2.5 and min(y1,y2)-3.4<=y<=max(y1,y2)+3.4:return True
 return ((x-50)/8.8)**2+((y-49.5)/8.5)**2<=1
# One continuous, non-overlapping tessellated mortar plane. Avoid coplanar joins.
baseverts=[];basefaces=[]
for j in range(100):
 for i in range(100):
  if not paved(i+.5,j+.5):continue
  x1,y1=xy(i,j);x2,y2=xy(i+1,j+1);b=len(baseverts);z=.032
  baseverts.extend([(x1,y1,z),(x1,y2,z),(x2,y2,z),(x2,y1,z)]);basefaces.append((b,b+1,b+2,b+3))
base=bpy.data.meshes.new('Continuous mortar');base.from_pydata(baseverts,[],basefaces);base.update();ob=bpy.data.objects.new('Continuous mortar',base);bpy.context.collection.objects.link(ob);ob.data.materials.append(gravel);parts.append(ob)
# Batched sculpted limestone setts rather than dozens of artificial repeating graphics.
verts=[];faces=[];indices=[]
for j in range(80):
 y=(j+.5)*1.25
 for i in range(68):
  x=((i+.5)*1.47+(j%2)*.735)%100
  if not paved(x,y):continue
  xx,yy=xy(x,y);w=.105;h=.058;z=.044+random.random()*.006;b=len(verts)
  verts += [(xx-w,yy-h,z),(xx+w,yy-h,z),(xx+w,yy+h,z),(xx-w,yy+h,z)]
  faces.append((b,b+1,b+2,b+3));indices.append(random.choices([0,1,2,3],weights=[5,3,1,3])[0])
me=bpy.data.meshes.new('Hand laid connected stonework');me.from_pydata(verts,[],faces);me.update();obj=bpy.data.objects.new('Hand laid connected stonework',me);bpy.context.collection.objects.link(obj);parts.append(obj)
for m in [stoneA,stoneB,stoneC,stoneD]:obj.data.materials.append(m)
for p,i in zip(obj.data.polygons,indices):p.material_index=i
# Central fountain lies BETWEEN the transverse crossings, never on a walk route.
x,y=xy(50,49.5);cyl('Stone fountain basin',(x,y,.14),.48,.22,stoneC,64);cyl('Water in basin',(x,y,.26),.39,.03,water2,64);cyl('Fountain pedestal',(x,y,.43),.10,.36,stoneB,24);ball('Stone finial',(x,y,.64),.105,stoneA)
def tree(x,y,scale=1):
 xx,yy=xy(x,y);cyl('Old tree trunk',(xx,yy,.35*scale),.09*scale,.70*scale,wood,12)
 for i in range(7):
  a=i*2*pi/7;ball('Layered crown',(xx+cos(a)*.23*scale,yy+sin(a)*.21*scale,.74*scale+(i%3)*.035),.33*scale,green if i%2 else grassDark,(.98,.93,1.08))
 ball('Crown highlight',(xx,yy,1.02*scale),.36*scale,green)
for x,y,k in [(5,7,1),(24,7,.8),(50,7,.82),(75,7,.8),(95,7,1),(13,96,.7),(36,96,.66),(66,96,.68),(89,96,.7),(7,49,.65),(93,49,.65)]:tree(x,y,k)
# Low flower borders outside walkable paving and building footprint.
for x,y in [(25,32),(49,32),(75,32),(27,65),(69,65),(11,70),(89,70),(7,14),(93,14)]:
 for i in range(8):
  xx,yy=xy(x+(i%4-1.5)*.8,y+(i//4-.5)*1.3);ball('Low flowering foliage',(xx,yy,.065),.075,grassDark,(1,1,.65));ball('Small flower',(xx,yy,.13),.04,petal1 if (i+x)%3 else petal2,(1,1,.55))
# Lamps are outside foot paths; warm lanterns visible at both phases.
for x,y in [(28,33),(72,33),(29,65),(70,65),(28,92),(72,92)]:
 xx,yy=xy(x,y);cyl('Lamp post base',(xx,yy,.05),.13,.09,slate,20);cyl('Lamp post',(xx,yy,.39),.035,.74,slate,12);cube('Lantern',(xx,yy,.82),(.16,.16,.20),lampGold,.018);cube('Lantern top',(xx,yy,.94),(.20,.20,.04),slate,.012)
# Village common, benches and planters at the edges of the grass rather than fake clutter.
for x,y in [(19,49.5),(81,49.5)]:
 xx,yy=xy(x,y)
 for dx in [-.23,.23]:
  cube('Bench stone end',(xx+dx,yy,.13),(.12,.27,.25),stoneC,.025)
  cube('Bench upright',(xx+dx,yy+.10,.32),(.055,.058,.33),wood,.01)
 for d in [-.05,.05]:cube('Seat board',(xx,yy+d,.27),(.65,.10,.045),oak,.012)
 cube('Backrest',(xx,yy+.12,.40),(.65,.055,.12),oak,.015)
for x,y in [(13,47),(87,47),(28,80),(70,80)]:
 xx,yy=xy(x,y)
 cube('Stone planter',(xx,yy,.085),(.34,.24,.17),stoneC,.025)
 for i in range(3):
  ball('Planter foliage',(xx+(i-1)*.095,yy,.18),.085,grassDark)
  ball('Planter blossoms',(xx+(i-1)*.095,yy,.25),.047,petal1 if i%2 else petal2)
scene.render.resolution_x=960;scene.render.resolution_y=660;scene.render.film_transparent=False;scene.cycles.samples=64;scene.cycles.use_denoising=False;scene.view_settings.exposure=-.25
cam.location=(0,0,20);cam.rotation_euler=(0,0,0);cam.data.ortho_scale=16.0
for phase in ['day','night']:
 scene.view_settings.exposure=-.25 if phase=='day' else -.50
 for name,loc,power,col in [('Key',(-5,-4,10),2000 if phase=='day' else 900,(1,.86,.63) if phase=='day' else (.57,.73,1)),('Fill',(5,2,10),800 if phase=='day' else 420,(.75,.88,1) if phase=='day' else (.61,.77,1)),('Rim',(1,5,8),330 if phase=='day' else 160,(1,.90,.76))]:
  o=bpy.data.objects[name];o.location=loc;o.data.energy=power;o.data.color=col;o.rotation_euler=(Vector((0,0,0))-o.location).to_track_quat('-Z','Y').to_euler()
 scene.render.filepath=str(out/(phase+'.png'));bpy.ops.render.render(write_still=True)
print('TERRAIN COMPLETE',len(faces),'setts')
