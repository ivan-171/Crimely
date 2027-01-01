"""Original objects for the archive vitrine. Silhouettes are packed from the same rendered alpha."""
from pathlib import Path
src=Path('render_discoveries_358.py').read_text();exec(src[:src.rindex('scene.render.resolution_x=360')])
out=Path('assets-374');out.mkdir(exist_ok=True)
glaze=mat('Antique cobalt glaze',(.22,.37,.49),.30);shellpink=mat('Shell porcelain',(.74,.49,.42),.43);mapblue=mat('Globe sea',(.14,.37,.51),.32);mapland=mat('Globe land',(.40,.48,.21),.55);birdblue=mat('Swallow enamel',(.09,.28,.40),.26);birdcream=mat('Swallow ivory breast',(.76,.71,.54),.44)
def jug():
 sphere('Bulbous jug',(0,0,.60),.49,glaze,(1,1,1.05));cyl('Jug foot',(0,0,.13),.28,.13,glaze,40);cyl('Neck',(0,0,1.05),.22,.42,glaze,48);torus('Pouring lip',(0,0,1.27),.24,.05,glaze);cyl('Dark opening',(0,0,1.25),.19,.02,ink,40);torus('Curved handle',(.4,0,.79),.32,.07,glaze,(pi/2,0,0))
def bird_model():
 sphere('Swallow body',(0,0,.58),.31,birdblue,(1.6,.65,.7));sphere('Breast',(.15,-.04,.55),.20,birdcream,(1.1,.8,.82));sphere('Head',(.42,0,.70),.15,birdblue);mesh('Beak',[(.52,0,.76),(.72,0,.70),(.53,-.075,.65),(.53,.075,.65)],[(0,1,2),(0,3,1),(3,2,1),(0,2,3)],gold)
 for side in (-1,1):
  mesh('Pointed wing',[(.14,0,.65),(-.43,side*.9,.76),(-.62,side*.30,.56),(-.30,0,.56)],[(0,1,2),(0,2,3)],birdblue)
  mesh('Forked tail',[(-.31,-.02,.58),(-.94,side*.29,.49),(-.53,0,.52)],[(0,1,2)],birdblue)
 ball('Eye',(.47,-.12,.745),.025,ink)
def book_model():
 cube('Leather lower cover',(0,0,.10),(1.05,1.33,.11),burgundy,.045);cube('Gilded pages',(0,0,.25),(.95,1.25,.25),ivory,.03);cube('Leather upper cover',(0,0,.43),(1.05,1.33,.10),burgundy,.04)
 cube('Binding',(-.49,0,.26),(.14,1.30,.35),burgundy,.05)
 for y in [-.45,.45]:cube('Gilt tooling',(0,y,.49),(.70,.035,.01),gold,.007)
def clock_model():
 cyl('Clock foot',(0,0,.07),.38,.14,wood,48);cyl('Carved clock case',(0,0,.78),.54,.22,oak,64,(pi/2,0,0));cyl('Ivory dial',(0,-.14,.78),.46,.045,ivory,64,(pi/2,0,0))
 for j in range(12):
  a=j*pi/6;cube('Hour tick',(.37*sin(a),-.17,.78+.37*cos(a)),(.02,.012,.055),ink,.003,(0,a,0))
 line('Hands',[(0,-.18,.99),(0,-.18,.78),(.20,-.18,.67)],.021,ink)
def lantern_model():
 for z in [.12,1.02]:cube('Iron cap',(0,0,z),(.64,.64,.12),slate,.045)
 for x in [-.26,.26]:
  for y in [-.26,.26]:cube('Iron frame',(x,y,.57),(.045,.045,.84),slate,.008)
 cyl('Candle',(0,0,.39),.11,.48,ivory,24);ball('Amber flame',(0,0,.68),.075,gold,(.6,.6,1.4));torus('Carry loop',(0,0,1.18),.17,.035,slate,(pi/2,0,0))
def cup_model():
 cyl('Saucer',(0,0,.08),.53,.08,ivory,64);sphere('Tea cup',(0,0,.39),.36,ceramic,(1,1,.75));cyl('Tea surface',(0,0,.56),.34,.025,oak,48);torus('Rim',(0,0,.575),.35,.032,ivory);torus('Handle',(.37,0,.39),.22,.048,ceramic,(pi/2,0,0))
