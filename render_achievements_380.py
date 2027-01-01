"""Original metal/enamel detective awards: eight specific designs."""
from pathlib import Path
src=Path('render_seals_379.py').read_text()
exec(src[:src.index('def badge(k,x=0):')])
out=Path('assets-380');out.mkdir(exist_ok=True)
colors={'first':(.35,.18,.08),'ten':(.11,.25,.37),'fifty':(.25,.12,.27),'century':(.48,.16,.07),'perfect5':(.18,.32,.30),'daily7':(.16,.27,.39),'daily30':(.29,.16,.08),'decor5':(.26,.34,.15)}
enamel={k:mat(k+' enamel',v,.37) for k,v in colors.items()}
cream=mat('Ivory relief',(.82,.74,.54),.42);silver=mat('Silver edge',(.55,.62,.65),.23)
def star(z,x=0,y=0,r=.28,material=metal):
 points=[(x+(r if i%2==0 else .44*r)*sin(i*pi/5),y+(r if i%2==0 else .44*r)*cos(i*pi/5),z) for i in range(10)]
 line('Five-point star',points+points[:1],.035,material)
def book(x,y,z,material=cream):
 cube('Left page',(x-.115,y,z),(.21,.31,.05),material,.022)
 cube('Right page',(x+.115,y,z),(.21,.31,.05),material,.022)
 line('Book spine',[(x,y-.16,z+.035),(x,y+.16,z+.035)],.012,metal)
def badge(k):
 m=enamel[k];edge=silver if k in ('ten','daily7','perfect5') else metal
 cyl('Metal mount',(0,0,.06),.5,.12,edge,64);cyl('Enamel plaque',(0,0,.135),.445,.1,m,64);torus('Outer rim',(0,0,.19),.413,.022,edge)
 for j in range(24):
  a=j*pi/12;ball('Rim dot',(.378*cos(a),.378*sin(a),.19),.014,edge)
 z=.215
 if k=='first':
  torus('Magnifier',(-.075,.07,z),.17,.042,cream)
  line('Handle',[(.05,-.055,z),(.23,-.25,z)],.048,cream)
 elif k=='ten': 
  star(z,0,.025,.27,cream)
  line('Ribbon',[( -.07,-.20,z),(-.10,-.31,z)],.027,edge);line('Ribbon',[(.07,-.20,z),(.10,-.31,z)],.027,edge)
 elif k=='fifty':
  star(z,-.17,-.05,.145,cream);star(z,.0,.13,.17,cream);star(z,.17,-.05,.145,cream)
 elif k=='century':
  star(z,0,.015,.24,cream)
  for sign in [-1,1]:
   for i in range(4):
    a=.30-i*.036;leaf=ball('Laurel',(sign*a,-.19+i*.12,z),.076,edge,(.65,1.3,.24));leaf.rotation_euler=(0,0,sign*(-.45+i*.14))
 elif k=='perfect5':
  line('Eye outline',[(-.30,0,z),(-.16,.13,z),(0,.17,z),(.16,.13,z),(.30,0,z),(.16,-.13,z),(0,-.17,z),(-.16,-.13,z),(-.30,0,z)],.035,cream)
  cyl('Iris',(0,0,z),.10,.05,edge,40)
 elif k=='daily7':
  cube('Calendar', (0,-.015,z),(.45,.40,.06),cream,.035);cube('Header',(0,.136,z+.04),(.43,.11,.025),edge,.018)
  for y in [-.11,-.01,.07]:
   for x in [-.12,0,.12]:cube('Date',(x,y,z+.04),(.052,.04,.019),m,.004)
 elif k=='daily30':
  book(0,0,z)
  for sign in [-1,1]:
   for y in [-.07,.025,.10]:line('Text lines',[(sign*.045,y,z+.035),(sign*.18,y,z+.035)],.008,m)
 elif k=='decor5':
  cube('House', (0,-.04,z),(.37,.33,.06),cream,.025);line('Roof',[(-.255,.10,z), (0,.30,z),(.255,.10,z)],.044,edge)
  cube('Door',(0,-.10,z+.04),(.09,.17,.025),m,.012);cube('Window',(-.11,.03,z+.04),(.07,.08,.025),m,.008);cube('Window',(.11,.03,z+.04),(.07,.08,.025),m,.008)
def render(k):
 for o in parts:bpy.data.objects.remove(o,do_unlink=True)
 parts.clear();badge(k);cam.location=(0,0,8);cam.rotation_euler=(Vector((0,0,0))-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.ortho_scale=1.22
 scene.render.resolution_x=300;scene.render.resolution_y=300;scene.render.filepath=str(out/(k+'.png'));bpy.ops.render.render(write_still=True)
scene.render.film_transparent=True;scene.cycles.samples=48;scene.cycles.use_denoising=False;scene.view_settings.exposure=-.08
for k in colors:render(k)
print('COMPLETE 380')
