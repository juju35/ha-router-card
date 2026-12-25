// Mesh topology (#47), with states shaped as AsusRouter's code writes them: 1.x (backhaul sensors, monitored clients)
// from the mock, 0.x (attributes of the connectivity sensor and of the trackers) built here.
import assert from "node:assert/strict";
import { test } from "node:test";
import { integrations, mock } from "../scripts/mock-states.mjs";
import { load } from "./load.mjs";

const { boxFor, meshRefs, meshTopology, meshLink, RouterCard, RouterMiniCard } = load("router-card.js", ["boxFor", "meshRefs", "meshTopology", "meshLink", "RouterCard", "RouterMiniCard"]);
const plain = (v) => JSON.parse(JSON.stringify(v));

// The asusrouter mock with some states changed: { [entity id]: [state, attributes] }, null to remove the entity.
const asus = (changes = {}, devices = {}) => {
  const hass = plain(integrations.asusrouter);
  for (const [id, change] of Object.entries(changes)) {
    if (!change) {
      delete hass.states[id];
      delete hass.entities[id];
    } else hass.states[id] = { entity_id: id, state: change[0], attributes: change[1] || {} };
  }
  for (const [id, d] of Object.entries(devices)) Object.assign(hass.devices[id], d);
  return hass;
};
const topology = (hass, config = {}) => meshTopology(hass, meshRefs(hass, boxFor(hass, config), config));
// A branch as text: "name[link](clients){children}".
const link = (u) => (u ? `[${u.link ? `${u.link.kind}${u.link.band ? ` ${u.link.band}-${u.link.radio}` : ""}` : u.status}${u.last ? " last" : ""}]` : "");
const text = (n) => `${n.id}${link(n.up)}${n.clients.length ? `(${n.clients.map((c) => c.name + (c.last ? " last" : "")).join(",")})` : ""}${n.kids.length ? `{${n.kids.map(text).join(" ")}}` : ""}`;
const summary = (t) => ({ tree: text(t.root), orphans: t.orphans.map(text).join(" "), lost: t.clients.map((c) => `${c.name} ${c.status}`).join(" "), partial: t.partial });
const html = (hass, config = {}, Card = RouterCard) => {
  const card = new Card();
  card._hass = { language: "en", ...hass };
  card._config = config;
  return RouterCard.prototype._render.call(card);
};

test("AsusRouter 1.x: nodes under their parent, their link, RSSI and monitored clients; the offline node apart", () => {
  const t = topology(asus());
  assert.deepEqual(summary(t), {
    tree: "router(TV){office[wired](Laptop){bedroom[wireless 5-2](Tablet)}}",
    orphans: "garage[unavailable]",
    lost: "",
    partial: true,
  });
  const out = html(asus());
  for (const s of ["Mesh topology", "Partial", "Parent unknown", "Ethernet", "Wi-Fi 5 GHz-2", "RSSI -58 dBm", "Link · Unavailable", "Laptop"]) assert.ok(out.includes(s), s);
  assert.ok(!out.includes("last known value"), "nothing retained");
  assert.ok(!out.includes("Network devices"), "the units are not listed twice");
});

test("every node online with a known parent: not partial; no RSSI without its sensor (off by default)", () => {
  const out = html(asus({ "sensor.zenwifi_xt9_bedroom_backhaul_rssi": null, "binary_sensor.rp_ax58_garage_connected": ["on"], "sensor.rp_ax58_garage_backhaul": ["wireless_6g1", { parent: "02:00:00:00:00:10" }] }));
  for (const s of ["Partial", "Parent unknown", "RSSI"]) assert.ok(!out.includes(s), s);
});

test("RSSI: an unavailable sensor says so on Wi-Fi, 0 stays a value, and a cable has none", () => {
  const id = "sensor.zenwifi_xt9_bedroom_backhaul_rssi";
  assert.match(html(asus({ [id]: ["unavailable"] })), /RSSI · Unavailable/);
  assert.match(html(asus({ [id]: ["unknown"] })), /RSSI · Unknown/);
  assert.match(html(asus({ [id]: ["0"] })), /RSSI 0 dBm/);
  assert.doesNotMatch(html(asus({ [id]: ["unavailable"], "sensor.zenwifi_xt9_bedroom_backhaul": ["wired", { parent: "02:00:00:00:00:10" }] })), /RSSI/);
});

test("a parent not reported, or not a known node, is unknown; its own children stay under it", () => {
  for (const parent of [null, "02:00:00:00:00:99"]) {
    const s = summary(topology(asus({ "sensor.zenwifi_xt9_office_backhaul": ["wired", { parent }] })));
    assert.equal(s.tree, "router(TV)");
    assert.equal(s.orphans, "garage[unavailable] office[wired](Laptop){bedroom[wireless 5-2](Tablet)}");
    assert.equal(s.partial, true);
  }
});