def shell_model():
 vs=[(0,0,.10)];fs=[]
 for i in range(21):
  a=pi*.05+i*pi*.90/20;r=.65+(.065 if i%2==0 else -.025);vs.append((r*cos(a),r*sin(a),.13+.25*sin(a)))
 for i in range(1,21):fs.append((0,i,i+1))
 ob=mesh('Fluted shell',vs,fs,shellpink);mod=ob.modifiers.new('Porcelain thickness','SOLIDIFY');mod.thickness=.065
 for i in range(1,22,2):line('Shell ridge',[(0,0,.15),(.55*vs[i][0],.55*vs[i][1],vs[i][2]+.035),vs[i]],.015,ivory)
def bottle_model():
 cube('Rounded perfume flask',(0,0,.51),(.77,.53,.88),teal,.17);cyl('Neck',(0,0,1.02),.15,.22,teal,40);cyl('Cork',(0,0,1.19),.14,.19,oak,32);cube('Paper label',(0,-.27,.53),(.48,.025,.31),ivory,.02);line('Label rule',[(-.15,-.29,.57),(.15,-.29,.57)],.014,ink)
def leaf_model():
 vs=[(-.57,-.48,.08),(-.59,-.13,.14),(-.45,.25,.13),(-.14,.54,.11),(.56,.64,.07),(.49,.15,.14),(.21,-.19,.13),(-.18,-.43,.10),(0,.08,.23)]
 fs=[(i,(i+1)%8,8) for i in range(8)]
 ob=mesh('Pressed leaf',vs,fs,leafgreen);mod=ob.modifiers.new('Leaf thickness','SOLIDIFY');mod.thickness=.035
 line('Central rib',[(-.72,-.58,.08),(-.33,-.28,.20),(0,.08,.25),(.56,.64,.08)],.017,oak)
 for v in [1,2,3,5,6,7]:line('Leaf vein',[(0,.08,.25),vs[v]],.008,oak)
def globe_model():
 cyl('Globe wood foot',(0,0,.10),.41,.17,oak,48);cyl('Stand',(0,0,.27),.075,.30,wood,24);sphere('Blue world',(0,0,.77),.43,mapblue)
 for a,b in [(0.8,1.0),(1.4,2.4),(0.5,4.1),(2.0,3.8),(1.75,5.3),(1.1,5.8)]:
  xx=.430*sin(a)*cos(b); yy=.430*sin(a)*sin(b);zz=.77+.430*cos(a)
  ball('Painted island',(xx,yy,zz),.11,mapland,(.82,.77,.6))
 torus('Meridian arc',(0,0,.77),.52,.032,gold,(pi/2,0,.38))
scene.render.resolution_x=280;scene.render.resolution_y=280;scene.render.film_transparent=True;scene.cycles.samples=48;scene.cycles.use_denoising=False;scene.view_settings.exposure=-.14;cam.data.ortho_scale=2.2
for k,f,loc,focus in [('jug',jug,(3,-6,3),(0,0,.68)),('bird',bird_model,(2,-4,5),(0,0,.60)),('book',book_model,(2,-4,5),(0,0,.25)),('clock',clock_model,(2,-6,2.7),(0,0,.70)),('lantern',lantern_model,(2,-5,3),(0,0,.65)),('key',lambda:keycard(True),(0,0,6),(0,0,.15)),('cup',cup_model,(2,-5,4),(0,0,.35)),('shell',shell_model,(0,-2,6),(0,.25,.15)),('bell',bell,(3,-6,3),(0,0,.57)),('bottle',bottle_model,(2,-5,3),(0,0,.61)),('leaf',leaf_model,(0,0,6),(0,0,.13)),('globe',globe_model,(3,-6,3),(0,0,.64))]:
 for o in parts:bpy.data.objects.remove(o,do_unlink=True)
 parts.clear();f();cam.location=loc;cam.rotation_euler=(Vector(focus)-cam.location).to_track_quat('-Z','Y').to_euler()
 scene.render.filepath=str(out/(k+'.png'));bpy.ops.render.render(write_still=True)
print('COMPLETE 374')
