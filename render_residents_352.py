"""Original 3D storybook figurines for the permanent Bramblewick residents."""
from pathlib import Path
src=Path('render_village_350.py').read_text();exec(src[:src.index("for kind in (sys.argv")])
out=Path('assets-352');out.mkdir(exist_ok=True)
def flat(n,c,rough=.7):return mat(n,c,rough,False)
dark=flat('Pupil',(.045,.037,.028));whiteEye=flat('Eye cream',(.86,.81,.70));boots=flat('Boot leather',(.12,.068,.035));thread=flat('Thread',(.40,.27,.15))
P={
 'Mabel Kettle':((.77,.50,.34),(.25,.125,.065),(.52,.20,.14),(.88,.77,.53),'bun','apron'),
 'Arlo Tern':((.52,.27,.15),(.10,.065,.037),(.18,.36,.39),(.65,.56,.40),'cap','vest'),
 'Elara Wick':((.86,.64,.45),(.20,.15,.19),(.40,.26,.45),(.77,.71,.45),'bob','glasses'),
 'Briar Huxley':((.67,.37,.22),(.40,.18,.11),(.26,.46,.23),(.74,.52,.24),'straw','garden'),
 'Jasper Rooke':((.78,.53,.35),(.55,.53,.48),(.47,.32,.19),(.76,.64,.40),'grey','moustache'),
 'Nora Vale':((.69,.41,.25),(.23,.18,.12),(.15,.32,.38),(.80,.56,.20),'station','uniform'),
 'Tobias Reed':((.84,.57,.37),(.38,.23,.12),(.48,.27,.23),(.76,.61,.32),'straw','glasses'),
 'Detective':((.80,.53,.36),(.30,.18,.09),(.15,.33,.28),(.72,.53,.25),'straw','detective')
}
def smooth(n,loc,r,m,scale=(1,1,1),rot=None):
 bpy.ops.mesh.primitive_uv_sphere_add(segments=24,ring_count=14,radius=r,location=loc);o=bpy.context.object;o.scale=scale
 if rot:o.rotation_euler=rot
 for f in o.data.polygons:f.use_smooth=True
 return finish(o,n,m)
def cone(n,loc,r1,r2,h,m):
 bpy.ops.mesh.primitive_cone_add(vertices=32,radius1=r1,radius2=r2,depth=h,location=loc);o=bpy.context.object;return finish(o,n,m,.025)
