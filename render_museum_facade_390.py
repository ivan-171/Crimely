"""Original 3D museum facade, matching the eight-building village miniatures."""
from pathlib import Path
src=Path('render_village_350.py').read_text();exec(src[:src.index("for kind in (sys.argv")])
out=Path('assets-390');out.mkdir(exist_ok=True)
mBrick=mat('Museum terracotta brick',(.52,.28,.18));mStone=mat('Museum cream sandstone',(.78,.68,.49));mRoof=mat('Museum slate',(.22,.31,.32));mRoof2=mat('Ridge and seams',(.17,.22,.23))
for o in parts:bpy.data.objects.remove(o,do_unlink=True)
parts.clear()
h=body(2.40,1.52,1.36,mBrick);roof(0,0,h,2.4,1.52,.52,mRoof,mRoof2)
# Pediment, pale lintel and a pair of tall windows make museum distinct from archive.
cube('Stone entrance architrave',(0,-.79,.66),(.76,.14,1.19),mStone,.025);door(0,-.90,.57,.45,.93,teal)
mesh('Entry pediment',[(-.53,-.90,1.23),(.53,-.90,1.23),(0,-.90,1.60),(-.53,-.74,1.23),(.53,-.74,1.23),(0,-.74,1.60)],[(0,1,2),(3,5,4),(0,3,4,1),(0,2,5,3),(1,4,5,2)],mStone)
for x in [-.46,.46]:cube('Stone pilaster',(x,-.90,.75),(.115,.12,1.18),mStone,.018)
for x in [-.82,.82]:win(x,-.77,.88,.36,.57,window)
cube('Front step',(0,-1.0,.085),(.97,.37,.11),sand,.02);cube('Second step',(0,-.96,.17),(.79,.26,.09),mStone,.02)
for x in [-1.02,1.02]:pot(x,-.94,.13)
for y in [-.5,.25]:
 cube('Roof skylight',(0,y,1.80),(.63,.34,.06),teal,.02,(-.36 if y>0 else .36,0,0))
for i in range(7):
 for x in [-1.16,1.16]:cube('Corner block',(x,-.78,.23+i*.18),(.17,.1,.105),mStone,.008)
scene.render.filepath=str(out/'museum.png');bpy.ops.render.render(write_still=True)
print('COMPLETE original museum facade')
