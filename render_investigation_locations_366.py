"""Remaining investigation settings. Decorative scenes, not evidence or person locations."""
from pathlib import Path
src=Path('render_investigation_locations_365.py').read_text();exec(src[:src.index('\ndef auditorium_chair(')])
out=Path('assets-366');out.mkdir(exist_ok=True)
blush=mat('Dusty rose plaster',(.56,.31,.32));umber=mat('Old umber walls',(.30,.19,.12));mint=mat('Conservatory mint',(.32,.44,.36))
bread=mat('Baked golden crust',(.66,.36,.15));grass2=mat('Mossy lawn',(.23,.38,.16));leaf2=mat('Willow foliage',(.27,.44,.18));water=mat('Stream blue ceramic',(.14,.37,.45),.28);stone2=mat('Warm grey cobblestone',(.42,.42,.36))
def antiques_room():
 base(umber)
 for x in [-3.35,3.35]:
  shelves(x,1.9,2.25,3.45,'cups')
  walllamp(x-1.36 if x>0 else x+1.36,2.65)
 backwindow(0,2.43,1.70,1.37)
 z=table(0,-1.2,2.4,.91,1.0,True);rug(0,-2.30,3.3,1.18,wine)
 for x in [-.73,0,.73]:
  cyl('Decorative porcelain vessel',(x,-1.15,z+.16),.15,.28,cream if x else terra,32)
  cyl('Porcelain rim',(x,-1.15,z+.31),.12,.06,brass2,24)
 pendant(0,-1.35,3.25,.36)
def tea_room():
 base(blush);backwindow(-2.8,2.50,2.1,1.47);backwindow(2.8,2.50,2.1,1.47);frame(0,2.47,1.5,1.0,galleryGreen)
 for x in [-2.4,2.4]:
  rug(x,-1.88,2.6,1.20,deep)
  cyl('Round tea tabletop',(x,-1.15,1.04),.72,.13,oak,48);cyl('Pedestal',(x,-1.15,.55),.13,.97,wood,32);cyl('Pedestal foot',(x,-1.15,.13),.44,.14,wood,40)
  chair(x-.84,-1.86,m=wine);chair(x+.84,-1.86,m=wine)
  cup(x-.23,-1.22,1.14,cream);cup(x+.23,-1.22,1.14,cream)
  pendant(x,-1.13,3.38,.29)
 planter(0,-.8)
def bakery_room():
 base(cafeWall);backwindow(3.2,2.42,1.6,1.45)
 for x in [-3.4,-1.45]:
  cube('Bakery rack back',(x,-.055,1.92),(1.72,.10,3.18),wood,.03)
  for j in range(4):
   z=.58+j*.77;cube('Baker shelf',(x,-.26,z),(1.74,.64,.12),oak,.02)
   for i in range(4):
    xx=x-.57+i*.38
    ball('Fresh loaf silhouette',(xx,-.26,z+.16),.18,bread,(1,.72,.68))
 reception(2.45,-1.10,3.05)
 for i in range(3):ball('Roll silhouette',(1.90+i*.45,-1.18,1.51),.17,bread,(1,.78,.62))
 walllamp(.15,2.57);pendant(2.45,-1.10,3.40,.33);rug(2.5,-2.4,2.85,.78,deep)
def winter_garden():
 base(mint)
 for x in [-3.22,0,3.22]:
  backwindow(x,2.36,2.48,2.10)
  planter(x,-.75)
 for x in [-2.02,2.02]:
  cube('Low plant bench',(x,-1.55,.60),(1.5,.56,.14),oak,.035)
  for dx in [-.55,.55]:cube('Plant bench leg',(x+dx,-1.55,.30),(.10,.43,.53),wood,.018)
  for i in range(4):
   xx=x-.56+i*.37;cyl('Terracotta planter',(xx,-1.55,.83),.13,.32,terra,20)
   ball('Plant foliage',(xx,-1.55,1.05),.19,green,(.8,.85,1.15))
 rug(0,-2.34,1.7,.92,deep);pendant(0,-1.3,3.43,.30)
