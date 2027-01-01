// ---------------------------------------------------------------------------
// Signal of a mesh unit over the last 24 hours, from what Home Assistant recorded (nothing is asked to the router)
// ---------------------------------------------------------------------------
import { fmtNum, numLang, onlineOf, esc } from "./helpers.js";
import { refId } from "./entity-discovery.js";
import { macOf, meshLink } from "./mesh-topology.js";
import { svgIcon } from "./pictures.js";

export const SIGNAL_WINDOW = 864e5;
// Changes of parent or band listed under the curve, the latest first, the others counted ("+3").
export const SIGNAL_CHANGES_MAX = 6;
// mdi:chart-line
export const SIGNAL_ICON = "M16,11.78L20.24,4.45L21.97,5.45L16.74,14.5L10.23,10.75L5.46,19H22V21H2V3H4V17.54L9.5,8L16,11.78Z";

/** The entities the signal of a unit is read from, or [] when nothing tells it. */
export const signalRefs = (n) => (n.rssi || n.legacy ? [...new Set([n.rssi, n.backhaul || n.legacy, n.online].filter(Boolean).map(refId))] : []);

// A row of the recorder: compressed over the WebSocket (`s`, `a`, `lu` in seconds), or a plain state.
const rowOf = (r) => {
  const at = typeof r.lu === "number" ? r.lu * 1000 : Date.parse(r.last_updated ?? r.last_changed);
  return { at, s: { state: r.s ?? r.state, attributes: r.a ?? r.attributes ?? {} } };
};

/**
 * What happened to the link of a unit between `start` and `end`:
 * { curves, bands, changes, min, max }. `curves` are the pieces of the signal, each [[time, dBm]…], never across a change
 * of parent; `bands` the times without one ({ kind: "cut" | "gap" | "wired", from, to }): "cut" only while the unit is
 * said to be offline, "gap" when no reading was recorded; `changes` those of parent and band ({ at, kind, from, to }).
 */
export const signalOf = (history, n, start, end) => {
  const rows = (id) => (id ? (history?.[refId(id)] || []).map(rowOf).filter((r) => Number.isFinite(r.at)).sort((a, b) => a.at - b.at) : []);
  const linkId = n.backhaul || n.legacy;
  const events = [
    ...rows(n.online).map((r) => ({ at: r.at, online: onlineOf(r.s) })),
    ...rows(linkId).map(({ at, s }) => {
      if (n.backhaul) return { at, link: meshLink(s.state), parent: meshLink(s.state) ? macOf(s.attributes.parent) : null };
      const p = s.attributes.parent && typeof s.attributes.parent === "object" ? s.attributes.parent : null;
      const v = Number.parseFloat(p?.rssi);
      return { at, link: meshLink(p?.connection), parent: macOf(p?.mac), ...(n.rssi ? {} : { v: Number.isFinite(v) ? v : null }) };
    }),
    ...rows(n.rssi).map(({ at, s }) => {
      const v = Number.parseFloat(s.state);
      return { at, v: Number.isFinite(v) ? v : null };
    }),
  ].sort((a, b) => a.at - b.at);
  const out = { curves: [], bands: [], changes: [], min: null, max: null };
  const now = { online: null, link: null, parent: null, v: null };
  let known = { parent: null, link: null };
  let curve = null;
  const add = (from, to) => {
    if (to <= from) return;
    const kind = now.online === false ? "cut" : now.link && !["wireless", "mlo"].includes(now.link.kind) ? "wired" : now.v === null ? "gap" : null;
    if (kind) {
      curve = null;
      const last = out.bands.at(-1);
      if (last?.kind === kind && last.to === from) last.to = to;
      else out.bands.push({ kind, from, to });
      return;
    }
    if (!curve) out.curves.push((curve = []));
    curve.push([from, now.v], [to, now.v]);
    out.min = Math.min(out.min ?? now.v, now.v);
    out.max = Math.max(out.max ?? now.v, now.v);
  };
  let at = start;
  for (let i = 0; i < events.length; i++) {
    const e = events[i];
    const t = Math.min(end, Math.max(start, e.at));
    add(at, t);
    at = t;
    for (const k of ["online", "link", "parent", "v"]) if (k in e) now[k] = e[k];
    // What an offline unit last said of its link is not news; the same instant told in several rows is read whole.
    if (now.online === false || events[i + 1]?.at === e.at) continue;
    const before = known;
    known = { parent: now.parent || known.parent, link: now.link || known.link };
    if (e.at < start) continue;
    // A parent written in the card's options does not change.
    if (!n.parent && before.parent && known.parent !== before.parent) {
      curve = null;
      out.changes.push({ at: t, kind: "parent", from: before.parent, to: known.parent });
    }
    const same = (a, b) => a.kind === b.kind && a.band === b.band && a.radio === b.radio;
    if (before.link && !same(before.link, known.link)) out.changes.push({ at: t, kind: "band", from: before.link, to: known.link });
  }
  add(at, end);
  return out;
};

