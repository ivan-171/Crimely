"""Original 3D evidence-card assets. No images incorporate case solution or hidden data."""
from pathlib import Path
src=Path('render_village_350.py').read_text();exec(src[:src.index("for kind in (sys.argv")])
out=Path('assets-355');out.mkdir(exist_ok=True)
grey=mat('Slate exhibit tray',(.22,.25,.24));paper2=mat('Warm card stock',(.80,.68,.43));ivory=mat('Cream paper',(.89,.82,.63),.65);ink=mat('Sepia ink',(.22,.14,.08));red=mat('Wax burgundy',(.39,.06,.10),.45);blue=mat('Faded teal ink',(.14,.37,.31));silver=mat('Silver',(.62,.67,.67),.30);clearGlass=mat('Pale glass',(.55,.72,.68),.3,False)
def cylinder(n,loc,r,h,m):return cyl(n,loc,r,h,m,48)
def torus(n,loc,R,r,m,rot=(0,0,0)):
 bpy.ops.mesh.primitive_torus_add(major_radius=R,minor_radius=r,major_segments=40,minor_segments=10,location=loc,rotation=rot);return finish(bpy.context.object,n,m)
def line(n,coords,thick,m):
 curve=bpy.data.curves.new(n,'CURVE');curve.dimensions='3D';curve.bevel_depth=thick;curve.bevel_resolution=3
 spline=curve.splines.new('POLY');spline.points.add(len(coords)-1)
 for p,co in zip(spline.points,coords):p.co=(*co,1)
 obj=bpy.data.objects.new(n,curve);bpy.context.collection.objects.link(obj);parts.append(obj);curve.materials.append(m);return obj
def doc(z=.1,x=0,y=0,rot=0):
 cube('Report sheet',(x,y,z),(1.04,1.30,.034),ivory,.012,(0,0,rot))
 for j in range(7):
  yy=.48-j*.145;w=.66-.08*(j%3);cube('Ink ruling',(x,y+yy,z+.022),(w,.022,.005),ink,.002,(0,0,rot))
def envelope(opened=False):
 cube('Envelope body',(0,0,.15),(1.52,1.02,.16),paper2,.04)
 for a in [-1,1]:line('Fold',[(a*.70,-.47,.24),(0,.03,.24),(a*.70,.47,.24)],.013,oak)
 if opened:
  doc(.35,0,.40,0);mesh('Raised envelope flap',[(-.74,-.45,.24),(.74,-.45,.24),(0,-.18,.59)],[(0,1,2)],paper2)
 else:
  mesh('Closed flap',[(-.75,.48,.25),(.75,.48,.25),(0,-.10,.27)],[(0,1,2)],paper2)
  cylinder('Sealed wax',(0,-.13,.30),.16,.045,red)
  torus('Seal stamp',(0,-.13,.328),.092,.014,gold)
def keycard(only=False):
 torus('Brass key bow',(-.48,0,.18),.23,.075,gold);cube('Key shaft',(.13,0,.18),(1.06,.12,.12),gold,.025)
 for x,w in [(.42,.12),(.63,.18)]:cube('Key tooth',(x,-.12,.18),(w,.24,.12),gold,.015)
 if only:return
 cube('Credential',(.12,.43,.09),(.70,.40,.06),teal,.035,(0,0,.12));cube('Neutral card stripe',(.12,.43,.127),(.57,.055,.01),ivory,.006,(0,0,.12))
def passcard():
 cube('Credential',(0,0,.12),(1.48,.88,.12),teal,.065)
 cube('Neutral stripe',(0,.21,.19),(1.30,.09,.015),ivory,.009)
 cylinder('Generic portrait seal',(-.44,-.13,.19),.14,.02,oak)
 for y in [-.05,-.18,-.31]:cube('Card lines',(.22,y,.19),(.59,.025,.01),ivory,.003)
def folder():
 doc(.16);cube('Clipboard back',(0,0,.061),(1.22,1.51,.10),oak,.045);cube('Paper clip',(0,.59,.22),(.47,.13,.09),silver,.025)
def letter():
 envelope(False);doc(.38,0,.40,.0)
def technical():
 doc(.12);torus('Brass magnifier rim',(.22,-.13,.29),.34,.043,gold);line('Handle',[(.46,-.37,.29),(.85,-.76,.29)],.065,wood);torus('Glass highlight',(.22,-.13,.28),.29,.013,clearGlass)