def resident(name):
 skin0,hair0,coat0,accent0,hat,role=P[name];skin=flat(name+' skin',skin0);hair=flat(name+' hair',hair0);coat=mat(name+' fabric',coat0,.75);accent=flat(name+' detail',accent0)
 # Well-proportioned miniature, big enough to read but not a giant bobblehead.
 for side in [-1,1]:
  x=side*.16;smooth('Boot',(x,-.06,.105),.14,boots,(.90,1.42,.65))
  smooth('Trouser',(x,0,.38),.126,coat,(.83,.88,2.0))
 cone('Coat',(0,0,.88),.35,.27,.84,coat)
 smooth('Shoulders',(0,0,1.20),.31,coat,(1,.72,.48))
 for side in [-1,1]:
  x=side*.34;smooth('Sleeve',(x,0,.91),.13,coat,(.78,.87,2.25),(0,-side*.19,0))
  smooth('Hand',(side*.39,-.02,.68),.105,skin,(.83,.86,1.10))
 smooth('Neck',(0,0,1.36),.115,skin,(.87,.92,1.18))
 smooth('Face',(0,-.035,1.76),.36,skin,(.88,.84,1.04))
 # hair cap largely behind the brow; small waves over forehead.
 smooth('Hair silhouette',(0,.047,1.83),.364,hair,(.98,.91,.98))
 smooth('Front living face',(0,-.118,1.72),.321,skin,(.88,.68,.98))
 for side in [-1,1]:
  smooth('Ear',(side*.282,-.065,1.70),.09,skin,(.68,.74,1.1))
  smooth('Eye',(side*.105,-.322,1.77),.036,dark,(.90,.40,1.15))
  smooth('Eye light',(side*.105-.009,-.335,1.78),.011,whiteEye,(.8,.4,.85))
  cube('Brow',(side*.105,-.316,1.84),(.066,.022,.018),hair,.005,(0,side*.08,0))
 smooth('Nose',(0,-.343,1.69),.046,skin,(.83,1,.75))
 smile=flat(name+' mouth',tuple(max(.04,k*.62) for k in skin0));smooth('Smile',(0,-.323,1.60),.039,smile,(1.6,.24,.31))
 for side in [-1,1]:smooth('Hair fringe',(side*.16,-.192,2.014),.125,hair,(1.2,.65,.49),(0,side*.18,0))
 if hat=='bun':
  smooth('Bun',(0,.28,2.03),.17,hair);smooth('Hair side',(-.25,-.11,1.92),.12,hair,(.63,.88,1.22))
 if hat=='bob':
  for side in [-1,1]:smooth('Bob hair',(side*.25,.015,1.68),.14,hair,(.59,.78,1.64))
 if hat=='grey':
  smooth('Side grey hair',(-.25,.04,1.83),.12,hair,(.8,1,1.2));smooth('Side grey hair',(.25,.04,1.83),.12,hair,(.8,1,1.2))
 if hat in ['cap','station']:
  smooth('Cap body',(0,.01,2.08),.34,coat,(1.05,.99,.42));smooth('Peak',(0,-.225,2.01),.255,coat,(1,.85,.10));cube('Hat band',(0,-.30,2.07),(.30,.04,.055),accent,.018)
  if hat=='station':cyl('Cap badge',(0,-.33,2.10),.049,.025,gold,16,(pi/2,0,0))
 if hat=='straw':
  cyl('Hat brim',(0,-.006,2.065),.405,.045,accent,40);smooth('Hat crown',(0,.003,2.155),.28,accent,(1,.92,.52));cyl('Hatband',(0,.003,2.13),.245,.065,coat,32)
 # Character-specific clothes and details, no expressions that encode evidence.
 for side in [-1,1]:cube('Collar',(side*.105,-.205,1.19),(.145,.055,.20),accent,.035,(0,side*.24,0))
 if role in ['apron','garden']:
  cube('Apron',(0,-.252,.87),(.40,.055,.48),accent,.05)
  for side in [-1,1]:cube('Apron strap',(side*.11,-.23,1.13),(.045,.05,.22),accent,.014)
  cube('Apron pocket',(0,-.29,.80),(.23,.035,.15),coat,.029)
 elif role in ['uniform','detective']:
  for y in [.87,1.03,1.16]:ball('Coat button',(0,-.28,y),.027,gold)
  cube('Breast pocket',(.16,-.235,1.08),(.12,.035,.11),accent,.02)
 else:
  cube('Waistcoat strip',(0,-.25,.90),(.15,.05,.52),accent,.036)
  for z in [.81,.95,1.09]:ball('Button',(0,-.286,z),.023,gold)
 if role=='glasses':
  for side in [-1,1]:
   bpy.ops.mesh.primitive_torus_add(major_radius=.074,minor_radius=.009,major_segments=24,minor_segments=6,location=(side*.105,-.341,1.77),rotation=(pi/2,0,0));finish(bpy.context.object,'Glasses',gold)
  cube('Bridge',(0,-.35,1.79),(.067,.016,.018),gold,.004)
 if role=='moustache':
  for side in [-1,1]:smooth('Moustache',(side*.06,-.332,1.635),.054,hair,(1.25,.40,.48),(0,side*.3,0))
 if role=='detective':
  # brass magnifier hangs at hand; no weapon or case information.
  bpy.ops.mesh.primitive_torus_add(major_radius=.095,minor_radius=.015,major_segments=24,minor_segments=6,location=(.40,-.15,.62),rotation=(pi/2,0,0));finish(bpy.context.object,'Magnifier',gold)
  cube('Magnifier handle',(.40,-.15,.47),(.045,.05,.15),oak,.009)
scene.render.resolution_x=272;scene.render.resolution_y=416;scene.render.resolution_percentage=100;scene.render.film_transparent=True;scene.cycles.samples=72;scene.cycles.use_denoising=False
cam.location=(1.15,-7,3.2);cam.rotation_euler=(Vector((0,0,1.13))-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.ortho_scale=2.85
for name in P:
 for o in parts:bpy.data.objects.remove(o,do_unlink=True)
 parts.clear();resident(name)
 scene.render.filepath=str(out/(name.lower().replace(' ','-')+'.png'));bpy.ops.render.render(write_still=True)
print('RESIDENTS 352 COMPLETE')