def lawn():
 cube('Diorama ground',(0,0,-.06),(10.1,7.2,.18),grass2,.03)
def willow(x,y,h=2.6):
 cyl('Willow trunk',(x,y,h*.42),.17,h*.83,wood,20)
 for i in range(10):
  a=i*2*pi/10;xx=x+.71*cos(a);yy=y+.62*sin(a)
  b=ball('Drooping foliage',(xx,yy,h*.77-.12*(i%3)),.55,leaf2,(.82,.70,1.65));b.rotation_euler[2]=a
 ball('Willow crown',(x,y,h*.98),.69,green,(1.28,1.0,.62))
def bench(x,y,m=wood):
 cube('Bench seat',(x,y,.51),(1.5,.49,.11),oak,.025)
 for z in [.72,.88]:cube('Bench slat',(x,y+.22,z),(1.5,.07,.095),oak,.01)
 for xx in [x-.62,x+.62]:cube('Bench base',(xx,y,.24),(.08,.38,.47),m,.01);cube('Bench back post',(xx,y+.24,.70),(.07,.08,.51),m,.012)
def streetlamp(x,y):
 cyl('Lamp foundation',(x,y,.12),.20,.20,slate,24);cyl('Lamp shaft',(x,y,1.16),.062,2.12,slate,24)
 cube('Lantern casing',(x,y,2.28),(.36,.36,.46),brass2,.024)
 for dx in [-.17,.17]:
  for dy in [-.17,.17]:cube('Lantern frame',(x+dx,y+dy,2.28),(.035,.035,.43),slate,.004)
 cube('Lantern pane',(x,y-.19,2.27),(.29,.025,.39),cream,.006)
 bpy.ops.mesh.primitive_cone_add(vertices=4,radius1=.30,radius2=.04,depth=.24,location=(x,y,2.65),rotation=(0,0,pi/4));finish(bpy.context.object,'Roofed lantern',slate,.012)
def park_scene():
 lawn();cube('Gravel promenade',(0,-.7,.055),(9.6,1.38,.045),sand,.035)
 for x,y,h in [(-3.85,1.52,2.75),(-1.6,1.92,2.48),(2.65,1.56,2.77),(4.36,2.5,2.55)]:willow(x,y,h)
 bench(-2.10,-.04);bench(2.10,-.04);streetlamp(-3.36,.18);streetlamp(3.36,.18)
 for x in [-4.3,4.3]:cube('Path stone border',(x,-.7,.08),(.20,1.48,.065),stone2,.01)
def square_scene():
 lawn();cube('Cobble plaza',(0,0,.05),(8.2,5.6,.07),sand,.025)
 for i in range(17):
  for j in range(11):
   x=-3.9+i*.48;y=-2.54+j*.48
   cube('Stone setts',(x,y,.095),(.455,.455,.027),stone2 if (i+j)%3==0 else sand,.009)
 cube('Clock tower body',(0,1.5,1.45),(1.42,1.30,2.9),cream,.04)
 cube('Clock tower cornice',(0,1.5,2.91),(1.65,1.55,.14),stone2,.03)
 bpy.ops.mesh.primitive_cone_add(vertices=4,radius1=1.08,radius2=.07,depth=.80,location=(0,1.5,3.40),rotation=(0,0,pi/4));finish(bpy.context.object,'Tower roof',slate,.016)
 cyl('Decorative dial blank',(0,.82,2.31),.43,.085,brass2,48,(pi/2,0,0));cyl('Dial surface without time',(0,.76,2.31),.34,.04,cream,48,(pi/2,0,0))
 for j in range(12):
  a=j*pi/6;cube('Dial index',(sin(a)*.27,.735,2.31+cos(a)*.27),(.018,.014,.028),wood,.002,(0,a,0))
 cyl('Fountain basin',(0,-.8,.17),.79,.27,stone2,48);cyl('Water surface',(0,-.8,.31),.66,.025,water,48);cyl('Fountain centerpiece',(0,-.8,.62),.13,.62,cream,24);ball('Stone finial',(0,-.8,.97),.17,cream)
 bench(-2.62,-.25);bench(2.62,-.25);streetlamp(-3.45,1.0);streetlamp(3.45,1.0)
