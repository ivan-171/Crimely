"""Original 3D miniatures for Bramblewick, painted wood, brick, tile and slate."""
import bpy, math, random, sys
from mathutils import Vector
from math import pi,cos,sin
from pathlib import Path
out=Path('assets-350');out.mkdir(exist_ok=True)
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
def mat(name,c,rough=.72,texture=True):
 m=bpy.data.materials.new(name);m.diffuse_color=(*c,1);m.use_nodes=True;nt=m.node_tree;p=nt.nodes.get('Principled BSDF');p.inputs['Roughness'].default_value=rough
 if texture:
  n=nt.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=8;n.inputs['Detail'].default_value=3
  cr=nt.nodes.new('ShaderNodeValToRGB');cr.color_ramp.elements[0].position=.16;cr.color_ramp.elements[0].color=(*[x*.67 for x in c],1);cr.color_ramp.elements[1].position=.86;cr.color_ramp.elements[1].color=(*[min(1,x*1.18) for x in c],1)
  nt.links.new(n.outputs['Fac'],cr.inputs[0]);nt.links.new(cr.outputs['Color'],p.inputs['Base Color'])
  b=nt.nodes.new('ShaderNodeBump');b.inputs['Strength'].default_value=.18;b.inputs['Distance'].default_value=.045;nt.links.new(n.outputs['Fac'],b.inputs['Height']);nt.links.new(b.outputs['Normal'],p.inputs['Normal'])
 else:p.inputs['Base Color'].default_value=(*c,1)
 return m
cream=mat('Warm stucco',(.76,.64,.45));sand=mat('Mellow limestone',(.57,.53,.42));brick=mat('Faded red brick',(.52,.25,.16));wood=mat('Walnut wood',(.23,.115,.059));oak=mat('Old honey oak',(.48,.30,.15));teal=mat('Painted duck egg',(.16,.36,.33));slate=mat('Storm slate',(.15,.23,.27));slate2=mat('Slate trim',(.23,.31,.34));terra=mat('Terracotta tile',(.49,.22,.13));terra2=mat('Tile trim',(.62,.31,.17));burgundy=mat('Mulberry',(.38,.095,.105));gold=mat('Brass',(.78,.48,.13),.35,False);window=mat('Amber glass',(.90,.64,.24),.32,False);glass=mat('Greenhouse glass',(.45,.66,.57),.22,False);white=mat('Ivory sign',(.91,.85,.66),.7,False);green=mat('Green foliage',(.18,.39,.19));darkgreen=mat('Leaf shade',(.09,.24,.13));flowers=mat('Rose flowers',(.70,.20,.28));paper=mat('Cream paper',(.9,.78,.52),.72,False)
# Layer a lightly tinted transparent pane over visible foliage; the frame stays solid.
nt=glass.node_tree;output=nt.nodes.get('Material Output');principled=nt.nodes.get('Principled BSDF');transparent=nt.nodes.new('ShaderNodeBsdfTransparent');transparent.inputs[0].default_value=(.85,.94,.87,1);mix=nt.nodes.new('ShaderNodeMixShader');mix.inputs[0].default_value=.56;nt.links.new(principled.outputs[0],mix.inputs[1]);nt.links.new(transparent.outputs[0],mix.inputs[2]);nt.links.new(mix.outputs[0],output.inputs['Surface'])
parts=[]
def finish(o,n,m,bev=0):
 o.name=n;o.data.materials.append(m);parts.append(o)
 if bev:
  mod=o.modifiers.new('Soft crafted edges','BEVEL');mod.width=bev;mod.segments=2
  o.modifiers.new('Weight normals','WEIGHTED_NORMAL')
 return o
def cube(n,loc,dimensions,m,bevel=.025,rot=None):
 bpy.ops.mesh.primitive_cube_add(size=1,location=loc);o=bpy.context.object;o.dimensions=dimensions;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
 if rot:o.rotation_euler=rot
 return finish(o,n,m,bevel)