test("circular parents: no loop, each unit once, apart", () => {
  const loop = summary(topology(asus({ "sensor.zenwifi_xt9_office_backhaul": ["wired", { parent: "02:00:00:00:00:30" }], "sensor.rp_ax58_garage_backhaul": ["wired", { parent: "02:00:00:00:00:30" }] })));
  assert.equal(loop.tree, "router(TV)");
  assert.equal(loop.orphans, "bedroom[wireless 5-2](Tablet){garage[wired]} office[wired](Laptop)");
  const self = summary(topology(asus({ "sensor.zenwifi_xt9_office_backhaul": ["wired", { parent: "02:00:00:00:00:20" }] })));
  assert.match(self.orphans, /office\[wired\]/);
});

test("clients: away without a node are left out, home without one or unavailable are apart, a namesake is not guessed", () => {
  const away = topology(asus({ "sensor.tablet_node": ["unknown"], "device_tracker.tablet": ["not_home"] }));
  assert.equal(summary(away).lost, "");
  assert.ok(!text(away.root).includes("Tablet"));
  assert.equal(summary(topology(asus({ "sensor.tablet_node": ["unknown"] }))).lost, "Tablet unknown");
  assert.equal(summary(topology(asus({ "sensor.tablet_node": ["unavailable"], "device_tracker.tablet": ["unavailable"] }))).lost, "Tablet unavailable");
  const twins = { office: { name: "ZenWiFi XT9" }, bedroom: { name: "ZenWiFi XT9" } };
  const said = { "sensor.tablet_node": ["ZenWiFi XT9"] };
  assert.match(summary(topology(asus(said, twins))).lost, /Tablet unknown/);
  // Later versions link the client's device to its node: that tells the namesakes apart.
  assert.match(text(topology(asus(said, { ...twins, tablet: { via_device_id: "bedroom" } })).root), /bedroom\[wireless 5-2\]\(Tablet\)/);
});

test("a client that left stays on the node its device is linked to, as a last known value", () => {
  const hass = asus({ "sensor.tablet_node": ["unknown"], "sensor.tablet_connection": ["unknown"], "device_tracker.tablet": ["not_home"] }, { tablet: { via_device_id: "bedroom" } });
  assert.match(text(topology(hass).root), /bedroom\[wireless 5-2\]\(Tablet last\)/);
  assert.match(html(hass), /Tablet <span class="muted">· last known value/);
});

// AsusRouter 0.x: English names, no translation keys; `parent.mac` is the radio address of the parent.
const conn = { device_class: "connectivity" };
const old = () => {
  const hass = mock(
    "asusrouter",
    {
      rt: { name: "RT-AX88U", model: "RT-AX88U", mac: "02:00:00:00:00:10" },
      n1: { name: "RT-AX86U", model: "RT-AX86U", mac: "02:00:00:00:00:20", via: "rt" },
      n2: { name: "RP-AX56", model: "RP-AX56", mac: "02:00:00:00:00:30", via: "rt" },
      n3: { name: "RP-AX58", model: "RP-AX58", mac: "02:00:00:00:00:40", via: "rt" },
    },
    [
      ["sensor.rt_ax88u_wan_download_speed", "rt", null, "12", { device_class: "data_rate", unit_of_measurement: "Mbit/s" }],
      ["binary_sensor.rt_ax88u_wan", "rt", null, "on", conn],
      ["binary_sensor.aimesh_rt_ax88u", "rt", null, "on", { ...conn, mac: "02:00:00:00:00:10", type: "router", level: 0, parent: { connection: "wired" } }],
      ["binary_sensor.aimesh_rt_ax86u", "n1", null, "on", { ...conn, mac: "02:00:00:00:00:20", type: "router", level: 0, parent: { connection: "wired" } }],
      ["binary_sensor.aimesh_rp_ax56", "n2", null, "off", { ...conn, mac: "02:00:00:00:00:30", type: "node", level: 1, parent: { connection: "2ghz", mac: "02:00:00:00:00:10", rssi: "-61", ssid: "" } }],
      ["binary_sensor.aimesh_rp_ax58", "n3", null, "on", { ...conn, mac: "02:00:00:00:00:40", type: "node", level: 1, parent: { connection: "5ghz2", mac: "02:00:00:00:00:21", rssi: "-70", ssid: "" } }],
    ],
    [["device_tracker.phone", "home"], ["device_tracker.old_phone", "not_home"]]
  );
  Object.assign(hass.states["device_tracker.phone"].attributes, { friendly_name: "Phone", node: "02:00:00:00:00:40", connection_type: "5ghz" });
  return hass;
};

test("AsusRouter 0.x: link from the attributes, the last known one of an offline node; two units may be the parent of the last", () => {
  assert.deepEqual(summary(topology(old())), {
    tree: "rt{n2[wireless 2.4-1 last] n1[wired]}",
    orphans: "n3[wireless 5-2](Phone)",
    lost: "",
    partial: true,
  });
  const out = html(old());
  assert.match(out, /RSSI -61 dBm/);
  assert.equal(out.split("last known value").length - 1, 1);
});

