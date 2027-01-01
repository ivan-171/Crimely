"""Five original states of a small bookcase of bound Bramblewick Gazettes."""
from pathlib import Path
src=Path('render_discoveries_358.py').read_text();exec(src[:src.rindex('scene.render.resolution_x=360')])
out=Path('assets-376');out.mkdir(exist_ok=True)
walnut=mat('Warm walnut',(.25,.135,.064),.51);back=mat('Dark walnut back',(.115,.065,.037),.66)
books=[mat('Indigo cloth',(.09,.18,.31),.72),mat('Brick cloth',(.41,.105,.07),.74),mat('Ochre cloth',(.61,.39,.09),.72),mat('Forest cloth',(.12,.28,.16),.75)]
def case(n):
 cube('Carved cabinet back',(0,.30,.79),(1.96,.14,1.52),back,.045)
 for x in [-.96,.96]:
  cube('Cabinet side',(x,0,.79),(.14,.66,1.54),walnut,.035)
  cube('Corner trim',(x,-.36,.79),(.18,.04,1.57),oak,.015)
 for z in [.10,1.53]:
  cube('Moulded shelf',(0,0,z),(2.12,.76,.14),walnut,.04);cube('Shelf trim',(0,-.40,z),(2.17,.075,.08),oak,.016)
 for x in [-.78,.78]:cube('Short foot',(x,.02,.025),(.23,.48,.12),wood,.03)
 for i in range(n):
  x=-.66+i*.43;h=[1.11,1.04,1.17,1.08][i];z=.18+h/2
  cube('Bound paper',(x,0,z),(.32,.43,h),ivory,.015)
  for xx in [-.17,.17]:cube('Hard cover',(x+xx,0,z),(.06,.49,h+.07),books[i],.018)
  cube('Book spine',(x,-.255,z),(.37,.105,h+.07),books[i],.04)
  for zz in [z-h/2+.11,z+h/2-.07,z+.21]:cube('Gilded spine band',(x,-.313,zz),(.31,.014,.025),gold,.004)
  cube('Stamped label',(x,-.318,z-.07),(.23,.013,.27),ivory,.018)
  for j in range(i+1):
   xx=x+(j-i/2)*.045;cube('Volume mark',(xx,-.327,z-.07),(.022,.007,.13),ink,.002)
scene.render.resolution_x=420;scene.render.resolution_y=320;scene.render.film_transparent=True;scene.cycles.samples=48;scene.cycles.use_denoising=False;scene.view_settings.exposure=-.08;cam.data.ortho_scale=2.76
for n in range(5):
 for o in parts:bpy.data.objects.remove(o,do_unlink=True)
 parts.clear();case(n);cam.location=(1.8,-6,3.8);cam.rotation_euler=(Vector((0,0,.78))-cam.location).to_track_quat('-Z','Y').to_euler()
 scene.render.filepath=str(out/(str(n)+'.png'));bpy.ops.render.render(write_still=True)
print('COMPLETE 376')