def cyl(n,loc,r,h,m,verts=20,rot=None):
 bpy.ops.mesh.primitive_cylinder_add(vertices=verts,radius=r,depth=h,location=loc);o=bpy.context.object
 if rot:o.rotation_euler=rot
 return finish(o,n,m,.012)
def ball(n,loc,r,m,scale=(1,1,1)):
 bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2,radius=r,location=loc);o=bpy.context.object;o.scale=scale;return finish(o,n,m)
def mesh(n,verts,faces,m):
 me=bpy.data.meshes.new(n);me.from_pydata(verts,[],faces);me.update();o=bpy.data.objects.new(n,me);bpy.context.collection.objects.link(o);return finish(o,n,m,.01)
def roof(x,y,z,w,d,h,m,trim):
 W=w+.22;D=d+.19
 vs=[(x-W/2,y-D/2,z),(x+W/2,y-D/2,z),(x+W/2,y+D/2,z),(x-W/2,y+D/2,z),(x-W/2,y,z+h),(x+W/2,y,z+h)]
 mesh('Gable roof',vs,[(0,1,5,4),(1,2,5),(2,3,4,5),(3,0,4),(0,3,2,1)],m)
 a=math.atan2(h,D/2);length=math.hypot(h,D/2)
 for i in range(max(4,int(W/.15))):
  xx=x-W/2+.065+i*.15
  for side in [-1,1]:cube('Roof seams',(xx,y+side*D/4,z+h/2+.018),(.041,length,.035),trim,.01,(-side*a,0,0))
 cube('Ridge',(x,y,z+h+.025),(W,.085,.075),trim,.017)
def body(w=2.3,d=1.5,h=1.35,m=cream):
 cube('Stone plinth',(0,0,.07),(w+.12,d+.12,.14),sand)
 cube('Building',(0,0,h/2+.12),(w,d,h),m)
 cube('Cornice',(0,0,h+.12),(w+.06,d+.06,.11),wood)
 return h+.18
def door(x,y,z=.48,w=.38,h=.82,m=teal):
 cube('Door frame',(x,y,z),(w+.10,.12,h+.12),wood)
 cube('Door leaf',(x,y-.071,z),(w,.045,h),m)
 for k in [-.10,.10]:cube('Door panel',(x+k,y-.10,z-.08),(.10,.025,h*.46),oak)
 ball('Knob',(x+w*.31,y-.12,z),.034,gold)
def win(x,y,z=.85,w=.42,h=.45,m=window):
 cube('Sill',(x,y-.045,z-h/2),(w+.13,.19,.075),sand)
 cube('Frame',(x,y,z),(w+.11,.12,h+.11),wood)
 cube('Pane',(x,y-.073,z),(w,.035,h),m)
 cube('Mullion',(x,y-.10,z),(.035,.035,h),wood,.005)
 cube('Crossbar',(x,y-.10,z),(w,.035,.035),wood,.005)
def pot(x,y,z=.15,m=terra):
 cyl('Terracotta pot',(x,y,z),.115,.22,m,12);ball('Plant',(x,y,z+.14),.16,green,(1,1,1.35));ball('Buds',(x+.055,y,z+.25),.06,flowers)
def clock(x,y,z,r=.22):
 cyl('Clock rim',(x,y,z),r,.075,gold,32,(pi/2,0,0));cyl('Clock face',(x,y-.052,z),r*.84,.03,white,32,(pi/2,0,0))
 for j in range(12):
  a=j*pi/6;cube('Tick',(x+sin(a)*r*.69,y-.071,z+cos(a)*r*.69),(.013,.015,.023),wood,.002,(0,a,0))
 cube('Hour hand',(x,y-.09,z+.045),(.032,.016,.105),wood,.002)
 cube('Minute hand',(x+.055,y-.092,z-.025),(.132,.016,.025),wood,.002,(0,.38,0))
