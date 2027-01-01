from pathlib import Path
from PIL import Image
import base64,json
p=Path('candidate-376/game.js');s=p.read_text();data=[]
for i in range(5):
 im=Image.open(Path('assets-376')/(str(i)+'.png')).convert('RGBA');im.thumbnail((300,230));dst=Path('assets-376')/(str(i)+'.webp');im.save(dst,'WEBP',quality=90,method=6);data.append('data:image/webp;base64,'+base64.b64encode(dst.read_bytes()).decode())
i=s.index('function archiveVolumeArt(');j=s.index('function collectionCover(',i)
s=s[:i]+'const ARCHIVE_ART_376='+json.dumps(data,separators=(',',':'))+';\n'+'''function archiveVolumeArt(volumes){const n=Math.max(0,Math.min(4,Math.trunc(Number(volumes)||0)));return `<svg viewBox="0 0 120 100" aria-hidden="true"><image href="${ARCHIVE_ART_376[n]}" width="120" height="100" preserveAspectRatio="xMidYMid meet"/></svg>`;}
function officeArchiveArt(){const s=collectionSummary(save);return `<g transform="translate(568 10)"><image href="${ARCHIVE_ART_376[s.volumes]}" width="66" height="88" preserveAspectRatio="xMidYMid meet"/></g>`;}
function collectionToday(save,today){const o=newspaperState(save,today),q=sequenceState(save,today);const p=generateNewspaper(today),r=generateSequence(today);return `<section class="collection-today" aria-label="Edición de hoy"><h2>Edición de hoy <small>${Number(o.solved)+Number(q.solved)}/2 resueltos</small></h2><button data-action="collection-edition" data-date="${today}" data-mode="objects"><span>${newspaperArt()}</span><div><strong>${esc(p.theme.title)}</strong><small>${o.solved?'✓ Resuelto · revisar':'Objetos · '+o.seen.length+'/3 recortes'}</small></div><b>›</b></button><button data-action="collection-edition" data-date="${today}" data-mode="sequence"><span>${sequenceIcon()}</span><div><strong>${esc(r.theme.title)}</strong><small>${q.solved?'✓ Resuelto · revisar':'Secuencia · '+q.seen.length+'/'+r.clues.length+' notas'}</small></div><b>›</b></button></section>`;}
'''+s[j:]
s=s.replace('<h1>El archivador de Bramblewick</h1><p>Lo que resuelves se queda en el despacho. No hay rachas ni prisa.</p>','<h1>Mi archivador</h1><p>${s.volumes}/4 volúmenes · ${s.days} ${s.days===1?\'edición guardada\':\'ediciones guardadas\'}</p>')
s=s.replace('</div></section><section class="collection-progress"><div class="collection-stats">','</div></section>${collectionToday(save,today)}<section class="collection-progress"><div class="collection-stats">',1)
s=s.replace("archiveVolumeArt(s.days>=n?i+1:0)","archiveVolumeArt(i+1)").replace("s.days>=n?'Volumen en el despacho':'Ediciones con solución'","s.days>=n?'Desbloqueado':'Ediciones'")
s=s.replace("collectionPage=0;renderCollection();}\n  else if(a==='collection-page')","collectionPage=0;renderCollection();view.querySelector('[data-action=collection-filter][data-id='+collectionFilter+']')?.focus({preventScroll:true});}\n  else if(a==='collection-page')")
p.write_text(s)
