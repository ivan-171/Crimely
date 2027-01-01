"""Small original case object miniatures. All neutral depictions of the visible briefing, never clues."""
from pathlib import Path
src=Path('render_village_350.py').read_text();exec(src[:src.index("for kind in (sys.argv")])
out=Path('assets-384');out.mkdir(exist_ok=True)
metal=mat('Antique brass',(.69,.46,.14),.29);silver=mat('Ceremonial silver',(.58,.65,.68),.28);blue=mat('Sapphire',(.035,.18,.50),.23);red=mat('Carmine',(.54,.075,.09),.65);green2=mat('Plant leaves',(.09,.27,.12),.76);cream2=mat('Old ivory paper',(.82,.71,.46));ink=mat('Ink',(.07,.06,.10),.5);purple=mat('Dyed violet wool',(.32,.14,.38),.84);dark=mat('Dark walnut',(.14,.07,.035));honey=mat('Amber preserves',(.75,.35,.08),.27);glasssoft=mat('Glass tint',(.44,.62,.68),.3)
def torus(n,loc,r,t,m,rot=None):
 bpy.ops.mesh.primitive_torus_add(major_segments=40,minor_segments=12,location=loc,major_radius=r,minor_radius=t,rotation=rot or (0,0,0));return finish(bpy.context.object,n,m,0)
def line(n,coords,r,m):
 c=bpy.data.curves.new(n,'CURVE');c.dimensions='3D';c.resolution_u=1;c.bevel_depth=r;c.bevel_resolution=3;sp=c.splines.new('POLY');sp.points.add(len(coords)-1)
 for p,co in zip(sp.points,coords):p.co=(*co,1)
 o=bpy.data.objects.new(n,c);bpy.context.collection.objects.link(o);o.data.materials.append(m);parts.append(o)
def cone(n,loc,r1,r2,h,m):
 bpy.ops.mesh.primitive_cone_add(vertices=40,radius1=r1,radius2=r2,depth=h,location=loc);return finish(bpy.context.object,n,m,.016)
def necklace():
 for i in range(32):
  a=i*2*pi/32;ball('Gold bead',(.57*cos(a),.73*sin(a),.09),.047,metal)
 for x,y,r in [(-.30,-.60,.085),(0,-.82,.15),(.30,-.60,.085)]:
  ball('Sapphire',(x,y,.11),r,blue,(.8,1,.65));torus('Gilt setting',(x,y,.07),r*.85,.025,metal)
def framedpainting():
 cube('Wood frame',(0,0,.7),(1.4,.15,1.30),wood,.035);cube('Canvas',(0,-.095,.7),(1.15,.04,1.05),cream2,.02)
 cube('Painted sky',(0,-.13,.91),(1.08,.015,.61),glasssoft,.01);cube('Painted meadow',(0,-.136,.4),(1.08,.012,.40),green,.01)
 ball('Painted sun',(.32,-.15,1.12),.11,honey,(1,.12,1))
 for x,z,w,h in [(-.24,.67,.40,.48),(.27,.53,.44,.36)]:
  mesh('Painted hill',[(x-w,-.15,z-h/2),(x+w,-.15,z-h/2),(x,-.15,z+h/2)],[(0,1,2)],green2)
def roses():
 for i in range(5):
  x=(i-2)*.24;y=.16*sin(i*1.1);z=.70+.12*cos(i*2);line('Rose stem',[(0,0,.08),(x,y,z)],.025,green2)
  for j in range(6):
   a=j*pi/3;ball('Rose petals',(x+.093*cos(a),y+.093*sin(a),z),.10,red,(1,1,.65))
  ball('Bud',(x,y,z+.055),.085,red)
 b=torus('Ribbon', (0,0,.16),.14,.04,cream2)
def bell():
 cone('Bell', (0,0,.48),.43,.22,.72,silver);torus('Rim',(0,0,.14),.42,.045,silver);torus('Handle',(0,0,.95),.12,.035,silver,(pi/2,0,0))
def mapobj():
 cube('Unfolded chart',(0,0,.045),(1.46,1.13,.09),cream2,.04)
 for x in [-.48,0,.48]:line('Fold',[(x,-.52,.1),(x,.52,.1)],.014,wood)
 line('River',[(-.67,-.38,.115),(-.32,-.16,.115),(-.13,-.25,.115),(.25,.05,.115),(.66,.36,.115)],.035,blue)
 for x,y in [(-.36,.27),(.02,.26),(.42,-.22)]:cube('Map settlement',(x,y,.12),(.15,.16,.03),wood,.012)