test("AsusRouter 0.x: the level tells the parent only when a single unit fits", () => {
  const at = (levels) => {
    const hass = old();
    for (const [name, level] of Object.entries(levels)) {
      const a = hass.states[`binary_sensor.aimesh_${name}`].attributes;
      if (level === null) delete a.level;
      else a.level = level;
    }
    return summary(topology(hass));
  };
  // The unmatched radio at level 2: under the only unit of level 1.
  assert.equal(at({ rp_ax58: 2 }).tree, "rt{n2[wireless 2.4-1 last]{n3[wireless 5-2](Phone)} n1[wired]}");
  assert.equal(at({ rp_ax58: 2 }).partial, false);
  // A cable under a Wi-Fi unit, a level nobody is above, a unit without a level: nothing is guessed.
  assert.match(at({ rt_ax86u: 1 }).orphans, /n1\[wired\]/);
  assert.match(at({ rp_ax58: 3 }).orphans, /n3/);
  assert.match(at({ rp_ax56: null }).orphans, /n3.*n1/);
});

test("show_topology: false keeps the list; show_nodes: false hides both; other integrations are unchanged", () => {
  const list = html(asus(), { show_topology: false });
  assert.ok(list.includes("Network devices") && !list.includes("Mesh topology"));
  assert.ok(!html(asus(), { show_nodes: false }).includes("Mesh topology"));
  for (const name of ["unifi", "deco", "firewalla"]) assert.ok(!html(integrations[name]).includes("Mesh topology"), name);
  // Nodes without any backhaul data: the list, as before.
  const bare = asus(Object.fromEntries(Object.keys(integrations.asusrouter.states).filter((id) => /backhaul/.test(id)).map((id) => [id, null])));
  assert.ok(html(bare).includes("Network devices"));
  assert.ok(html(asus(), {}, RouterMiniCard).includes("Mesh topology"), "detail view of the mini card");
});

test("topology option: completes a unit found, adds one, and describes the mesh of another integration", () => {
  const config = { topology: [{ node: "02:00:00:00:00:40", parent: "ZenWiFi XT9 (Office)" }, { name: "Shed", parent: "garage" }, null, { parent: "router" }] };
  const s = summary(topology(asus(), config));
  assert.equal(s.tree, "router(TV){office[wired](Laptop){garage[unavailable]{topology-1[unknown]} bedroom[wireless 5-2](Tablet)}}");
  assert.equal(s.partial, false);
  const deco = { topology: [{ node: "Office Deco", parent: "router", rssi: "sensor.office_rssi" }] };
  assert.equal(summary(topology(integrations.deco, deco)).tree, "m1{m2[unknown]}");
  const out = html(integrations.deco, deco);
  assert.equal(out.split("Living room Deco</").length + out.split("Office Deco</").length, html(integrations.deco).split("Living room Deco</").length + html(integrations.deco).split("Office Deco</").length);
  assert.ok(out.includes("Garden Deco"), "the units left out of the option stay listed");
  // Circular in the option too.
  const loop = summary(topology(asus(), { topology: [{ name: "A", parent: "B" }, { name: "B", parent: "A" }] }));
  assert.match(loop.orphans, /topology-0\[unknown\] topology-1\[unknown\]/);
  for (const topologyOption of ["x", {}, [1]]) assert.ok(topology(asus(), { topology: topologyOption }));
});

test("names from the integration and the option are escaped", () => {
  const evil = "<img src=x onerror=alert(1)>";
  const out = html(asus({ "sensor.tablet_node": [evil] }, { office: { name: evil }, laptop: { name: evil } }), { topology: [{ name: evil }] });
  assert.ok(!out.includes("<img src=x"));
});

test("the card redraws when a backhaul, its RSSI or a client's node changes; the clients are the mesh's total", () => {
  const hass = asus();
  const card = new RouterCard();
  card._config = {};
  const sig = (h) => {
    card._hass = h;
    return card._signature();
  };
  const before = sig(hass);
  for (const id of ["sensor.zenwifi_xt9_bedroom_backhaul", "sensor.zenwifi_xt9_bedroom_backhaul_rssi", "sensor.tablet_node", "sensor.tablet_connection"])
    assert.ok(before.includes(hass.states[id]), id);
  assert.equal(card._clients(boxFor(hass, {})).n, 21);
});

test("links: the states of both versions; an unknown one is no link", () => {
  assert.deepEqual(plain(meshLink("wireless_2g1")), { kind: "wireless", band: 2.4, radio: 1 });
  assert.deepEqual(plain(meshLink("6ghz")), { kind: "wireless", band: 6, radio: 1 });
  for (const k of ["wired", "moca", "plc", "mlo"]) assert.equal(meshLink(k).kind, k);
  for (const k of ["unknown", "disconnected", "", null, "constructor"]) assert.equal(meshLink(k), null);
});