def letter(x,y,z):
 cube('Letter sign',(x,y,z),(.52,.05,.31),paper,.012)
 for d in [-1,1]:cube('Envelope flap',(x+d*.112,y-.034,z+.035),(.26,.018,.018),wood,.002,(0,d*.63,0))
def gable_build(kind):
 if kind=='cafe':
  h=body(m=cream);roof(0,0,h,2.3,1.5,.58,terra,terra2)
  door(.70,-.76,m=teal);win(-.40,-.76,.75,.88,.53)
  for i in range(8):cube('Striped café awning',(-.40-.53+i*.15,-.94,1.13),(.15,.50,.045),teal if i%2 else white,.012,(.25,0,0))
  cube('Cafe sign',(-.24,-.83,1.35),(.78,.05,.16),teal);cyl('Brass acorn',(-.24,-.89,1.35),.055,.035,gold,12,(pi/2,0,0))
  for x in [-1.03,1.04]:pot(x,-.97)
 elif kind=='archive':
  h=body(2.34,1.5,1.45,sand);roof(0,0,h,2.34,1.5,.55,slate,slate2)
  cube('Library portico',(0,-.96,.07),(2.3,.65,.14),cream)
  for x in [-.98,-.38,.38,.98]:
   cyl('Column',(x,-1.03,.82),.068,1.39,cream,16);cube('Capital',(x,-1.03,1.50),(.19,.18,.12),sand)
  cube('Architrave',(0,-1.03,1.60),(2.35,.20,.15),cream);door(0,-.77,m=wood);win(-.69,-.77,.91,.35,.47);win(.69,-.77,.91,.35,.47)
  cube('Archive brass plate',(0,-1.14,1.60),(.52,.03,.075),gold,.007)
 elif kind=='post':
  h=body(2.12,1.45,1.37,teal);roof(0,0,h,2.12,1.45,.54,slate,slate2)
  door(0,-.73,m=wood);win(-.65,-.73,.79,.43,.48);win(.65,-.73,.79,.43,.48);letter(0,-.81,1.33)
  cube('Red post box',(-1.22,-.92,.34),(.29,.30,.61),burgundy,.06);cube('Letter slot',(-1.22,-1.10,.51),(.17,.032,.033),wood,.002)
 elif kind=='station':
  h=body(2.48,1.40,1.27,brick);roof(0,0,h,2.48,1.4,.51,terra,terra2)
  door(0,-.72,m=teal);win(-.73,-.72,.75,.53,.43);win(.73,-.72,.75,.53,.43);clock(0,-.74,1.50,.19)
  cube('Platform',(0,-.98,.07),(2.8,.65,.14),sand,.03)
  for y in [-1.37,-1.58]:cube('Rail',(0,y,.07),(2.95,.055,.054),slate,.012)
  for x in [-1.35,-.92,-.45,0,.45,.92,1.35]:cube('Sleeper',(x,-1.48,.027),(.11,.38,.07),oak,.009)
 elif kind=='clock':
  h=body(2.22,1.45,1.43,cream);roof(0,0,h,2.22,1.45,.68,slate,slate2)
  for x in [-1.03,1.03]:cube('Half timber beam',(x,-.75,.79),(.10,.09,1.39),wood,.01)
  for z in [.22,1.36]:cube('Horizontal timber',(0,-.76,z),(2.2,.09,.10),wood,.01)
  door(0,-.74,m=wood);win(-.66,-.75,.78,.45,.51);win(.66,-.75,.78,.45,.51);clock(0,-.76,1.64,.26)
 elif kind=='office':
  h=body(2.24,1.44,1.4,cream);roof(0,0,h,2.24,1.44,.55,teal,darkgreen)
  door(0,-.73,m=teal);win(-.68,-.73,.77,.41,.49);win(.68,-.73,.77,.41,.49)
  cyl('Agency sign',(0,-.79,1.36),.20,.055,gold,24,(pi/2,0,0));cyl('Magnifier lens',(-.025,-.832,1.38),.092,.024,teal,20,(pi/2,0,0));cube('Magnifier handle',(.07,-.855,1.29),(.12,.023,.028),teal,.004,(0,.7,0))
  pot(-1.03,-.94);pot(1.03,-.94)
  cube('Chimney',(.72,.26,1.82),(.25,.26,.68),brick)
