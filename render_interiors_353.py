"""Six original model-diorama interiors for the village, not pre-rendered game rules."""
from pathlib import Path
src=Path('render_village_350.py').read_text();exec(src[:src.index("for kind in (sys.argv")])
out=Path('assets-353');out.mkdir(exist_ok=True)
RESTORED='restored' in sys.argv
floor=mat('Hand-laid oak',(.36,.22,.115));floor2=mat('Dark oak',(.31,.18,.09));cafeWall=mat('Apricot limewash',(.59,.43,.28));archiveWall=mat('Dusty sage',(.41,.47,.35));postWall=mat('Cream blue-grey',(.39,.50,.53));greenWall=mat('Fern greenhouse',(.24,.45,.32));clockWall=mat('Tobacco plaster',(.49,.37,.25));stationWall=mat('Station pale blue',(.39,.50,.54));linen=mat('Linen curtain',(.37,.52,.45));porcelain=mat('Porcelain',(.78,.76,.62),.38);dark=mat('Ink',(.06,.08,.07));sky=mat('Blue hazy view',(.41,.62,.68),.7,False)
def base(wall):
 cube('Wall',(0,.17,1.8),(9.5,.30,4.0),wall,.01);cube('Oak floor',(0,-3.3,-.05),(9.6,6.8,.12),floor,.01)
 for j in range(15):
  y=-.12-j*.43
  for i in range(4):cube('Floor plank',(-4.05+i*2.35+(j%2)*.40,y,.008),(2.32,.414,.027),floor2 if (i+j)%3==0 else floor,.004)
 cube('Wainscot',(0,-.025,.39),(9.4,.08,.74),wood,.015);cube('Picture rail',(0,-.10,.80),(9.4,.11,.08),oak,.015);cube('Board',(0,-.11,.08),(9.4,.10,.10),oak,.015)
 for x in [i*.74-4.45 for i in range(13)]:cube('Panel joint',(x,-.08,.38),(.053,.065,.63),oak,.008)
def backwindow(x=0,z=2.25,w=2.2,h=1.48):
 win(x,-.11,z,w,h,sky);cube('Window sill',(x,-.20,z-h/2),(w+.23,.32,.11),oak,.02)
 for side in [-1,1]:
  for i in range(4):cube('Curtain',(x+side*(w/2+.06+i*.075),-.21-i*.016,z),(.11,.12,h+.12),linen,.035,(0,side*(.04+i*.01),0))
def table(x,y,w=2.0,d=.72,h=1.02,drawer=False):
 cube('Tabletop',(x,y,h),(w,d,.14),oak,.045)
 for dx in [-w*.40,w*.40]:
  for dy in [-d*.37,d*.37]:cube('Leg',(x+dx,y+dy,h/2),(.14,.14,h),wood,.02)
 if drawer:cube('Apron',(x,y-d*.48,h-.21),(w*.95,.12,.27),wood,.02)
 return h+.10
def shelves(x,z=1.50,w=1.75,h=2.62,style='books'):
 cube('Cabinet backing',(x,-.045,z),(w,.14,h),wood,.02)
 for dx in [-w/2,w/2]:cube('Cabinet side',(x+dx,-.22,z),(.10,.48,h),oak,.02)
 for i in range(5):cube('Shelf',(x,-.24,z-h/2+.05+i*(h-.10)/4),(w,.51,.095),oak,.02)
 for row in range(4):
  bottom=z-h/2+.12+row*(h-.10)/4
  if style=='cups':
   for i in range(4):
    xx=x-w*.37+i*w*.25;cyl('Cup',(xx,-.25,bottom+.14),.12,.25,[porcelain,teal,terra,cream][i],24)
  else:
   for i in range(8):
    hh=.28+.035*((i*3+row)%5);xx=x-w*.42+i*w*.12
    cube('Book',(xx,-.25,bottom+hh/2),(.13,.29,hh),[burgundy,teal,slate,cream,terra][(i+row)%5],.009);cube('Spine band',(xx,-.405,bottom+hh*.22),(.11,.012,.02),gold,.003)
