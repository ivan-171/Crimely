import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
const css=readFileSync('styles.css','utf8'),html=readFileSync('index.html','utf8'),nav=html.slice(html.indexOf('<nav class="bottom-nav"'),html.indexOf('</nav>'));
const keys=['home','case','village','archive','office','stats'];
const images=[...css.matchAll(/\.bottom-nav button\[data-route="([^"]+)"\]>span\{background-image:url\(data:image\/webp;base64,([^)]*)\)\}/g)];
assert.equal(images.length,6);assert.deepEqual(images.map(x=>x[1]).sort(),keys.slice().sort());
assert.equal(new Set(images.map(x=>x[2])).size,6);
for(const [_,key,bytes] of images){assert.equal(Buffer.from(bytes,'base64').subarray(8,12).toString(),'WEBP');assert(nav.includes('data-route="'+key+'"'));}
assert(css.includes('forced-colors:active'));assert(css.includes('min-height:44px'));assert(nav.includes('aria-label="Navegación principal"'));
console.log('PASS six original icon assets, preserved accessible navigation routes and forced-color fallback');
