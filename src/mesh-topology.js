// ---------------------------------------------------------------------------
// Mesh topology: the units of a mesh as a tree, each with its backhaul link and the clients known to be on it
// ---------------------------------------------------------------------------
import { index, isEntityId, refId, sharesEntry, shortName } from "./entity-discovery.js";
import { noValue, num, onlineOf } from "./helpers.js";

export const MAC = /^[0-9a-f]{2}(:[0-9a-f]{2}){5}$/;
export const macOf = (v) => {
  const m = String(v ?? "").trim().toLowerCase().replace(/-/g, ":");
  return MAC.test(m) ? m : null;
};

// Bands: AsusRouter 1.x ("wireless_5g2") and 0.x ("5ghz2"), as [GHz, radio].
export const MESH_BANDS = {
  "2g1": [2.4, 1], "2g2": [2.4, 2], "5g1": [5, 1], "5g2": [5, 2], "6g1": [6, 1], "6g2": [6, 2],
  "2ghz": [2.4, 1], "5ghz": [5, 1], "5ghz2": [5, 2], "6ghz": [6, 1],
};
export const MESH_MEDIA = ["wired", "moca", "plc", "mlo"];
/** A link from its state: { kind, band, radio }, or null when it names no link the card knows. */
export const meshLink = (v) => {
  const k = String(v ?? "").toLowerCase().replace(/^wireless_/, "");
  if (MESH_MEDIA.includes(k)) return { kind: k };
  return Object.hasOwn(MESH_BANDS, k) ? { kind: "wireless", band: MESH_BANDS[k][0], radio: MESH_BANDS[k][1] } : null;
};

/** The `topology` option: the entries that name a unit ({ node, name, parent, online, backhaul, rssi, clients }). */
export const meshOverrides = (config) =>
  (Array.isArray(config?.topology) ? config.topology : []).filter((o) => o && typeof o === "object" && (o.node || o.name));

export const meshMacs = (dev) => (dev?.identifiers || []).map((x) => macOf(x?.[1])).filter(Boolean);

/** The one item a text names, by id, MAC address or name; null when none or several (two units of the same name). */
export const meshFind = (items, text) => {
  const v = String(text ?? "").trim();
  if (!v) return null;
  const mac = macOf(v);
  const exact = items.find((n) => n.id === v || (mac && n.macs.includes(mac)));
  if (exact) return exact;
  const named = items.filter((n) => n.names.some((x) => x.toLowerCase() === v.toLowerCase()));
  return named.length === 1 ? named[0] : null;
};

// The clients whose unit the integration can tell. A monitored client (AsusRouter 1.x) is a device with a node sensor;
// a tracker tells it in its attributes (0.x), or through the unit its device is linked to (after 1.0).
export const meshClients = (hass, box, keys) => {
  const idx = index(hass);
  const monitored = new Map();
  const others = [];
  const entries = (idx.byPlatform.get(box.profile.platform) || []).filter((e) => !e.device_id || sharesEntry(hass.devices?.[e.device_id], box.device));
  for (const e of entries) if (e.translation_key === keys.clientNode) monitored.set(e.device_id, { device: e.device_id, node: e.entity_id, link: null, trackers: [] });
  for (const e of entries) {
    const client = monitored.get(e.device_id);
    if (client && e.translation_key === keys.clientLink) client.link = e.entity_id;
    else if (e.entity_id.startsWith("device_tracker.")) {
      if (client) client.trackers.push(e.entity_id);
      else others.push({ device: e.device_id, node: null, link: null, trackers: [e.entity_id] });
    }
  }
  return [...monitored.values(), ...others];
};

/** The entities the topology is read from: { root, nodes, clients }, or null when there is nothing to draw. Cached on
 *  the box (one per registry and set of states) and the option. */
