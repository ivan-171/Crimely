"""Seven original photographic dioramas for Bramblewick's weekly festival cards."""
from pathlib import Path
src=Path('render_village_350.py').read_text();exec(src[:src.index("for kind in (sys.argv")])
out=Path('assets-381');out.mkdir(exist_ok=True)
honey=mat('Honey glaze',(.65,.32,.08),.35);dough=mat('Golden baked dough',(.56,.23,.065),.74);flour=mat('Dusting sugar',(.86,.78,.62),.82);blue=mat('Blue silk',(.13,.25,.38),.53);ruby=mat('Rust red petals',(.62,.12,.17),.66);yellow=mat('Golden marigolds',(.77,.44,.10),.65);glasssoft=mat('Amber glass',(.90,.54,.15),.3);ink=mat('Ink',(.075,.07,.07),.74);leaf=mat('Evergreen',(.10,.28,.16),.75)
def torus(n,loc,r,t,m,rot=None):
 bpy.ops.mesh.primitive_torus_add(major_segments=40,minor_segments=12,location=loc,major_radius=r,minor_radius=t,rotation=rot or (0,0,0));return finish(bpy.context.object,n,m,0)
def line(n,coords,r,m):
 c=bpy.data.curves.new(n,'CURVE');c.dimensions='3D';c.resolution_u=1;c.bevel_depth=r;c.bevel_resolution=3;sp=c.splines.new('POLY');sp.points.add(len(coords)-1)
 for p,co in zip(sp.points,coords):p.co=(*co,1)
 o=bpy.data.objects.new(n,c);bpy.context.collection.objects.link(o);o.data.materials.append(m);parts.append(o)
def base(k):
 cube('Painted tabletop',(0,0,-.09),(10,10,.18),wood if k in ('home','clock','archive','letters') else oak,.035)
 for x in [-5,-4,-3,-2,-1,0,1,2,3,4,5]:line('Timber join',[(x,-5,.005),(x,5,.005)],.012,wood)
 if k in ('flowers','honey','home'):cube('Linen runner',(0,0,.03),(2.65,2.4,.045),cream,.07)
def lantern(x,y,h):
 cube('Brass base',(x,y,.11),(.65,.65,.16),gold,.03);cube('Amber glass',(x,y,h/2+.18),(.49,.49,h),glasssoft,.04)
 for dx in [-.27,.27]:
  for dy in [-.27,.27]:cube('Lantern support',(x+dx,y+dy,h/2+.18),(.07,.07,h+.08),wood,.015)
 cube('Brass canopy',(x,y,h+.18),(.72,.72,.10),gold,.04);torus('Handle',(x,y,h+.35),.17,.022,wood,(pi/2,0,0))
def envelope(x,y,a):
 cube('Paper envelope',(x,y,.08),(.81,.52,.06),paper,.012,(0,0,a))
 # Flap and wax seal follow the rotated envelope.
 def tr(xx,yy,z):return (x+xx*cos(a)-yy*sin(a),y+xx*sin(a)+yy*cos(a),z)
 line('Envelope folds',[tr(-.37,.23,.117),tr(0,-.055,.117),tr(.37,.23,.117)],.012,wood);cyl('Seal',tr(0,-.04,.135),.09,.025,ruby,32)
def bun(x,y):
 ball('Brioche',(x,y,.17),.28,dough,(1.05,1,.65));torus('Glaze swirl',(x,y,.30),.135,.018,honey)
 for i in range(6):
  a=i*pi/3;ball('Sugar',(x+.15*cos(a),y+.15*sin(a),.31),.018,flour)
def cup(x,y,m):
 cyl('Saucer',(x,y,.07),.30,.065,white,48);cyl('Cup',(x,y,.22),.19,.25,m,48);cyl('Tea',(x,y,.353),.166,.018,honey,40);torus('Cup rim',(x,y,.35),.183,.014,white);torus('Handle',(x+.22,y,.23),.095,.019,m,(pi/2,0,0))
def book(x,y,z,m):
 cube('Bound cover',(x,y,z),(.78,1.05,.13),m,.04);cube('Paper edge',(x+.035,y,z+.004),(.70,.95,.095),paper,.012);cube('Top cover',(x,y,z+.07),(.78,1.05,.035),m,.02)
def flower(x,y,z,color):
 for i in range(5):ball('Petal',(x+.095*cos(i*2*pi/5),y+.095*sin(i*2*pi/5),z),.095,color,(1,1,.5))
 ball('Pollen',(x,y,z+.045),.065,yellow,(1,1,.65))
def scene_for(k):
 base(k)
 if k=='honey':
  cyl('Porcelain plate',(0,0,.06),.98,.09,white,64)
  for x,y in [(-.45,-.12),(.42,-.22),(0,.48),(0,-.52)]:bun(x,y)
  cup(1.43,.44,teal)
 elif k=='lanterns':
  lantern(-.64,.18,.72);lantern(.53,-.19,.52);lantern(1.35,.62,.34)
  for i in range(13):
   x=-1.9+i*.27;ball('Winter evergreen',(x,-.73+.13*sin(i),.09),.16,leaf,(1.5,.65,.5))
 elif k=='flowers':
  cyl('Ceramic vase',(0,.05,.22),.35,.40,teal,48);torus('Vase rim',(0,.05,.44),.33,.034,white)
  for i in range(9):
   a=i*2*pi/9;rr=.27 if i%2 else .46;x=rr*cos(a);y=.05+rr*sin(a);z=.70+.16*(i%3)
   line('Flower stem',[(0,.05,.37),(x,y,z)],.017,leaf);flower(x,y,z,[ruby,white,yellow][i%3])
 elif k=='letters':
  envelope(-.62,.21,.23);envelope(.34,-.25,-.17);envelope(.65,.45,.12)
  book(-1.38,-.50,.08,blue)
 elif k=='clock':
  clock(0,.35,.76,.58);cube('Clock foot',(0,.36,.19),(1.2,.42,.13),wood,.04)
  for x,y,r in [(-1.1,-.38,.26),(.93,-.42,.34),(1.35,.35,.19)]:
   torus('Gilt gear',(x,y,.10),r,.05,gold)
   for i in range(12):cube('Gear teeth',(x+(r+.035)*cos(i*pi/6),y+(r+.035)*sin(i*pi/6),.10),(.10,.08,.07),gold,.01,(0,0,i*pi/6))
 elif k=='archive':
  book(-.68,.22,.11,blue);book(.22,.32,.15,terra);book(.22,.32,.29,teal);cube('Open page',(-.18,-.56,.12),(1.25,.78,.055),paper,.03)
  for i in range(5):line('Archive ruling',[(-.67,-.29-i*.10,.16),(.30,-.29-i*.10,.16)],.012,wood)
 elif k=='home':
  cup(-.58,.22,teal);cup(.58,.14,terra);cyl('Biscuit plate',(0,-.50,.07),.40,.06,white,48);bun(0,-.50)
  lantern(1.32,.56,.45)
def render(k):
 for o in parts:bpy.data.objects.remove(o,do_unlink=True)
 parts.clear();scene_for(k);cam.location=(3.25,-4.7,5.6);cam.rotation_euler=(Vector((0,0,.2))-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.ortho_scale=4.25
 scene.render.resolution_x=560;scene.render.resolution_y=320;scene.render.filepath=str(out/(k+'.png'));bpy.ops.render.render(write_still=True)
scene.render.film_transparent=False;scene.cycles.samples=48;scene.cycles.use_denoising=False;scene.view_settings.exposure=-.08
for k in ['lanterns','honey','flowers','letters','clock','archive','home']:render(k)
print('COMPLETE 381')