// At most two points (the lowest and the highest) for each of `n` slices of the window: a cut in the signal is never
// averaged out.
export const thinned = (points, start, end, n = 240) => {
  if (points.length <= n * 2) return points;
  const bins = new Map();
  for (const p of points) {
    const k = Math.floor(((p[0] - start) / (end - start)) * n);
    const b = bins.get(k);
    if (!b) bins.set(k, { lo: p, hi: p });
    else if (p[1] < b.lo[1]) b.lo = p;
    else if (p[1] > b.hi[1]) b.hi = p;
  }
  return [points[0], ...[...bins.values()].flatMap(({ lo, hi }) => (lo === hi ? [lo] : lo[0] <= hi[0] ? [lo, hi] : [hi, lo])), points.at(-1)];
};

const SIGNAL_W = 288;
const SIGNAL_H = 56;

export const SIGNAL_STYLE = `
  .sig-btn { font: inherit; font-size: 12px; display: inline-flex; align-items: center; gap: 4px; border: 0; background: none; padding: 2px 6px; margin: -2px 0 -2px auto;
             border-radius: 8px; color: var(--secondary-text-color); cursor: pointer; }
  .sig-btn:hover, .sig-btn[aria-expanded="true"] { color: var(--primary-text-color); background: var(--divider-color, rgba(127,127,127,.2)); }
  .sig-btn .icon { color: inherit; }
  .signal { padding: 6px 0 2px 14px; font-size: 12px; }
  .sig-plot { position: relative; height: 56px; margin-right: 30px; }
  .sig-plot svg { display: block; width: 100%; height: 100%; overflow: visible; }
  .sig-plot .axis { stroke: var(--divider-color, rgba(127,127,127,.25)); stroke-width: 1; vector-effect: non-scaling-stroke; }
  .sig-plot .curve { fill: none; stroke: var(--rc-accent); stroke-width: 1.8; stroke-linejoin: round; stroke-linecap: round; vector-effect: non-scaling-stroke; }
  .sig-plot .mark { stroke: var(--primary-text-color); stroke-width: 1; stroke-dasharray: 3 3; opacity: .65; vector-effect: non-scaling-stroke; }
  .sig-cut { fill: var(--rc-crit); opacity: .3; }
  .sig-gap { fill: url(#sig-hatch); }
  .sig-wired { fill: var(--secondary-text-color); opacity: .14; }
  .sig-hatch { stroke: var(--secondary-text-color); stroke-width: 1; opacity: .55; }
  .sig-y { position: absolute; left: calc(100% + 4px); transform: translateY(-50%); color: var(--secondary-text-color); font-size: 11px; line-height: 1; }
  .sig-n { position: absolute; top: -3px; transform: translateX(-50%); min-width: 14px; height: 14px; line-height: 14px; border-radius: 7px; text-align: center; font-size: 10px;
           background: var(--primary-text-color); color: var(--card-background-color, #fff); }
  .sig-x { display: flex; justify-content: space-between; margin: 3px 30px 0 0; color: var(--secondary-text-color); font-size: 11px; }
  .sig-key { display: flex; flex-wrap: wrap; gap: 2px 12px; margin-top: 4px; color: var(--secondary-text-color); }
  .sig-key > span { display: inline-flex; align-items: center; gap: 4px; }
  .sig-key svg { width: 12px; height: 10px; }
  .sig-log { margin: 4px 0 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 2px; overflow-wrap: anywhere; }
  .sig-log li { display: flex; align-items: flex-start; gap: 5px; }
  .sig-log b { flex: none; min-width: 14px; height: 14px; line-height: 14px; border-radius: 7px; text-align: center; font-size: 10px; font-weight: 400;
               background: var(--primary-text-color); color: var(--card-background-color, #fff); }
`;

const swatch = (kind) => `<svg viewBox="0 0 12 10" aria-hidden="true"><rect width="12" height="10" rx="2" class="sig-${kind}"/></svg>`;

/** The button of a unit that opens its signal. */
export const signalButton = (n, open, t) =>
  `<button type="button" class="sig-btn" data-action="signal" data-id="${esc(n.id)}" aria-expanded="${open}" title="${esc(t("signal_day"))}" aria-label="${esc(`${n.name} · ${t("signal_day")}`)}">${svgIcon(SIGNAL_ICON)}24 h</button>`;

