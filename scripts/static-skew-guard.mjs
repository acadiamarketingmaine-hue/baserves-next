// Sits in front of the Next standalone server.
// A missing /_next/static file must be a non-cacheable plain 404.
// It must never be the HTML app shell (browsers then refuse the stylesheet,
// and a shared cache can pin that HTML for a year).
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";

const STATIC_ROOT = path.resolve(".next/static");
const listenPort = process.env.PORT || "3000";
const upstreamPort = String(Number(listenPort) + 1);

export function staticFile(urlPath) {
  const raw = (urlPath || "/").split("?")[0];
  if (!raw.startsWith("/_next/static/")) return null;
  let rel = raw.slice("/_next/static/".length);
  try {
    rel = decodeURIComponent(rel);
  } catch {
    return false;
  }
  if (rel.includes("\0") || path.isAbsolute(rel)) return false;
  const file = path.resolve(STATIC_ROOT, rel);
  if (file !== STATIC_ROOT && !file.startsWith(STATIC_ROOT + path.sep)) return false;
  try {
    if (!fs.statSync(file).isFile()) return false;
  } catch {
    return false;
  }
  return file;
}

function plain404(res) {
  res.writeHead(404, {
    "content-type": "text/plain; charset=utf-8",
    "cache-control": "no-store",
    "x-content-type-options": "nosniff",
  });
  res.end("Not found");
}

// ---- stylesheet fallback ---------------------------------------------------
// An HTML document cached from an older release asks for that release's
// content-hashed CSS (e.g. /_next/static/css/8e31ae6dc3a2524d.css). When the
// hash is gone the browser refuses the 404 body as a stylesheet and the page
// renders with NO CSS at all. The archive only carries the previous image, so
// anything older than that still missed. Serving this build's own stylesheet
// at the old URL keeps every stale page styled instead of unstyled.
const CSS_ROOT = path.resolve(".next/static/css");
// The carryover archive is copied in with its original mtimes, so this image's
// own stylesheet is the newest file. Next can emit more than one per build.
const BUILD_WINDOW_MS = 30 * 60 * 1000;

let cssFallback;

export function currentBuildCss() {
  if (cssFallback !== undefined) return cssFallback;
  cssFallback = null;
  try {
    const names = fs.readdirSync(CSS_ROOT).filter((name) => name.endsWith(".css"));
    if (names.length === 0) return null;
    const files = names.map((name) => ({
      name,
      mtime: fs.statSync(path.join(CSS_ROOT, name)).mtimeMs,
    }));
    const newest = Math.max(...files.map((f) => f.mtime));
    const own = files
      .filter((f) => newest - f.mtime <= BUILD_WINDOW_MS)
      .sort((a, b) => a.mtime - b.mtime)
      .map((f) => fs.readFileSync(path.join(CSS_ROOT, f.name), "utf8"))
      .join("\n");
    cssFallback = own.length > 0 ? own : null;
  } catch {
    cssFallback = null;
  }
  return cssFallback;
}

const CSS_PATH = /^\/_next\/static\/css\/[A-Za-z0-9_.-]+\.css$/;

export function isCssRequest(urlPath) {
  const raw = (urlPath || "/").split("?")[0];
  if (!CSS_PATH.test(raw)) return false;
  try {
    return CSS_PATH.test(decodeURIComponent(raw));
  } catch {
    return false;
  }
}

function serveCssFallback(res) {
  const css = currentBuildCss();
  if (!css) return plain404(res);
  res.writeHead(200, {
    "content-type": "text/css; charset=utf-8",
    "cache-control": "public, max-age=0, s-maxage=60",
    "x-content-type-options": "nosniff",
  });
  res.end(css);
}

function listen() {
  const server = http.createServer((req, res) => {
    const found = staticFile(req.url);
    if (found === false) {
      if (isCssRequest(req.url)) return serveCssFallback(res);
      return plain404(res);
    }
    const headers = { ...req.headers };
    const preq = http.request(
      {
        hostname: "127.0.0.1",
        port: upstreamPort,
        path: req.url,
        method: req.method,
        headers,
      },
      (pres) => {
        const out = { ...pres.headers };
        const type = String(out["content-type"] || "");
        if (type.includes("text/html")) {
          // Next's default SWR window is about a year. A shared cache would
          // keep one release's HTML, whose CSS hashes the next image lacks.
          out["cache-control"] = "public, max-age=0, s-maxage=60, stale-while-revalidate=60";
        }
        res.writeHead(pres.statusCode || 502, out);
        pres.pipe(res);
      },
    );
    preq.on("error", () => {
      if (!res.headersSent) {
        res.writeHead(502, { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" });
        res.end("Bad gateway");
      }
    });
    req.pipe(preq);
  });
  server.listen(Number(listenPort), "0.0.0.0");
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname);
if (isMain) {
  const child = spawn(process.execPath, ["server.js"], {
    stdio: "inherit",
    env: { ...process.env, PORT: upstreamPort },
  });
  child.on("exit", (code) => process.exit(code ?? 1));
  listen();
}
