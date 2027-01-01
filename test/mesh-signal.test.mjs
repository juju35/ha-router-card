// Signal of a mesh node over 24 h (#59), from what the recorder answers.
import assert from "node:assert/strict";
import { test } from "node:test";
import { integrations, signalHistory } from "../scripts/mock-states.mjs";
import { load } from "./load.mjs";

const { RouterCard, signalOf, thinned } = load("router-card.js", ["RouterCard", "signalOf", "thinned"]);
const plain = (v) => JSON.parse(JSON.stringify(v));
const A = "02:00:00:00:00:10";
const B = "02:00:00:00:00:20";
const node = { rssi: "sensor.rssi", backhaul: "sensor.link", online: "binary_sensor.on" };
const row = (at, s, a = {}) => ({ s: String(s), a, lu: at / 1000 });
const read = (history, n = node) => plain(signalOf(history, n, 0, 1000));

test("the curve stops at a change of parent, not at a change of band; both are marked", () => {
  const r = read({
    "sensor.rssi": [row(-5, -60), row(300, -50), row(600, -52)],
    "sensor.link": [row(-5, "wireless_5g1", { parent: A }), row(300, "wireless_5g1", { parent: B }), row(600, "wireless_2g1", { parent: B })],
    "binary_sensor.on": [row(-5, "on")],
  });
  assert.deepEqual(r.curves, [[[0, -60], [300, -60]], [[300, -50], [600, -50], [600, -52], [1000, -52]]]);
  assert.deepEqual(r.changes.map((c) => [c.at, c.kind]), [[300, "parent"], [600, "band"]]);
  assert.deepEqual([r.changes[0].from, r.changes[0].to], [A, B]);
  assert.deepEqual([r.bands, r.min, r.max], [[], -60, -50]);
});

test("an outage is only what the node says; a value missing is a gap, a cable neither", () => {
  const r = read({
    "sensor.rssi": [row(100, -60), row(200, "unavailable"), row(300, -61), row(400, "unknown"), row(500, -62), row(700, "unavailable")],
    "sensor.link": [row(0, "wireless_5g1", { parent: A }), row(200, "unavailable"), row(300, "wireless_5g1", { parent: A }), row(700, "wired", { parent: A })],
    "binary_sensor.on": [row(0, "on"), row(200, "off"), row(300, "on")],
  });
  assert.deepEqual(r.bands, [
    { kind: "gap", from: 0, to: 100 }, // nothing recorded yet
    { kind: "cut", from: 200, to: 300 },
    { kind: "gap", from: 400, to: 500 },
    { kind: "wired", from: 700, to: 1000 },
  ]);
  // Back on the same link after the outage: no change told
  assert.deepEqual(r.changes.map((c) => c.kind), ["band"]);
  // The whole integration unavailable says nothing of an outage
  assert.deepEqual(read({ "sensor.rssi": [row(0, "unavailable")], "binary_sensor.on": [row(0, "unavailable")] }).bands, [{ kind: "gap", from: 0, to: 1000 }]);
});

test("a parent changed during an outage is told when the node is back", () => {
  const r = read({
    "sensor.rssi": [row(0, -60), row(200, "unavailable"), row(400, -70)],
    "sensor.link": [row(0, "wireless_5g1", { parent: A }), row(200, "unavailable"), row(400, "wireless_5g1", { parent: B })],
    "binary_sensor.on": [row(0, "on"), row(200, "off"), row(400, "on")],
  });
  assert.deepEqual(r.changes.map((c) => [c.at, c.kind]), [[400, "parent"]]);
});

test("AsusRouter 0.x: everything is in the attributes of the connectivity sensor", () => {
  const n = { legacy: "binary_sensor.on", online: "binary_sensor.on" };
  const at = (mac, rssi) => ({ parent: { connection: "5ghz", mac, rssi } });
  const r = read({ "binary_sensor.on": [row(0, "on", at(A, -60)), row(300, "off", at(A, -60)), row(500, "on", at(B, -50))] }, n);
  assert.deepEqual(r.curves, [[[0, -60], [300, -60]], [[500, -50], [1000, -50]]]);
  assert.deepEqual(r.bands, [{ kind: "cut", from: 300, to: 500 }]);
  assert.deepEqual(r.changes.map((c) => c.kind), ["parent"]);
  // A parent written in the options does not change
  assert.equal(read({ "binary_sensor.on": [row(0, "on", at(A, -60)), row(500, "on", at(B, -50))] }, { ...n, parent: "router" }).changes.length, 0);
});

test("a long day is thinned without losing its lowest and highest readings", () => {
  const pts = Array.from({ length: 20000 }, (_, i) => [i, i === 12345 ? -95 : -60 - (i % 3)]);
  const out = plain(thinned(pts, 0, 20000));
  assert.ok(out.length <= 482, String(out.length));
  assert.ok(out.some(([, v]) => v === -95));
  assert.ok(out.every((p, i) => !i || p[0] >= out[i - 1][0]), "in order");
});

const make = (answer, config = {}) => {
  const card = new RouterCard();
  const asked = [];
  card._hass = { ...plain(integrations.asusrouter), language: "en", config: { time_zone: "UTC" }, callWS: async (m) => (asked.push(m), answer(m)) };
  card._config = config;
  card._update = () => {};
  return { card, asked, html: () => RouterCard.prototype._render.call(card) };
};
const settle = () => new Promise((r) => setImmediate(r));

test("the button is on the Wi-Fi nodes only, and nothing is read before it is pressed", async () => {
  const { card, asked, html } = make(() => signalHistory(Date.now()));
  const shut = html();
  assert.deepEqual([...shut.matchAll(/data-action="signal" data-id="(\w+)"/g)].map((m) => m[1]), ["bedroom"]);
  assert.equal(asked.filter((m) => /history/.test(m.type)).length, 0);
  card._signalId = "bedroom";
  assert.match(html(), /aria-busy/);
  await settle();
  const open = html();
  html();
  const hist = asked.filter((m) => m.type === "history/history_during_period");
  assert.equal(hist.length, 1, "read once");
  assert.deepEqual(plain(hist[0].entity_ids), ["sensor.zenwifi_xt9_bedroom_backhaul_rssi", "sensor.zenwifi_xt9_bedroom_backhaul", "binary_sensor.zenwifi_xt9_bedroom_connected"]);
  for (const s of ["Outage", "No reading", "Parent · ZenWiFi XT9 (Living room) → ZenWiFi XT9 (Office)", "Link · Wi-Fi 5 GHz → Wi-Fi 5 GHz-2"]) assert.ok(open.includes(s), s);
  assert.equal((open.match(/class="curve"/g) || []).length, 4);
  assert.equal((open.match(/class="sig-n"/g) || []).length, 1, "parent and band changed at once: one mark");
  assert.doesNotMatch(make(() => ({}), { show_history: false }).html(), /data-action="signal"/);
});

test("nothing recorded, or no recorder: said so", async () => {
  for (const answer of [() => ({}), () => Promise.reject(new Error("no recorder"))]) {
    const { card, html } = make(answer);
    card._signalId = "bedroom";
    html();
    await settle();
    await settle();
    assert.match(html(), /No signal recorded over the last 24 hours/);
  }
});

test("the name of a parent is escaped", async () => {
  const { card, html } = make(() => signalHistory(Date.now()));
  card._hass.devices.office.name = '<img src=x onerror="1">';
  card._signalId = "bedroom";
  html();
  await settle();
  assert.doesNotMatch(html(), /<img src=x/);
});