/** The curve, its changes and its key. `parentName` names a parent from its address, `linkText` a link. */
export const signalHtml = (data, { hass, config, t, parentName, linkText }) => {
  if (!data) return `<div class="signal muted" aria-busy="true">…</div>`;
  const { start, end, curves, bands, changes, min, max } = data;
  const time = (at) => {
    const own = hass?.locale?.time_format;
    const h12 = own === "12" ? true : own === "24" ? false : undefined;
    const zone = hass?.locale?.time_zone === "local" ? undefined : hass?.config?.time_zone;
    return new Date(at).toLocaleTimeString(numLang(hass, config), { hour: "2-digit", minute: "2-digit", timeZone: zone, ...(h12 === undefined ? {} : { hour12: h12 }) });
  };
  if (min === null && !changes.length && !bands.some((b) => b.kind !== "gap")) return `<div class="signal muted">${esc(t("signal_none"))}</div>`;
  // The scale goes by tens and spans 20 dB at least: a steady signal stays a flat line.
  const top = Math.ceil((max ?? -50) / 10) * 10;
  const bottom = Math.min(Math.floor((min ?? -70) / 10) * 10, top - 20);
  const x = (at) => Math.round(((at - start) / (end - start)) * SIGNAL_W * 10) / 10;
  const y = (v) => Math.round(((top - v) / (top - bottom)) * SIGNAL_H * 10) / 10;
  const rects = bands.map((b) => `<rect class="sig-${b.kind}" x="${x(b.from)}" y="0" width="${Math.max(0.8, x(b.to) - x(b.from)).toFixed(1)}" height="${SIGNAL_H}"><title>${esc(`${time(b.from)} – ${time(b.to)}`)}</title></rect>`);
  // A clear break at a change of parent, where the two links would otherwise touch.
  const cuts = changes.filter((c) => c.kind === "parent").map((c) => c.at);
  const near = (end - start) * 0.008;
  const apart = (c) => {
    const kept = c.filter(([at]) => !cuts.some((t) => Math.abs(at - t) < near));
    return kept.length > 1 ? kept : c;
  };
  const lines = curves.map(apart).map((c) => `<path class="curve" d="M${thinned(c, start, end).map(([at, v]) => `${x(at)} ${y(v)}`).join("L")}"/>`);
  // The parent and the band changed at once: one mark, one line.
  const grouped = [];
  for (const c of changes) {
    const last = grouped.at(-1);
    if (last && c.at - last.at < 6e4 && !last.all.some((o) => o.kind === c.kind)) last.all.push(c);
    else grouped.push({ at: c.at, all: [c] });
  }
  const shown = grouped.slice(-SIGNAL_CHANGES_MAX);
  const marks = shown.map((c) => `<path class="mark" d="M${x(c.at)} 0V${SIGNAL_H}"/>`);
  const nums = shown.map((c, i) => `<span class="sig-n" style="left:${((x(c.at) / SIGNAL_W) * 100).toFixed(1)}%">${i + 1}</span>`);
  const say = (c) => (c.kind === "parent" ? `${t("signal_parent")} · ${parentName(c.from)} → ${parentName(c.to)}` : `${t("link")} · ${linkText(c.from)} → ${linkText(c.to)}`);
  const log = shown.map((c, i) => `<li><b>${i + 1}</b><span>${esc([time(c.at), ...c.all.map(say)].join(" · "))}</span></li>`).reverse();
  if (grouped.length > shown.length) log.push(`<li class="muted">+${grouped.length - shown.length}</li>`);
  const num = (v) => fmtNum(v, hass, config);
  const range = min === null ? "" : `<span>${esc(min === max ? `${num(min)} dBm` : `${num(min)} … ${num(max)} dBm`)}</span>`;
  const key = [["cut", "signal_cut"], ["gap", "signal_gap"]].filter(([k]) => bands.some((b) => b.kind === k)).map(([k, s]) => `<span>${swatch(k)}${esc(t(s))}</span>`);
  if (bands.some((b) => b.kind === "wired")) key.push(`<span>${swatch("wired")}${esc(t("wired"))}</span>`);
  return `<div class="signal">
    <div class="sig-plot"><svg viewBox="0 0 ${SIGNAL_W} ${SIGNAL_H}" preserveAspectRatio="none" role="img" aria-label="${esc(t("signal_day"))}">
      <defs><pattern id="sig-hatch" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path class="sig-hatch" d="M0 0V5"/></pattern></defs>
      <path class="axis" d="M0 0H${SIGNAL_W}M0 ${SIGNAL_H}H${SIGNAL_W}"/>${rects.join("")}${marks.join("")}${lines.join("")}</svg>
      <span class="sig-y" style="top:0">${num(top)}</span><span class="sig-y" style="top:100%">${num(bottom)}</span>${nums.join("")}</div>
    <div class="sig-x"><span>${esc(time(start))}</span><span>${esc(time((start + end) / 2))}</span><span>${esc(time(end))}</span></div>
    <div class="sig-key">${range}${key.join("")}</div>
    ${log.length ? `<ol class="sig-log">${log.join("")}</ol>` : ""}</div>`;
};
