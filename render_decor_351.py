"""Original 3D collectable furnishings, rendered with transparent backgrounds."""
from pathlib import Path
src=Path('render_village_350.py').read_text();exec(src[:src.index("for kind in (sys.argv")])
out=Path('assets-351');scene.render.resolution_x=320;scene.render.resolution_y=320;scene.cycles.samples=80;scene.cycles.use_denoising=False
scene.view_settings.exposure=-.33
velvet=mat('Plum velvet',(.28,.11,.14));ceramic=mat('Cream porcelain',(.77,.73,.60),.32);cat=mat('Ginger fur',(.58,.30,.13));ink=mat('Ink',(.035,.045,.038));wool=mat('Woven wool',(.54,.25,.20));rim=mat('Wool embroidery',(.82,.66,.37))
def sphere(n,pos,r,m,scale=(1,1,1)):
 o=ball(n,pos,r,m,scale)
 for f in o.data.polygons:f.use_smooth=True
 return o
def torus(n,pos,major,minor,m,rot=(0,0,0)):
 bpy.ops.mesh.primitive_torus_add(major_radius=major,minor_radius=minor,location=pos,rotation=rot);return finish(bpy.context.object,n,m)
def plant():
 cyl('Plant pot',(0,0,.24),.32,.48,terra,32);torus('Pot rim',(0,0,.49),.30,.035,terra2)
 for i in range(7):
  a=i*2.399;h=.55+.15*(i%4);x=.28*cos(a);y=.28*sin(a)
  o=cyl('Stem',(x*.5,y*.5,.48+h/2),.024,h,green,12);o.rotation_euler=Vector((x,y,h)).to_track_quat('Z','Y').to_euler()
  leaf=sphere('Leaf',(x,y,.52+h),.28,green if i%2 else darkgreen,(1,.44,.17));leaf.rotation_euler=(.18,.5,a)
def catbed():
 cyl('Basket base',(0,0,.14),.66,.25,oak,32);torus('Woven basket edge',(0,0,.28),.60,.075,oak);sphere('Cushion',(0,0,.27),.55,velvet,(1,1,.20));sphere('Curled body',(.08,.02,.46),.42,cat,(1,.76,.53));sphere('Head',(-.30,-.04,.47),.23,cat,(1,.9,.84)); 
 for x in [-.42,-.22]:
  bpy.ops.mesh.primitive_cone_add(vertices=18,radius1=.095,radius2=.01,depth=.17,location=(x,-.06,.68));finish(bpy.context.object,'Ear',cat,.013)
 torus('Curled tail',(.15,-.15,.42),.23,.07,cat,(.10,.16,0))
def lamp():
 cyl('Foot',(0,0,.07),.36,.14,gold,32);cyl('Column',(0,0,.58),.045,1.05,gold,24);sphere('Switch',(0,-.07,1.03),.045,gold)
 bpy.ops.mesh.primitive_cone_add(vertices=48,radius1=.48,radius2=.23,depth=.42,location=(0,0,1.24));finish(bpy.context.object,'Shade',cream,.015);torus('Shade braid',(0,0,1.03),.475,.018,oak)
def bookcase():
 cube('Back',(0,.17,.80),(1.2,.10,1.6),wood); 
 for x in [-.58,.58]:cube('Side',(x,0,.80),(.10,.43,1.6),oak)
 for z in [.07,.55,1.03,1.58]:cube('Shelf',(0,0,z),(1.2,.48,.10),oak)
 for j,z in enumerate([.13,.61,1.09]):
  for i in range(6):
   h=.24+.035*((i*3+j)%5);x=-.45+i*.17
   cube('Book',(x,-.02,z+h/2),(.14,.28,h),[burgundy,teal,slate,cream,terra][(i+j)%5],.008);cube('Spine band',(x,-.17,z+h*.22),(.115,.012,.02),gold,.003)
