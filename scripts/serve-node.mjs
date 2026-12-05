import {createServer} from 'node:http';
import worker from '../dist/server/index.js';

const port = Number(process.env.PORT ?? 3000);

function requestURL(request) {
  const host = request.headers.host ?? '';
  if (!/^[a-z\d.-]+(?::\d{1,5})?$/i.test(host)) return null;

  const path = request.url ?? '/';
  if (!path.startsWith('/')) return null;

  // The hosting proxy terminates TLS and forwards the original protocol.
  const protocol = request.headers['x-forwarded-proto'] === 'http' ? 'http' : 'https';
  return new URL(`${protocol}://${host}${path}`);
}

const server = createServer(async (incoming, outgoing) => {
  try {
    const url = requestURL(incoming);
    if (!url) {
      outgoing.writeHead(400).end();
      return;
    }

    const method = incoming.method ?? 'GET';
    // Node's Fetch Request constructor rejects some method names. The homepage
    // handles all unsupported methods identically.
    const workerMethod = method === 'GET' || method === 'HEAD' ? method : 'POST';
    const request = new Request(url, {method: workerMethod, headers: incoming.headers});
    const response = await worker.fetch(request, process.env);
    const body = response.body ? Buffer.from(await response.arrayBuffer()) : undefined;
    outgoing.writeHead(response.status, Object.fromEntries(response.headers)).end(body);
  } catch (error) {
    console.error('NEUYI request failed', error);
    if (outgoing.headersSent) {
      outgoing.destroy();
      return;
    }
    outgoing.writeHead(500, {'Cache-Control': 'no-store'}).end();
  }
});

server.listen(port, '0.0.0.0', () => console.log(`NEUYI homepage listening on port ${port}`));
