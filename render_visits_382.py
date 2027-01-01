"""Original 3D conversation backgrounds: post office, archive, and a neutral keepsake vignette."""
from pathlib import Path
src=Path('render_chats_378.py').read_text();exec(src[:src.index('scene.render.resolution_x=760')])
out=Path('assets-382');out.mkdir(exist_ok=True)
wallmats.update({k:mat(k+' limewash',v,.84) for k,v in {'post':(.42,.34,.25),'archive':(.27,.34,.43),'portrait':(.49,.39,.30)}.items()})
leather=mat('Folded satchel leather',(.30,.12,.065),.74);bookcloth=[mat('Book cloth '+str(i),v,.82) for i,v in enumerate([(.22,.37,.45),(.62,.27,.12),(.25,.42,.26),(.43,.29,.45)])]
def shelves(x,w=1.65):
 cube('Oak cabinet back',(x,.89,1.53),(w,.18,2.38),wood,.035)
 for dx in [-w*.49,w*.49]:cube('Cabinet flank',(x+dx,.65,1.53),(.09,.58,2.38),oak,.025)
 for z in [.48,1.02,1.56,2.10,2.67]:cube('Cabinet shelf',(x,.65,z),(w,.58,.085),oak,.02)
def post():
 base('post');window(0)
 for x in [-2.75,2.75]:
  shelves(x)
  for z in [1.05,1.59,2.13]:
   for i in range(3):
    xx=x-.51+i*.51;cube('Letter bundle',(xx,.51,z+.145),(.40,.35,.25),paper,.012)
    cube('Binding',(xx,.28,z+.145),(.055,.025,.25),brick,.005)
  z=counter(x,-.1,1.7,.94);cube('Postal satchel',(x-.4,-.14,z+.22),(.64,.36,.43),leather,.05);cube('Satchel flap',(x-.4,-.34,z+.25),(.58,.06,.24),leather,.04)
def archive():
 base('archive');window(0)
 for x in [-2.72,2.72]:
  shelves(x)
  for j,z in enumerate([.51,1.05,1.59,2.13]):
   for i in range(5):
    h=.26+.045*((j+i)%4);xx=x-.65+i*.31
    cube('Bound book',(xx,.49,z+h/2),(.235,.31,h),bookcloth[(i+j)%4],.027)
    cube('Gilt spine lines',(xx,.318,z+.10),(.19,.012,.023),gold,.004)
  z=counter(x,-.07,1.55,.86);cube('Open folio',(x,-.12,z+.04),(.91,.42,.08),ivory,.025)
def portrait_stage():
 base('portrait');window(0)
 for x in [-2.5,2.5]:
  z=counter(x,.14,1.20,.88);plant(x,.24,z)
  cube('Frame',(x,.88,2.05),(1.05,.10,.77),oak,.035)
  cube('Paper mat',(x,.80,2.05),(.90,.04,.62),ivory,.012)
  for i in range(3):cube('Abstract striped print',(x-.23+i*.23,.766,2.05),(.12,.06,.40),bookcloth[i],.021)
scene.render.resolution_x=760;scene.render.resolution_y=320;scene.render.film_transparent=False;scene.cycles.samples=64;scene.cycles.use_denoising=False;scene.view_settings.exposure=-.25
cam.location=(0,-8.5,3.9);cam.rotation_euler=(Vector((0,-.1,1.50))-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.ortho_scale=7.6
for k,f in [('post',post),('archive',archive),('portrait',portrait_stage)]:
 for o in parts:bpy.data.objects.remove(o,do_unlink=True)
 parts.clear();f()
 for name,loc,power,col in [('Key',(-4,-5,6),900,(1,.82,.62)),('Fill',(4,-4,4),330,(.78,.87,1)),('Rim',(1,-.3,4),70,(1,.92,.72))]:
  o=bpy.data.objects[name];o.location=loc;o.data.energy=power;o.data.color=col;o.rotation_euler=(Vector((0,-.3,1.1))-o.location).to_track_quat('-Z','Y').to_euler()
 scene.render.filepath=str(out/(k+'.png'));bpy.ops.render.render(write_still=True)
print('COMPLETE 382')
