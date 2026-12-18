import express from 'express';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const require = createRequire(import.meta.url);
const { uvPath } = require('@titaniumnetwork-dev/ultraviolet');
const { epoxyPath } = require('@mercuryworkshop/epoxy-transport');
const { libcurlPath } = require('@mercuryworkshop/libcurl-transport');
const { baremuxPath } = require('@mercuryworkshop/bare-mux/node');
const wisp = require('wisp-server-node');

const pub = join(dirname(fileURLToPath(import.meta.url)), 'public');
const app = express();

app.use(express.static(pub));                 // UI, sw.js, uv/uv.config.js
app.use('/uv/', express.static(uvPath));      // Ultraviolet bundle, handler, client, sw
app.use('/epoxy/', express.static(epoxyPath));
app.use('/libcurl/', express.static(libcurlPath));
app.use('/baremux/', express.static(baremuxPath));

const server = createServer(app);
server.on('upgrade', (req, socket, head) => {
  if (req.url && req.url.startsWith('/wisp')) wisp.routeRequest(req, socket, head);
  else socket.end();
});

const port = Number(process.env.PORT) || 8080;
server.listen(port, '0.0.0.0', () => console.log(`Un1x running on http://localhost:${port}`));
process.on('SIGINT', () => process.exit(0));
process.on('SIGTERM', () => process.exit(0));
