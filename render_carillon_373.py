"""Original mechanical carillon and dial plate models. No solution is modeled."""
from pathlib import Path
src=Path('render_village_350.py').read_text();exec(src[:src.index("for kind in (sys.argv")])
out=Path('assets-373');out.mkdir(exist_ok=True)
brass=mat('Antique brass',(.68,.46,.19),.38);darkBrass=mat('Tarnished brass',(.29,.20,.09),.55);ivory=mat('Engraved ivory',(.81,.73,.51),.6);patina=mat('Patinated bronze',(.23,.36,.25),.47)
def clear():
 for o in parts:bpy.data.objects.remove(o,do_unlink=True)
 parts.clear()
def render(name,loc,focus,scale,size=(420,420)):
 cam.location=loc;cam.rotation_euler=(Vector(focus)-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.ortho_scale=scale
 scene.render.resolution_x,scene.render.resolution_y=size;scene.render.film_transparent=True;scene.cycles.samples=64;scene.cycles.use_denoising=False
 scene.render.filepath=str(out/(name+'.png'));bpy.ops.render.render(write_still=True)
def flange(n,x,y,z,r,d,m):
 return cyl(n,(x,y,z),r,d,m,64,(pi/2,0,0))
for fixed in (False,True):
 clear();metal=brass if fixed else darkBrass
 # old town clock: sculpted oak, cast bronze roof, clock plate and small bell in open niche.
 cube('Stone plinth',(0,0,.13),(2.15,1.18,.26),sand,.05)
 cube('Oak housing',(0,0,1.38),(1.72,.87,2.4),oak,.055)
 for x in [-.82,.82]:cube('Vertical carved post',(x,-.45,1.38),(.16,.18,2.4),wood,.035)
 cube('Upper carved beam',(0,-.46,2.45),(1.77,.16,.15),wood,.028)
 roof(0,0,2.60,1.93,1.03,.59,patina,darkgreen)
 cube('Clock inset',(0,-.44,1.87),(1.34,.10,1.12),wood,.055)
 flange('Outer rim',0,-.53,1.88,.51,.10,metal);flange('Set-in ivory dial',0,-.60,1.88,.43,.045,ivory)
 for i in range(12):
  a=i*pi/6;cube('Embossed hour mark',(sin(a)*.35,-.64,1.88+cos(a)*.35),(.032,.025,.060),metal,.004,(0,a,0))
 cube('Hour hand',(0,-.665,1.98),(.045,.03,.20),wood,.007);cube('Minute hand',(.12,-.67,1.86),(.26,.035,.035),wood,.005,(0,.24,0))
 flange('Clock center',0,-.69,1.88,.055,.05,metal)
 cube('Bell niche shadow',(0,-.50,.86),(1.22,.11,.73),wood,.035)
 # Lathed bell via tapered rings; open lower lip in silhouette.
 cube("Bell support",(0,-.52,1.14),(.16,.33,.13),wood,.035);cyl("Suspension pin",(0,-.65,1.09),.055,.16,metal,24)
 coords=[(.10,.67),(.20,.64),(.26,.49),(.28,.39),(.40,.28),(.44,.22)]
 vs=[];fs=[]
 for r,z in coords:
  vs.extend([(sin(i*2*pi/48)*r,-.65+cos(i*2*pi/48)*r,z+.36) for i in range(48)])
 for ring in range(len(coords)-1):
  for i in range(48):fs.append((ring*48+i,ring*48+(i+1)%48,(ring+1)*48+(i+1)%48,(ring+1)*48+i))
 ob=mesh('Cast bell',vs,fs,metal)
 cyl('Bell lip',(0,-.65,.58),.44,.075,metal,48);ball('Clapper',(0,-.65,.49),.07,wood)
 for x in [-.65,.65]:flange('Brass fastener',x,-.60,.43,.038,.045,metal)
 cube('Lower step',(0,-.32,.29),(1.86,1.13,.14),wood,.03)
 if fixed:
  for x in [-.60,.60]:flange('Restoration rosette',x,-.56,2.42,.09,.045,brass)
 render('restored' if fixed else 'old',(4,-8,4.0),(0,0,1.57),4.15)
clear()
# Disc in a strict front-on projection. Exactly symmetric substrate; chosen symbols are UI overlays.
cyl('Disc casting',(0,0,0),1.04,.12,darkBrass,96);cyl('Polished rim',(0,0,.075),1.01,.07,brass,96);cyl('Inset plate',(0,0,.12),.88,.05,ivory,96);cyl('Central spindle',(0,0,.18),.20,.12,brass,64)
for i in range(16):
 a=i*pi/8;ball('Rim detail',(.94*cos(a),.94*sin(a),.13),.025,darkBrass,(1,1,.4))
render('disc',(0,0,8),(0,0,0),2.20,(320,320))
print('CARILLON COMPLETE')
