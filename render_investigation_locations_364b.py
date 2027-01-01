"""Empty location dioramas, decorative, no evidence or suspect claims."""
from pathlib import Path
src=Path('render_interiors_353.py').read_text();exec(src[:src.index('scene.render.resolution_x=960')])
out=Path('assets-364b');out.mkdir(exist_ok=True)
deep=mat('Inky walnut teal',(.10,.24,.25));creamWall=mat('Limewashed ivory',(.68,.57,.40));wine=mat('Wine red velvet',(.37,.08,.105));stoneBlue=mat('Blue-grey stone',(.30,.39,.45));brass2=mat('Antique brass',(.69,.46,.15),.40)
def frame(x,z,w,h,color=cream):
 cube('Frame backing',(x,-.095,z),(w,.07,h),wood,.035)
 cube('Decorative neutral panel',(x,-.15,z),(w-.12,.033,h-.12),color,.015)
 for q in [-1,1]:
  cube('Frame trim',(x+q*(w/2-.035),-.17,z),(.068,.045,h),brass2,.008)
  cube('Frame trim',(x,-.17,z+q*(h/2-.035)),(w,.045,.068),brass2,.008)
def chair(x,y,z=0,m=wine):
 for dx in [-.24,.24]:
  for dy in [-.22,.22]:cube('Seat leg',(x+dx,y+dy,z+.26),(.075,.075,.52),wood,.009)
 cube('Seat',(x,y,z+.59),(.58,.58,.13),m,.055);cube('Backrest',(x,y+.23,z+.94),(.58,.13,.61),m,.055)
 for dx in [-.23,.23]:cube('Back frame',(x+dx,y+.25,z+.91),(.065,.07,.63),wood,.012)
def walllamp(x,z):
 cube('Wall fixture plate',(x,-.17,z),(.18,.08,.29),brass2,.04)
 cyl('Lamp stem',(x,-.37,z+.13),.04,.24,brass2,18)
 bpy.ops.mesh.primitive_cone_add(vertices=32,radius1=.20,radius2=.12,depth=.24,location=(x,-.37,z+.33));finish(bpy.context.object,'Amber lampshade',cream,.012)
def reception(x,y,w=3.0):
 cube('Reception furniture',(x,y,.61),(w,.70,1.22),wood,.07);cube('Polished counter',(x,y,1.29),(w+.15,.88,.15),oak,.055)
 for i in range(3):cube('Front panel',(x-w*.32+i*w*.32,y-.36,.61),(w*.27,.035,.83),deep,.04)
def rug(x,y,w,d,col):
 cube('Woven runner',(x,y,.045),(w,d,.032),col,.025)
 for side in (-1,1):
  cube('Woven edge',(x+side*(w/2-.05),y,.065),(.05,d-.08,.008),cream,.003)
  cube('Woven edge',(x,y+side*(d/2-.05),.065),(w-.08,.05,.008),cream,.003)
 for j in range(7):
  xx=x-w*.37+j*w*.125
  cube('Woven diamond',(xx,y,.067),(.16,.16,.009),brass2,.003,(0,0,pi/4))
def planter(x,y):
 cyl('Ceramic jardiniere',(x,y,.30),.29,.50,terra,24);cyl('Plant pot rim',(x,y,.56),.31,.10,oak,32)
 for i in range(7):
  a=i*2*pi/7;leaf=ball('Glossy leaf',(x+.22*cos(a),y+.22*sin(a),.84+.10*(i%3)),.19,green,(1.6,.65,1.3));leaf.rotation_euler[2]=a
def pendant(x,y,z,r=.35):
 cyl('Lamp suspension',(x,y,z+.25),.025,.50,brass2,16)
 bpy.ops.mesh.primitive_cone_add(vertices=40,radius1=r,radius2=r*.55,depth=.34,location=(x,y,z));finish(bpy.context.object,'Pendant lamp shade',brass2,.015)
 ball('Warm opal globe',(x,y,z-.16),r*.48,cream,(1,1,.65))
def townhall():
 base(creamWall);backwindow(-3.05,2.52,1.7,1.65);backwindow(3.05,2.52,1.7,1.65)
 for x in [-1.6,1.6]:walllamp(x,2.4)
 frame(0,2.46,1.46,1.14,deep)
 reception(0,-.8,4.0);rug(0,-2.35,3.8,1.15,deep);pendant(0,-.8,3.42,.42);planter(-3.85,-1.7);planter(3.85,-1.7)
 for j in range(3):
  x=-2+j*.25
  cube('Stationery shelf',(x,-.72,1.47),(.20,.24,.17),cream,.018)
 chair(-3,-2.30,m=deep);chair(3,-2.30,m=deep)
 for x in [-4.18,4.18]:cyl('Column',(x,-.04,1.84),.19,3.55,sand,32);cube('Capital',(x,-.10,3.58),(.55,.48,.17),cream,.03)
