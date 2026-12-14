import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';

const routes = new Map([
  ['/', ['index.html', 'text/html; charset=utf-8']],
  ['/privacy', ['privacy.html', 'text/html; charset=utf-8']],
  ['/terms', ['terms.html', 'text/html; charset=utf-8']],
  ['/support', ['support.html', 'text/html; charset=utf-8']],
  ['/assets/site.css', ['assets/site.css', 'text/css; charset=utf-8']],
  ['/assets/queueup-logo.png', ['assets/queueup-logo.png', 'image/png']],
  ['/assets/app-current-round.webp', ['assets/app-current-round.webp', 'image/webp']],
  ['/assets/app-round-results.webp', ['assets/app-round-results.webp', 'image/webp']],
  ['/assets/app-season-recap.webp', ['assets/app-season-recap.webp', 'image/webp']],
  ['/assets/app-store-badge.svg', ['assets/app-store-badge.svg', 'image/svg+xml']],
  ['/assets/google-play-badge.png', ['assets/google-play-badge.png', 'image/png']],
]);

const host = process.env.HOST ?? '127.0.0.1';
const port = Number(process.env.PORT ?? 3000);

createServer(async (request, response) => {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }

  const pathname = request.url.split('?')[0].replace(/\/$/, '') || '/';
  const route = routes.get(pathname);

  if (!route) {
    response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Page not found');
    return;
  }

  const [file, type] = route;
  try {
    const body = await readFile(new URL(`./public/${file}`, import.meta.url));
    response.writeHead(200, {
      'Content-Type': type,
      'Content-Length': body.byteLength,
      'X-Content-Type-Options': 'nosniff',
    });
    response.end(request.method === 'HEAD' ? undefined : body);
  } catch (error) {
    console.error(error);
    response.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Unable to load page');
  }
}).listen(port, host, () => {
  console.log(`QueueUp landing page listening on http://${host}:${port}`);
});
