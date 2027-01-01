"""Original 3D detective office set, deliberately aligned with existing clickable regions."""
from pathlib import Path
src=Path('render_village_350.py').read_text();exec(src[:src.index("for kind in (sys.argv")])
out=Path('assets-351');out.mkdir(exist_ok=True)
wall=mat('Sage plaster',(.56,.60,.44));panel=mat('Oiled walnut',(.29,.18,.10));floor=mat('Honey oak',(.46,.29,.15));floor2=mat('Floorboard',(.40,.245,.125));linen=mat('Linen curtain',(.39,.55,.49));leather=mat('Forest leather',(.12,.28,.23),.58);cork=mat('Cork board',(.65,.44,.24));nightSky=mat('Night sky',(.055,.105,.23),.65,False);daySky=mat('Day sky',(.49,.70,.79),.65,False);hillFar=mat('Far hill',(.29,.46,.39));hillNear=mat('Near hill',(.18,.36,.25))
# Large walls/floor, visible paneled lower wall, no purchase-specific decorations.
cube('Back wall',(0,.20,1.9),(8.85,.30,4.0),wall,.015)
cube('Floor',(0,-3.0,-.055),(9.05,6.7,.12),floor,.015)
for j in range(18):
 y=-.16-j*.35
 for i in range(4):
  x=-3.6+i*2.35+(j%2)*.44
  cube('Oak plank',(x,y,.011),(2.32,.332,.027),floor2 if (i+j)%3==0 else floor,.004)
cube('Lower wall',(0,-.022,.40),(8.6,.09,.77),panel,.012)
cube('Wainscot rail',(0,-.11,.82),(8.6,.12,.105),oak,.018)
cube('Baseboard',(0,-.12,.10),(8.6,.16,.13),oak,.018)
for x in [i*.72-4.1 for i in range(12)]:
 cube('Panel stile',(x,-.104,.44),(.07,.08,.53),oak,.012)
 cube('Wallpaper strip',(x,-.016,2.38),(.013,.025,2.96),cream,.002)
cube('Ceiling cornice',(0,-.08,3.83),(8.65,.18,.14),oak,.018)
# Window: framed landscape and sky, sill, mullions and folding curtains.
sky=cube('Window sky',(0,-.16,2.47),(2.38,.05,1.53),daySky,.005)
cube('Window outer frame',(0,-.11,2.47),(2.56,.16,1.72),oak,.035)
# Put sky in front of frame; landscape panels are cut to the window rectangle.
sky.location.y=-.23
def hill(name,coords,m,y=-.27):
 verts=[(x,y,z) for x,z in coords];return mesh(name,verts,[tuple(range(len(verts)))],m)
hill('Rolling distant hill',[(-1.18,1.71),(-1.18,2.04),(-.95,2.18),(-.72,2.25),(-.48,2.18),(-.14,2.01),(.12,2.13),(.44,2.27),(.70,2.2),(1.18,2.04),(1.18,1.71)],hillFar)
hill('Closer meadow',[(-1.18,1.71),(-1.18,1.90),(-.85,1.99),(-.55,1.94),(-.2,1.83),(.25,1.93),(.62,2.04),(1.18,1.93),(1.18,1.71)],hillNear,-.29)
for x in [-1.22,0,1.22]:cube('Window upright',(x,-.36,2.47),(.075,.12,1.65),oak,.015)
for z in [1.67,2.47,3.27]:cube('Window horizontal',(0,-.36,z),(2.5,.12,.075),oak,.015)
cube('Window sill',(0,-.43,1.61),(2.77,.46,.10),oak,.024)
for side in [-1,1]:
 for i in range(5):
  x=side*(1.34+i*.060);cube('Curtain fold',(x,-.37-i*.015,2.48),(.09,.12,1.70),linen,.035,(0,side*(.04+i*.008),0))
# Warm wall pinboard and pinned papers.
boardx=-2.24
cube('Notice board',(boardx,-.14,2.46),(1.13,.14,1.01),wood,.035);cube('Cork inset',(boardx,-.23,2.46),(.99,.05,.87),cork,.018)
for i,(x,z,rot) in enumerate([(boardx-.24,2.62,-.09),(boardx+.24,2.55,.14),(boardx-.04,2.25,-.03)]):
 cube('Pinned note',(x,-.28,z),(.32,.021,.40),paper,.009,(0,rot,0));ball('Pin',(x,-.305,z+.14),.018,burgundy)
 for q in range(3):cube('Pencil line',(x,-.30,z+.04-q*.07),(.22,.012,.014),oak,.003)
# Small wall shelf with books and framed print.
cube('Shelf',(2.30,-.20,2.64),(1.36,.40,.09),oak,.018)
for i,x in enumerate([1.76,1.94,2.12,2.30,2.49]):
 h=[.36,.43,.29,.47,.35][i];cube('Book',(x,-.27,2.70+h/2),(.14,.28,h),[burgundy,teal,slate,cream,oak][i],.012);cube('Book stripe',(x,-.425,2.74+h*.20),(.105,.014,.025),gold,.004)