export const _meshRefs = new WeakMap();
export const meshRefs = (hass, box, config) => {
  const overrides = meshOverrides(config);
  const keys = box?.profile?.mesh;
  // Seen from one of its units, the mesh has no root.
  if (!box?.device || (!overrides.length && (!keys || box.device.via_device_id || !box.nodes.length))) return null;
  const cacheKey = JSON.stringify(overrides);
  const hit = _meshRefs.get(box);
  if (hit?.key === cacheKey) return hit.refs;
  const idx = index(hass);
  const own = (device, key) => (key && idx.byDevice.get(device)?.find((e) => e.platform === box.profile.platform && e.translation_key === key)?.entity_id) || null;
  const named = (dev, name) => [...new Set([dev?.name, dev?.name_by_user, name].filter(Boolean).map(String))];
  const main = box.nodes.find((n) => n.main);
  const rootClients = main?.clients || own(box.device.id, keys?.clients);
  const root = {
    id: box.device.id, name: box.device.name_by_user || box.device.name || "", names: named(box.device), macs: meshMacs(box.device),
    devName: box.device.name, model: box.device.model || "", main: true, online: main?.online || null, clients: rootClients, entity: main?.entity || rootClients || box.scalars.wan || null,
  };
  const found = box.nodes.filter((n) => !n.main).map((n) => {
    const dev = hass.devices?.[n.id];
    const backhaul = own(n.id, keys?.backhaul);
    const online = own(n.id, keys?.online) || n.online;
    // AsusRouter 0.x has no backhaul sensor: the link is in the attributes of the unit's connectivity sensor.
    return { ...n, names: named(dev, n.name), macs: meshMacs(dev), devName: dev?.name, online, backhaul, legacy: keys && !backhaul ? n.online : null, rssi: own(n.id, keys?.rssi) };
  });
  const listed = new Set();
  for (const [i, o] of overrides.entries()) {
    let n = meshFind(found, o.node) || meshFind(found, o.name);
    if (!n) {
      n = { id: String(o.node || `topology-${i}`), name: String(o.name || o.node), names: named(null, o.name || o.node), macs: [macOf(o.node)].filter(Boolean), model: "", online: null, clients: null };
      if (found.some((x) => x.id === n.id)) continue;
      found.push(n);
    } else if (o.name) Object.assign(n, { name: String(o.name), names: [...n.names, String(o.name)] });
    listed.add(n);
    for (const k of ["online", "backhaul", "rssi", "clients"]) if (isEntityId(o[k])) n[k] = o[k];
    if (isEntityId(o.backhaul)) n.legacy = null;
    if (o.parent) n.parent = String(o.parent);
    n.entity = n.online || n.backhaul || n.clients || n.entity || null;
  }
  // Another integration's units: those of the option only. The services of an AsusRouter entry (VPN…) have no MAC.
  const nodes = found.filter((n) => listed.has(n) || (keys && (n.backhaul || n.macs.length)));
  const refs = nodes.length ? { root, nodes, clients: keys ? meshClients(hass, box, keys) : [], overridden: overrides.length > 0 } : null;
  _meshRefs.set(box, { key: cacheKey, refs });
  return refs;
};

/** Entities whose state the topology shows, for the render signature. */
export const meshEntities = (refs) =>
  refs ? [...refs.nodes.flatMap((n) => [n.online, n.backhaul, n.rssi, n.clients]), refs.root.online, refs.root.clients, ...refs.clients.flatMap((c) => [c.node, c.link, ...c.trackers])].filter(Boolean).map(refId) : [];

// The backhaul of a unit: { link, status, parent, last, rssi, level }. `status` is "ok", "unknown" (no value, or nothing says
// it) or "unavailable"; `last` marks a value kept from before the unit went offline.
export const meshBackhaul = (hass, n) => {
  const s = hass.states[n.backhaul || n.legacy];
  const a = s?.attributes || {};
  if (s?.state === "unavailable") return { link: null, status: "unavailable", parent: null, last: false, rssi: null };
  if (n.backhaul) {
    const link = noValue(s) ? null : meshLink(s.state);
    return { link, status: link ? "ok" : "unknown", parent: macOf(a.parent), last: false, rssi: null };
  }
  // 0.x updates these attributes only while the unit is online: once it is offline they are its last known link.
  const p = a.parent && typeof a.parent === "object" ? a.parent : null;
  const link = meshLink(p?.connection);
  return { link, status: link ? "ok" : "unknown", parent: macOf(p?.mac), last: !!link && onlineOf(s) === false, rssi: num({ state: p?.rssi }), level: num({ state: a.level }) };
};