def teaset():
 cyl('Tray',(0,0,.06),.66,.09,oak,48);sphere('Pot',(-.20,.06,.36),.29,ceramic,(1,1,.88));cyl('Lid',(-.20,.06,.62),.19,.06,ceramic,32);sphere('Knob',(-.20,.06,.68),.054,gold);torus('Handle',(-.49,.07,.40),.15,.035,ceramic,(pi/2,0,0))
 o=cyl('Spout',(.08,.06,.42),.055,.33,ceramic,24,(0,.85,0))
 for x,y in [(.36,-.20),(.29,.23)]:
  cyl('Saucer',(x,y,.14),.19,.035,ceramic,32);cyl('Cup',(x,y,.24),.13,.17,ceramic,32);torus('Cup rim',(x,y,.33),.116,.016,gold);torus('Cup handle',(x+.14,y,.24),.065,.017,ceramic,(pi/2,0,0))
def rug():
 cube('Wool mat',(0,0,.045),(2.0,1.27,.09),wool,.04)
 for x in [-.91,.91]:cube('Woven border',(x,0,.095),(.04,1.12,.01),rim,.002)
 for y in [-.55,.55]:cube('Woven border',(0,y,.095),(1.84,.04,.01),rim,.002)
 for x in [-.55,0,.55]:
  o=cube('Diamond weave',(x,0,.10),(.34,.34,.012),rim,.003,(0,0,pi/4))
 for i in range(26):
  for y in [-.68,.68]:cube('Fringe',(-.92+i*.074,y,.03),(.032,.15,.035),cream,.006)
def typewriter():
 cube('Base',(0,0,.18),(1.2,.79,.34),teal,.10);cube('Key bed',(0,-.22,.36),(1.0,.38,.07),wood,.03)
 for j in range(3):
  for i in range(8):cyl('Ivory key',(-.44+.125*i,-.37+j*.13,.43),.045,.055,ceramic,16)
 cube('Return bar',(0,.19,.52),(1.1,.20,.20),ink,.04);cyl('Platen',(0,.16,.66),.09,1.1,ink,24,(0,pi/2,0));cube('Paper',(0,.2,.91),(.77,.035,.68),paper,.007,(-.13,0,0))
 for j in range(5):cube('Type line',(0,.177,.76+j*.075),(.58,.012,.015),wood,.002)
def rainy_window():
 win(0,0,.8,.93,1.34,slate2)
 for x,z in [(-.30,1.02),(.25,1.22),(.18,.55),(-.28,.45)]:cube('Raindrop',(x,-.125,z),(.025,.025,.18),white,.009,(0,.22,0))
def fireplace():
 cube('Firebox',(0,.03,.62),(1.35,.55,1.24),brick,.045);cube('Dark opening',(0,-.265,.42),(.76,.035,.73),ink,.03);cube('Mantel',(0,-.02,1.23),(1.52,.68,.12),oak,.027);cube('Hearth',(0,-.30,.08),(1.50,.65,.15),sand,.03)
 for i in range(5):
  for x in [-.56,.56]:cube('Mortar',(x,-.255,.16+i*.18),(.20,.018,.024),sand,.002)
 for x,z in [(-.20,.30),(0,.39),(.19,.26)]:sphere('Flame',(x,-.29,z),.12,window,(.67,.68,1.6))
def mantelclock():
 clock(0,-.1,.64,.50);cube('Clock foot',(0,0,.095),(1.13,.33,.15),oak,.04)
for k,f in [('plant',plant),('catbed',catbed),('lamp',lamp),('bookcase',bookcase),('teaset',teaset),('rug',rug),('typewriter',typewriter),('window',rainy_window),('fireplace',fireplace),('clock',mantelclock)]:
 for o in parts:bpy.data.objects.remove(o,do_unlink=True)
 parts.clear();f()
 cam.location=(1.9,-6.8,3.8 if k=='rug' else 2.8)
 target=Vector((0,0,.1 if k=='rug' else .7 if k in ['plant','lamp','bookcase','window','fireplace','clock','typewriter'] else .36))
 cam.rotation_euler=(target-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.ortho_scale=2.65 if k=='rug' else 2.15 if k in ['plant','bookcase','window','fireplace'] else 1.94
 scene.render.filepath=str(out/('decor-'+k+'.png'));bpy.ops.render.render(write_still=True)
print('DECOR 351 COMPLETE')
