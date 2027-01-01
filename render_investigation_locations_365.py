"""Four decorative 3D interiors; no case-specific objects, occupants, or clues."""
from pathlib import Path
src=Path('render_investigation_locations_364b.py').read_text();exec(src[:src.index('\nscene.render.resolution_x=960')])
out=Path('assets-365');out.mkdir(exist_ok=True)
stageWall=mat('Stage wine plaster',(.24,.08,.105));velvet=mat('Deep garnet velvet',(.36,.028,.052),.86);velvetShade=mat('Velvet folds',(.19,.012,.028),.85)
galleryWall=mat('Gallery eggshell',(.76,.67,.52));galleryGreen=mat('Gallery sage',(.25,.37,.31));lakeWall=mat('Blue lakehouse wood',(.36,.49,.53));lakeBlue=mat('Blue horizon',(.17,.43,.57));hill=mat('Distant slate hills',(.19,.33,.41));hillLight=mat('Distant alpine ridge',(.38,.51,.55))
def auditorium_chair(x,y):
 for dx in [-.24,.24]:
  for dy in [-.22,.22]:cube('Seat leg',(x+dx,y+dy,.26),(.075,.075,.52),wood,.009)
 cube('Seat',(x,y,.59),(.58,.58,.13),wine,.055);cube('Backrest facing stage',(x,y-.23,.94),(.58,.13,.61),wine,.055)
 for dx in [-.23,.23]:cube('Back frame',(x+dx,y-.25,.91),(.065,.07,.63),wood,.012)
def stage():
 base(stageWall)
 cube('Stage raised platform',(0,-.55,.29),(6.4,1.52,.48),wood,.035);cube('Stage lip',(0,-1.29,.50),(6.50,.125,.11),oak,.015)
 cube('Curtain background',(0,-.06,2.01),(5.4,.15,3.55),velvetShade,.02)
 for side in [-1,1]:
  for i in range(13):
   x=side*(1.9+i*.12);cyl('Velvet curtain fold',(x,-.21-.075*(i%2),2.02),.135,3.47,velvet if i%2 else velvetShade,20)
  cube('Curtain tieback',(side*2.52,-.43,1.82),(.52,.11,.08),brass2,.025)
  for z in [1.73,1.88]:ball('Tassel',(side*2.68,-.54,z),.075,brass2,(.75,.7,1.6))
  cube('Proscenium pillar',(side*2.86,-.14,1.94),(.26,.26,3.61),oak,.03)
  walllamp(side*3.92,2.35)
 cube('Upper valance',(0,-.21,3.67),(6.09,.22,.38),velvet,.065)
 for i in range(14):ball('Valance fringe',(-2.87+i*.44,-.34,3.46),.065,brass2,(.75,.7,1.2))
 for y in [-1.87,-2.61]:
  for x in [-3.35,-2.50,-1.65,1.65,2.50,3.35]:auditorium_chair(x,y)
 rug(0,-2.29,1.55,1.84,wine)
def gallery():
 base(galleryWall)
 # Independent abstract artworks, sculpted as shallow relief, no readable clues.
 frame(-3.15,2.52,1.72,1.26,galleryGreen)
 for k,(dx,dz,w,h,col) in enumerate([(-.39,-.10,.66,.45,hill),(.22,.04,.55,.72,hillLight),(.49,.26,.23,.22,cream)]):
  mesh('Abstract landscape plane',[(-3.15+dx-w/2,-.20,2.52+dz-h/2),(-3.15+dx+w/2,-.20,2.52+dz-h/2),(-3.15+dx,-.20,2.52+dz+h/2)],[(0,1,2)],col)
 frame(0,2.24,2.10,1.62,stoneBlue)
 for i,(dx,dz,r,col) in enumerate([(-.38,.26,.31,cream),(.25,-.16,.41,brass2),(.42,.37,.17,wine)]):
  cyl('Abstract colour circle',(dx,-.201,2.24+dz),r,.022,col,48,(pi/2,0,0))
 frame(3.10,2.58,1.63,1.17,cafeWall)
 for i,(dx,dz,w,h,col) in enumerate([(-.45,0,.18,.65,deep),(-.13,.14,.23,.50,cream),(.20,-.16,.25,.49,wine),(.45,.17,.13,.36,brass2)]):
  cube('Abstract painted band',(3.10+dx,-.203,2.58+dz),(w,.015,h),col,.005,(0,.15 if i%2 else -.15,0))
 for x in [-4.25,-1.62,1.62,4.25]:walllamp(x,2.68)
 for x in [-2.5,2.5]:
  cube('Exhibition bench seat',(x,-1.92,.55),(1.70,.57,.15),wood,.035)
  for xx in [x-.65,x+.65]:cube('Bench foot',(xx,-1.92,.27),(.16,.42,.49),oak,.02)
 rug(0,-1.9,1.6,.88,galleryGreen);planter(-4.05,-1.06);planter(4.05,-1.06)