def cup(x,y,z,m=porcelain):
 cyl('Saucer',(x,y,z),.19,.035,m,24);cyl('Cup',(x,y,z+.08),.115,.15,m,24)
def openbook(x,y,z):
 for dx in [-.16,.16]:cube('Open page',(x+dx,y,z),(.32,.44,.038),paper,.012,(0,dx*.32,0))
 for j in range(5):
  for dx in [-.16,.16]:cube('Ink line',(x+dx,y-.15+j*.06,z+.026),(.25,.01,.004),wood,.001)
def cafe():
 base(cafeWall);shelves(-3.12,1.66,1.78,2.38,'cups');backwindow(.0,2.23,1.85,1.42)
 z=table(2.42,-.80,2.55,.97,1.11,True)
 for i in range(5):cube('Counter front',(1.43+i*.48,-1.30,.53),(.44,.07,.87),teal,.021)
 cup(1.71,-.92,z);cup(2.22,-.92,z,terra)
 cyl('Cake stand',(2.92,-.90,z+.05),.28,.1,porcelain,32);sphere=ball('Baked cake',(2.92,-.90,z+.17),.25,terra2,(1,1,.6))
 for x in ([-.58,.58] if RESTORED else [0]):
  pot(x,-.35,1.54)
  if RESTORED:
   for dx in [-.10,.08]:ball('Lavender blossoms',(x+dx,-.38,1.91),.075,flowers)
 z=table(-1.6,-2.14,1.20,.85,.82);cup(-1.78,-2.14,z);cup(-1.35,-2.14,z)
 for x in [-2.30,-.90]:cube('Chair seat',(x,-2.14,.47),(.39,.45,.11),wood,.03);cube('Chair back',(x,-1.92,.76),(.39,.10,.50),teal,.04)
def archive():
 base(archiveWall);shelves(-3.22,1.68,1.8,2.76);shelves(3.12,1.68,1.8,2.76);backwindow(-.10,2.33,1.78,1.33)
 z=table(0,-.94,2.85,1.05,1.04,True);openbook(-.2,-1.02,z);cube('Stack of books',(.74,-.90,z+.10),(.45,.39,.18),burgundy,.025);clock(.0,-.15,3.15,.18) if RESTORED else cyl('Empty clock bracket',(0,-.14,3.15),.14,.04,sand,24,(pi/2,0,0))
