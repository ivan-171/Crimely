"""Ten original miniature keepsakes, in the same materials/lighting as Bramblewick."""
from pathlib import Path
src=Path('render_evidence_355.py').read_text();exec(src[:src.index('scene.render.resolution_x=360')])
out=Path('assets-358');out.mkdir(exist_ok=True)
ceramic=mat('Green glazed ceramic',(.26,.46,.39),.28);blush=mat('Camellia pink',(.68,.35,.43),.64);leafgreen=mat('Camellia leaves',(.14,.37,.18),.58);clay=mat('Terracotta',(.56,.27,.15),.79);soil=mat('Potting soil',(.12,.07,.03));cream2=mat('Cream glaze',(.85,.76,.53),.38)
def sphere(n,loc,r,m,scale=(1,1,1)):
 o=ball(n,loc,r,m,scale)
 for p in o.data.polygons:p.use_smooth=True
 return o
def tea():
 sphere('Glazed body',(0,0,.62),.56,ceramic,(1,1,.85));cyl('Foot',(0,0,.16),.32,.11,ceramic,40);sphere('Lid',(0,0,1.04),.35,ceramic,(1,1,.22));sphere('Lid knob',(0,0,1.17),.10,gold);torus('Handle',(.52,0,.72),.33,.07,ceramic,(pi/2,0,0));line('Curved spout',[(-.45,0,.62),(-.67,0,.68),(-.87,0,.93),(-.99,0,1.04)],.12,ceramic);torus('Spout lip',(-.99,0,1.04),.10,.026,ceramic,(0,-.8,0));torus('Glaze line',(0,0,.67),.55,.015,cream2)
def cubbies():
 cube('Back',(0,.24,.68),(1.54,.12,1.26),oak)
 for x in [-.74,0,.74]:cube('Divider',(x,0,.68),(.07,.55,1.28),wood,.015)
 for z in [.07,.49,.91,1.30]:cube('Shelf',(0,0,z),(1.54,.55,.09),oak,.015)
 for i,(x,z) in enumerate([(-.36,.22),(.36,.65),(-.36,1.06),(.36,.22)]):
  cube('Envelope',(x,-.15,z),(.46,.22,.21),ivory,.012);line('Flap',[(x-.22,-.27,z+.09),(x,-.28,z-.04),(x+.22,-.27,z+.09)],.009,ink)
def book():
 for s in [-1,1]:
  cube('Bound cover',(s*.38,0,.09),(.76,1.12,.10),teal,.035,(0,s*.11,0))
  cube('Leaf stack',(s*.38,0,.18),(.69,1.03,.14),ivory,.025,(0,s*.11,0))
  for j in range(6):cube('Writing',(s*.38,.35-j*.12,.258),(.48,.02,.008),ink,.002,(0,s*.11,0))
 line('Bookmark',[(0,.35,.29),(0,-.48,.29),(.1,-.63,.19)],.022,red)
def camellia(small=False):
 bpy.ops.mesh.primitive_cone_add(vertices=40,radius1=.31 if small else .35,radius2=.43 if small else .48,depth=.50,location=(0,0,.28));finish(bpy.context.object,'Clay pot',clay,.035)
 torus('Pot rim',(0,0,.53),.43 if small else .48,.045,clay);cyl('Dark soil',(0,0,.53),.38 if small else .42,.025,soil,32)
 height=.86 if small else 1.24
 line('Stem',[(0,0,.54),(.02,0,height)],.027,leafgreen)
 for j in range(4 if not small else 2):
  a=j*2.35;z=.62+j*(height-.70)/4;leaf=sphere('Leaf',(.18*cos(a),.18*sin(a),z),.18,leafgreen,(1.6,.7,.25));leaf.rotation_euler=(.3,-.25,a)
 for j in range(5):a=j*2*pi/5;sphere('Petal',(.14*cos(a),.14*sin(a),height),.15,blush,(1,1,.38))
 sphere('Flower centre',(0,0,height+.06),.078,gold,(1,1,.55))
def watch():
 cyl('Brass casing',(0,0,.18),.63,.25,gold,48);cyl('Ivory dial',(0,0,.32),.54,.035,ivory,48);torus('Bezel',(0,0,.355),.55,.035,gold);torus('Loop',(0,.74,.18),.12,.04,gold)
 for j in range(12):
  a=j*pi/6;line('Hour mark',[(.45*sin(a),.45*cos(a),.36),(.49*sin(a),.49*cos(a),.36)],.015,ink)
 line('Hour hand',[(0,0,.37),(-.20,.10,.37)],.025,ink);line('Minute hand',[(0,0,.37),(.13,.33,.37)],.018,ink);cyl('Pin',(0,0,.38),.04,.02,gold,20)
def map_prop():
 for i in range(3):
  x=(i-1)*.52;cube('Map fold',(x,0,.10),(.53,1.15,.035),ivory,.015,(0,(i%2*2-1)*.05,0))
 for y in [-.28,.17]:
  line('Avenue',[(-.72,y,.13),(-.35,y+.10,.14),(.02,y-.03,.13),(.65,y+.09,.15)],.033,teal)
 line('Railway',[(-.62,-.48,.14),(-.15,-.14,.14),(.28,.11,.14),(.67,.46,.14)],.026,ink)
 for i in range(5):cube('Map cottage',(-.52+i*.23,.37-(i%2)*.19,.15),(.10,.10,.02),brick,.005)
def program():
 doc(.12);cube('Green masthead',(0,.40,.15),(.90,.23,.012),teal,.01);cube('Cream title stroke',(0,.40,.165),(.65,.04,.01),ivory,.003);cyl('Embossed seal',(.32,-.44,.15),.13,.027,red,32)
def ticket():
 cube('Old card ticket',(0,0,.10),(1.43,.67,.10),paper2,.045,(0,0,.03));cube('Rail insignia',(-.48,0,.16),(.27,.34,.02),teal,.015)
 for i in range(4):cube('Printed rule',(.20,.20-i*.13,.16),(.71-.08*(i%2),.023,.01),ink,.003)
 for i in range(5):cyl('Perforation',(-.24,-.25+i*.12,.16),.017,.012,ink,16)
def bell():
 bpy.ops.mesh.primitive_cone_add(vertices=48,radius1=.56,radius2=.24,depth=.7,location=(0,0,.55));finish(bpy.context.object,'Brass bell',gold,.07);sphere('Bell shoulder',(0,0,.9),.24,gold,(1,1,.64));torus('Flared lip',(0,0,.20),.55,.065,gold);sphere('Clapper',(0,0,.10),.12,wood);sphere('Knob',(0,0,1.12),.10,gold);torus('Hanging loop',(0,0,1.24),.14,.037,gold,(pi/2,0,0))
scene.render.resolution_x=360;scene.render.resolution_y=360;scene.render.film_transparent=True;scene.cycles.samples=80;scene.cycles.use_denoising=False;scene.view_settings.exposure=-.25
cam.location=(2.0,-5.0,4.0);cam.rotation_euler=(Vector((0,0,.55))-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.ortho_scale=2.1
for k,f in [('tea',tea),('letters',cubbies),('book',book),('plant',camellia),('clock',watch),('map',map_prop),('program',program),('ticket',ticket),('bell',bell),('flower',lambda:camellia(True))]:
 for o in parts:bpy.data.objects.remove(o,do_unlink=True)
 parts.clear();f();scene.render.filepath=str(out/(k+'.png'));bpy.ops.render.render(write_still=True)
print('COMPLETE 358')
