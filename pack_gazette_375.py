"""Pack original renders and improve the newspaper UI without changing its facts."""
import json,base64,re
from pathlib import Path
from PIL import Image
root=Path('candidate-375'); p=root/'game.js';s=p.read_text()
data={}
for f in sorted(Path('assets-375').glob('*.png')):
 im=Image.open(f).convert('RGBA');im=im.crop(im.getchannel('A').getbbox());im.thumbnail((230,185))
 dst=Path('assets-375')/(f.stem+'.webp');im.save(dst,'WEBP',quality=90,method=6)
 data[f.stem]='data:image/webp;base64,'+base64.b64encode(dst.read_bytes()).decode()
assert len(data)==14
start=s.index('function newspaperArt()');end=s.index('function newspaperCover()',start)
s=s[:start]+'const GAZETTE_ART_375='+json.dumps(data,separators=(',',':'))+';\n'+'''function gazetteProp(key,view='0 0 140 104'){return `<svg viewBox="${view}" aria-hidden="true"><image href="${GAZETTE_ART_375[key]}" x="5" y="3" width="130" height="98" preserveAspectRatio="xMidYMid meet"/></svg>`;}
function newspaperArt(){return gazetteProp('newspaper');}
'''+s[end:]
start=s.index('function paperCardArt(');end=s.index('function paperColorLabel(',start)
s=s[:start]+'''function paperCardArt(theme,card){
 const uri=GAZETTE_ART_375[theme.id+'-'+card.color],sym=carillonSymbol(card.symbol,116,22,.80);
 return `<svg viewBox="0 0 140 104" aria-hidden="true"><image href="${uri}" x="5" y="8" width="112" height="92" preserveAspectRatio="xMidYMid meet"/><rect x="99" y="4" width="34" height="36" rx="3" fill="#f3e8ce" stroke="#887454"/>${sym}</svg>`;
}
'''+s[end:]
# Use the actual source and facts; use a single physical icon for unopened notes.
old=re.search(r"'<svg viewBox=\"0 0 120 80\" aria-hidden=\"true\"><rect x=\"24\".*?</svg>'",s)
assert old
s=s[:old.start()]+"gazetteProp('clipping')"+s[old.end():]
s=s.replace("seen?sequenceClueArt(g,c):sequenceIcon()","seen?sequenceClueArt(g,c):gazetteProp('clipping')")
s=s.replace("if(g.theme.id==='visitors')return portrait({name:card.label});","if(g.theme.id==='visitors')return portrait({name:card.label});") # no change to identity
# Reuse existing Blender objects/buildings in the five order cards, as supplied by prior release.
s=s.replace('function newspaperHeader(){','let gazetteDatesOpen=false;\nfunction newspaperHeader(){')
s=s.replace('<div class="gazette-top"><small>EDICIÓN LOCAL</small><span>${esc(dateLabel(paperDate))}</span></div><h1>La Gaceta</h1><p>DE BRAMBLEWICK · MISTERIOS COTIDIANOS</p><div class="gazette-date">','<div class="gazette-top"><small>BRAMBLEWICK · EDICIÓN LOCAL</small></div><h1>La Gaceta</h1><button class="gazette-calendar" data-action="paper-calendar" aria-expanded="${gazetteDatesOpen}"><span>${esc(dateLabel(paperDate))}</span><b>${gazetteDatesOpen?\'−\':\'Cambiar fecha ▾\'}</b></button>${gazetteDatesOpen?`<div class="gazette-date">')
s=s.replace('>›</button></div><div class="gazette-progress"><span>${solvedCount}', '>›</button></div>`:\'\'}<div class="gazette-progress"><span>${solvedCount}',1)
s=s.replace('</button></nav><button class="gazette-collection" data-route="collection">Ver mi colección de ediciones ›</button>`;', '</button></nav>`;')
s=s.replace("paperMode==='sequence'?newspaperSequence():newspaperObjects()}</section>","paperMode==='sequence'?newspaperSequence():newspaperObjects()}<button class=\"gazette-collection\" data-route=\"collection\">Ver mi colección de ediciones ›</button></section>")
s=s.replace("else if(a==='paper-mode'){paperMode=btn.dataset.id==='sequence'?'sequence':'objects';sequenceSelected=null;renderNewspaper();}","else if(a==='paper-calendar'){gazetteDatesOpen=!gazetteDatesOpen;renderNewspaper();view.querySelector('[data-action=paper-calendar]')?.focus({preventScroll:true});}\n  else if(a==='paper-mode'){paperMode=btn.dataset.id==='sequence'?'sequence':'objects';sequenceSelected=null;renderNewspaper();view.querySelector('[data-action=paper-mode][data-id='+paperMode+']')?.focus({preventScroll:true});}")
# Restore focus for repeat interactions. Opened notes are disabled, move to next unopened or candidate/slot.
s=s.replace("effect('paper');renderNewspaper();}}\n  else if(a==='sequence-swap')","effect('paper');renderNewspaper();(view.querySelector('[data-action=sequence-clue]:not(:disabled)')||view.querySelector('[data-action=sequence-swap]'))?.focus({preventScroll:true});}}\n  else if(a==='sequence-swap')")
s=s.replace("sequenceSelected=null;renderNewspaper();}}\n  else if(a==='sequence-reset')","sequenceSelected=null;renderNewspaper();}view.querySelector('[data-action=sequence-swap][data-slot=\"'+slot+'\"]')?.focus({preventScroll:true});}\n  else if(a==='sequence-reset')")
s=s.replace("effect('paper');renderNewspaper();}}\n  else if(a==='paper-card')","effect('paper');renderNewspaper();(view.querySelector('[data-action=paper-clue]:not(:disabled)')||view.querySelector('[data-action=paper-card]:not(:disabled)'))?.focus({preventScroll:true});}}\n  else if(a==='paper-card')")
s=s.replace("effect('note');renderNewspaper();}}\n  else if(a==='paper-exclude')","effect('note');renderNewspaper();view.querySelector('[data-action=paper-card][data-id=\"'+btn.dataset.id+'\"]')?.focus({preventScroll:true});}}\n  else if(a==='paper-exclude')")
s=s.replace("persist();renderNewspaper();}}\n  else if(a==='paper-submit')","persist();renderNewspaper();view.querySelector('[data-action=paper-exclude][data-id=\"'+btn.dataset.id+'\"]')?.focus({preventScroll:true});}}\n  else if(a==='paper-submit')")
p.write_text(s)
