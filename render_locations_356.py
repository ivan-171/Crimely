"""15 extra original Bramblewick locations for the schematic case map."""
from pathlib import Path
src=Path('render_village_350.py').read_text();exec(src[:src.index("for kind in (sys.argv")])
out=Path('assets-356');out.mkdir(exist_ok=True)
plasterRose=mat('Pink stucco',(.57,.33,.31));plasterBlue=mat('Pale blue stucco',(.34,.48,.54));plasterGold=mat('Warm ochre',(.63,.43,.20));river=mat('River ceramic',(.17,.43,.46),.35);grass=mat('Meadow',(.30,.46,.22));black=mat('Iron',(.08,.10,.10));bread=mat('Baked bread',(.60,.33,.10))
def base(w=2.8,d=2.1,m=grass):cube('Diorama plinth',(0,0,.045),(w,d,.09),m,.04)
def sign(x,y,z,w=.75,m=teal):cube('Shop sign',(x,y,z),(w,.055,.20),m,.015)
def tree(x,y,h=1.3):
 cyl('Trunk',(x,y,h*.32),.065,h*.62,wood,12);ball('Foliage',(x,y,h*.77),.43,green,(1,1,1.05));ball('Foliage shade',(x+.15,y+.07,h*.85),.31,darkgreen)
def awning(x,y,z,w=1.2,m=teal):
 for i in range(8):
  xx=x-w/2+(i+.5)*w/8;cube('Canvas stripe',(xx,y-.22,z),(w/8,.49,.055),m if i%2 else white,.012,(.25,0,0))
def store(w=2.3,d=1.45,h=1.45,m=cream,rm=terra,rt=terra2,accent=teal):
 z=body(w,d,h,m);roof(0,0,z,w,d,.55,rm,rt);door(w*.28,-d/2-.022,m=accent);win(-w*.24,-d/2-.02,.85,.85,.50);return z
def library():
 z=body(2.42,1.48,1.52,plasterBlue);roof(0,0,z,2.42,1.48,.63,slate,slate2)
 door(0,-.77,m=oak);win(-.76,-.77,.94,.52,.73);win(.76,-.77,.94,.52,.73)
 sign(0,-.81,1.43,.67,teal)
 for x in [-.20,-.08,.04,.16]:cube('Book motif',(x,-.85,1.43),(.085,.028,.12),gold,.004)
 cube('Reading bench',(-.77,-1.03,.22),(.65,.31,.06),oak);pot(.98,-.95)
def museum():
 h=body(2.5,1.52,1.42,sand);roof(0,0,h,2.5,1.52,.68,slate,slate2)
 door(0,-.78,m=teal)
 cube('Museum entrance step',(0,-1.0,.07),(2.55,.65,.14),cream)
 for x in [-1.03,-.52,.52,1.03]:cyl('Column',(x,-1.06,.81),.082,1.40,cream,20);cube('Capital',(x,-1.06,1.51),(.20,.20,.10),sand,.01)
 cube('Lintel',(0,-1.06,1.62),(2.58,.22,.15),cream)
 mesh('Museum pediment',[(-1.28,-1.15,1.70),(1.28,-1.15,1.70),(0,-1.15,2.17)],[(0,1,2)],cream)
 clock(0,-1.17,1.85,.13)
def townhall():
 h=body(2.48,1.48,1.58,brick);roof(0,0,h,2.48,1.48,.44,slate,slate2)
 cube('Clock tower',(0,.05,2.19),(.72,.74,1.28),cream,.025);roof(0,.05,2.88,.75,.75,.54,slate,slate2);clock(0,-.34,2.41,.23)
 door(0,-.77,m=wood);win(-.76,-.77,.89,.45,.65);win(.76,-.77,.89,.45,.65);cube('Townhall steps',(0,-.97,.16),(.94,.36,.15),sand)
def antiques():
 store(m=plasterGold,rm=slate,rt=slate2,accent=wood);sign(-.26,-.80,1.41,.91,burgundy);clock(-.27,-.84,1.42,.09)
 for x in [-.74,-.45]:cube('Display item',(x,-.84,.56),(.19,.09,.18),gold,.02)
 pot(1.11,-.95)
def square():
 base(2.8,2.35,sand);cube('Clock tower',(0,.18,.99),(.86,.85,1.9),cream,.025);roof(0,.18,2.02,.92,.92,.62,slate,slate2);clock(0,-.27,1.64,.25);door(0,-.27,m=wood)
 for x in [-1.0,1.0]:cube('Bench',(x,-.32,.24),(.64,.31,.08),oak);forbidden=0
 for x in [-1.0,1.0]:tree(x,.63,1.2)
def bakery():
 store(m=plasterGold,rm=terra,rt=terra2,accent=burgundy);awning(-.53,-.78,1.27,1.32,burgundy);sign(-.20,-.83,1.49,.86,wood)
 for i in range(3):ball('Bread loaf',(-.73+i*.23,-.88,1.48),.10,bread,(1.2,.35,.55))
def lakehouse():
 base(3.2,2.6,river);cube('Grass bank',(-.48,.28,.11),(2.1,1.75,.10),grass,.03)
 h=body(1.8,1.26,1.26,cream);roof(0,0,h,1.8,1.26,.59,terra,terra2)
 door(.4,-.66,m=teal);win(-.43,-.66,.77,.55,.49);cube('Jetty',(.77,-1.0,.15),(1.35,.49,.10),oak)
 for y in [-1.18,-.82]:cyl('Jetty piles',(1.37,y,.13),.04,.26,wood,12)
 tree(-1.09,.54,1.3)
