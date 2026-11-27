import {createServer} from 'node:http';
import {Readable} from 'node:stream';
import app from './dist/server/index.js';

const port = Number(process.env.PORT ?? 8787);
const server = createServer(async (incoming, outgoing) => {
  try {
    const origin = 'http://127.0.0.1:' + port;
    if (incoming.headers.host !== '127.0.0.1:' + port || (incoming.method === 'POST' && incoming.headers.origin !== origin)) {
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
server.listen(port, '127.0.0.1', () => console.log('Abra http://127.0.0.1:' + port + ' no navegador.'));
