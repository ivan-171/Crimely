"""Neutral interview vignette rendered for Bramblewick; no case-dependent evidence."""
from pathlib import Path
src=Path('render_village_350.py').read_text();exec(src[:src.index("for kind in (sys.argv")])
out=Path('assets-369');out.mkdir(exist_ok=True)
linen=mat('Warm grey linen',(.64,.56,.45));ink=mat('Ink blue',(.09,.15,.19));ivory=mat('Unwritten ivory pages',(.82,.74,.57));wall=mat('Muted duck egg studio',(.27,.42,.42));leather=mat('Wine red leather',(.38,.12,.13));lamp=mat('Silk paper lampshade',(.8,.62,.34))
# A miniature presentation set, not a reconstruction of any actual conversation location.
cube('Backdrop',(0,.79,1.22),(6.1,.20,2.52),wall,.06)
cube('Base',(0,-.1,-.04),(6.1,2.3,.15),oak,.055)
for i in range(11):cube('Panel groove',(-2.90+i*.58,.655,.45),(.035,.035,.78),teal,.006)
cube('Wainscot cap',(0,.62,.86),(6.1,.10,.08),oak,.012)
# The centre-left is deliberately empty for the independently placed cast figure.
cyl('Display plinth',(-1.28,-.35,.065),.50,.12,wood,48)
cyl('Display top',(-1.28,-.35,.135),.48,.06,oak,48)
# Writing table on right, visible as atmospheric detail only.
for x in [.67,2.1]:
 for y in [-.53,.28]:cube('Table leg',(x,y,.51),(.11,.11,.99),wood,.015)
cube('Table top',(1.38,-.12,1.04),(1.72,1.01,.14),oak,.055)
cube('Table apron',(1.38,-.59,.88),(1.51,.10,.24),wood,.014)
# Blank notebook with no symbols or text.
cube('Closed little journal',(.95,-.29,1.15),(.55,.41,.105),leather,.04,(0,0,.12));cube('Paper edge',(.96,-.29,1.16),(.49,.38,.07),ivory,.015,(0,0,.12))
cube('Journal cover',(.95,-.29,1.205),(.55,.41,.04),leather,.02,(0,0,.12))
cyl('Lamp foot',(1.99,.11,1.15),.19,.08,gold,32);cyl('Lamp stem',(1.99,.11,1.47),.038,.55,gold,20)
bpy.ops.mesh.primitive_cone_add(vertices=40,radius1=.31,radius2=.16,depth=.34,location=(1.99,.11,1.86));finish(bpy.context.object,'Curved lamp shade',lamp,.02)
# Window with neutral frosted glass, not a geographical view.
for x in [.05,1.05]:cube('Window upright',(x,.65,1.78),(.065,.065,.75),wood,.01)
for z in [1.40,2.15]:cube('Window rail',(.55,.65,z),(1.07,.065,.065),wood,.01)
cube('Frosted glass',(.55,.68,1.775),(1.0,.03,.69),linen,.004);cube('Window cross',(.55,.61,1.775),(.035,.04,.69),wood,.005)
# Soft broad key; orthographic figure fits beside the furniture without obscuring it.
scene.render.resolution_x=720;scene.render.resolution_y=320;scene.render.film_transparent=False;scene.cycles.samples=88;scene.cycles.use_denoising=False;scene.view_settings.exposure=-.25
cam.location=(0,-8.5,3.8);cam.rotation_euler=(Vector((0,-.15,1.12))-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.ortho_scale=5.8
for name,loc,power,col in [('Key',(-4,-5,6),900,(1,.82,.62)),('Fill',(4,-4,4),330,(.78,.87,1)),('Rim',(1,-.3,4),70,(1,.92,.72))]:
 o=bpy.data.objects[name];o.location=loc;o.data.energy=power;o.data.color=col;o.rotation_euler=(Vector((0,-.3,1.1))-o.location).to_track_quat('-Z','Y').to_euler()
scene.render.filepath=str(out/'interview.png');bpy.ops.render.render(write_still=True)
print('INTERVIEW VIGNETTE COMPLETE')
