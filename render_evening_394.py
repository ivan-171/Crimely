"""Original 3D diorama of evening welcome on the streets of Bramblewick."""
from pathlib import Path
src=Path('render_village_350.py').read_text();exec(src[:src.index("for kind in (sys.argv")])
out=Path('assets-394');out.mkdir(exist_ok=True)
grass=mat('Evening meadow',(.24,.36,.25));pathmat=mat('Old stone lane',(.48,.43,.33));sky=mat('Indigo evening',(.13,.21,.32));lanternMetal=mat('Forged brass',(.43,.29,.12),.37);lanternGlow=mat('Lamplight',(.95,.60,.25),.25,False)
l=lanternGlow.node_tree.nodes.get('Principled BSDF');l.inputs['Emission Color'].default_value=(1,.56,.18,1);l.inputs['Emission Strength'].default_value=1.6
window.node_tree.nodes.get('Principled BSDF').inputs['Emission Color'].default_value=(1,.64,.27,1);window.node_tree.nodes.get('Principled BSDF').inputs['Emission Strength'].default_value=.8
cube('Backdrop',(0,5,3),(20,.2,10),sky,.0);cube('Meadow',(0,0,-.08),(15,12,.15),grass,.03)
for i in range(24):
 for j in range(5):cube('Rounded paving',((i-11.5)*.49,-2.0+j*.35,.055),(.47,.33,.06),pathmat if (i+j)%3 else sand,.012)
for kind,x,y in [('station',-3.1,.2),('post',.05,.35),('cafe',3.1,.3)]:
 before=len(parts);gable_build(kind)
 for o in parts[before:]:o.location.x+=x;o.location.y+=y
for x,y in [(-5,2.1),(-1.6,2.4),(1.6,2.4),(5,2.2)]:
 cyl('Tree',(x,y,.6),.10,1.3,wood,12);ball('Tree crown',(x,y,1.7),.76,darkgreen,(1,1,1.15));ball('Layered crown',(x-.16,y,2.23),.52,green)
for x in [-4.8,-1.55,1.55,4.8]:
 cyl('Lamppost base',(x,-1.7,.05),.13,.14,slate,24);cyl('Lamppost',(x,-1.7,.55),.04,1.0,slate,16)
 cube('Lantern panes',(x,-1.7,1.11),(.17,.17,.24),lanternGlow,.012);cube('Lantern cap',(x,-1.7,1.26),(.24,.24,.05),lanternMetal,.015)
# Welcome stand has space for walking; no clues hidden in art.
cube('Welcome board',(3.7,-.85,.61),(.78,.09,.63),wood,.03);cube('Welcome panel',(3.7,-.91,.61),(.67,.03,.50),teal,.015)
for x in [3.41,3.98]:cube('Board leg',(x,-.85,.31),(.06,.14,.60),wood,.015)
for x in [-4.9,4.9]:pot(x,-2.75,.12)
cam.location=(3,-13,6);cam.rotation_euler=(Vector((0,-.1,.85))-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.ortho_scale=11.8
scene.render.resolution_x=960;scene.render.resolution_y=472;scene.render.film_transparent=False;scene.cycles.samples=64;scene.cycles.use_denoising=False;scene.view_settings.exposure=-.08
for name,power,color in [('Key',320,(.55,.68,1)),('Fill',220,(.65,.78,1)),('Rim',330,(.85,.87,1))]:
 light=bpy.data.objects[name];light.data.energy=power;light.data.color=color
scene.render.filepath=str(out/'preparation.png');bpy.ops.render.render(write_still=True)
# After the story, a warm welcome with a string of lights and tea on the stand.
for i in range(18):
 x=-4.5+i*.53;y=-.83;z=2.15-.20*cos(x*.7)
 ball('Festoon light',(x,y,z),.065,lanternGlow,(1,1,1.1))
for x in [-4.6,4.6]:cyl('Festoon pole',(x,-.83,1.16),.035,2.32,wood,16)
cu=bpy.data.curves.new('Festoon cable','CURVE');cu.dimensions='3D';cu.bevel_depth=.012;cu.bevel_resolution=2
sp=cu.splines.new('POLY');sp.points.add(72)
for i,pt in enumerate(sp.points):
 x=-4.6+i*9.2/72;pt.co=(x,-.83,2.15-.20*cos(x*.7),1)
ob=bpy.data.objects.new('Dark festoon cable',cu);bpy.context.collection.objects.link(ob);ob.data.materials.append(slate)
cube('Welcome tray table',(4.25,-1.03,.62),(.56,.42,.07),oak,.025)
for x in [4.06,4.44]:
 for y in [-1.17,-.90]:cube('Table leg',(x,y,.30),(.055,.055,.60),wood,.008)
for x in [-.15,.22]:
 cyl('Welcome teacup',(4.20+x,-1.03,.72),.09,.13,white,32)
for name in ['Key','Fill']:
 light=bpy.data.objects[name];light.data.energy*=1.24;light.data.color=(.86,.80,.62)
scene.render.filepath=str(out/'welcome.png');bpy.ops.render.render(write_still=True)
print('COMPLETE original evening welcome scenes')