def greenhouse():
 w,d,h=2.26,1.52,1.11
 cube('Low stone greenhouse base',(0,0,.07),(w+.10,d+.10,.14),sand)
 # opaque translucent-looking panes with framed warm highlights, and foliage in foreground.
 for x in [-w/2,w/2]:
  cube('Side pane',(x,0,.67),(.045,d,h),glass,.012)
  for y in [-d/2,0,d/2]:cube('Side mullion',(x,y,.68),(.07,.07,h+.08),teal,.01)
 for y in [-d/2,d/2]:
  for x in [-.74,.01,.74]:
   if y<0 and abs(x)<.1:continue
   cube('Front pane',(x,y,.66),(.69,.045,h),glass,.012)
  for x in [-w/2,-.37,.37,w/2]:cube('Frame',(x,y,.68),(.065,.065,h+.12),teal,.008)
  cube('Top crossbar',(0,y,1.27),(w,.07,.07),teal,.008)
 door(0,-.78,.53,.62,.94,teal)
 for x in [-.73,.73]:
  cube('Planting bench',(x,.05,.22),(.47,1.05,.11),oak)
  for y in [-.32,.04,.39]:
   cyl('Nursery pot',(x,y,.36),.13,.22,terra,12)
   for xx in [-.09,.05]:ball('Nursery leaves',(x+xx,y,.54),.18,green,(.85,1.15,1.45))
   ball('New leaves',(x,y,.70),.15,darkgreen,(.8,.7,1.4))

 roof(0,0,1.28,w,d,.46,glass,teal)
 for x in [-.91,.91]:
  for y in [-.90,-.73]:pot(x,y,.10)
 for x in [-.52,.52]:ball('Garden leaves',(x,-.79,.45),.23,green,(1,.85,1.25));ball('Leaf tip',(x,-.82,.64),.13,darkgreen)
scene=bpy.context.scene
scene.render.engine='CYCLES';scene.cycles.samples=96;scene.cycles.use_denoising=False
scene.render.resolution_x=384;scene.render.resolution_y=272;scene.render.resolution_percentage=100;scene.render.film_transparent=True
scene.world.color=(.28,.28,.28);scene.view_settings.view_transform='AgX'
bpy.ops.object.camera_add(location=(4.0,-7.0,4.0));cam=bpy.context.object;cam.rotation_euler=(Vector((0,0,1.08))-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.type='ORTHO';cam.data.ortho_scale=4.7;scene.camera=cam
for name,loc,power,size,col in [('Key',(-4,-5,7),700,4.4,(1,.87,.69)),('Fill',(5,-2,4),380,5,(.72,.85,1)),('Rim',(1,5,5),550,4,(1,.90,.76))]:
 bpy.ops.object.light_add(type='AREA',location=loc);o=bpy.context.object;o.name=name;o.data.energy=power;o.data.shape='DISK';o.data.size=size;o.data.color=col;o.rotation_euler=(Vector((0,0,.7))-o.location).to_track_quat('-Z','Y').to_euler()
for kind in (sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else ['cafe','archive','post','station','garden','clock','office']):
 cam.data.ortho_scale=5.1 if kind=='station' else 4.7
 cam.rotation_euler=(Vector((0,0,.94 if kind=='station' else 1.08))-cam.location).to_track_quat('-Z','Y').to_euler()
 for o in parts:bpy.data.objects.remove(o,do_unlink=True)
 parts.clear()
 if kind=='garden':greenhouse()
 else:gable_build(kind)
 scene.render.filepath=str(out/(kind+'.png'));bpy.ops.render.render(write_still=True)
print('BRAMBLEWICK MINIATURES COMPLETE')