def post():
 base(postWall);backwindow(0,2.36,1.82,1.40)
 x=-2.89;cube('Letter cabinet backing',(x,-.06,1.69),(2.22,.13,2.28),wood,.018)
 for i in range(5):cube('Sorting upright',(x-1.10+i*.55,-.26,1.69),(.082,.45,2.28),oak,.012)
 for i in range(5):cube('Sorting shelf',(x,-.26,.55+i*.57),(2.22,.45,.09),oak,.012)
 for i in range(14):
  xx=x-.82+(i%4)*.55;zz=.64+(i//4)*.57;cube('Posted letter',(xx,-.31,zz+.10),(.40,.16,.17),paper,.009,(0,0,.06*((i%3)-1)))
 z=table(2.42,-.90,2.60,.95,1.05,True)
 for i in range(4 if RESTORED else 6):cube('Counter envelope',(1.54+i*(.40 if RESTORED else .29),-.85+(0 if RESTORED else (i%2)*.12),z+.015+i*.005),(.30,.20,.028),paper,.006,(0,0,0 if RESTORED else (i%3-1)*.18))
 cube('Parcel',(3.17,-.87,z+.22),(.55,.45,.42),sand,.02);cube('Ribbon',(3.17,-1.10,z+.22),(.045,.015,.42),burgundy,.003)
def greenhouse():
 base(greenWall)
 for i in range(6):
  xx=-3.85+i*1.52;cube('Glass pane',(xx,-.115,2.40),(1.40,.035,1.88),sky,.015);cube('Greenhouse vertical',(xx-.75,-.18,2.4),(.085,.12,2.04),teal,.012)
 for z in [1.43,2.37,3.37]:cube('Greenhouse bar',(0,-.20,z),(9.2,.12,.075),teal,.014)
 for x in [-2.70,2.60]:
  z=table(x,-.90,2.30,.92,1.0)
  for i in range(4):
   xx=x-.85+i*.55;pot(xx,-.83,z+.15,terra);ball('Foliage',(xx,-.84,z+.39),.20,green,(.95,.80,1.4));ball('Flower',(xx,-.84,z+.61),.065,flowers)
 if RESTORED:
  z=table(0,-.95,1.45,.75,.80);cube('Seed tray',(0,-.95,z+.05),(1.24,.56,.11),terra,.03)
  for i in range(5):ball('New sprout',(-.48+i*.24,-.95,z+.24),.11,green,(.7,.7,1.5))
def watchshop():
 base(clockWall);backwindow(.08,2.33,1.78,1.40);shelves(3.15,1.62,1.8,2.60,'books')
 for x,z,r in [(-3.08,2.50,.36),(-2.16,2.15,.40),(-1.55,2.85,.22)]:clock(x,-.14,z,r)
 z=table(-2.61,-.94,2.70,.96,1.08,True)
 if RESTORED:cube('Repaired watch case',(-3.20,-.94,z+.08),(.52,.38,.16),oak,.045)
 else:clock(-3.20,-.94,z+.31,.22)
 for i in range(4):cube('Tiny watch tool',(-2.4+i*.30,-.97,z+.04),(.24,.04,.04),dark,.006,(0,0,.2*(i-2)))
def station():
 base(stationWall);backwindow(2.15,2.33,2.5,1.5)
 cube('Ticket kiosk',( -2.80,-.08,1.75),(2.2,.23,2.55),teal,.025);cube('Ticket hatch',(-2.80,-.23,1.79),(1.68,.09,1.07),wood,.02);cube('Ticket hatch sill',(-2.80,-.38,1.20),(1.94,.55,.13),oak,.025);cube('Ticket booth pane',(-2.80,-.30,1.79),(1.50,.03,.91),sky,.008)
 clock(.1,-.15,2.63,.37)
 for i in range(4):cube('Waiting bench seat',(2.1,-.83,.58),(2.45,.52,.10),oak,.02);cube('Back slat',(2.1,-.49,.72+i*.13),(2.45,.09,.10),teal,.02)
 for x in [1.0,3.2]:cube('Bench foot',(x,-.8,.30),(.13,.54,.53),wood,.02)
 cube('Luggage trunk',(-.52,-.65,.32),(.68,.46,.54),sand,.04);cube('Trunk strap',(-.68,-.89,.34),(.065,.027,.49),wood,.007);cube('Trunk strap',(-.36,-.89,.34),(.065,.027,.49),wood,.007)
scene.render.resolution_x=960;scene.render.resolution_y=472;scene.render.film_transparent=False;scene.cycles.samples=88;scene.cycles.use_denoising=False;scene.view_settings.exposure=-.40
cam.location=(0,-12.8,4.6);cam.rotation_euler=(Vector((0,0,1.12))-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.ortho_scale=9.0
for name,loc,power,col in [('Key',(-4,-5,6),1000,(1,.84,.64)),('Fill',(4,-4,4),600,(.76,.86,1)),('Rim',(1,-.3,4),80,(1,.92,.72))]:
 o=bpy.data.objects[name];o.location=loc;o.data.energy=power;o.data.color=col;o.rotation_euler=(Vector((0,-.3,1.1))-o.location).to_track_quat('-Z','Y').to_euler()
for k,f in [('cafe',cafe),('post',post),('archive',archive),('garden',greenhouse),('clock',watchshop),('station',station)]:
 for o in parts:bpy.data.objects.remove(o,do_unlink=True)
 parts.clear()
 if (RESTORED and k=='station') or ('only-archive-post' in sys.argv and k not in ['archive','post']):continue
 f();scene.render.filepath=str(out/(k+('-restored' if RESTORED else '')+'.png'));bpy.ops.render.render(write_still=True)
print('INTERIORS 353 COMPLETE')
