"""Night miniatures rendered from the original village models. Both states share framing."""
from pathlib import Path
src=Path('render_village_350.py').read_text();exec(src[:src.index("for kind in (sys.argv")])
out=Path('assets-393');out.mkdir(exist_ok=True)
museum_src=Path('render_museum_facade_390.py').read_text()
museum_body=museum_src[museum_src.index('mBrick='):museum_src.index("scene.render.filepath")]
scene.cycles.samples=48;scene.view_settings.exposure=-.25;scene.world.color=(.10,.13,.20)
for name,power,color in [('Key',230,(.55,.68,1)),('Fill',125,(.64,.77,1)),('Rim',175,(.79,.82,1))]:
 light=bpy.data.objects[name];light.data.energy=power;light.data.color=color
# Distinguish occupied and quiet doors without inventing inhabitants.
def pane_light(active):
 p=window.node_tree.nodes.get('Principled BSDF')
 p.inputs['Base Color'].default_value=(.85,.54,.22,1) if active else (.065,.10,.13,1)
 p.inputs['Emission Color'].default_value=(1,.61,.22,1)
 p.inputs['Emission Strength'].default_value=1.6 if active else 0
 q=glass.node_tree.nodes.get('Principled BSDF')
 q.inputs['Base Color'].default_value=(.45,.66,.57,1) if active else (.12,.23,.24,1)
 q.inputs['Emission Color'].default_value=(.90,.69,.36,1)
 q.inputs['Emission Strength'].default_value=.38 if active else 0
for kind in ['cafe','archive','post','station','garden','clock','office','museum']:
 for active in (False,True):
  for o in parts:bpy.data.objects.remove(o,do_unlink=True)
  parts.clear()
  cam.data.ortho_scale=5.1 if kind=='station' else 4.7
  cam.rotation_euler=(Vector((0,0,.94 if kind=='station' else 1.08))-cam.location).to_track_quat('-Z','Y').to_euler()
  pane_light(active)
  if kind=='garden':greenhouse()
  elif kind=='museum':exec(museum_body)
  else:gable_build(kind)
  scene.render.filepath=str(out/(kind+('_lit' if active else '_quiet')+'.png'));bpy.ops.render.render(write_still=True)
print('COMPLETE: 16 night facade renders')
