import {mkdir, readFile, writeFile} from 'node:fs/promises';
await mkdir('dist/server', {recursive: true});
const html = await readFile('index.html', 'utf8');
const worker = await readFile('worker.mjs', 'utf8');
await writeFile('dist/server/index.js', 'const HTML = ' + JSON.stringify(html) + ';\n' + worker);
