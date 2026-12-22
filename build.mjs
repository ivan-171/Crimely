import {readFileSync,writeFileSync} from 'node:fs';
const engine=readFileSync('engine.js','utf8').replace(/^export /gm,'');
const game=readFileSync('game.js','utf8').replace(/^import \{[\s\S]*?\} from '\.\/engine\.js';\s*/,'');
writeFileSync('app.js','// Bramblewick bundled build — works via file:// and https://\n'+engine+'\n'+game);
