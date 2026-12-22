import http from "node:http";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import qr from "./qr/lib/main.js";
import QRCode from "./qr/vendor/QRCode/index.js";

const port = 5173;
const root = path.resolve("www");
const types = {
  html: "text/html", js: "text/javascript", css: "text/css",
  webmanifest: "application/manifest+json", png: "image/png",
  webp: "image/webp", woff2: "font/woff2"
};

function addresses() {
  const candidates = [];
  let interfaces;
  try {
    interfaces = os.networkInterfaces();
  } catch {
    return candidates;
  }
  for (const [name, entries] of Object.entries(interfaces)) {
    for (const entry of entries) {
      if (entry.internal || String(entry.family).replace("IPv", "") !== "4") continue;
      const address = entry.address;
      if (!/^(192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(address)) continue;
      const virtual = /vpn|docker|vmware|virtual|vEthernet|wsl|tailscale|bridge|tun\d|vbox/i.test(name);
      const priority = virtual ? 2 : /wi-?fi|wireless|wlan|^wl|^en0$/i.test(name) ? 0 : 1;
      candidates.push({address, name, priority, url: 'http://' + address + ':' + port + '/'});
    }
  }
  return candidates.sort((a,b) => a.priority - b.priority);
}

function phonePage() {
  const cards = addresses().map(({name,url}) => {
    const code = new QRCode(-1, qr.error);
    code.addData(url);
    code.make();
    const rows = code.modules.map(row =>
      '<tr>' + row.map(bit => bit ? '<td class="ink"></td>' : '<td></td>').join('') + '</tr>');
    const label = name.replace(/[^a-z0-9 ._()-]/gi, '');
    return '<article><h2>' + label + '</h2><table aria-label="Scan to play">' +
      rows.join('') + '</table><p>' + url + '</p></article>';
  });
  return `<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1">
  <title>Hearth &amp; Horde · Play on phone</title>
  <style>
  body{background:#251b20;color:#ffedc7;font:18px/1.45 Georgia;text-align:center;margin:30px auto;padding:0 16px;max-width:900px}
  main{display:flex;flex-wrap:wrap;justify-content:center;gap:20px}
  article{border:1px solid #bd8840;background:#422928;border-radius:14px;padding:0 14px}
  table{margin:auto;border-spacing:0;border:40px solid white;background:white}
  td{width:9px;height:9px;padding:0}.ink{background:black}
  a{color:#ffd781}
  </style>
  <h1>Play on your phone</h1>
  <p>Connect both devices to the same home Wi-Fi. Scan the code for your PC’s active Wi-Fi or Ethernet adapter with the iPhone Camera.</p>
  <main>${cards.join('') || 'Connect your computer to your home network and refresh.'}</main>
  <p>Keep this server running. If Safari times out, try the printed address in Safari. Check the PC firewall allows Node.js on your private home network and that both devices can reach each other. Guest Wi-Fi and VPNs can block local connections.</p>
  <a href="/">Play on this computer</a>`;
}

http.createServer((req, res) => {
  const route = new URL(req.url, 'http://localhost').pathname;
  if (route === '/phone') {
    res.writeHead(200, {'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});
    return res.end(phonePage());
  }
  const file = path.resolve(root, route === '/' ? 'index.html' : '.' + route);
  if (!file.startsWith(root + path.sep)) {
    res.writeHead(404);
    return res.end();
  }
  if (route === '/' || route === '/index.html') console.log('Game request from', req.socket.remoteAddress);
  fs.readFile(file, (err, data) => {
    res.writeHead(err ? 404 : 200, {
      'Content-Type': types[path.extname(file).slice(1)] || 'text/plain',
      'Cache-Control':'no-cache'
    });
    res.end(data);
  });
}).listen(port,'0.0.0.0', () => {
  console.log('PC  http://localhost:5173/');
  console.log('Open http://localhost:5173/phone on the PC for large phone QR codes.');
  const primary = addresses()[0];
  if (primary) {
    console.log(primary.name, primary.url);
    qr.generate(primary.url, {small:true});
  }
});
