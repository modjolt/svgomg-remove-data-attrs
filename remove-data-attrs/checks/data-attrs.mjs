// Drives the built SVGOMG app (the build copies it to $MODJOLT_BUILD/app) in headless Chrome, the way
// a person uses it: paste SVG markup into "Paste markup", flip a switch in the Features list, read the
// result behind the Download button and the Markup tab.
//
//   node data-attrs.mjs removed    a "Remove data-* attributes" switch exists, is off by default, and
//                                  when switched on the output has no data-* attribute while everything
//                                  else survives (same other attributes, same text, same pixels),
//                                  smaller; the choice is remembered after a reload               (proof)
//   node data-attrs.mjs unchanged  with default settings the output for 4 SVGs (3 test files and the
//                                  app's own Demo) is byte-identical to stock, and the stock settings
//                                  (names, order, defaults) are unchanged (stock-output.json)    (guard)
//   node data-attrs.mjs record     writes stock-output.json (run on stock only)
//
// The page is served on 127.0.0.1 (a free port in 3550-3599) and the service worker is bypassed, so
// nothing is answered from an old cache. Needs Google Chrome or Chromium (set CHROME if unusual).
import http from "node:http";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { fixtures } from "./fixtures.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const mode = process.argv[2];
if (!["removed", "unchanged", "record"].includes(mode)) {
  console.error("usage: node data-attrs.mjs removed|unchanged|record");
  process.exit(2);
}
const ROOT = path.join(process.env.MODJOLT_BUILD || process.env.APEX_BUILD || "", "app");
if (!fs.existsSync(path.join(ROOT, "index.html")) || !fs.existsSync(path.join(ROOT, "js", "svgo-worker.js"))) {
  console.error(`no built app at ${ROOT} (run the build first)`);
  process.exit(2);
}
const BASELINE = path.join(HERE, "stock-output.json");
const TOGGLE = "Remove data-* attributes";

const findChrome = () => {
  const found = [
    process.env.CHROME,
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Chromium.app/Contents/MacOS/Chromium",
    "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser",
  ].filter(Boolean).find((c) => fs.existsSync(c));
  if (!found) { console.error("no Chrome/Chromium found; set CHROME"); process.exit(2); }
  return found;
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let done = false;
const fail = (msg) => { console.error(`FAIL: ${msg}`); cleanup(); process.exit(1); };

// ---- a tiny static server for the built app --------------------------------------------
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json",
  ".png": "image/png", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".map": "application/json" };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  if (p.endsWith("/")) p += "index.html";
  const file = path.join(ROOT, path.normalize(p));
  if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { "content-type": TYPES[path.extname(file)] || "application/octet-stream", "cache-control": "no-store" });
  fs.createReadStream(file).pipe(res);
});
let httpPort;
for (let p = 3550 + Math.floor(Math.random() * 50), tries = 0; tries < 50 && !httpPort; tries++, p = 3550 + ((p - 3550 + 1) % 50)) {
  try {
    await new Promise((resolve, reject) => { server.once("error", reject); server.listen(p, "127.0.0.1", () => { server.off("error", reject); resolve(); }); });
    httpPort = p;
  } catch {}
}
if (!httpPort) { console.error("no free port in 3550-3599"); process.exit(2); }
const origin = `http://127.0.0.1:${httpPort}`;

// ---- headless Chrome over the DevTools protocol ----------------------------------------
const profile = fs.mkdtempSync(path.join(os.tmpdir(), "svgomg-chrome-"));
const chrome = spawn(findChrome(), [
  // --no-sandbox: the check already runs inside the operating-system sandbox
  "--headless=new", "--no-sandbox", "--disable-gpu", "--disable-crash-reporter", "--disable-breakpad",
  "--no-first-run", "--no-default-browser-check", "--disable-extensions", "--disable-background-networking",
  "--disable-sync", "--hide-scrollbars", "--force-device-scale-factor=1", "--window-size=1280,900",
  `--user-data-dir=${profile}`, "--remote-debugging-port=0", "about:blank",
], { stdio: ["ignore", "ignore", "pipe"] });
let chromeErr = "";
chrome.stderr.on("data", (d) => (chromeErr += d));
function cleanup() {
  done = true;
  try { chrome.kill("SIGKILL"); } catch {}
  try { server.close(); } catch {}
  try { fs.rmSync(profile, { recursive: true, force: true }); } catch {}
}
process.on("exit", cleanup);
process.on("unhandledRejection", (e) => fail(String(e?.stack || e)));
process.on("uncaughtException", (e) => fail(String(e?.stack || e)));
setTimeout(() => fail("timed out"), 280_000);
chrome.on("exit", (code, sig) => { if (!done) fail(`Chrome stopped (${code ?? sig}): ${chromeErr.slice(-800)}`); });

