"""Station keepsake painting: a small original scenic diorama, split into four equal tiles by the game."""
from pathlib import Path
src=Path('render_village_350.py').read_text();exec(src[:src.index("for kind in (sys.argv")])
out=Path('assets-374');out.mkdir(exist_ok=True)
meadow=mat('Meadow',(.26,.41,.19));mountain=mat('Distant slate mountain',(.31,.38,.40));snow=mat('Snowcap',(.84,.86,.81));hill=mat('Hill',(.25,.36,.25));path=mat('Gravel',(.48,.39,.29))
cube('Ground',(0,0,-.17),(18,15,.3),meadow,.12);cube('Rail bed',(0,-2.5,-.015),(13,1.1,.10),path,.05)
for x in [i*.34-6.3 for i in range(38)]:cube('Sleepers',(x,-2.50,.075),(.10,.99,.09),oak,.015)
for y in [-2.84,-2.16]:cube('Rail',(0,y,.145),(13.2,.055,.075),slate,.012)
# Place the recognizable station just behind its track.
gable_build('station')
# Small low-poly hills and snowy mountains; the picture is a decorative four-tile puzzle, not a clue.
for x,y,h,r in [(-5,5,2.7,3.0),(-2.2,6,3.7,3.1),(1.2,6.6,3.3,3.3),(4.8,5.7,3.0,3.0)]:
 bpy.ops.mesh.primitive_cone_add(vertices=7,radius1=r,radius2=.10,depth=h,location=(x,y,h/2-.2),rotation=(0,0,.2*x));finish(bpy.context.object,'Mountain',mountain,.055)
 bpy.ops.mesh.primitive_cone_add(vertices=7,radius1=r*.27,radius2=.10,depth=h*.27,location=(x,y,h*.865-.2),rotation=(0,0,.2*x));finish(bpy.context.object,'Snowcap',snow,.035)
for x,y,z,r in [(-4.2,3.8,.1,2.6),(3.8,4.3,.15,2.8),(0,4,.1,2.4)]:ball('Rolling hill',(x,y,z),r,hill,(1.2,.72,.48))
for x,y,k in [(-3.9,.8,1.4),(3.5,1.1,1.9),(-3.2,2,1.1),(3.0,2.2,1.25),(4.4,.15,1.6),(-4.6,-.3,1.4)]:
 cyl('Tree trunk',(x,y,k*.32),.065,k*.64,wood,12)
 for i in range(3):
  bpy.ops.mesh.primitive_cone_add(vertices=16,radius1=k*(.34-.06*i),radius2=.018,depth=k*.5,location=(x,y,k*(.42+.22*i)));finish(bpy.context.object,'Fir branches',darkgreen if i==0 else green,.025)
for x,y in [(-3.2,-3.3),(-1.9,-3.8),(2.3,-3.45),(4.3,-3.55)]:
 for i in range(3):pot(x+i*.20,y,.10)
for x,y in [(-1.7,-.85),(1.7,-.85)]:
 cyl('Station lantern post',(x,y,.61),.043,1.22,wood,12);cube('Lantern glass',(x,y,1.25),(.22,.22,.24),gold,.025);cube('Lantern cap',(x,y,1.40),(.29,.29,.07),slate,.025)
scene.render.resolution_x=720;scene.render.resolution_y=540;scene.render.film_transparent=False;scene.cycles.samples=64;scene.cycles.use_denoising=False;scene.view_settings.exposure=-.08
cam.location=(3,-13,6.2);cam.rotation_euler=(Vector((0,.75,1.65))-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.ortho_scale=9.6
scene.world.use_nodes=True;bg=scene.world.node_tree.nodes.get('Background');bg.inputs['Color'].default_value=(.48,.63,.79,1);bg.inputs['Strength'].default_value=.55;scene.view_settings.look='AgX - Medium High Contrast'
for name,loc,power,col in [('Key',(-5,-6,8),1800,(1,.88,.66)),('Fill',(5,-1,6),900,(.70,.85,1)),('Rim',(1,5,7),700,(1,.86,.70))]:
 o=bpy.data.objects[name];o.location=loc;o.data.energy=power;o.data.color=col;o.rotation_euler=(Vector((0,0,1.2))-o.location).to_track_quat('-Z','Y').to_euler()
scene.render.filepath=str(out/'picture.png');bpy.ops.render.render(write_still=True)
print('COMPLETE 374 PICTURE')
