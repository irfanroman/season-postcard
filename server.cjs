const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const port = 4173;
const origin = 'http://127.0.0.1:' + port;
const dataFile = path.join(__dirname, 'saved-music.json');
const seasons = ['summer', 'autumn', 'spring', 'winter'];
const assets = {
  '/': ['index.html', 'text/html'],
  '/index.html': ['index.html', 'text/html'],
  '/script.js': ['script.js', 'text/javascript'],
  '/lakeside.js': ['lakeside.js', 'text/javascript'],
  '/wind.js': ['wind.js', 'text/javascript'],
  '/style.css': ['style.css', 'text/css']
};

function readChoices() {
  try {
    return JSON.parse(fs.readFileSync(dataFile, 'utf8'));
  } catch (error) {
    if (error.code === 'ENOENT') return {};
    throw error;
  }
}

function reply(response, status, value) {
  response.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
  response.end(JSON.stringify(value));
}

const server = http.createServer(async (request, response) => {
  if (request.headers.host !== '127.0.0.1:' + port) {
    reply(response, 403, { error: 'Use ' + origin });
    return;
  }
  const pathname = new URL(request.url, origin).pathname;
  try {
    if (pathname === '/api/music') {
      if (request.method === 'GET') {
        reply(response, 200, readChoices());
        return;
      }
      if (request.method !== 'PATCH' || request.headers.origin !== origin ||
          request.headers['content-type'] !== 'application/json') {
        reply(response, 403, { error: 'Request not permitted' });
        return;
      }
      let body = '';
      for await (const chunk of request) {
        body += chunk;
        if (body.length > 1024) {
          reply(response, 413, { error: 'Request too large' });
          return;
        }
      }
      let change;
      try { change = JSON.parse(body); } catch {
        reply(response, 400, { error: 'Invalid JSON' });
        return;
      }
      if (!seasons.includes(change?.season) ||
          !(change.track === null || typeof change.track === 'string' && /^[a-zA-Z0-9]{22}$/.test(change.track))) {
        reply(response, 400, { error: 'Invalid season or track' });
        return;
      }
      // Read, merge and atomically replace synchronously to avoid lost updates
      // when two browser sessions save different seasons at the same time.
      const choices = readChoices();
      if (change.track === null) delete choices[change.season];
      else choices[change.season] = change.track;
      fs.writeFileSync(dataFile + '.tmp', JSON.stringify(choices, null, 2));
      fs.renameSync(dataFile + '.tmp', dataFile);
      reply(response, 200, choices);
      return;
    }
    const asset = assets[pathname];
    if (!asset || request.method !== 'GET') {
      reply(response, 404, { error: 'Not found' });
      return;
    }
    response.writeHead(200, { 'Content-Type': asset[1] + '; charset=utf-8', 'Cache-Control': 'no-store' });
    response.end(fs.readFileSync(path.join(__dirname, asset[0])));
  } catch (error) {
    console.error(error.message);
    if (!response.headersSent) reply(response, 500, { error: 'Cannot read or save music' });
    else response.end();
  }
});
server.listen(port, '127.0.0.1', () => console.log('Seasonal Postcard: ' + origin));
server.on('error', error => {
  console.error(error.message);
  process.exitCode = 1;
});