let port;
for (let i = 0; i < 300 && !port; i++) {
  const f = path.join(profile, "DevToolsActivePort");
  if (fs.existsSync(f)) port = fs.readFileSync(f, "utf8").split("\n")[0].trim() || undefined;
  if (!port) await sleep(100);
}
if (!port) fail(`Chrome did not start: ${chromeErr.slice(-500)}`);
const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
const page = targets.find((t) => t.type === "page");
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
let nextId = 1;
const pending = new Map();
ws.onmessage = (ev) => {
  const msg = JSON.parse(ev.data);
  if (msg.id && pending.has(msg.id)) {
    const { resolve, reject } = pending.get(msg.id);
    pending.delete(msg.id);
    msg.error ? reject(new Error(msg.error.message)) : resolve(msg.result);
  }
};
const send = (method, params = {}) => new Promise((resolve, reject) => {
  const id = nextId++;
  const timer = setTimeout(() => { pending.delete(id); reject(new Error(`no answer from Chrome to ${method}`)); }, 20_000);
  pending.set(id, { resolve: (v) => { clearTimeout(timer); resolve(v); }, reject: (e) => { clearTimeout(timer); reject(e); } });
  ws.send(JSON.stringify({ id, method, params }));
});
const evaluate = async (expr) => {
  const r = await send("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true, userGesture: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
  return r.result.value;
};
const waitFor = async (expr, what, ms = 60_000) => {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    try { if (await evaluate(expr)) return; } catch {}
    await sleep(150);
  }
  let state = "";
  try { state = await evaluate(`location.href + " | " + (document.body.innerText || "").replace(/\\s+/g, " ").slice(0, 300)`); } catch (e) { state = String(e); }
  fail(`waited ${ms / 1000}s for ${what} (page: ${state})`);
};
const click = async (x, y) => {
  await send("Input.dispatchMouseEvent", { type: "mouseMoved", x, y });
  await send("Input.dispatchMouseEvent", { type: "mousePressed", x, y, button: "left", clickCount: 1 });
  await send("Input.dispatchMouseEvent", { type: "mouseReleased", x, y, button: "left", clickCount: 1 });
  await sleep(300);
};
// Clicks the middle of an element, after checking that a person could click it there (visible, on top).
const clickEl = async (elExpr, what) => {
  const box = await evaluate(`(() => { const el = (${elExpr}); if (!el) return null;
    el.scrollIntoView({ block: "center" }); const r = el.getBoundingClientRect();
    const x = r.x + r.width / 2, y = r.y + r.height / 2; const hit = document.elementFromPoint(x, y);
    return { x, y, w: r.width, h: r.height, onTop: !!hit && (hit === el || el.contains(hit) || hit.contains(el)) }; })()`);
  if (!box) fail(`could not find ${what}`);
  if (!(box.w > 0 && box.h > 0) || !box.onTop) fail(`${what} is not visible or is covered (${JSON.stringify(box)})`);
  await click(box.x, box.y);
};

await send("Page.enable");
await send("Runtime.enable");
await send("Network.enable");
// The app registers a cache-first service worker; never let it answer, so every load is this build.
await send("Network.setBypassServiceWorker", { bypass: true });
await send("Emulation.setDeviceMetricsOverride", { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false });

