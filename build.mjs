// Une todo en un solo archivo: index.html
import { readFileSync as r, writeFileSync } from 'fs';
const d = new URL('.', import.meta.url).pathname;
const h = r(d + 'src/index.html', 'utf8').replace('../lib/baloo.woff2', 'data:font/woff2;base64,' + r(d + 'lib/baloo.woff2').toString('base64')).replace(/<script src="([^"]+)"><\/script>/g, (_, p) => '<script>' + r(d + 'src/' + p, 'utf8').replace(/<\/script/gi, '<\\/script') + '</script>');
writeFileSync(d + 'index.html', h);
