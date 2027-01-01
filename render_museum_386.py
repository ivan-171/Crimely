"""Season 3 venue art. Preparation / public exhibition states, never a case clue."""
from pathlib import Path
src=Path('render_investigation_locations_364b.py').read_text();exec(src[:src.index('\nscene.render.resolution_x=960')])
out=Path('assets-386');out.mkdir(exist_ok=True)
greenMuseum=mat('Museum muted olive',(.30,.39,.27),.82);copper=mat('Burnished copper',(.58,.27,.15),.45);burg=mat('Museum red velvet',(.36,.075,.09),.86)
def display_table(x,y):
 for dx in [-.54,.54]:
  for dy in [-.31,.31]:cube('Display leg',(x+dx,y+dy,.49),(.13,.13,.98),wood,.015)
 cube('Table top',(x,y,1.03),(1.4,.85,.13),oak,.025)
 cube('Table cloth',(x,y-.015,1.115),(1.25,.78,.045),burg,.015)
def exhibition(done):
 base(greenMuseum)
 for x in [-4.3,4.3]:backwindow(x*.75,2.52,1.58,1.55)
 for x in [-1.4,1.4]:
  frame(x,2.50,1.84,1.16,creamWall)
  if done:
   for j in range(3):cube('Abstract museum content',(x-.49+j*.48,-.20,2.50),(.40,.023,.55),[wine,stoneBlue,sand][j],.012)
   cube('Label strip',(x,-.21,2.09),(1.50,.022,.075),cream,.006)
   if x>0:
    cube('Map reproduction',(x,-.23,2.55),(1.43,.04,.68),cream,.014)
    for xa,za,w,h in [(-.42,2.68,.27,.15),(.20,2.43,.31,.16),(.44,2.77,.16,.12)]:cube('Map settlement',(x+xa,-.26,za),(w,.018,h),stoneBlue,.008)
    for x1,z1,x2,z2 in [(-.68,2.4,-.23,2.61),(-.23,2.61,.12,2.54),(.12,2.54,.66,2.76)]:
     a=Vector((x+x1,-.28,z1));b=Vector((x+x2,-.28,z2));v=b-a
     o=cyl('River on reproduction',tuple((a+b)/2),.023,v.length,deep,16);o.rotation_euler=v.to_track_quat('Z','Y').to_euler()
   else:
    cube('Photograph panel',(x,-.23,2.55),(1.43,.04,.68),wood,.015)
    for dx in [-.42,0,.42]:
     ball('Anonymous portrait head',(x+dx,-.26,2.67),.11,cream,(1,.18,1))
     ball('Anonymous portrait shoulders',(x+dx,-.26,2.38),.19,sand,(1,.15,.8))

  else:
   cube('Linen protective cover',(x,-.22,2.50),(1.47,.07,.87),linen,.035)
  walllamp(x-1.10,2.21)
 for x,y in [(-2.6,-1.05),(2.6,-1.05)]:
  display_table(x,y)
  if done:
   for j in range(3):cube('Museum label stand',(x-.42+j*.42,y-.27,1.18),(.30,.12,.065),cream,.01)
   for j in range(2):cube('Generic archival box',(x-.28+j*.56,y+.06,1.26),(.46,.45,.28),sand,.03)
  else:
   for j in range(2):cube('Closed preparation crate',(x-.28+j*.56,y+.02,1.29),(.47,.48,.31),wood,.035)
 rug(0,-2.14,3.8,1.08,burg)
 if done:
  for x in [-1.2,1.2]:
   cyl('Queue stand',(x,-2.0,.48),.045,.92,brass2,24);cyl('Stand foot',(x,-2.0,.05),.19,.10,brass2,24);ball('Finial',(x,-2.0,.95),.08,brass2)
  curve=bpy.data.curves.new('Velvet rope','CURVE');curve.dimensions='3D';curve.bevel_depth=.035;sp=curve.splines.new('POLY');sp.points.add(8)
  for i,p in enumerate(sp.points):
   t=i/8;p.co=(-1.2+2.4*t,-2.0,.94-.15*sin(pi*t),1)
  o=bpy.data.objects.new('Velvet rope',curve);bpy.context.collection.objects.link(o);o.data.materials.append(burg);parts.append(o)
 else:
  cube('Work bench',(0,-2.05,.57),(1.60,.55,.13),oak,.025)
  for x in [-.64,.64]:cube('Bench foot',(x,-2.05,.28),(.12,.48,.52),wood,.015)
  for j in range(3):cube('Packing material',(j*.35-.35,-2.05,.68),(.3,.34,.10),linen,.01)
 for x in [-3.9,3.9]:planter(x,-1.2)
 pendant(0,-.8,3.50,.36)
scene.render.resolution_x=1000;scene.render.resolution_y=492;scene.render.film_transparent=False;scene.cycles.samples=88;scene.cycles.use_denoising=False;scene.view_settings.exposure=-.08
cam.location=(1.9,-12.8,4.8);cam.rotation_euler=(Vector((0,0,1.12))-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.ortho_scale=9.8
for name,loc,power,col in [('Key',(-4,-5,6),1000,(1,.80,.60)),('Fill',(4,-4,4),500,(.76,.86,1)),('Rim',(1,-.3,4),100,(1,.92,.72))]:
 o=bpy.data.objects[name];o.location=loc;o.data.energy=power;o.data.color=col;o.rotation_euler=(Vector((0,-.3,1.1))-o.location).to_track_quat('-Z','Y').to_euler()
for k,done in [('preparation',False),('exhibition',True)]:
 for o in parts:bpy.data.objects.remove(o,do_unlink=True)
 parts.clear();
 if 'final-only' in sys.argv and not done:continue
 exhibition(done);scene.render.filepath=str(out/(k+'.png'));bpy.ops.render.render(write_still=True)
print('COMPLETE original museum states')
