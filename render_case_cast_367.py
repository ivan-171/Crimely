"""Appearance-only cast of suspect figurines, deterministic identity variants."""
from pathlib import Path
src=Path('render_residents_352.py').read_text();exec(src[:src.index('for name in P:')])
# Different silhouettes, skin tones and colors, assigned solely by name hash in UI.
P={
 'guest-00':((.87,.63,.45),(.16,.12,.08),(.30,.39,.48),(.70,.56,.27),'bun','apron'),
 'guest-01':((.49,.28,.18),(.12,.08,.05),(.48,.22,.21),(.68,.53,.27),'cap','vest'),
 'guest-02':((.68,.37,.22),(.40,.16,.07),(.28,.42,.26),(.80,.68,.40),'bob','glasses'),
 'guest-03':((.80,.53,.36),(.57,.53,.43),(.36,.29,.26),(.70,.54,.32),'grey','moustache'),
 'guest-04':((.71,.42,.30),(.24,.17,.10),(.45,.24,.34),(.72,.58,.40),'straw','garden'),
 'guest-05':((.90,.69,.52),(.47,.25,.12),(.25,.36,.33),(.70,.66,.48),'bob','vest'),
 'guest-06':((.62,.35,.21),(.10,.08,.07),(.29,.30,.45),(.79,.62,.25),'cap','uniform'),
 'guest-07':((.83,.57,.39),(.25,.20,.16),(.51,.32,.19),(.76,.67,.40),'bun','glasses'),
 'guest-08':((.46,.24,.14),(.15,.12,.09),(.30,.42,.38),(.73,.55,.31),'straw','garden'),
 'guest-09':((.76,.49,.30),(.43,.33,.23),(.39,.28,.43),(.76,.62,.39),'grey','moustache'),
 'guest-10':((.87,.61,.43),(.25,.15,.11),(.45,.21,.15),(.63,.56,.40),'station','uniform'),
 'guest-11':((.63,.37,.25),(.40,.21,.13),(.23,.40,.45),(.70,.58,.45),'bob','apron'),
}
out=Path("assets-367");out.mkdir(exist_ok=True)
scene.cycles.samples=52
for name in P:
 for o in parts:bpy.data.objects.remove(o,do_unlink=True)
 parts.clear();resident(name)
 scene.render.filepath=str(out/(name+'.png'));bpy.ops.render.render(write_still=True)
print('SUSPECTS 352 COMPLETE')