def violin():
 for x,y,r,scale in [(0,-.25,.37,(1,.75,.30)),(0,.24,.31,(.95,.75,.35))]:ball('Resonance body',(x,y,.12),r,terra,scale)
 cube('Violin waist',(0,-.015,.12),(.36,.34,.15),terra,.09);cube('Neck',(0,.61,.12),(.11,.65,.13),wood,.04);cube('Bridge',(0,-.07,.23),(.23,.05,.11),cream2,.02)
 cube('Fingerboard',(0,.59,.22),(.105,.57,.055),dark,.015);cube('Tailpiece',(0,-.26,.24),(.08,.32,.055),dark,.01)
 for x in [-.032,-.01,.012,.034]:line('Strings',[(x,-.36,.27),(x,.88,.25)],.008,silver)
 for side in [-1,1]:line('Sound hole',[(side*.20,-.20,.215),(side*.23,-.025,.245),(side*.19,.12,.225)],.022,dark)
 cube('Bow',(.50,0,.1),(.035,1.3,.04),dark,.01,(0,0,.1))
def umbrella():
 for j in range(8):
  a=j*pi/4;b=(j+1)*pi/4
  mesh('Umbrella panel',[(0,0,.75),(.68*cos(a),.68*sin(a),.37),(.68*cos(b),.68*sin(b),.37)],[(0,1,2)],navy if False else purple)
  line('Umbrella rib',[(0,0,.76),(.68*cos(a),.68*sin(a),.38)],.012,dark)
 cyl('Shaft',(0,0,.36),.035,.74,wood,24);torus('Curved handle',(0,0,.065),.12,.027,dark,(pi/2,0,0))
def chess():
 cyl('Queen base',(0,0,.10),.31,.17,cream2,40);cone('Queen body',(0,0,.43),.20,.12,.58,cream2);torus('Neck',(0,0,.72),.16,.045,cream2)
 cone('Crown',(0,0,.84),.13,.25,.20,cream2)
 for j in range(8):a=j*pi/4;ball('Crown point',(.19*cos(a),.19*sin(a),.96),.055,metal)
 ball('Finial',(0,0,1.03),.06,cream2)
def inkwell():
 cube('Glass bottle',(0,0,.24),(.66,.66,.48),glasssoft,.08);cyl('Ink neck',(0,0,.56),.16,.23,ink,40);cyl('Brass cap',(0,0,.69),.19,.10,metal,40)
 line('Pen',[(.47,-.55,.09),(.22,.62,.36)],.035,dark);cone('Nib',(.48,-.62,.08),.045,.0,.13,silver)
def scarf():
 for i in range(6):
  x=-.53+i*.21;cube('Fold',(x,.13*sin(i),.13+i*.016),(.30,.70,.14),purple,.055,(0,0,.22*sin(i)))
 for y in [-.32,-.21,-.1,.01,.12,.23,.34]:line('Fringe',[(.68,y,.15),(.81,y,.14)],.015,cream2)
def phonograph():
 cube('Walnut base',(0,0,.16),(.96,.75,.32),wood,.045);cyl('Turntable',(0,-.02,.37),.31,.07,ink,48)
 line('Tone arm',[(.26,.23,.38),(.26,.26,.56),(.15,.1,.56)],.035,metal)
 line('Horn neck',[(.20,.22,.43),(.20,.22,.70),(.0,.08,.85)],.08,metal)
 o=cone('Horn bell',(0,-.02,.87),.12,.45,.54,metal);o.rotation_euler=(.90,0,0);d=Vector((0,-sin(.90),cos(.90)));center=Vector((0,-.02,.87))+d*.27;cyl('Dark horn interior',tuple(center+d*.008),.39,.018,dark,48,(.90,0,0));torus('Horn rim',tuple(center+d*.02),.44,.028,metal,(.90,0,0))
def cake():
 cyl('Cake stand',(0,0,.09),.62,.12,white,48);cyl('Cake',(0,0,.30),.49,.34,honey,48)
 cyl('Icing',(0,0,.48),.51,.10,cream2,48)
 for j in range(8):a=j*pi/4;ball('Decorative berry',(.37*cos(a),.37*sin(a),.55),.07,red)
def coin():
 cyl('Coin',(0,0,.075),.62,.15,metal,64);torus('Coin rim',(0,0,.155),.55,.035,metal)
 for j in range(24):a=j*pi/12;ball('Coin bead',(.48*cos(a),.48*sin(a),.16),.028,cream2)
 line('Simple emblem',[(-.22,-.12,.17),(0,.3,.17),(.22,-.12,.17),(-.22,-.12,.17)],.055,cream2)
def ribbon():
 for x in [-.19,.19]:cube('Ribbon tail',(x,-.31,.085),(.24,.75,.065),red,.015,(0,0,-.25 if x>0 else .25))
 for i in range(16):
  a=i*pi/8;ball('Pleat',(.30*cos(a),.30*sin(a)+.21,.13),.125,red,(1,.8,.42))
 cyl('Gold centre',(0,.21,.17),.25,.10,metal,48);torus('Rim',(0,.21,.23),.21,.025,cream2)
def cat():
 smooth=lambda n,loc,r,m,scale=(1,1,1):ball(n,loc,r,m,scale)
 smooth('Cat body',(0,.15,.25),.38,cream2,(1,.75,1.05));smooth('Cat head',(0,-.08,.66),.25,cream2,(1,.9,.95))
 for x in [-.17,.17]:cone('Cat ear',(x,-.06,.87),.095,.01,.23,cream2);ball('Eye',(x*.67,-.29,.70),.028,ink)
 for x in [-.14,.14]:ball('Paw',(x,-.17,.095),.12,cream2,(.8,1,.62))
 line('Tail',[(.25,.30,.22),(.49,.37,.31),(.57,.31,.52),(.47,.17,.59)],.07,cream2)
