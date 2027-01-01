"""Original objects for the two Bramblewick Gazette puzzles.
Colors represent only the visible tape, strap or tablecloth. Symbols stay in HTML.
"""
from pathlib import Path
src=Path('render_discoveries_358.py').read_text();exec(src[:src.rindex('scene.render.resolution_x=360')])
out=Path('assets-375');out.mkdir(exist_ok=True)
palette={'roja':(.58,.095,.055),'verde':(.115,.36,.15),'azul':(.07,.24,.55),'dorada':(.68,.42,.045)}
cloth={k:mat('Gazette '+k,v,.68) for k,v in palette.items()}
kraft=mat('Parcel kraft',(.57,.34,.16),.78);leather=mat('Travel leather',(.35,.15,.065),.50); news=mat('Newsprint',(.76,.67,.47),.86)
def parcel(c):
 cube('Folded kraft box',(0,0,.53),(1.54,1.08,.96),kraft,.035)
 for x in [-.45,.45]:
  cube('Ribbon top',(x,0,1.022),(.19,1.10,.022),c,.008)
  cube('Ribbon front',(x,-.55,.53),(.19,.035,.97),c,.008)
 line('Paper folds',[(-.76,.53,1.01),(0,.14,1.025),(.76,.53,1.01)],.014,oak)
 cube('White address card',(0,-.565,.60),(.52,.025,.38),ivory,.012)
 for z in [.66,.56,.47]:cube('Print',(0,-.582,z),(.32,.008,.014),ink,.002)
def suitcase(c):
 cube('Leather case',(0,0,.60),(1.64,.52,1.02),leather,.105)
 for x in [-.52,.52]:
  cube('Color strap face',(x,-.276,.61),(.18,.034,.98),c,.014)
  cube('Color strap top',(x,0,1.113),(.18,.54,.035),c,.012)
  cube('Brass buckle',(x,-.302,.79),(.23,.042,.20),gold,.035)
  cube('Buckle inset',(x,-.329,.79),(.14,.012,.105),c,.012)
 for x in [-.75,.75]:
  for z in [.17,1.03]:sphere('Brass corner',(x,-.24,z),.14,gold,(1,.45,1))
 line('Handle',[(-.28,0,1.11),(-.28,0,1.35),(.28,0,1.35),(.28,0,1.11)],.065,wood)
 cube('Name plate',(0,-.284,.61),(.40,.025,.23),ivory,.018)
def cafe(c):
 cyl('Walnut tabletop',(0,0,.51),.83,.12,oak,64)
 cyl('Tablecloth',(0,0,.60),.79,.075,c,64)
 for j in range(24):
  a=j*pi/12; cube('Cloth drape',(.755*cos(a),.755*sin(a),.42),(.18,.045,.30),c,.023,(0,0,a+pi/2))
 cyl('Pedestal',(0,0,.27),.11,.47,wood,32);cyl('Base',(0,0,.055),.37,.11,oak,48)
 x=.27;y=.20
 cyl('Saucer',(x,y,.67),.29,.055,ivory,48);sphere('Teacup',(x,y,.85),.18,cream2,(1,1,.70));cyl('Tea',(x,y,.965),.15,.016,oak,32);torus('Handle',(x+.19,y,.87),.10,.025,ivory,(pi/2,0,0))
 cube('Folded reservation card',(-.34,-.14,.72),(.46,.31,.16),ivory,.025,(.14,0,.08))
def newspaper():
 for i in range(4):cube('Newsprint page',(.025*i,-.028*i,.035+i*.028),(1.47,1.78,.035),news,.012,(0,0,.012*i))
 cube('Ink masthead',(0,.67,.17),(1.24,.15,.02),ink,.002)
 for x in [-.32,.32]:
  for j in range(7):cube('Column type',(x,.41-j*.145,.169),(.47 if j!=6 else .32,.025,.012),ink,.001)
 cube('Front photograph',(.32,.12,.19),(.48,.44,.03),teal,.004)
 cube('Photo highlight',(.32,.09,.21),(.31,.18,.012),ivory,.003,(0,0,.12))
def clipping():
 for i in range(3):cube('Folded record',(.04*i,.035*i,.025+i*.028),(1.15,1.52,.03),news,.013,(0,0,.025*i))
 for j in range(5):cube('Printed rule',(0,.43-j*.19,.115),(.91-.09*(j%3),.038,.014),ink,.002)
 cyl('Wax seal',(.35,-.49,.14),.15,.052,red,48)
scene.render.resolution_x=320;scene.render.resolution_y=272;scene.render.film_transparent=True;scene.cycles.samples=36;scene.cycles.use_denoising=False;scene.view_settings.exposure=-.08;cam.data.ortho_scale=2.48
def render(k,f,loc=(2.0,-5,3.8),focus=(0,0,.62)):
 for o in parts:bpy.data.objects.remove(o,do_unlink=True)
 parts.clear();f();cam.location=loc;cam.rotation_euler=(Vector(focus)-cam.location).to_track_quat('-Z','Y').to_euler()
 scene.render.filepath=str(out/(k+'.png'));bpy.ops.render.render(write_still=True)
for theme,f in [('post',parcel),('station',suitcase),('cafe',cafe)]:
 for k,c in cloth.items():render(theme+'-'+k,lambda f=f,c=c:f(c))
render('newspaper',newspaper,(1,-3,6),(0,0,.15))
render('clipping',clipping,(1,-3,6),(0,0,.12))
print('COMPLETE 375')
