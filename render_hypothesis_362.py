"""Category tokens for a detective's reconstruction. Illustrations are generic, not evidence."""
from pathlib import Path
src=Path('render_evidence_355.py').read_text();exec(src[:src.index('scene.render.resolution_x=360')])
out=Path('assets-362');out.mkdir(exist_ok=True)
brass=mat('Antique brass',(.63,.39,.09),.34);bronze=mat('Dark bronze',(.28,.14,.045),.46)
burgundy=mat('Enamel burgundy',(.37,.055,.10),.41);cream2=mat('Ivory enamel',(.85,.76,.53),.52)
def smoothball(n,loc,r,m,scale):
 bpy.ops.mesh.primitive_uv_sphere_add(segments=48,ring_count=24,radius=r,location=loc)
 o=bpy.context.object;o.scale=scale;finish(o,n,m)
 for p in o.data.polygons:p.use_smooth=True
 return o
def coins():
 for x,y,n in [(-.42,.09,7),(.31,.24,4),(.45,-.28,2)]:
  for i in range(n):
   z=.046+i*.065
   cylinder('Gold token',(x,y,z),.31,.062,brass);torus('Stamped edge',(x,y,z+.035),.25,.011,bronze)
  z=.046+(n-1)*.065+.043
  cylinder('Raised emblem',(x,y,z),.10,.016,bronze)
  for a in range(8):
   t=2*pi*a/8;cube('Coin mint line',(x+.17*cos(t),y+.17*sin(t),z),(.065,.017,.007),bronze,.002,(0,0,t))
def trophy():
 cube('Walnut trophy foot',(0,0,.105),(.95,.74,.20),wood,.06);cube('Brass plate',(0,-.372,.11),(.6,.026,.13),brass,.012)
 cyl('Base',(0,0,.27),.30,.15,brass,48);cyl('Stem',(0,0,.49),.105,.34,brass,32)
 for z,r,h in [(.69,.31,.10),(.79,.40,.12),(.91,.48,.13),(1.05,.51,.17)]:cyl('Cup',(0,0,z),r,h,brass,48)
 cyl('Dark cup opening',(0,0,1.14),.44,.024,bronze,48);torus('Cup rim',(0,0,1.15),.47,.05,brass)
 for side in [-1,1]:torus('Cup handle',(side*.55,0,.96),.25,.045,brass,(pi/2,0,0))
def heart():
 pts=[(.046*(16*sin(a)**3),.046*(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a)),.16) for a in [i*2*pi/64 for i in range(64)]]
 o=mesh('Heart shaped locket',pts,[tuple(range(64))],burgundy);so=o.modifiers.new('Enamel thickness','SOLIDIFY');so.thickness=.15
 line('Brass locket edge',[(x*.91,y*.91,z+.03) for x,y,z in pts]+[(pts[0][0]*.91,pts[0][1]*.91,.19)],.014,brass)
 torus('Locket loop',(0,.55,.18),.11,.032,brass);line('Ribbon',[(-.78,.53,.10),(-.39,.75,.10),(-.05,.60,.11),(.44,.67,.11),(.78,.46,.10)],.04,burgundy)
def bell():
 cyl('Service bell base',(0,0,.085),.69,.15,wood,48);cyl('Brass lip',(0,0,.19),.52,.11,brass,48)
 smoothball('Domed service bell',(0,0,.28),.49,brass,(1,1,.75));cyl('Bell button stem',(0,0,.66),.075,.20,bronze,24);ball('Bell button',(0,0,.79),.14,brass,(1,1,.55))
def lamp():
 cube('Walnut base',(0,0,.095),(.85,.76,.19),wood,.05);cyl('Porcelain lamp socket',(0,0,.25),.25,.19,cream2,32);cyl('Warm bulb filament mount',(0,0,.41),.15,.22,bronze,32)
 bulb=mat('Warm opal bulb',(.95,.78,.42),.25,False);smoothball('Frosted glass bulb',(0,0,.70),.38,bulb,(.83,.83,1.13));cyl('Neck ring',(0,0,.42),.19,.08,brass,32);cube('Switch',(0,-.27,.20),(.22,.12,.08),burgundy,.025)
def lock():
 torus('Metal shackle',(0,0,.81),.32,.072,silver,(pi/2,0,0));cube('Lock case',(0,0,.36),(.94,.39,.70),brass,.10);cube('Dark front plate',(0,-.21,.36),(.71,.035,.50),bronze,.07);cyl('Keyhole circle',(0,-.24,.40),.078,.026,wood,24,(pi/2,0,0));cube('Keyhole foot',(0,-.24,.30),(.064,.025,.18),wood,.013)
scene.render.resolution_x=256;scene.render.resolution_y=256;scene.render.film_transparent=True
scene.cycles.samples=48;scene.cycles.use_denoising=False;scene.view_settings.exposure=-.25
cam.location=(1.8,-5.7,6.6);cam.rotation_euler=(Vector((0,0,.41))-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.ortho_scale=2.05
for name,fun in [('coins',coins),('trophy',trophy),('heart',heart),('bell',bell),('lamp',lamp),('lock',lock)]:
 for o in parts:bpy.data.objects.remove(o,do_unlink=True)
 parts.clear();fun();scene.render.filepath=str(out/(name+'.png'));bpy.ops.render.render(write_still=True)
print('COMPLETE original category tokens')
