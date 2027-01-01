"""Small original lamp garland and bench for the completed evening route."""
from pathlib import Path
src=Path('render_village_350.py').read_text();exec(src[:src.index("for kind in (sys.argv")])
out=Path('assets-395');out.mkdir(exist_ok=True)
glow=mat('Warm amber bulbs',(.95,.58,.21),.25,False);p=glow.node_tree.nodes.get('Principled BSDF');p.inputs['Emission Color'].default_value=(1,.66,.28,1);p.inputs['Emission Strength'].default_value=1.5
for x in [-.93,.93]:
 cyl('Pole foot',(x,0,.035),.09,.07,slate,24);cyl('Festoon post',(x,0,.57),.028,1.14,wood,12)
for x in [-.3,.3]:
 cube('Bench stone end',(x,0,.12),(.12,.28,.24),sand,.025)
 cube('Bench upright',(x,.11,.34),(.06,.06,.33),wood,.012)
for y in [-.08,.06]:cube('Bench seat',(0,y,.27),(.84,.12,.06),oak,.012)
cube('Backrest',(0,.13,.43),(.84,.06,.17),wood,.015)
cu=bpy.data.curves.new('Decorative cable','CURVE');cu.dimensions='3D';cu.bevel_depth=.009;cu.bevel_resolution=2;sp=cu.splines.new('POLY');sp.points.add(40)
for i,pt in enumerate(sp.points):
 x=-.93+i*1.86/40;pt.co=(x,0,1.14-.13*(1-(x/.93)**2),1)
ob=bpy.data.objects.new('Strung cable',cu);bpy.context.collection.objects.link(ob);ob.data.materials.append(slate)
for i in range(7):
 x=-.79+i*.263;z=1.14-.13*(1-(x/.93)**2)
 ball('Light bulb',(x,0,z-.045),.048,glow,(.85,.85,1.15))
cam.location=(3,-4.5,5);cam.rotation_euler=(Vector((0,0,.55))-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.ortho_scale=2.65
scene.render.resolution_x=360;scene.render.resolution_y=240;scene.render.film_transparent=True;scene.cycles.samples=48;scene.cycles.use_denoising=False;scene.view_settings.exposure=-.08
for phase in ['day','night']:
 p.inputs['Emission Strength'].default_value=0 if phase=='day' else 1.8
 for name,power,color in [('Key',700,(1,.87,.69)),('Fill',380,(.72,.85,1)),('Rim',550,(1,.90,.76))]:
  light=bpy.data.objects[name];light.data.energy=power if phase=='day' else power*.40;light.data.color=color if phase=='day' else (.65,.78,1)
 scene.render.filepath=str(out/(phase+'.png'));bpy.ops.render.render(write_still=True)
print('COMPLETE welcome decoration')