def gallery():
 h=body(2.34,1.58,1.30,plasterRose);roof(0,0,h,2.34,1.58,.37,glass,slate2);door(.68,-.82,m=wood);win(-.45,-.82,.82,.95,.62)
 sign(-.20,-.84,1.32,.67,cream);cube('Framed canvas',(-.25,-.88,1.32),(.21,.02,.14),burgundy,.008);pot(1.08,-.95)
def hotel():
 h=body(2.32,1.45,2.05,plasterRose);roof(0,0,h,2.32,1.45,.57,slate,slate2)
 for x in [-.70,0,.70]:win(x,-.75,1.75,.47,.44)
 door(0,-.75,m=wood);win(-.70,-.75,.84,.50,.53);win(.70,-.75,.84,.50,.53)
 sign(0,-.80,1.30,.88,burgundy);cube('Hotel balcony',(0,-.97,1.39),(1.13,.45,.09),oak)
 for x in [-.5,-.25,0,.25,.5]:cube('Balcony rail',(x,-1.15,1.55),(.045,.045,.29),wood,.008)
def market():
 base(3.0,2.45,sand)
 for x in [-.99,0,.99]:
  for dx in [-.39,.39]:
   for yy in [-.67,.67]:cube('Open stall post',(x+dx,yy,.65),(.08,.08,1.24),oak,.012)
  roof(x,0,1.32,.80,1.33,.38,[terra,teal,slate][int(round(x))+1],[terra2,darkgreen,slate2][int(round(x))+1])
  cube('Stall counter',(x,-.49,.54),(.75,.40,.11),oak)
  for i in range(3):ball('Market goods',(x-.24+i*.23,-.52,.66),.09,[flowers,green,bread][i])
def theatre():
 h=body(2.5,1.58,1.64,brick);roof(0,0,h,2.5,1.58,.48,slate,slate2)
 door(0,-.82,w=.62,h=1.08,m=burgundy);win(-.78,-.82,1.10,.40,.66);win(.78,-.82,1.10,.40,.66)
 cube('Marquee',(0,-1.02,1.41),(1.56,.54,.18),burgundy,.04)
 for x in [-.63,-.42,-.21,0,.21,.42,.63]:ball('Marquee bulb',(x,-1.31,1.41),.035,gold)
def bridge():
 base(3.1,2.45,river)
 for side in [-1,1]:cube('River bank',(side*1.14,0,.12),(.75,2.4,.15),grass)
 for i in range(13):
  x=-1.24+i*.207;z=.26+.36*(1-(x/1.35)**2);cube('Stone bridge deck',(x,0,z),(.23,.89,.19),sand,.018,(0,-.25*x,0))
  for y in [-.48,.48]:cube('Bridge parapet',(x,y,z+.13),(.23,.13,.24),cream,.012,(0,-.24*x,0))
 for x in [-1.16,1.16]:tree(x,.78,1.0)
def park():
 base(3.0,2.3,grass);cube('Park path',(0,-.42,.12),(2.46,.48,.10),sand,.045)
 for x,y,h in [(-.98,.47,1.78),(.88,.52,1.53),(-.58,.66,1.24)]:tree(x,y,h)
 cube('Park bench',(0,-.06,.28),(.91,.40,.09),oak);cube('Bench back',(0,.12,.43),(.91,.075,.28),oak)
 for x in [-.37,.37]:cube('Bench leg',(x,-.05,.17),(.08,.28,.26),wood)
def tearoom():
 store(m=plasterRose,rm=teal,rt=darkgreen,accent=teal);awning(-.55,-.77,1.29,1.27,teal);sign(-.27,-.82,1.48,.74,cream)
 cyl('Tea cup motif',(-.27,-.85,1.47),.09,.03,gold,20,(pi/2,0,0));pot(-1.1,-.95);pot(1.04,-.95)
def greenhouse2():
 w=2.55;d=1.65;h=1.25;cube('Stone base',(0,0,.12),(w+.1,d+.1,.24),sand,.025)
 for y in [-d/2,d/2]:
  for i in range(6):cube('Iron frame',(-w/2+i*w/5,y,.80),(.05,.06,1.22),slate,.007)
  for z in [.26,.86,1.39]:cube('Frame rail',(0,y,z),(w,.06,.055),slate,.007)
 for x in [-w/2,w/2]:cube('Side glass',(x,0,.78),(.04,d,1.15),glass,.008)
 roof(0,0,1.42,w,d,.66,glass,slate2);door(0,-d/2-.035,.73,.60,.92,slate)
 for x in [-.82,.82]:
  for y in [-.42,.24]:pot(x,y,.37,terra);ball('Large plant',(x,y,.78),.27,green,(.75,.8,1.5))
scene.render.resolution_x=384;scene.render.resolution_y=272;scene.cycles.samples=88;scene.cycles.use_denoising=False;scene.view_settings.exposure=-.25
for k,f in [('library',library),('museum',museum),('townhall',townhall),('antiques',antiques),('square',square),('bakery',bakery),('lakehouse',lakehouse),('gallery',gallery),('hotel',hotel),('market',market),('theatre',theatre),('bridge',bridge),('park',park),('tearoom',tearoom),('greenhouse',greenhouse2)]:
 for o in parts:bpy.data.objects.remove(o,do_unlink=True)
 parts.clear()
 if 'townhallonly' in sys.argv and k!='townhall':continue
 f();cam.data.ortho_scale=6.7 if k=='townhall' else 5.8 if k in ['square','hotel'] else 5.2 if k in ['lakehouse','bridge','market','park'] else 4.9
 target=Vector((0,0,1.45 if k=='townhall' else 1.25 if k in ['square','hotel'] else .90));cam.rotation_euler=(target-cam.location).to_track_quat('-Z','Y').to_euler()
 scene.render.filepath=str(out/(k+'.png'));bpy.ops.render.render(write_still=True)
print('LOCATIONS 356 COMPLETE')
