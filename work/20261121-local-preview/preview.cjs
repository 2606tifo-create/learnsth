"use strict";
const fs = require("node:fs");
const path = require("node:path");
const http = require("node:http");
const assert = require("node:assert/strict");
const root = path.resolve(__dirname, "../..");
const { loadTool } = require("../v30/build-dependencies.cjs");
const mime = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".png": "image/png", ".wasm": "application/wasm", ".webmanifest": "application/manifest+json", ".txt": "text/plain; charset=utf-8", ".xml": "application/xml", ".traineddata": "application/octet-stream" };
const csp = "default-src 'self'; connect-src 'self'; script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' blob:; worker-src 'self' blob:; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; frame-src 'none'; object-src 'none'; form-action 'none'; base-uri 'none'";
function makeHandler(archive, fixture = null) {
  const policy = fixture ? csp.replace("connect-src 'self';", "connect-src 'self' http://127.0.0.1:60880 http://127.0.0.1:60881;") : csp;
  return async (request, response) => {
    if (fixture ? request.headers.host !== "localhost:60733" : !/^(?:127\.0\.0\.1|localhost):[0-9]+$/i.test(request.headers.host || "")) return response.writeHead(403).end();
    if (!["GET", "HEAD"].includes(request.method)) return response.writeHead(405, { Allow: "GET, HEAD" }).end();
    const raw = request.url.split("?")[0];
    if (!/^\/[a-zA-Z0-9_.\/-]*$/.test(raw) || raw.split("/").some(part => part === "." || part === "..")) return response.writeHead(404).end();
    const name = raw === "/" ? "index.html" : raw.slice(1);
    const entry = archive.file(name);
    if (!entry || name === "_headers" || (fixture && name === "sw.js")) return response.writeHead(404).end();
    try {
      let bytes = await entry.async("nodebuffer");
      if (name.endsWith(".html")) {
        const html = bytes.toString("utf8"), config = /(<script id="firebasePublicConfig" type="application\/json">)[\s\S]*?(<\/script>)/g;
        if ([...html.matchAll(config)].length !== 1) throw Error("Firebase test isolation cannot be established");
        let isolated = html.replace(config, "$1{}$2");
        if (fixture && name === "index.html") {
          const code = /(<script id="firebaseSdkSource" type="text\/plain">)[\s\S]*?(<\/script>)/g;
          if ([...isolated.matchAll(code)].length !== 1) throw Error("Firebase SDK seam changed");
          isolated = html.replace(config, (_, opening, closing) => opening + fixture.config + closing)
            .replace(code, (_, opening, closing) => opening + fixture.bundle + closing);
        }
        bytes = Buffer.from(isolated);
      }
      response.writeHead(200, { "Content-Type": mime[path.extname(name)] || "application/octet-stream",
        "Content-Length": bytes.length, "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff",
        "Content-Security-Policy": policy });
      response.end(request.method === "HEAD" ? undefined : bytes);
    } catch (_) { response.writeHead(500).end(); }
  };
}
async function main() {
  const mode = process.argv[2];
  const firebase = mode === "--firebase" || mode === "--check-firebase";
  const check = mode === "--check" || mode === "--check-firebase", probe = mode === "--probe";
  const port = firebase ? 60733 : probe ? 0 : Number(mode || 60731);
  if (!check && !probe && (!Number.isInteger(port) || port < 1024 || port > 65535)) throw Error("Port zwischen 1024 und 65535 wählen.");
  const zip = await loadTool("jszip").loadAsync(fs.readFileSync(path.join(root, "outputs/learnsth-v3.0.zip")), { checkCRC32: true });
  let fixture = null;
  if (firebase) {
    const { adapterSource, config, authPort, firestorePort, probeEmulator } = require("./check-firebase-emulator.cjs");
    if (!check) {
      await probeEmulator(authPort, "/emulator/v1/projects/" + config.projectId + "/config");
      await probeEmulator(firestorePort, "/");
    }
    const bundle = loadTool("esbuild").buildSync({
      stdin: { contents: adapterSource({ browser: true }), resolveDir: root, sourcefile: "firebase-local-fixture.js" },
      bundle: true, minify: true, format: "iife", globalName: "LearnFirebaseSdk",
      target: "es2020", write: false, legalComments: "none"
    }).outputFiles[0].text.replace(/<\/script/gi, "<\\/script");
    fixture = { config: JSON.stringify(config), bundle };
  }
  const handler = makeHandler(zip, fixture);
  if (check) {
    async function request(url, method = "GET", host = fixture ? "localhost:60733" : "127.0.0.1:60731") {
      const result = {};
      await handler({ url, method, headers: { host } }, {
        writeHead(status, headers) { Object.assign(result, {status, headers}); return this; },
        end(body) { result.body = body; }
      });
      return result;
    }
    if (fixture) {
      const { authPort, firestorePort, probeEmulator } = require("./check-firebase-emulator.cjs");
      await assert.rejects(
        probeEmulator(authPort, "/config", async () => { throw Error("connection refused"); }),
        /Authentication-Emulator .*60881.*nicht erreichbar/
      );
      await assert.rejects(
        probeEmulator(firestorePort, "/", async () => ({ ok: false, status: 503 })),
        /Firestore-Emulator .*60880.*HTTP 503/
      );
      const app = await request("/");
      assert.equal(app.status, 200);
      assert.match(app.body.toString("utf8"), /"projectId":"demo-learnsth-local"/);
      assert.match(app.body.toString("utf8"), /Local fixture origin required/);
      assert.match(app.headers["Content-Security-Policy"], /connect-src 'self' http:\/\/127\.0\.0\.1:60880 http:\/\/127\.0\.0\.1:60881;/);
      assert.equal((await request("/sw.js")).status, 404);
      assert.equal((await request("/", "GET", "127.0.0.1:60733")).status, 403);
      assert.match((await request("/learnsth-offline.html")).body.toString("utf8"), /"firebasePublicConfig" type="application\/json">\{\}/);
      console.log("PASS isolierte Browser-Vorschau: Demo-Konfiguration, lokales SDK, CSP und kein Service Worker.");
      return;
    }
    for (const [route, type] of [["/", "text/html"], ["/sw.js?build=test", "text/javascript"], ["/manifest.webmanifest", "application/manifest+json"], ["/ocr/lang/deu.traineddata", "application/octet-stream"]]) {
      const res = await request(route);
      assert.equal(res.status, 200, route);
      assert.ok(res.body.length, route);
      assert.match(res.headers["Content-Security-Policy"], /connect-src 'self';/);
      assert.ok(res.headers["Content-Type"].startsWith(type), route);
    }
    const androidHome = await request("/", "GET", "localhost:60731");
    assert.equal(androidHome.status, 200, "Android Chrome forwards a localhost Host header");
    assert.match(androidHome.body.toString("utf8"), /id="firebasePublicConfig" type="application\/json">\{\}<\/script>/);
    assert.equal((await request("/manifest.webmanifest", "GET", "localhost:60731")).status, 200);
    assert.equal((await request("/sw.js", "GET", "localhost:60731")).status, 200);
    assert.equal((await request("/", "GET", "localhost.example:60731")).status, 403);
    assert.equal((await request("/", "HEAD")).body, undefined);
    for (const route of ["/", "/learnsth-offline.html"])
      assert.match((await request(route)).body.toString("utf8"), /id="firebasePublicConfig" type="application\/json">\{\}<\/script>/);
    assert.equal((await request("/", "POST")).status, 405);
    assert.equal((await request("/", "GET", "other.test:60731")).status, 403);
    for (const name of ["/_headers", "/../AGENTS.md", "/%2e%2e/AGENTS.md", "/learnsth-quellprojekt.zip"])
      assert.equal((await request(name)).status, 404, name);
    console.log("PASS ZIP, Ressourcen, MIME, Lesemodus und lokale Schutzheader (Handler-Test ohne Socket).");
    return;
  }
  const server = http.createServer(handler);
  server.once("error", error => { console.error(error.code || error.message); process.exitCode = 1; });
  server.listen(port, "127.0.0.1", async () => {
    const address = (fixture ? "http://localhost:" : "http://127.0.0.1:") + server.address().port;
    if (!probe) return console.log("learnsth lokal: " + address + "/ (Strg+C beendet den Server)");
    try {
      // Use an explicit Host header as sent through Chrome's Android USB forwarding.
      const probePort = server.address().port;
      const request = (hostname, route) => new Promise((resolve, reject) => {
        http.get({ hostname: "127.0.0.1", port: probePort, path: route,
          headers: { Host: hostname + ":" + probePort }, signal: AbortSignal.timeout(3000) }, response => {
          let bytes = 0;
          response.on("data", chunk => { bytes += chunk.length; });
          response.once("end", () => resolve({ status: response.statusCode, bytes }));
          response.once("error", reject);
        }).once("error", reject);
      });
      for (const hostname of ["127.0.0.1", "localhost"]) {
        for (const route of ["/", "/manifest.webmanifest", "/sw.js?build=probe"]) {
          const response = await request(hostname, route);
          assert.equal(response.status, 200, hostname + ":" + probePort + route);
          assert.ok(response.bytes > 0, route);
        }
      }
      assert.equal((await request("localhost.example", "/")).status, 403);
      console.log("PASS Lokales HTTP liefert Startseite, Manifest und Worker für 127.0.0.1 und localhost. Fremdhost bleibt gesperrt.");
    } catch (error) {
      console.error("HTTP probe:", error.cause?.code || error.message);
      process.exitCode = 1;
    } finally { server.close(); }
  });
}
main().catch(error => { console.error(error.message); process.exitCode = 1; });