def hotel():
 base(cafeWall);backwindow(-3.0,2.38,1.95,1.50);frame(2.7,2.48,1.50,1.12,stoneBlue)
 reception(1.7,-.85,3.7);rug(-2.2,-2.0,3.35,1.55,wine);pendant(1.5,-.9,3.38,.36);planter(4.0,-2.05)
 for i in range(4):
  for j in range(3):cube('Reception pigeonhole',(1.0+i*.26,-.1,1.75+j*.30),(.23,.18,.25),oak,.015);cube('Pigeonhole recess',(1.0+i*.26,-.203,1.75+j*.30),(.18,.018,.19),wood,.004)
 chair(-3.15,-1.80);chair(-1.65,-1.85)
 table(-2.40,-1.12,1.0,.62,.65);cyl('Reception bell',(2.65,-.95,1.45),.13,.12,brass2,32);ball('Bell cap',(2.65,-.95,1.51),.12,brass2,(1,1,.45));cube('Travel bag silhouette',(-.75,-1.75,.26),(.51,.32,.49),wood,.06);cube('Luggage handle',(-.75,-1.75,.54),(.24,.12,.08),brass2,.02)
 for x in [-4.1,.05]:walllamp(x,2.52)
def museum():
 base(stoneBlue)
 for x in [-3.4,0,3.4]:
  frame(x,2.55,1.6,1.20,creamWall)
  cube('Neutral exhibit panel',(x,-.185,2.56),(.76,.035,.42),sand,.03)
  walllamp(x+1.05,2.2)
 for x,y in [(-2.6,-1.1),(2.6,-1.1)]:
  cube('Display pedestal',(x,y,.72),(1.0,.8,1.44),sand,.05);cube('Plinth cap',(x,y,1.47),(1.11,.90,.10),cream,.03)
  # Abstract display case silhouette only; never show a case object.
  cube('Empty glass cover',(x,y,1.79),(.95,.74,.50),glass,.02)
  for sx in [-.46,.46]:
   for sy in [-.35,.35]:cube('Brass frame',(x+sx,y+sy,1.80),(.028,.028,.51),brass2,.006)
 rug(0,-2.1,2.4,.85,wine);pendant(-2.6,-1.0,3.45,.32);pendant(2.6,-1.0,3.45,.32)
def market():
 base(cafeWall)
 for x in [-2.95,0,2.95]:
  cube('Market booth',(x,-.25,1.15),(2.39,.76,1.13),oak,.05)
  for dx in [-1.12,1.12]:cube('Booth post',(x+dx,-.4,1.96),(.10,.1,2.5),wood,.01)
  for i in range(8):cube('Striped awning',(x-1.10+i*.31,-.64,2.85),(.29,.92,.07),cream if i%2 else deep,.012,(.23,0,0))
  cube('Display counter',(x,-.35,1.78),(2.40,.75,.115),wood,.03)
  for i in range(3):
   cube('Generic empty crate',(x-.70+i*.68,-.36,1.97),(.52,.46,.24),oak,.025)
   for a in [-.20,.20]:cube('Crate brace',(x-.70+i*.68+a,-.59,1.97),(.04,.023,.20),wood,.005)
 rug(0,-2.2,5.6,.63,deep);pendant(-2.95,-.95,3.4,.27);pendant(0,-.95,3.4,.27);pendant(2.95,-.95,3.4,.27)
 for x in [-4.4,4.4]:cyl('Column',(x,-.08,1.8),.13,3.5,sand,24)
scene.render.resolution_x=960;scene.render.resolution_y=472;scene.render.film_transparent=False;scene.cycles.samples=88;scene.cycles.use_denoising=False;scene.view_settings.exposure=-.25
cam.location=(1.9,-12.8,4.8);cam.rotation_euler=(Vector((0,0,1.12))-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.ortho_scale=9.8
for name,loc,power,col in [('Key',(-4,-5,6),1000,(1,.78,.54)),('Fill',(4,-4,4),430,(.76,.86,1)),('Rim',(1,-.3,4),80,(1,.92,.72))]:
 o=bpy.data.objects[name];o.location=loc;o.data.energy=power;o.data.color=col;o.rotation_euler=(Vector((0,-.3,1.1))-o.location).to_track_quat('-Z','Y').to_euler()
for k,f in [('ayuntamiento',townhall),('hotel',hotel),('museo',museum),('mercado',market)]:
 for o in parts:bpy.data.objects.remove(o,do_unlink=True)
 parts.clear();f();scene.render.filepath=str(out/(k+'.png'));bpy.ops.render.render(write_still=True)
print('COMPLETE four original selected-place interiors')