def library_room():
 base(archiveWall)
 shelves(-3.31,1.90,2.60,3.55,'books');shelves(3.31,1.90,2.60,3.55,'books');backwindow(0,2.60,2.00,1.52)
 rug(0,-2.4,4.90,1.32,deep)
 z=table(0,-1.35,2.80,.96,1.05,True)
 for x in [-.89,.89]:
  chair(x,-2.25,m=deep);cyl('Reading lamp foot',(x,-1.16,z+.035),.16,.06,brass2,24);cyl('Reading lamp stem',(x,-1.16,z+.22),.035,.39,brass2,18)
  bpy.ops.mesh.primitive_cone_add(vertices=32,radius1=.21,radius2=.14,depth=.24,location=(x,-1.16,z+.45));finish(bpy.context.object,'Library lampshade',galleryGreen,.013)
 for x in [-1.80,1.80]:walllamp(x,2.4)
def lakehouse():
 base(lakeWall)
 # Picture window shows a stylised landscape, not a particular case time.
 cube('Picture window frame',(0,-.055,2.35),(4.65,.18,2.1),wood,.055)
 cube('Outdoor sky',(0,-.157,2.35),(4.39,.025,1.89),sky,.005)
 cube('Lake horizon',(0,-.182,1.97),(4.37,.025,.78),lakeBlue,.004)
 for layer,(x,z,w,h,col) in enumerate([(.22,2.75,2.10,.78,hillLight),(-1.3,2.75,1.7,.64,hill),(1.42,2.62,1.42,.51,hill)]):
  plane=-.200-layer*.011
  verts=[(x-w/2,plane,z-h/2),(x+w/2,plane,z-h/2),(x+.14,plane,z+h/2)]
  mesh('Mountain skyline',verts,[(0,1,2)],col)
 for x in [-2.27,-.76,.76,2.27]:cube('Window mullion',(x,-.25,2.35),(.095,.12,2.05),oak,.013)
 for z in [1.34,2.23,3.35]:cube('Window crosspiece',(0,-.25,z),(4.65,.12,.095),oak,.013)
 cube('Window sill',(0,-.39,1.30),(4.85,.40,.12),oak,.027)
 for s in [-1,1]:
  for i in range(5):cube('Linen curtain',(s*(2.49+i*.13),-.30-.07*(i%2),2.33),(.16,.15,2.2),linen,.035,(0,s*.035,0))
  walllamp(s*3.85,2.35)
 rug(0,-2.17,4.2,1.35,deep)
 for x in [-2.2,2.2]:
  chair(x,-1.50,m=galleryGreen)
 table(0,-1.8,1.25,.78,.65);planter(-4.1,-1.55);planter(4.1,-1.55)
scene.render.resolution_x=960;scene.render.resolution_y=472;scene.render.film_transparent=False;scene.cycles.samples=88;scene.cycles.use_denoising=False;scene.view_settings.exposure=-.25
cam.location=(1.9,-12.8,4.8);cam.rotation_euler=(Vector((0,0,1.12))-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.ortho_scale=9.8
for name,loc,power,col in [('Key',(-4,-5,6),1000,(1,.78,.54)),('Fill',(4,-4,4),430,(.76,.86,1)),('Rim',(1,-.3,4),80,(1,.92,.72))]:
 o=bpy.data.objects[name];o.location=loc;o.data.energy=power;o.data.color=col;o.rotation_euler=(Vector((0,-.3,1.1))-o.location).to_track_quat('-Z','Y').to_euler()
for k,f in [('teatro',stage),('galeria',gallery),('biblioteca',library_room),('lago',lakehouse)]:
 for o in parts:bpy.data.objects.remove(o,do_unlink=True)
 parts.clear();
 if 'theatre-only' in sys.argv and k!='teatro':continue
 if 'gallery-only' in sys.argv and k!='galeria':continue
 if 'lake-only' in sys.argv and k!='lago':continue
 f()
 bpy.data.objects['Key'].data.energy=790 if k=='teatro' else 1000
 bpy.data.objects['Fill'].data.energy=300 if k=='teatro' else 430
 scene.render.filepath=str(out/(k+'.png'));bpy.ops.render.render(write_still=True)
print('COMPLETE four original 365 interiors')
