"""Six original small 3D game navigation objects, built for silhouette legibility."""
from pathlib import Path
src=Path('render_village_350.py').read_text();exec(src[:src.index("for kind in (sys.argv")])
out=Path('assets-383');out.mkdir(exist_ok=True)
navblue=mat('Deep petrol',(.055,.20,.27),.55);navred=mat('Copper red',(.45,.095,.07),.58);navgreen=mat('Moss cloth',(.13,.25,.14),.60);gold2=mat('Polished brass',(.83,.52,.11),.30);paper2=mat('Ivory page',(.84,.76,.53),.78);ink=mat('Dark umber',(.09,.06,.035),.65)
def torus(n,loc,r,t,m,rot=None):
 bpy.ops.mesh.primitive_torus_add(major_segments=40,minor_segments=12,location=loc,major_radius=r,minor_radius=t,rotation=rot or (0,0,0));return finish(bpy.context.object,n,m,0)
def agenda():
 cube('Blue book bottom',(0,0,.07),(1.00,1.30,.14),navblue,.055)
 cube('Ivory pages',(0,-.015,.15),(.91,1.20,.12),paper2,.024)
 cube('Blue cover',(0,0,.23),(1.00,1.30,.09),navblue,.035)
 cube('Leather spine',(-.41,0,.17),(.17,1.31,.27),navblue,.035)
 cube('Calendar label',(.07,.08,.29),(.53,.63,.03),paper2,.04)
 for x in [-.09,.12,.33]:
  for y in [-.08,.14,.35]:cube('Date mark',(x-.08,y,.32),(.105,.105,.018),navblue,.012)
 cube('Ribbon',(.24,-.64,.15),(.17,.24,.035),navred,.014)
def case():
 cube('Document',(-.10,.10,.10),(.94,1.18,.08),paper2,.028,(0,0,-.15))
 for y in [-.17,.07,.29]:cube('Ink line',(-.14,y,.16),(.60,.065,.016),ink,.008,(0,0,-.15))
 torus('Magnifier',(0,.09,.38),.34,.075,gold2)
 cube('Magnifier handle',(.37,-.34,.36),(.19,.62,.16),ink,.055,(0,0,.67))
def village():
 for x,y,z,m in [(-.39,.09,.70,navred),(.36,-.16,.52,navblue)]:
  cube('Mini house',(x,y,z/2),(.72,.60,z),paper2,.035)
  roof(x,y,z,.72,.60,.28,m,m)
  cube('Door',(x,y-.31,.19),(.20,.06,.38),wood,.015)
  for xx in [-.23,.23]:cube('Window',(x+xx,y-.32,z*.72),(.15,.06,.16),navblue,.01)
def archive():
 cube('Filing drawer',(0,0,.27),(1.22,.92,.54),wood,.055)
 cube('Inset front',(0,-.47,.28),(1.10,.07,.44),oak,.025)
 cube('Drawer handle',(0,-.526,.30),(.38,.08,.14),gold2,.022)
 for x,z,m in [(-.30,.73,navblue),(0,.86,navred),(.28,.65,navgreen)]:
  cube('Folder',(x,.16,z),(.25,.55,.72),m,.025)
  cube('Spine label',(x,-.128,z+.08),(.20,.03,.20),paper2,.012)
def office():
 cube('Desk surface',(0,.08,.64),(1.34,.80,.16),oak,.045)
 for x in [-.51,.51]:
  for y in [-.22,.38]:cube('Desk leg',(x,y,.29),(.12,.12,.58),wood,.018)
 cube('Front drawer',(0,-.29,.50),(.96,.11,.17),wood,.018)
 cube('Drawer label',(0,-.36,.50),(.28,.05,.07),gold2,.02)
 cyl('Lamp stand',(.40,.16,.79),.20,.10,gold2,32);cyl('Lamp stem',(.40,.16,1.00),.055,.33,gold2,24)
 bpy.ops.mesh.primitive_cone_add(vertices=32,radius1=.29,radius2=.14,depth=.22,location=(.40,.16,1.23));finish(bpy.context.object,'Library lampshade',navgreen,.025)
 cube('Letter',(-.32,.08,.76),(.39,.30,.055),paper2,.016)
def stats():
 cyl('Trophy foot',(0,0,.10),.36,.20,wood,32);cyl('Stem',(0,0,.30),.11,.20,gold2,32)
 bpy.ops.mesh.primitive_cone_add(vertices=40,radius1=.18,radius2=.42,depth=.50,location=(0,0,.66));finish(bpy.context.object,'Brass cup',gold2,.03)
 torus('Cup top',(0,0,.91),.405,.058,gold2)
 for sign in [-1,1]:torus('Handle',(sign*.43,0,.71),.20,.055,gold2,(pi/2,0,0))
for k,f in [('home',agenda),('case',case),('village',village),('archive',archive),('office',office),('stats',stats)]:
 for o in parts:bpy.data.objects.remove(o,do_unlink=True)
 parts.clear();f()
 cam.location=(2.25,-3.6,4.2);target=Vector((0,0,.45 if k in ['village','archive','office','stats'] else .15));cam.rotation_euler=(target-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.ortho_scale=2.1
 scene.render.resolution_x=240;scene.render.resolution_y=240;scene.render.film_transparent=True;scene.cycles.samples=48;scene.cycles.use_denoising=False;scene.view_settings.exposure=-.08
 scene.render.filepath=str(out/(k+'.png'));bpy.ops.render.render(write_still=True)
print('COMPLETE 383')