const H = `
  const norm = (s) => (s || "").replace(/\\s+/g, " ").trim();
  const dl = () => document.querySelector('a.floating-action-button[title="Download"]');
  const featureLabels = () => [...document.querySelectorAll(".settings .plugins label")];
  const toggleLabel = () => featureLabels().find((l) => norm(l.textContent) === ${JSON.stringify(TOGGLE)});
`;
const openApp = async () => {
  await send("Page.navigate", { url: `${origin}/` });
  await waitFor(`(() => { ${H} return document.readyState === "complete" && !!document.querySelector(".paste-input") && !!document.querySelector(".settings .plugins input") && !!dl(); })()`, "the app to load");
  await sleep(800); // stored settings are read from IndexedDB just after load
};
const currentHref = () => evaluate(`(() => { ${H} return dl().href; })()`);
const waitForOutput = async (oldHref, what) => {
  await waitFor(`(() => { ${H} const h = dl().href; return h.startsWith("blob:") && h !== ${JSON.stringify(oldHref)} && document.querySelector(".main-menu").classList.contains("hidden"); })()`, what);
  // let a second, queued compression (if any) finish too
  let last = await currentHref();
  for (let i = 0; i < 10; i++) { await sleep(400); const h = await currentHref(); if (h === last) break; last = h; }
  return evaluate(`(async () => { ${H} const a = dl(); const text = await (await fetch(a.href)).text();
    return { text, bytes: new Blob([text]).size, filename: a.download, shown: norm(document.querySelector(".results .size")?.textContent) + " " + norm(document.querySelector(".results .diff")?.textContent) }; })()`);
};
// Paste markup the way a person does: open the menu if needed, click "Paste markup", type/paste the text.
const pasteSvg = async (svg, name) => {
  const old = await currentHref();
  const menuHidden = await evaluate(`document.querySelector(".main-menu").classList.contains("hidden")`);
  if (menuHidden) {
    await clickEl(`document.querySelector(".menu-btn")`, "the menu button");
    await waitFor(`!document.querySelector(".main-menu").classList.contains("hidden")`, "the menu to open", 10_000);
    await sleep(500);
  }
  await clickEl(`document.querySelector(".menu-input")`, `"Paste markup"`);
  await waitFor(`document.activeElement === document.querySelector(".paste-input")`, "the paste box to take focus", 10_000);
  await send("Input.insertText", { text: svg });
  return waitForOutput(old, `the optimised ${name}`);
};
const loadDemo = async () => {
  const old = await currentHref();
  const menuHidden = await evaluate(`document.querySelector(".main-menu").classList.contains("hidden")`);
  if (menuHidden) {
    await clickEl(`document.querySelector(".menu-btn")`, "the menu button");
    await sleep(500);
  }
  await clickEl(`document.querySelector(".load-demo")`, `"Demo"`);
  return waitForOutput(old, "the optimised demo");
};
const settingsState = () => evaluate(`(() => { ${H}
  const pick = (sel) => [...document.querySelectorAll(sel)].map((l) => { const i = l.querySelector("input");
    return [norm(l.textContent), i.name, i.type === "checkbox" ? i.checked : i.value]; });
  return { global: pick(".settings .global label"), features: pick(".settings .plugins label") }; })()`);
const markupTabText = async () => {
  await clickEl(`[...document.querySelectorAll(".view-toggler label")].find((l) => l.textContent.trim() === "Markup")`, "the Markup tab");
  await waitFor(`(document.querySelector(".code-output code")?.textContent || "").includes("</svg>")`, "the markup view", 20_000);
  const t = await evaluate(`document.querySelector(".code-output code").textContent`);
  await clickEl(`[...document.querySelectorAll(".view-toggler label")].find((l) => l.textContent.trim() === "Image")`, "the Image tab");
  return t;
};

