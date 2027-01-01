"""Pack inspected panorama variants; preserve responsive SVG semantics and day/night transition."""
from pathlib import Path
from PIL import Image
import io,base64,json
p=Path('candidate-359')
assets={};source={'day':'assets-359c/town-day.png','night':'assets-359c/town-night.png','festival':'assets-359d/town-festival.png'}
for k,n in source.items():
 im=Image.open(n).convert('RGB');assert im.size==(1200,435);buf=io.BytesIO();im.save(buf,format='WEBP',quality=84,method=6);assets[k]='data:image/webp;base64,'+base64.b64encode(buf.getvalue()).decode();print(k,len(buf.getvalue()))
assert len(set(assets.values()))==3
g=p/'game.js';s=g.read_text();i=s.index('function townArt()');j=s.index('const RESIDENT_3D_352=',i)
s=s[:i]+'''const PANORAMA_359='''+json.dumps(assets,separators=(',',':'))+''';
function townArt(){
 return `<svg class="town-art town-panorama" viewBox="0 0 1200 435" role="img" aria-label="Miniatura tridimensional de las calles de Bramblewick, con luz según la hora local"><image class="panorama-day" href="${PANORAMA_359.day}" width="1200" height="435"/><image class="panorama-night" href="${PANORAMA_359.night}" width="1200" height="435"/></svg>`;
}
'''+s[j:]
i=s.index('function festivalArt()');j=s.index('function festivalCardArt',i)
s=s[:i]+'''function festivalArt(){
 return `<svg class="festival-art festival-panorama" viewBox="0 0 1200 435" role="img" aria-label="Miniatura de la feria de invierno, con puestos y faroles iluminados"><image href="${PANORAMA_359.festival}" width="1200" height="435"/></svg>`;
}
'''+s[j:];g.write_text(s)
f=p/'styles.css';s=f.read_text();s+='''
/* 3.5.9: one editorial composition, miniature night/day streets, one contextual primary action. */
.town-panorama .panorama-night{display:none}
:root[data-day-phase=night] .town-panorama .panorama-night{display:inline}
:root[data-day-phase=night] .town-panorama .panorama-day{display:none}
:root[data-day-phase=night] .town-panorama{filter:none}
.agency-hero .town-panorama{max-height:none;min-height:0;background:#cbd2c8}
.agency-hero .hero-copy .btn-row{gap:10px}
.agency-hero .hero-copy .btn.secondary{min-height:44px}
.agency-hero .hero-copy .btn.agency-primary{width:auto;min-width:132px}
@media(min-width:700px){.hero.agency-hero{grid-template-columns:1fr}.agency-hero .town-panorama{height:auto;max-height:260px;object-fit:contain}.agency-hero .hero-copy{display:grid;grid-template-columns:1fr auto;column-gap:20px;align-items:center}.agency-hero .hero-copy .eyebrow,.agency-hero .hero-copy h1,.agency-hero .hero-copy p{grid-column:1}.agency-hero .hero-copy .btn-row{grid-column:2;grid-row:1/4;align-self:center;white-space:nowrap}.agency-hero .hero-copy h1{font-size:clamp(24px,3vw,34px)}}
@media(max-width:620px){.agency-hero .town-panorama{height:auto;aspect-ratio:1200/435;max-height:126px}.agency-hero .hero-copy{padding:9px 3px}.agency-hero .hero-copy h1{font-size:clamp(21px,5.9vw,28px)}.agency-hero .hero-copy p{margin:5px 0}.agency-hero .hero-copy .btn-row{margin-top:5px}}
''';f.write_text(s)
