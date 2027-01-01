from pathlib import Path
from PIL import Image
import base64,io,json
p=Path('candidate-358')
assets={}
for f in sorted(Path('assets-358').glob('*.png')):
 im=Image.open(f).convert('RGBA');bbox=im.getbbox();assert bbox and bbox[0]>0 and bbox[1]>0 and bbox[2]<im.width and bbox[3]<im.height,f.name
 im=im.crop(bbox);im.thumbnail((214,214),Image.Resampling.LANCZOS)
 canvas=Image.new('RGBA',(240,240));canvas.alpha_composite(im,((240-im.width)//2,(240-im.height)//2));buf=io.BytesIO();canvas.save(buf,format='WEBP',quality=84,method=6);assets[f.stem]='data:image/webp;base64,'+base64.b64encode(buf.getvalue()).decode()
assert len(assets)==10
g=p/'game.js';s=g.read_text();i=s.index('function discoveryArt(');j=s.index('function discoveryCover()',i)
replacement="""function discoveryArt(d,active=false){
 const kind=d.art,src=DISCOVERY_MODELS_358[kind];if(!src)return '';
 const effect=active?({tea:'<g class="discovery-effect steam-effect" fill="none" stroke="#fff1cd" stroke-width="2.5" stroke-linecap="round"><path d="M37 24q-8-7 0-13m14 13q8-10 0-16"/></g>',plant:'<g class="discovery-effect water-effect" stroke="#699da4" stroke-width="3" stroke-linecap="round"><path d="M30 43l-4 8m16-13-4 8m32-5-4 8"/></g>',letters:'<g class="discovery-effect sort-effect"><rect x="54" y="21" width="21" height="13" fill="#f6e8c5" stroke="#91764e"/><path d="M54 21l10 8 11-8" stroke="#91764e" fill="none"/></g>'})[kind]||'':'';
 return `<svg class="discovery-art discovery-3d ${active?'acted':''}" viewBox="0 0 100 100" aria-hidden="true"><image class="${kind==='bell'?'station-bell':''}" href="${src}" width="100" height="100"/>${effect}</svg>`;
}
const DISCOVERY_MODELS_358="""+json.dumps(assets,separators=(',',':'))+";\n"
s=s[:i]+replacement+s[j:];g.write_text(s)
for n in ['engine.js','index.html','sw.js','package.json']:
 f=p/n;s=f.read_text().replace('3.5.7','3.5.8').replace('?v=357','?v=358');f.write_text(s)
f=p/'styles.css';s=f.read_text();s+="\n/* 3.5.8: tactile miniature props and quieter integrated labels */\n.village-object .discovery-3d{filter:drop-shadow(0 2px 2px #30261588);max-height:58px;width:86%}\n.discovery-art.acted .station-bell{transform-box:view-box}\n.village-object span{background:#453726eF;color:#fff4da;border-color:#d6bf94;padding:2px 4px}\n.village-object.collected span{background:#e2d5b6;color:#423628}\n";f.write_text(s)