// What an SVG contains, read by the browser's own XML parser.
const analyse = (svg) => evaluate(`(() => {
  const doc = new DOMParser().parseFromString(${JSON.stringify(svg)}, "image/svg+xml");
  if (doc.querySelector("parsererror")) return { error: doc.querySelector("parsererror").textContent };
  const data = [], other = new Set(); let elements = 0;
  for (const el of doc.getElementsByTagName("*")) {
    elements++;
    for (const a of el.attributes) (a.name.startsWith("data-") ? data.push(el.localName + " " + a.name) : other.add(a.name + "=" + a.value));
  }
  return { data, other: [...other].sort(), text: doc.documentElement.textContent.replace(/\\s+/g, " ").trim(), elements };
})()`);
// Draws two SVGs at their own size and compares every pixel.
const samePixels = (a, b) => evaluate(`(async () => {
  const draw = async (svg) => { const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
    const img = new Image(); img.src = url; await img.decode();
    const c = document.createElement("canvas"); c.width = img.naturalWidth; c.height = img.naturalHeight;
    const g = c.getContext("2d"); g.drawImage(img, 0, 0); URL.revokeObjectURL(url);
    return { w: c.width, h: c.height, px: g.getImageData(0, 0, c.width, c.height).data }; };
  const x = await draw(${JSON.stringify(a)}), y = await draw(${JSON.stringify(b)});
  if (x.w !== y.w || x.h !== y.h) return "size " + x.w + "x" + x.h + " vs " + y.w + "x" + y.h;
  let diff = 0, ink = 0; for (let i = 0; i < x.px.length; i++) { if (x.px[i] !== y.px[i]) diff++; if (i % 4 === 3 && x.px[i]) ink++; }
  return diff === 0 ? (ink > 0 ? "same" : "blank") : diff + " channel values differ";
})()`);

if (mode === "record" || mode === "unchanged") {
  await openApp();
  const got = { settings: await settingsState(), outputs: {} };
  for (const [name, svg] of Object.entries(fixtures)) got.outputs[name] = (await pasteSvg(svg, name)).text;
  got.outputs.demo = (await loadDemo()).text;
  if (mode === "record") {
    fs.writeFileSync(BASELINE, JSON.stringify(got, null, 1) + "\n");
    console.log(`recorded ${Object.keys(got.outputs).length} outputs and the settings list to stock-output.json`);
    cleanup(); process.exit(0);
  }
  const want = JSON.parse(fs.readFileSync(BASELINE, "utf8"));
  const problems = [];
  for (const [name, text] of Object.entries(want.outputs)) {
    const now = got.outputs[name];
    if (now !== text) problems.push(`${name}: output differs from stock with default settings (stock ${Buffer.byteLength(text)} bytes, now ${now === undefined ? "none" : Buffer.byteLength(now) + " bytes"})\n  stock: ${text.slice(0, 300)}\n  now:   ${String(now).slice(0, 300)}`);
    else console.log(`ok  ${name}: byte-identical to stock (${Buffer.byteLength(text)} bytes)`);
  }
  if (JSON.stringify(got.settings.global) !== JSON.stringify(want.settings.global)) problems.push(`global settings differ: ${JSON.stringify(got.settings.global)}`);
  else console.log(`ok  global settings as stock (${want.settings.global.length})`);
  const stockFeatures = got.settings.features.filter((f) => f[0] !== TOGGLE);
  if (JSON.stringify(stockFeatures) !== JSON.stringify(want.settings.features)) problems.push(`Features list (without the new switch) differs from stock:\n  stock: ${JSON.stringify(want.settings.features)}\n  now:   ${JSON.stringify(stockFeatures)}`);
  else console.log(`ok  the ${want.settings.features.length} stock Features switches: same names, order and defaults`);
  if (problems.length) fail(problems.join("\n"));
  console.log("PASS: default output and stock settings unchanged");
  cleanup(); process.exit(0);
}

// ---- mode "removed" ---------------------------------------------------------------------------
await openApp();
const off = await pasteSvg(fixtures.illustrator, "Illustrator-like SVG (default settings)");
const offA = await analyse(off.text);
if (offA.error) fail(`default output does not parse: ${offA.error}`);
console.log(`default settings: ${off.bytes} bytes, shown "${off.shown}", data-* attributes kept: ${offA.data.length}`);
if (offA.data.length === 0) fail("the test SVG lost its data-* attributes with default settings; the test is not meaningful");

