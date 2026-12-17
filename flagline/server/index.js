'use strict';

const http = require('node:http');
const {createInterface} = require('node:readline');

function connection(value) {
  const {url, headers} = JSON.parse(value);
  const match = typeof url === 'string' && /^http:\/\/127\.0\.0\.1:([1-9]\d{3,4})\/mcp$/.exec(url);
  const token = headers?.Authorization;
  if (!match || +match[1] < 1024 || +match[1] > 65535 ||
      typeof token !== 'string' || !/^Bearer [\w-]{43}$/.test(token)) {
    throw Error('Invalid local connection');
  }
  return {port: +match[1], token};
}

function forward(session, request) {
  const body = Buffer.from(JSON.stringify(request));
  if (body.length > 16384) throw Error('Request too large');
  const headers = {
    Authorization: session.token,
    'Content-Type': 'application/json',
    'Content-Length': body.length,
  };
  const version = request.params?._meta?.['io.modelcontextprotocol/protocolVersion'];
  if (version) {
    headers['MCP-Protocol-Version'] = version;
    headers['MCP-Method'] = request.method;
    if (request.method === 'tools/call') headers['MCP-Name'] = request.params.name;
  }
  // Pin the destination. Never follow redirects, forward arbitrary headers or retry writes.
  return new Promise((resolve, reject) => {
    const req = http.request({
      hostname: '127.0.0.1', port: session.port, path: '/mcp', method: 'POST',
      headers, agent: false, signal: AbortSignal.timeout(30000),
    }, async res => {
      try {
        if (res.statusCode === 202 && request.id === undefined) {
          res.resume();
          return resolve();
        }
        if (res.statusCode !== 200) throw Error('Request refused');
        const chunks = [];
        let size = 0;
        for await (const chunk of res) {
          if ((size += chunk.length) > 65536) throw Error('Response too large');
          chunks.push(chunk);
        }
        const reply = JSON.parse(Buffer.concat(chunks).toString());
        if (reply.jsonrpc !== '2.0' || reply.id !== request.id) throw Error('Invalid response');
        resolve(reply);
      } catch (error) {
        res.destroy();
        reject(error);
      }
    });
    req.on('error', reject);
    req.end(body);
  });
}

async function serve() {
  const session = connection(process.env.FLAGLINE_SESSION);
  delete process.env.FLAGLINE_SESSION;
  for await (const line of createInterface({input: process.stdin, crlfDelay: Infinity})) {
    if (!line.trim()) continue;
    let request;
    try {
      request = JSON.parse(line);
      if (request?.jsonrpc !== '2.0' || typeof request.method !== 'string') throw Error();
      const reply = await forward(session, request);
      if (reply && request.id !== undefined) process.stdout.write(JSON.stringify(reply) + '\n');
    } catch {
      if (request && request.id === undefined) continue;
      process.stdout.write(JSON.stringify({jsonrpc:'2.0', id:request?.id ?? null,
        error:{code:-32000,message:'Check the current session in Flagline. Verify any queued action before trying again.'}}) + '\n');
    }
  }
}
if (require.main === module) serve().catch(() => {
  console.error('Start AI control in Flagline and configure a fresh private connection.');
  process.exitCode = 1;
});
module.exports = {connection, forward};