// AsusRouter 0.x gives the address of the parent's radio, seldom that of a unit, and none on a cable; but it gives each
// unit's level, the Wi-Fi hops up to the router (0 on a cable to it). A wireless unit hangs from one a level above, a
// wired one of level 0 from another of level 0: the parent is known when a single unit fits. Null otherwise, or when a
// unit has no level.
export const levelParent = (n, root, nodes) => {
  const level = n.up.level;
  if (!Number.isInteger(level) || !n.up.link || nodes.some((x) => !Number.isInteger(x.up.level))) return null;
  const wired = n.up.link.kind === "wired";
  if (wired ? level !== 0 : level < 1) return null;
  const above = wired ? 0 : level - 1;
  const fits = [...(above === 0 ? [root] : []), ...nodes.filter((x) => x !== n && x.up.level === above)];
  return fits.length === 1 ? fits[0] : null;
};

// The unit a client is on: { node, status, last, link }, or null when nothing is to be shown (an absent client without
// a last known unit, a client the integration says nothing about).
export const meshPlace = (hass, c, units, byId) => {
  const states = c.trackers.map((id) => hass.states[id]);
  const online = states.some((s) => s?.state === "home") ? true : states.some((s) => s?.state === "not_home") ? false : null;
  // Linked to a unit, not to the router: before 1.1 every client is linked to the router, which tells nothing.
  const via = byId.get(hass.devices?.[c.device]?.via_device_id);
  const linked = via && !via.main ? via : null;
  if (c.node) {
    const s = hass.states[c.node];
    if (!noValue(s)) {
      // The sensor gives the unit's name: two units of the same name are told apart by the device link, else not at all.
      const same = units.filter((n) => n.devName === s.state);
      const node = same.length === 1 ? same[0] : same.includes(linked) ? linked : null;
      return { node, status: node ? "ok" : "unknown", said: s.state, last: false, link: meshLink(hass.states[c.link]?.state) };
    }
    if (linked) return { node: linked, status: "ok", last: true, link: null };
    if (s?.state === "unavailable") return { node: null, status: "unavailable", last: false, link: null };
    return online ? { node: null, status: "unknown", last: false, link: null } : null;
  }
  const a = states[0]?.attributes || {};
  const mac = macOf(a.node);
  if (mac && online) {
    const node = units.find((n) => n.macs.includes(mac)) || null;
    return { node, status: node ? "ok" : "unknown", last: false, link: meshLink(a.connection_type) };
  }
  return linked ? { node: linked, status: "ok", last: !online, link: null } : null;
};

/**
 * The topology: { root, orphans, clients, partial }. Each unit has its `kids` and `clients`; `orphans` are the units
 * whose parent is unknown (not reported, or circular), with what hangs from them; `clients` those on an unknown unit.
 * Null when the integration tells no link at all.
 */
export const meshTopology = (hass, refs) => {
  if (!refs) return null;
  const fresh = (n) => ({ ...n, kids: [], clients: [] });
  const root = fresh(refs.root);
  const nodes = refs.nodes.map((n) => ({ ...fresh(n), up: meshBackhaul(hass, n) }));
  if (!refs.overridden && !nodes.some((n) => n.backhaul || n.up.link)) return null;
  const units = [root, ...nodes];
  const byId = new Map(units.map((n) => [n.id, n]));
  const parentOf = new Map();
  for (const n of nodes) {
    const parent = n.parent ? meshFind(units, n.parent) || (n.parent.toLowerCase() === "router" ? root : null) : units.find((x) => n.up.parent && x.macs.includes(n.up.parent)) || levelParent(n, root, nodes);
    if (parent && parent !== n) parentOf.set(n, parent);
  }
  // Units going round in circles: none of them has a known way up, so each is listed apart.
  const circular = nodes.filter((n) => {
    const seen = new Set();
    for (let p = parentOf.get(n); p && !seen.has(p); p = parentOf.get(p)) {
      if (p === n) return true;
      seen.add(p);
    }
    return false;
  });
  for (const n of circular) parentOf.delete(n);
  const orphans = [];
  for (const n of nodes) (parentOf.get(n)?.kids || orphans).push(n);
  const lost = [];
  for (const c of refs.clients) {
    const at = meshPlace(hass, c, units, byId);
    if (!at) continue;
    const dev = hass.devices?.[c.device];
    const entity = c.node || c.trackers[0];
    (at.node?.clients || lost).push({ ...at, id: entity, entity, name: dev?.name_by_user || dev?.name || shortName(hass, entity) });
  }
  for (const list of [lost, ...units.map((n) => n.clients)]) list.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
  return { root, orphans, clients: lost, partial: orphans.length > 0 };
};
