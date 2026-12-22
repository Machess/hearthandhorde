import http from "http";
import fs from "fs";
import os from "os";
import qr from "./qr/lib/main.js";
http
  .createServer((req, res) => {
    let path = new URL(req.url, "http://localhost").pathname;
    if (path == "/") path = "/index.html";
    fs.readFile("www" + path, (err, data) => {
      res.writeHead(err ? 404 : 200, {
        "Content-Type":
          {
            html: "text/html",
            js: "text/javascript",
            css: "text/css",
            webmanifest: "application/manifest+json",
            png: "image/png",
            webp: "image/webp",
            woff2: "font/woff2",
          }[path.split(".").pop()] || "text/plain",
      });
      res.end(data);
    });
  })
  .listen(5173, "0.0.0.0", () => {
    console.log("http://localhost:5173");
    let interfaces;
    try {
      interfaces = os.networkInterfaces();
    } catch {
      return;
    }
    for (let a of Object.values(interfaces).flat())
      if (!a.internal && a.family == "IPv4") {
        let url = "http://" + a.address + ":5173";
        console.log(url);
        qr.generate(url, { small: true });
      }
  });