def record():
 cyl('Shellac record',(0,0,.06),.66,.08,ink,96)
 for r in [.22,.30,.38,.46,.54,.60]:torus('Groove',(0,0,.108),r,.008,dark)
 cyl('Blank paper label',(0,0,.11),.18,.015,cream2,48);cyl('Spindle hole',(0,0,.122),.028,.01,dark,32)
def ledger():
 cube('Binding',(0,0,.16),(1.05,1.30,.26),wood,.035)
 cube('Paper',(0,-.02,.16),(.94,1.17,.23),cream2,.02)
 cube('Cover',(0,0,.31),(1.10,1.33,.075),purple,.035);cube('Spine',(-.53,0,.16),(.13,1.30,.35),purple,.02)
 cube('Blank title panel',(0,.21,.36),(.59,.29,.012),cream2,.02)
def tray():
 cube('Serving tray',(0,0,.075),(1.42,.84,.12),silver,.06)
 for x in [-.67,.67]:torus('Handle',(x,0,.17),.18,.033,metal)
 for y in [-.40,.40]:cube('Tray rim',(0,y,.15),(1.37,.06,.12),silver,.012)
def jar():
 for x in [-.35,.35]:
  cyl('Preserve jar',(x,0,.32),.25,.58,glasssoft,48);cyl('Contents',(x,0,.29),.215,.38,honey,40)
  cyl('Lid',(x,0,.65),.255,.10,metal,48)
  cube('Paper label',(x,-.246,.31),(.28,.023,.24),cream2,.01)
def rope():
 for j in range(3):torus('Coil',(0,0,.10+j*.13),.44,.075,wood)
 line('Loose end',[(.44,0,.36),(.58,.14,.18),(.66,.36,.10)],.07,wood)
def stamp():
 cyl('Stamp base',(0,0,.09),.33,.12,metal,48)
 cyl('Handle',(0,0,.37),.19,.46,wood,48);ball('Knob',(0,0,.65),.22,wood,(1,1,.85))
def medal():
 cyl('Medal',(0,-.32,.08),.29,.12,metal,48);torus('Medal border',(0,-.32,.15),.245,.02,cream2)
 for sign in [-1,1]:cube('Ribbon',(sign*.12,.13,.10),(.19,.62,.06),blue,.02,(0,0,sign*.40))
def photo():
 cube('Paper photograph',(0,0,.04),(1.32,1.0,.07),cream2,.014)
 cube('Sepia image',(0,.04,.084),(1.13,.77,.015),wood,.008)
 for x in [-.29,.0,.27]:ball('Sepia portrait head',(x,.21,.11),.09,cream2,(1,1,.16));ball('Sepia shoulders',(x,-.02,.11),.14,cream2,(1,1.3,.14))
def parchment():
 cube('Sheet',(0,0,.035),(1.12,1.42,.06),cream2,.02)
 for i in range(5):cube('Illegible line',(-.075,.38-i*.165,.07),(.72,.022,.005),wood,.002)
def parcel():
 cube('Wrapped parcel',(0,0,.33),(1.03,.82,.59),wood,.055)
 cube('Paper band',(0,0,.64),(.11,.84,.04),cream2,.01);cube('Paper band cross',(0,0,.65),(1.05,.11,.04),cream2,.01)
 line('Twine',[(0,0,.67),(.19,.13,.70),(.28,0,.67),(.10,-.1,.69),(0,0,.67),(-.19,.13,.70),(-.28,0,.67)],.02,cream2)
def render(k,f):
 for o in parts:bpy.data.objects.remove(o,do_unlink=True)
 parts.clear();f()
 cam.location=(2.2,-4.0,4.5);target=Vector((0,0,.38 if k in ['painting','roses','bell','umbrella','chess','phonograph','cat','jar','stamp','parcel'] else .12));cam.rotation_euler=(target-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.ortho_scale=2.2
 scene.render.resolution_x=240;scene.render.resolution_y=240;scene.render.film_transparent=True;scene.cycles.samples=48;scene.cycles.use_denoising=False;scene.view_settings.exposure=-.08
 scene.render.filepath=str(out/(k+'.png'));bpy.ops.render.render(write_still=True)
for k,f in [('necklace',necklace),('painting',framedpainting),('roses',roses),('bell',bell),('map',mapobj),('violin',violin),('umbrella',umbrella),('chess',chess),('ink',inkwell),('scarf',scarf),('phonograph',phonograph),('cake',cake),('coin',coin),('ribbon',ribbon),('cat',cat),('record',record),('ledger',ledger),('tray',tray),('jar',jar),('rope',rope),('stamp',stamp),('medal',medal),('photo',photo),('parchment',parchment),('parcel',parcel)]:
 if not (out/(k+'.png')).exists() or k in ['violin','phonograph']:render(k,f)
print('COMPLETE 384')