const has = await evaluate(`(() => { ${H} const l = toggleLabel(); return l ? { checked: l.querySelector("input").checked } : null; })()`);
if (!has) fail(`there is no "${TOGGLE}" switch in the Features list (switches: ${(await settingsState()).features.map((f) => f[0]).join(", ")})`);
if (has.checked) fail(`"${TOGGLE}" is on by default; it must be off so default output stays as stock`);

const before = await currentHref();
await clickEl(`(() => { ${H} return toggleLabel(); })()`, `the "${TOGGLE}" switch`);
if (!(await evaluate(`(() => { ${H} return toggleLabel().querySelector("input").checked; })()`))) fail(`clicking "${TOGGLE}" did not switch it on`);
const on = await waitForOutput(before, "the output after switching it on");
const onA = await analyse(on.text);
if (onA.error) fail(`output with the switch on does not parse: ${onA.error}`);
console.log(`switched on:      ${on.bytes} bytes, shown "${on.shown}", data-* attributes left: ${onA.data.length}`);

const problems = [];
if (onA.data.length) problems.push(`data-* attributes are still in the output: ${onA.data.join(", ")}`);
if (!(on.bytes < off.bytes)) problems.push(`output is not smaller (${off.bytes} -> ${on.bytes} bytes)`);
const lost = offA.other.filter((a) => !onA.other.includes(a)), added = onA.other.filter((a) => !offA.other.includes(a));
if (lost.length || added.length) problems.push(`other attributes changed: lost ${JSON.stringify(lost)}, added ${JSON.stringify(added)}`);
if (onA.text !== offA.text) problems.push(`text content changed:\n  default: ${offA.text}\n  now:     ${onA.text}`);
for (const must of ['data-name=&quot;kept as text&quot;', "Demo badge (data-name test)", 'xlink:href="data:image/png;base64,', 'aria-label="triangle"', 'id="a"'])
  if (!on.text.includes(must)) problems.push(`output lost ${must}`);
const pixels = await samePixels(off.text, on.text);
if (pixels !== "same") problems.push(`the image does not look the same: ${pixels}`);
const markup = await markupTabText();
if (markup !== on.text) problems.push(`the Markup tab does not show the downloaded output (${markup.length} vs ${on.text.length} chars)`);
if (problems.length) fail(problems.join("\n"));
console.log(`ok  no data-* left; ${off.bytes - on.bytes} bytes saved; other attributes, text and pixels as with default settings; Markup tab matches`);

// a second kind of file (Figma-like, nested groups, a mask)
const nestedOn = await pasteSvg(fixtures.nested, "Figma-like SVG (switch on)");
const nA = await analyse(nestedOn.text);
if (nA.error || nA.data.length) fail(`Figma-like SVG with the switch on: ${nA.error || "data-* left: " + nA.data.join(", ")}`);
console.log(`ok  Figma-like SVG: ${nestedOn.bytes} bytes, no data-* left`);

// remembered like the other switches: reload the app (same browser profile), it is still on
await openApp();
const still = await evaluate(`(() => { ${H} const l = toggleLabel(); return l ? l.querySelector("input").checked : null; })()`);
if (still !== true) fail(`after a reload "${TOGGLE}" is ${still === null ? "missing" : "off again"}; it should be remembered`);
const again = await pasteSvg(fixtures.illustrator, "Illustrator-like SVG after a reload");
if (again.text !== on.text) fail(`after a reload the output differs from before (${again.bytes} vs ${on.bytes} bytes)`);
console.log("ok  remembered after a reload; same output");

// and switching it off again gives the default output back
const b2 = await currentHref();
await clickEl(`(() => { ${H} return toggleLabel(); })()`, `the "${TOGGLE}" switch`);
const back = await waitForOutput(b2, "the output after switching it off");
if (back.text !== off.text) fail(`switching it off did not give the default output back (${back.bytes} vs ${off.bytes} bytes)`);
console.log("ok  switched off: default output again");
console.log("PASS: data-* attributes removed when switched on");
cleanup();
process.exit(0);
