import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";

const guardPath = path.join(path.dirname(new URL(import.meta.url).pathname), "static-skew-guard.mjs");
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "skew-"));
fs.mkdirSync(path.join(dir, ".next/static/css"), { recursive: true });
fs.mkdirSync(path.join(dir, ".next/static/chunks"), { recursive: true });
fs.writeFileSync(path.join(dir, ".next/static/chunks/keep.js"), "1;");
fs.writeFileSync(path.join(dir, ".next/static/css/oldrelease.css"), "body{color:red}");
fs.writeFileSync(path.join(dir, ".next/static/css/current.css"), "body{color:blue}");
// The carryover archive keeps each old build's mtime; this image's own CSS is newest.
const twoDaysAgo = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000);
fs.utimesSync(path.join(dir, ".next/static/css/oldrelease.css"), twoDaysAgo, twoDaysAgo);
process.chdir(dir);

const { staticFile, isCssRequest, currentBuildCss } = await import(pathToFileURL(guardPath).href);

// Pages and RSC payloads still proxy to Next.
assert.equal(staticFile("/services/"), null);
assert.equal(path.basename(staticFile("/_next/static/chunks/keep.js")), "keep.js");

// A missing static file is still a hard miss (no HTML shell, no traversal).
assert.equal(staticFile("/_next/static/chunks/8e31ae6dc3a2524d.js"), false);
assert.equal(staticFile("/_next/static/%00.css"), false);
assert.equal(staticFile("/_next/static/css/%2e%2e/%2e%2e/package.json"), false);

// Only a stylesheet request gets the stylesheet fallback.
assert.equal(isCssRequest("/_next/static/css/8e31ae6dc3a2524d.css"), true);
assert.equal(isCssRequest("/_next/static/css/8e31ae6dc3a2524d.css?dpl=6baa6e6"), true);
assert.equal(isCssRequest("/_next/static/chunks/8e31ae6dc3a2524d.js"), false);
assert.equal(isCssRequest("/_next/static/css/"), false);
assert.equal(isCssRequest("/pest-library/rodents"), false);

// The fallback carries this build's stylesheet, never a previous release's.
const css = currentBuildCss();
assert.equal(css, "body{color:blue}");

console.log("static-skew-guard tests passed");