cube('Small print',(2.79,-.26,2.87),(.28,.11,.39),wood,.018);cube('Print inset',(2.79,-.33,2.87),(.23,.015,.33),paper,.006)
# Side door, aligned with the exit hotspot.
dx=3.46
cube('Door surround',(dx,-.12,1.03),(1.02,.16,2.13),wood,.04)
cube('Panelled door',(dx,-.23,1.04),(.85,.08,1.96),oak,.024)
for z in [.45,1.44]:cube('Recessed panel',(dx,-.281,z),(.64,.03,.69),panel,.03)
cube('Glass top',(dx,-.292,1.51),(.50,.021,.53),window,.01);cube('Door mullion',(dx,-.311,1.51),(.04,.023,.55),wood,.004)
ball('Brass handle',(dx+.29,-.33,.91),.067,gold)
# Desk with hand-dressed top, drawer faces, brass pulls and papers.
cube('Desk surface',(0,-1.23,1.14),(3.36,.95,.15),oak,.045)
for x in [-1.48,1.48]:
 for y in [-.84,-1.62]:cube('Desk leg',(x,y,.56),(.16,.16,1.12),wood,.035)
cube('Desk apron',(0,-1.63,.90),(3.17,.13,.34),panel,.025)
for x in [-.80,.80]:
 cube('Drawer',(x,-1.72,.94),(1.43,.09,.24),oak,.023)
 for xx in [-.12,.12]:cyl('Drawer pull mount',(x+xx,-1.79,.94),.038,.05,gold,12,(pi/2,0,0))
 cube('Brass pull',(x,-1.815,.94),(.25,.055,.045),gold,.013)
cube('Open case file',(-.49,-1.21,1.235),(.62,.42,.032),paper,.009,(0,0,.07));cube('Second sheet',(.28,-1.24,1.24),(.48,.37,.025),cream,.005,(0,0,-.08))
for i in range(4):cube('Written line',(-.49,-1.34+i*.08,1.255),(.44,.012,.006),oak,.001)
cube('Pencil',(.56,-1.05,1.25),(.39,.035,.035),wood,.006,(0,0,.18))
# Upholstered chair in foreground.
cy=-2.28
for x in [-.50,.50]:
 for y in [cy-.26,cy+.25]:cube('Chair leg',(x,y,.29),(.10,.10,.55),wood,.023)
cube('Chair seat',(0,cy,.65),(1.10,.65,.20),leather,.10)
cube('Rounded seat trim',(0,cy-.29,.68),(1.08,.085,.20),oak,.028)
for x in [-.48,.48]:cube('Back support',(x,cy-.30,.88),(.09,.13,.72),wood,.022)
cube('Upholstered chair back',(0,cy-.32,1.14),(1.17,.23,.74),leather,.14)
for x in [-.29,0,.29]:ball('Stitch button',(x,cy-.447,1.15),.026,oak)
chairs=[o for o in parts if o.name.startswith(('Chair','Upholstered chair','Rounded seat','Back support','Stitch button'))]
# Tiny moon and stars are only present at night and remain within the window panes.
moon=ball('Moon',(.73,-.285,2.95),.11,white,(1,.12,1))
stars=[ball('Star',(x,-.278,z),.018,white,(1,.2,1)) for x,z in [(-.87,2.96),(-.38,3.10),(.24,2.97),(.99,2.78)]]
# Camera and practical lighting. Two light setups, same aligned geometry.
cam.location=(0,-11.7,4.1);cam.rotation_euler=(Vector((0,0,1.10))-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.ortho_scale=8.05
scene.render.resolution_x=800;scene.render.resolution_y=500;scene.render.film_transparent=False;scene.cycles.samples=96;scene.cycles.use_denoising=False
key=bpy.data.objects.get('Key');fill=bpy.data.objects.get('Fill');rim=bpy.data.objects.get('Rim')
for phase in ['day','night']:
 if phase=='day':
  sky.data.materials[0]=daySky;scene.world.color=(.31,.31,.31);key.data.energy=1250;key.data.color=(1,.90,.76);fill.data.energy=700;fill.data.color=(.80,.91,1);rim.data.energy=100
 else:
  sky.data.materials[0]=nightSky;scene.world.color=(.12,.12,.16);key.data.energy=740;key.data.color=(1,.72,.40);fill.data.energy=260;fill.data.color=(.49,.67,1);rim.data.energy=45
 key.location=(-3,-5,4.8);key.rotation_euler=(Vector((0,-.3,1.1))-key.location).to_track_quat('-Z','Y').to_euler()
 fill.location=(3,-4,4);fill.rotation_euler=(Vector((0,-.3,1.1))-fill.location).to_track_quat('-Z','Y').to_euler()
 scene.view_settings.exposure=-.25 if phase=='day' else -.48
 for o in parts:o.hide_render=o in chairs or ((o is moon or o in stars) and phase=='day')
 scene.render.film_transparent=False;scene.render.filepath=str(out/('room-'+phase+'.png'));bpy.ops.render.render(write_still=True)
 for o in parts:o.hide_render=o not in chairs
 scene.render.film_transparent=True;scene.render.filepath=str(out/('chair-'+phase+'.png'));bpy.ops.render.render(write_still=True)
print('OFFICE 351 COMPLETE')
