from pathlib import Path
from PIL import Image
import base64,json
p=Path('candidate-377/game.js');s=p.read_text();data={}
for f in sorted(Path('assets-377').glob('*.png')):
 im=Image.open(f).convert('RGBA');im=im.crop(im.getchannel('A').getbbox());im.thumbnail((180,180));dst=f.with_suffix('.webp');im.save(dst,'WEBP',quality=90,method=6);data[f.stem]='data:image/webp;base64,'+base64.b64encode(dst.read_bytes()).decode()
i=s.index('function errandArt(');j=s.index('function errandCount(',i)
legacy=s[i:j].replace('function errandArt(', 'function errandArtLegacy(',1)
s=s[:i]+'const ERRAND_ART_377='+json.dumps(data,separators=(',',':'))+';\n'+legacy+'''function errandArt(e,o){
 if(e.id==='clock'&&o)return clockEvidence(String(o.hour)+':'+String(o.minute).padStart(2,'0')).replace('<svg ','<svg class="errand-art" ');
 if(e.id==='clock')return `<svg class="errand-art" viewBox="0 0 100 100" aria-hidden="true"><image href="${EVIDENCE_ART_355.clockface}" x="8" y="8" width="84" height="84"/><text x="50" y="61" fill="#584734" font-size="32" font-weight="bold" text-anchor="middle" font-family="Georgia">?</text></svg>`;
 if(e.id==='post'&&o)return villageFacade({id:o.id}).replace('<svg ','<svg class="errand-art" ');
 const k=e.id==='post'?'envelopes':o?.color==='#a35a49'?'seed-red':'seed-green';
 const symbol=o&&e.id==='seeds'?carillonSymbol(o.symbol,79,21,.78):'';
 return `<svg class="errand-art" viewBox="0 0 100 100" aria-hidden="true"><image href="${ERRAND_ART_377[k]}" x="2" y="3" width="88" height="94" preserveAspectRatio="xMidYMid meet"/>${symbol?`<rect x="64" y="5" width="30" height="33" rx="3" fill="#f3e8ce" stroke="#887454"/>${symbol}`:''}</svg>`;
}
'''+s[j:]
# New shorter visual statement; preserve narrative and rules, provide unique names for witness actions.
s=s.replace('data-name="${esc(c.name)}">Preguntar</button>','data-name="${esc(c.name)}" aria-label="Preguntar a ${esc(c.name)}">Preguntar</button>')
p.write_text(s)
