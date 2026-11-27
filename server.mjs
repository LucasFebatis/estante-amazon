import {createServer} from 'node:http';
import {Readable} from 'node:stream';
import app from './dist/server/index.js';

const port = Number(process.env.PORT ?? 8787);
const host = process.env.APP_HOST ?? '127.0.0.1';
const origin = new URL(process.env.APP_ORIGIN ?? ('http://127.0.0.1:' + port)).origin;
const server = createServer(async (incoming, outgoing) => {
  try {
    if (incoming.method === 'POST' && incoming.headers.origin !== origin) {
      outgoing.writeHead(403).end();
      return;
    }
    const method = incoming.method;
    const options = {method, headers: incoming.headers};
    if (method !== 'GET' && method !== 'HEAD') {
      options.body = Readable.toWeb(incoming);
      options.duplex = 'half';
    }
    const response = await app.fetch(new Request(origin + incoming.url, options));
    outgoing.writeHead(response.status, Object.fromEntries(response.headers));
    outgoing.end(Buffer.from(await response.arrayBuffer()));
  } catch {
    outgoing.writeHead(500).end('Erro no servidor local.');
  }
});
server.listen(port, host, () => console.log('Servidor ouvindo em ' + host + ':' + port + ' · ' + origin));