def bridge_scene():
 cube('Stream bed',(0,0,-.07),(10.4,7.4,.14),water,.025)
 for side in [-1,1]:
  cube('Sloped river bank',(side*3.90,0,.13),(2.65,7.4,.29),grass2,.06)
  cube('Gravel path approach',(side*3.89,-.05,.30),(2.65,1.08,.06),sand,.025)
  willow(side*4.12,2.15,2.60)
 # Continuous masonry arch and parapets, rendered as a solid sweep.
 def sweep(n,y0,y1,z0,z1,col):
  verts=[];faces=[]
  for i in range(33):
   x=-2.65+i*5.30/32;z=.34+1.08*(1-(x/2.65)**2)
   verts.extend([(x,y0,z+z0),(x,y1,z+z0),(x,y1,z+z1),(x,y0,z+z1)])
   if i:
    a=(i-1)*4;b=i*4
    for q in range(4):r=(q+1)%4;faces.append((a+q,a+r,b+r,b+q))
  faces.extend([(3,2,1,0),(128,129,130,131)])
  mesh(n,verts,faces,col)
 sweep('Unbroken stone deck',-.64,.64,-.20,0,stone2)
 for y in [-.63,.63]:
  sweep('Continuous stone parapet',y-.08,y+.08,-.04,.42,sand)
  sweep('Coping on parapet',y-.115,y+.115,.38,.48,cream)
 for i in range(15):
  x=-2.45+i*.35;z=.34+1.08*(1-(x/2.65)**2)
  for y in [-.63,.63]:cube('Surface stone seam',(x,y-.087,z+.18),(.028,.014,.31),stone2,.004,(0,-.20*x,0))
 for y in [-2.25,2.25]:
  for x in [-2.75,2.75]:
   for i in range(6):cube('Riverside reed',(x+(.07*i),y+.08*(i%3),.32),(.025,.025,.45+.05*(i%3)),green,.004,(.11,0,0))
 for i in range(12):
  x=-2.4+(.42*i);y=-2.78+(i%3)*.65
  cube('Water glint',(x,y,.005),(.17,.032,.011),lakeBlue,.003,(0,0,.12))
scene.render.resolution_x=960;scene.render.resolution_y=472;scene.render.film_transparent=False;scene.cycles.samples=72;scene.cycles.use_denoising=False;scene.view_settings.exposure=-.25
for name,loc,power,col in [('Key',(-4,-5,6),1000,(1,.78,.54)),('Fill',(4,-4,4),430,(.76,.86,1)),('Rim',(1,-.3,4),80,(1,.92,.72))]:
 o=bpy.data.objects[name];o.location=loc;o.data.energy=power;o.data.color=col;o.rotation_euler=(Vector((0,-.3,1.1))-o.location).to_track_quat('-Z','Y').to_euler()
for k,f in [('antiguedades',antiques_room),('te',tea_room),('panaderia',bakery_room),('invierno',winter_garden),('parque',park_scene),('plaza',square_scene),('puente',bridge_scene)]:
 for o in parts:bpy.data.objects.remove(o,do_unlink=True)
 parts.clear();
 if 'resume' in sys.argv and (out/(k+'.png')).exists():continue
 if 'outdoor-only' in sys.argv and k not in ['parque','plaza','puente']:continue
 f()
 outdoor=k in ['parque','plaza','puente']
 scene.render.film_transparent=outdoor
 cam.location=(2.8,-13.8,6.6) if outdoor else (1.9,-12.8,4.8)
 cam.rotation_euler=(Vector((0,0,1.36 if outdoor else 1.12))-cam.location).to_track_quat('-Z','Y').to_euler()
 cam.data.ortho_scale=12.8 if outdoor else 9.8
 scene.render.filepath=str(out/(k+'.png'));bpy.ops.render.render(write_still=True)
print('COMPLETE seven remaining places')
