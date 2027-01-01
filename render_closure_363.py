"""Original 3D closure props: generic wax-stamped dossier and brass investigator badge."""
from pathlib import Path
src=Path('render_evidence_355.py').read_text();exec(src[:src.index('scene.render.resolution_x=360')])
out=Path('assets-363');out.mkdir(exist_ok=True)
paper3=mat('Buff folder stock',(.66,.48,.25),.85)
burgundy=mat('Red wax',(.35,.035,.075),.32)
brass=mat('Brushed brass',(.62,.42,.13),.35)
dbrass=mat('Oxidized brass',(.25,.13,.06),.5)
ribbon=mat('Green cloth ribbon',(.16,.29,.22),.87)
scene.render.resolution_x=384;scene.render.resolution_y=320;scene.render.film_transparent=True
scene.cycles.samples=88;scene.cycles.use_denoising=False;scene.view_settings.exposure=-.25
cam.location=(1.8,-5.7,6.6);cam.rotation_euler=(Vector((0,0,.26))-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.ortho_scale=2.6
def medal():
 for i,x in enumerate([-.21,.21]):cube('Folded ribbon',(x,.27,.11),(.33,.9,.09),ribbon,.015,(0,0,(-1 if i else 1)*.26))
 cylinder('Badge body',(0,-.24,.19),.54,.14,brass);torus('Outer rim',(0,-.24,.27),.46,.04,dbrass)
 for i in range(20):
  a=i*2*pi/20;ball('Rim embossing',(.39*cos(a),-.24+.39*sin(a),.281),.022,brass,(1,1,.6))
 pts=[(.32*cos(a),-.24+.32*sin(a),.30) for a in [i*pi/5+pi/2 for i in range(10)]]
 pts=[(x if i%2==0 else x*.48,-.24+((y+.24) if i%2==0 else (y+.24)*.48),z) for i,(x,y,z) in enumerate(pts)]
 o=mesh('Embossed star',pts,[tuple(range(10))],dbrass);so=o.modifiers.new('Emboss thickness','SOLIDIFY');so.thickness=.045
def folder():
 cube('Dossier cover',(0,0,.13),(1.60,1.24,.18),paper3,.065,(0,0,.10));cube('Folder tab',(.48,.6,.14),(.48,.20,.18),paper3,.025,(0,0,.10))
 for i in range(4):cube('Paper stack',(-.02,.04,.255+i*.022),(1.36,1.06,.023),ivory,.015,(0,0,.10+i*.008))
 cube('Closed cover',(0,-.03,.385),(1.52,1.20,.12),paper3,.05,(0,0,.10));cube('Binding',(-.59,-.02,.456),(.052,1.14,.02),oak,.009,(0,0,.10))
 cube('Blank case label',(.03,.24,.456),(.80,.31,.023),ivory,.018,(0,0,.10))
 for i in range(2):cube('Label ruling',(.03,.27-i*.11,.472),(.56,.023,.005),ink,.002,(0,0,.10))
 # Original wax stamp, check is a closure motif, not a puzzle fact.
 cyl('Wax puddle',(.20,-.26,.49),.25,.075,burgundy,48)
 torus('Seal impression',(.20,-.26,.534),.20,.012,brass)
 line('Embossed closure check',[(.08,-.26,.54),(.16,-.35,.54),(.32,-.17,.54)],.019,brass)
def stamp():
 cyl('Wax seal base',(0,0,.095),.61,.14,burgundy,56);torus('Wax seal embossed rim',(0,0,.177),.46,.025,brass)
 for i in range(20):
  a=i*2*pi/20;ball('Wax impression bead',(.39*cos(a),.39*sin(a),.184),.024,brass,(1,1,.45))
 line('Closure mark',[(-.25,.02,.2),(-.08,-.16,.2),(.26,.22,.2)],.045,brass)
 cube('Stamp tool plaque',(.54,.51,.245),(.58,.46,.12),brass,.045,(0,0,-.22))
 cyl('Wood stamp grip',(.54,.51,.54),.13,.53,wood,32);ball('Stamp knob',(.54,.51,.86),.24,oak,(1,1,.73))
for name,fun in [('medal',medal),('closed-file',folder),('wax-stamp',stamp)]:
 for o in parts:bpy.data.objects.remove(o,do_unlink=True)
 parts.clear();fun();scene.render.filepath=str(out/(name+'.png'));bpy.ops.render.render(write_still=True)
print('COMPLETE original closure props')
