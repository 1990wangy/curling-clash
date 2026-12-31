// Logic tests: extract the pure-logic section from game/index.html and
// exercise collision, scoring and the aim preview with plain Node.
// Run: node tests/logic.test.mjs
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const html = readFileSync(join(root, "game", "index.html"), "utf8");

// No external resources: the game must run fully offline.
assert.ok(!/https?:\/\//.test(html), "index.html must not reference external URLs");
assert.ok(!/<script[^>]+src=/.test(html), "no external scripts");
assert.ok(!/<link[^>]+href=/.test(html), "no external stylesheets/fonts");
assert.ok(!/<img/.test(html), "no external images");

const start = html.indexOf("/* ================= PURE LOGIC START");
const end = html.indexOf("/* ================= PURE LOGIC END");
assert.ok(start >= 0 && end > start, "pure logic markers present");
const code = html.slice(html.indexOf("*/", start) + 2, end);
const { SHEET, collideStones, scoreEnd, previewPath, requiredSpeed,
        shotDistance, effectiveSpin, SPIN_STRENGTHS } =
  new Function(code + "; return { SHEET, collideStones, scoreEnd, previewPath, requiredSpeed," +
                      " shotDistance, effectiveSpin, SPIN_STRENGTHS };")();

// --- collision: head-on take-out transfers momentum ---
{
  const a = { x: 900, y: 335, vx: 320, vy: 0, spin: 1 };
  const b = { x: 900 + SHEET.stoneR * 2 - 2, y: 335, vx: 0, vy: 0, spin: 0 };
  const impact = collideStones(a, b, 0.92);
  assert.ok(impact > 300, "impact reported");
  assert.ok(b.vx > 280, `struck stone drives away (vx=${b.vx.toFixed(1)})`);
  assert.ok(a.vx < 40, `throwing stone nearly stops (vx=${a.vx.toFixed(1)})`);
  assert.ok(Math.abs(a.vy) < 1 && Math.abs(b.vy) < 1, "no sideways drift head-on");
}
// --- collision: glancing blow deflects both stones ---
{
  const a = { x: 900, y: 335, vx: 300, vy: 0, spin: 0 };
  const b = { x: 900 + 26, y: 335 + 24, vx: 0, vy: 0, spin: 0 };
  collideStones(a, b, 0.92);
  assert.ok(b.vx > 0 && b.vy > 0, "glanced stone moves off at an angle");
  assert.ok(a.vy < 0, "throwing stone deflects the other way");
  const ke = (s) => s.vx * s.vx + s.vy * s.vy;
  assert.ok(ke(a) + ke(b) <= 300 * 300 + 1, "energy never increases");
}
// --- no collision when apart or separating ---
{
  const a = { x: 0, y: 0, vx: -50, vy: 0, spin: 0 };
  const b = { x: 30, y: 0, vx: 50, vy: 0, spin: 0 };
  assert.equal(collideStones(a, b, 0.92), 0);
  assert.equal(a.vx, -50);
}

// --- scoring ---
const at = (team, dx, dy = 0) => ({ team, x: SHEET.houseX + dx, y: SHEET.centerY + dy });
assert.deepEqual(
  (({ red, gold, shotTeam }) => ({ red, gold, shotTeam }))(scoreEnd([])),
  { red: 0, gold: 0, shotTeam: null }, "empty house blanks");
assert.equal(scoreEnd([at("red", 300), at("gold", -400)]).shotTeam, null,
  "stones outside the house do not score");
{
  // red shot + second red closer than best gold => 2 points
  const res = scoreEnd([at("red", 10), at("red", 40), at("gold", 80), at("gold", 20, 90)]);
  assert.equal(res.shotTeam, "red");
  assert.equal(res.red, 2);
  assert.equal(res.gold, 0);
  assert.equal(res.counting.length, 2);
}
{
  // gold alone in the house scores all of theirs
  const res = scoreEnd([at("gold", 5), at("gold", -60), at("red", 500)]);
  assert.equal(res.gold, 2);
}
{
  // a stone just touching the house counts; one just outside does not
  const touching = scoreEnd([at("red", SHEET.houseR + SHEET.stoneR - 1)]);
  assert.equal(touching.red, 1);
  const outside = scoreEnd([at("red", SHEET.houseR + SHEET.stoneR + 1)]);
  assert.equal(outside.shotTeam, null);
}

// --- preview / draw weight ---
{
  const draw = previewPath(0, requiredSpeed(SHEET.houseX - SHEET.hackX, SHEET.friction), 0);
  assert.ok(Math.abs(draw.stop.x - SHEET.houseX) < 26,
    `draw-weight preview stops near the button (x=${draw.stop.x.toFixed(0)})`);
  assert.equal(draw.out, false);
  const heavy = previewPath(0, 660, 0);
  assert.equal(heavy.out, true, "full power runs through the house");
  const curlUp = previewPath(0, 432, -1);
  const curlDown = previewPath(0, 432, 1);
  assert.ok(curlUp.stop.y < SHEET.centerY - 18, "counter-clockwise curls up");
  assert.ok(curlDown.stop.y > SHEET.centerY + 18, "clockwise curls down");
  const straight = previewPath(0, 432, 0);
  assert.ok(Math.abs(straight.stop.y - SHEET.centerY) < 2, "no spin, no curl");
  const hogged = previewPath(0, 240, 0);
  assert.ok(hogged.stop.x < SHEET.hogX, "minimum power fails to cross the hog line");
}

// --- spin strength: light < standard < heavy bend, direction flips sign ---
{
  assert.equal(effectiveSpin(1, "standard"), 1);
  assert.ok(SPIN_STRENGTHS.light < SPIN_STRENGTHS.standard);
  assert.ok(SPIN_STRENGTHS.heavy > SPIN_STRENGTHS.standard);
  assert.equal(effectiveSpin(-1, "heavy"), -SPIN_STRENGTHS.heavy);
  assert.equal(effectiveSpin(0, "heavy"), 0, "straight stays straight at any strength");
  const bend = (name) =>
    Math.abs(previewPath(0, 432, effectiveSpin(1, name)).stop.y - SHEET.centerY);
  assert.ok(bend("light") < bend("standard"), "light spin bends less");
  assert.ok(bend("heavy") > bend("standard") + 14,
    `heavy spin bends much more (heavy=${bend("heavy").toFixed(0)} std=${bend("standard").toFixed(0)})`);
  const heavyUp = previewPath(0, 432, effectiveSpin(-1, "heavy"));
  assert.ok(heavyUp.stop.y < SHEET.centerY - 40, "heavy counter-clockwise curls hard up");
}

// --- shot distance (live stats / closest-to-button) ---
assert.equal(shotDistance({ x: SHEET.houseX, y: SHEET.centerY }), 0);
assert.ok(Math.abs(shotDistance({ x: SHEET.houseX + 30, y: SHEET.centerY + 40 }) - 50) < 1e-9);

console.log("logic.test.mjs: all assertions passed");
