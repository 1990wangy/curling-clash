// DOM smoke test: run the whole game script against lightweight stubs and
// play through throws / ends by simulating frames and pointer input.
// Catches runtime errors without needing a browser. Run: node tests/dom-smoke.mjs
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const html = readFileSync(join(root, "game", "index.html"), "utf8");
const js = html.match(/<script>([\s\S]*)<\/script>/)[1];

const gradient = { addColorStop() {} };
const ctxStub = new Proxy({}, {
  get: (_t, prop) => {
    if (prop === "createLinearGradient" || prop === "createRadialGradient") return () => gradient;
    return () => {};
  },
  set: () => true,
});

class El {
  constructor(id) {
    this.id = id; this.handlers = {}; this.textContent = ""; this.innerHTML = "";
    this.value = id === "selEnds" ? "2" : "normal";
    this.width = 1180; this.height = 640;
    const classes = new Set();
    this.classList = {
      toggle: (c, on) => (on ? classes.add(c) : classes.delete(c)),
      contains: (c) => classes.has(c),
    };
  }
  addEventListener(type, fn) { (this.handlers[type] ||= []).push(fn); }
  getContext() { return ctxStub; }
  getBoundingClientRect() { return { left: 0, top: 0, width: 1180, height: 640 }; }
  setPointerCapture() {}
  fire(type, ev = {}) { (this.handlers[type] || []).forEach((fn) => fn(ev)); }
}

const elements = new Map();
const documentStub = {
  getElementById(id) {
    if (!elements.has(id)) elements.set(id, new El(id));
    return elements.get(id);
  },
};
const windowHandlers = {};
const windowStub = {
  addEventListener(type, fn) { (windowHandlers[type] ||= []).push(fn); },
};
let rafCallback = null;

new Function(
  "document", "window", "location", "requestAnimationFrame", "performance", "URLSearchParams",
  js
)(
  documentStub, windowStub, { search: "" },
  (cb) => { rafCallback = cb; },
  performance, URLSearchParams
);

const canvas = elements.get("game");
const status = elements.get("status");
assert.match(status.textContent, /End 1/, "match boots into end 1");

let now = performance.now();
const seenStatuses = new Set();
for (let frame = 0; frame < 30000; frame++) {
  now += 16.7;
  const cb = rafCallback; rafCallback = null;
  assert.ok(cb, "animation loop stays alive");
  cb(now);
  seenStatuses.add(status.textContent);
  // Periodically: press (aim/charge or continue), hold a bit, release (throw).
  if (frame % 140 === 20) {
    canvas.fire("pointermove", { clientX: 950, clientY: 320 + (frame % 5) * 8 });
    canvas.fire("pointerdown", { clientX: 950, clientY: 330, pointerId: 1 });
  }
  if (frame % 140 === 55) {
    (windowHandlers["pointerup"] || []).forEach((fn) => fn({}));
  }
  // Sweep while stones slide.
  if (frame % 140 === 70) canvas.fire("pointerdown", { clientX: 700, clientY: 335, pointerId: 1 });
  if (frame % 140 === 110) (windowHandlers["pointerup"] || []).forEach((fn) => fn({}));
}

// Exercise the new controls: spin strength keys, replay key, help toggle.
const key = (k) => (windowHandlers["keydown"] || []).forEach((fn) => fn({ key: k, preventDefault() {} }));
const keyUp = (k) => (windowHandlers["keyup"] || []).forEach((fn) => fn({ key: k }));
for (const k of ["3", "1", "2", "q", "e", "p", "h", "h"]) { key(k); keyUp(k); }
for (let frame = 0; frame < 240; frame++) {           // let any replay play out
  now += 16.7;
  const cb = rafCallback; rafCallback = null;
  assert.ok(cb, "animation loop stays alive after replay/help keys");
  cb(now);
}

const board = elements.get("scoreTable").innerHTML;
assert.match(board, /Total/, "scoreboard rendered");
assert.match(elements.get("tourneyPanel").innerHTML, /Pippa Lane/, "tournament bracket rendered");
assert.match(elements.get("tourneyPanel").innerHTML, /Ingrid Halvorsen/, "champion in bracket");
assert.match(elements.get("statsPanel").innerHTML, /In the house/, "live stats rendered");
assert.match(elements.get("statsPanel").innerHTML, /Take-outs/, "take-out stat rendered");
assert.match(elements.get("shotLine").innerHTML, /hammer/, "shot line rendered");
const joined = [...seenStatuses].join(" | ");
assert.match(joined, /Stone away|AI stone/, "stones were thrown");
assert.match(joined, /Your throw|AI skip|score|Blank|wins|Champion|rematch/i,
  "game progressed through turns/ends");
console.log("dom-smoke.mjs: simulated 30000 frames without errors");
console.log("statuses seen:", [...seenStatuses].slice(0, 8).join(" || "));