def genericparcel():
 cube('Wrapped category sample',(0,0,.38),(1.10,.95,.70),paper2,.06,(0,0,.12))
 cube('Ribbon',(0,0,.746),(.105,.95,.02),teal,.008,(0,0,.12));cube('Cross ribbon',(0,0,.749),(1.10,.11,.02),teal,.008,(0,0,.12))
def sample(kind=None):
 cylinder('Evidence dish',(0,0,.08),.72,.16,grey);cylinder('Dish liner',(0,0,.166),.62,.02,grey if kind in ['flour','chalk','glitter'] else ivory);torus('Glass rim',(0,0,.19),.67,.039,silver)
 if kind is None:return
 spec={
  'lavender':((.46,.21,.57),'dots'), 'flour':((.91,.85,.66),'powder'), 'mud':((.45,.13,.07),'blot'), 'paint':((.12,.35,.60),'blot'),
  'thread':((.70,.41,.09),'thread'),'sawdust':((.63,.37,.14),'chips'),'ash':((.18,.18,.16),'powder'),'chalk':((.91,.90,.83),'chips'),
  'fern':((.11,.34,.12),'fern'),'glitter':((.52,.60,.64),'spark'),'wax':((.82,.57,.17),'blot'),'sand':((.55,.45,.28),'dots'),
 }
 col,typ=spec[kind];m=mat('Specimen '+kind,col,.68,typ!='spark')
 rng=random.Random(355+sum(map(ord,kind)))
 if typ in ['dots','powder','chips','spark']:
  for i in range(100 if typ=='powder' else 24):
   a=rng.random()*2*pi;r=.53*math.sqrt(rng.random());x=r*cos(a);y=r*sin(a);s=(.009+rng.random()*.016) if typ=='powder' else (.023+rng.random()*.025)
   if typ=='chips':cube('Fragment',(x,y,.185+s*.4),(s*2.9,s*1.35,s*.65),m,.004,(0,0,a))
   elif typ=='spark':cube('Reflective grain',(x,y,.20),(s*1.6,s*1.6,.02),silver,.003,(0,0,a))
   else:ball('Grain',(x,y,.19),s,m,(1,1,.65))
 elif typ=='blot':
  verts=[(0,0,.19)]+[((.37+rng.random()*.11)*cos(i*2*pi/36),(.29+rng.random()*.12)*sin(i*2*pi/36),.20) for i in range(36)]
  mesh('Traced patch',verts,[(0,i+1,(i+1)%36+1) for i in range(36)],m)
 elif typ=='thread':
  coords=[(.44*cos(i*.17),.33*sin(i*.23),.21+.014*cos(i*.6)) for i in range(47)];line('Loose golden fibre',coords,.027,m)
 elif typ=='fern':
  line('Fern stem',[(-.42,-.33,.21),(.39,.33,.23)],.024,m)
  for i in range(6):
   x=-.36+i*.13;y=-.28+i*.105
   for sign in [-1,1]:
    a=pi*.61 if sign==1 else -pi*.16
    leaf=ball('Fern leaflet',(x+sign*.085,y+sign*.10,.224),.105,m,(1.70,.45,.22));leaf.rotation_euler[2]=a
scene.render.resolution_x=360;scene.render.resolution_y=270;scene.render.film_transparent=True;scene.cycles.samples=80;scene.cycles.use_denoising=False;scene.view_settings.exposure=-.25
cam.location=(1.6,-4.8,6.6);cam.rotation_euler=(Vector((0,0,.15))-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.ortho_scale=2.15
for k,f in [('envelope',lambda:envelope(False)),('opened',lambda:envelope(True)),('key',keycard),('keyonly',lambda:keycard(True)),('pass',passcard),('document',folder),('letter',letter),('technical',technical),('object',genericparcel),('sample',lambda:sample())]+[(k,lambda k=k:sample(k)) for k in ['lavender','flour','mud','paint','thread','sawdust','ash','chalk','fern','glitter','wax','sand']]:
 for o in parts:bpy.data.objects.remove(o,do_unlink=True)
 parts.clear()
 if 'lettersonly' in sys.argv and k not in ['opened','letter']:continue
 if 'keyonly' in sys.argv and k!='keyonly':continue
 if 'corrections' in sys.argv and k not in ['opened','letter','object','flour','chalk','glitter','ash']:continue
 cam.data.ortho_scale=3.25 if k in ['opened','letter'] else 2.3 if k=='object' else 2.15
 f();scene.render.filepath=str(out/(k+'.png'));bpy.ops.render.render(write_still=True)
print('EVIDENCE 355 COMPLETE')
