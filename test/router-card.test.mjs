// Discovery: each mock is shaped like what its integration really creates (translation keys or English names, device
// classes, units, attributes, devices), and the router must get the slots the card shows.
import assert from "node:assert/strict";
import { test } from "node:test";
import { integrations, mock } from "../scripts/mock-states.mjs";
import { load } from "./load.mjs";

const { discover, listDevices, boxFor, stateOf, onlineOf, fmtRate, toBps, bootSec, speedtestOf, kindOf, profileOf, cleanEntities, sameSig, rcIsNight } = load("router-card.js", [
  "discover",
  "listDevices",
  "boxFor",
  "stateOf",
  "onlineOf",
  "fmtRate",
  "toBps",
  "bootSec",
  "speedtestOf",
  "kindOf",
  "profileOf",
  "cleanEntities",
  "sameSig",
  "rcIsNight",
]);
// Plain copies of objects built in the card's context, for deepEqual.
const plain = (v) => JSON.parse(JSON.stringify(v));
const rate = (unit = "kB/s") => ({ unit_of_measurement: unit, device_class: "data_rate" });
const pct = { unit_of_measurement: "%" };

test("UniFi: the gateway first, its WAN port rates, system, update, and its access points and switch", () => {
  const hass = integrations.unifi;
  assert.equal(listDevices(hass)[0].value, "udm");
  const box = discover(hass, undefined, {});
  assert.equal(box.kind, "router");
  const sc = box.scalars;
  assert.equal(sc.rate_down, "sensor.dream_machine_pro_port_9_wan_rx");
  assert.equal(sc.rate_up, "sensor.dream_machine_pro_port_9_wan_tx");
  assert.equal(sc.cpu, "sensor.dream_machine_pro_cpu_utilization");
  assert.equal(sc.ram, "sensor.dream_machine_pro_memory_utilization");
  assert.equal(sc.boot, "sensor.dream_machine_pro_uptime");
  assert.equal(sc.latency, "sensor.dream_machine_pro_wan_latency");
  assert.equal(sc.update, "update.dream_machine_pro");
  assert.equal(sc.reboot, "button.dream_machine_pro_restart");
  assert.equal(box.temps.length, 2);
  assert.deepEqual(plain(box.wifi.map((w) => w.id)).sort(), ["switch.guest_wifi", "switch.home_wifi"]);
  assert.deepEqual(plain(box.nodes.map((n) => n.name)), ["AP Living room", "AP Office", "Switch Garage"]);
  assert.equal(onlineOf(hass.states[box.nodes[2].online]), false);
});

// "Track network devices" gives the gateway, the access points and the switch a tracker too (#44).
const tracked = (hass, trackers, devices = {}) => {
  const out = { ...hass, states: { ...hass.states }, entities: { ...hass.entities }, devices: { ...hass.devices, ...devices } };
  for (const [id, device_id, state] of trackers) {
    out.states[id] = { entity_id: id, state, attributes: { source_type: "router" } };
    out.entities[id] = { entity_id: id, device_id, platform: "unifi" };
  }
  return out;
};
const UNITS = [
  ["device_tracker.dream_machine_pro", "udm", "home"],
  ["device_tracker.ap_living_room", "ap1", "home"],
  ["device_tracker.ap_office", "ap2", "home"],
  ["device_tracker.switch_garage", "sw1", "not_home"],
];

test("UniFi: tracked access points and switches stay network devices and are not counted as clients (#44)", () => {
  const box = discover(tracked(integrations.unifi, UNITS), undefined, {});
  assert.equal(box.id, "udm");
  assert.deepEqual(plain(box.nodes.map((n) => n.name)), ["AP Living room", "AP Office", "Switch Garage"]);
  assert.deepEqual(plain(box.trackers), []);
});

test("UniFi: the tracked clients are still counted, and none is taken for a network device (#44)", () => {
  const entry = integrations.unifi.devices.udm.config_entries;
  const phone = { id: "phone", name: "Phone", config_entries: entry };
  const hass = tracked(integrations.unifi, [...UNITS, ["device_tracker.phone", "phone", "home"]], { phone });
  // A client's own sensors do not make it a network device.
  hass.states["sensor.phone_rx"] = { entity_id: "sensor.phone_rx", state: "1", attributes: { device_class: "data_rate", unit_of_measurement: "MB/s" } };
  hass.entities["sensor.phone_rx"] = { entity_id: "sensor.phone_rx", device_id: "phone", platform: "unifi", translation_key: "client_bandwidth_rx" };
  const box = discover(hass, undefined, {});
  assert.deepEqual(plain(box.trackers), ["device_tracker.phone"]);
  assert.equal(box.nodes.some((n) => n.id === "phone"), false);
});

test("UniFi: no client tracked and no clients sensor on the gateway, the Wi-Fi networks' clients are added up (#44)", () => {
  const { RouterCard } = load("router-card.js", ["RouterCard"]);
  const entry = integrations.unifi.devices.udm.config_entries;
  const wlan = (id) => ({ id, name: id, config_entries: entry, entry_type: "service" });
  const hass = tracked(integrations.unifi, UNITS, { home: wlan("home"), guest: wlan("guest") });
  delete hass.entities["sensor.dream_machine_pro_clients"];
  for (const [id, n] of [["home", 21], ["guest", 3]]) {
    hass.states[`sensor.${id}_clients`] = { entity_id: `sensor.${id}_clients`, state: String(n), attributes: {} };
    hass.entities[`sensor.${id}_clients`] = { entity_id: `sensor.${id}_clients`, device_id: id, platform: "unifi", translation_key: "wlan_clients" };
  }
  const card = new RouterCard();
  card._hass = hass;
  card._config = {};
  assert.equal(card._clients(discover(hass, undefined, {})).n, 24);
});

test("UniFi: the ports are child devices of the gateway (Home Assistant 2026.9), its WAN rates still found", () => {
  const { udm } = integrations.unifi.devices;
  const port = { id: "port9", name: "WAN", parent_device_id: "udm", via_device_id: null, config_entries: udm.config_entries };
  const hass = tracked(integrations.unifi, [], { port9: port });
  for (const way of ["rx", "tx"]) {
    const id = `sensor.dream_machine_pro_port_9_wan_${way}`;
    hass.entities[id] = { ...hass.entities[id], device_id: "port9" };
  }
  assert.ok(!listDevices(hass).some((d) => d.value === "port9"), "a port is not a router");
  const box = discover(hass, undefined, {});
  assert.equal(box.id, "udm");
  assert.equal(box.scalars.rate_down, "sensor.dream_machine_pro_port_9_wan_rx");
  assert.equal(box.scalars.rate_up, "sensor.dream_machine_pro_port_9_wan_tx");
  assert.deepEqual(plain(box.nodes.map((n) => n.name)), ["AP Living room", "AP Office", "Switch Garage"]);
});

test("UniFi: an access point picked as the device is drawn as an access point", () => {
  const hass = integrations.unifi;
  assert.equal(kindOf(profileOf("unifi"), hass.devices.ap1, {}), "ap");
  assert.equal(kindOf(profileOf("unifi"), hass.devices.udm, {}), "router");
  assert.equal(kindOf(profileOf("unifi"), hass.devices.udm, { kind: "firewall" }), "firewall");
});

test("Firewalla: metrics read from the system status attributes, speed test, AP7 with its clients", () => {
  const hass = integrations.firewalla;
  const box = discover(hass, undefined, {});
  assert.equal(box.kind, "firewall");
  const sc = box.scalars;
  assert.equal(stateOf(hass, sc.cpu).state, "7.4");
  assert.equal(stateOf(hass, sc.ram).state, "38.2");
  assert.equal(stateOf(hass, sc.ip).state, "203.0.113.24");
  assert.equal(stateOf(hass, sc.clients).state, "46");
  assert.equal(Math.round(bootSec(stateOf(hass, sc.boot))), 41 * 86400 + 7200);
  // The networks (LAN, VLAN, WAN) say whether a network is set up, not whether it is online.
  assert.equal(sc.wan, undefined);
  assert.equal(sc.st_down, "sensor.firewalla_gold_plus_wan_speed_test_download");
  assert.equal(sc.st_ping, "sensor.firewalla_gold_plus_wan_speed_test_latency");
  assert.equal(sc.latency, "sensor.firewalla_gold_plus_wan_ping_latency");
  assert.deepEqual(plain(speedtestOf(hass, box, {})), {
    download: "sensor.firewalla_gold_plus_wan_speed_test_download",
    upload: "sensor.firewalla_gold_plus_wan_speed_test_upload",
    ping: "sensor.firewalla_gold_plus_wan_speed_test_latency",
  });
  assert.deepEqual(plain(box.wifi.map((w) => w.id)), ["switch.firewalla_gold_plus_ssid_home"]);
  assert.equal(box.nodes.length, 1);
  assert.equal(stateOf(hass, box.nodes[0].clients).state, "14");
});

test("TP-Link Deco: the total rates, the smoothed CPU, every Deco with its clients, the main one first", () => {
  const hass = integrations.deco;
  const box = discover(hass, undefined, {});
  assert.equal(box.kind, "mesh");
  assert.equal(box.scalars.rate_down, "sensor.total_down");
  assert.equal(box.scalars.rate_up, "sensor.total_up");
  assert.equal(box.scalars.cpu, "sensor.living_room_deco_cpu_usage");
  assert.equal(box.scalars.wan, "binary_sensor.living_room_deco_internet_online");
  assert.equal(box.scalars.ip, undefined, "the Deco's own LAN address is not the WAN IP");
  assert.deepEqual(plain(box.nodes.map((n) => [n.name, !!n.main])), [
    ["Living room Deco", true],
    ["Garden Deco", false],
    ["Office Deco", false],
  ]);
  assert.equal(box.trackers.length, 25);
});

test("OPNsense: the WAN interface rates, not the LAN ones; gateway status, delay and loss; disk and load", () => {
  const hass = integrations.opnsense;
  const sc = discover(hass, undefined, {}).scalars;
  assert.equal(sc.rate_down, "sensor.opnsense_interface_wan_traffic_in_rate");
  assert.equal(sc.rate_up, "sensor.opnsense_interface_wan_traffic_out_rate");
  assert.equal(sc.ram, "sensor.opnsense_memory_used_percentage");
  assert.equal(sc.disk, "sensor.opnsense_filesystem_used_percentage_root");
  assert.equal(sc.load, "sensor.opnsense_system_load_average_one_minute");
  assert.equal(sc.wan, "sensor.opnsense_gateway_wan_gw_status");
  assert.equal(onlineOf(hass.states[sc.wan]), true);
  assert.equal(sc.loss, "sensor.opnsense_gateway_wan_gw_loss");
});

test("ASUSWRT: rates in Mbit/s, last boot, connected devices, radio temperatures", () => {
  const hass = integrations.asuswrt;
  const box = discover(hass, undefined, {});
  assert.equal(box.scalars.rate_down, "sensor.rt_ax88u_pro_download_speed");
  assert.equal(box.scalars.clients, "sensor.rt_ax88u_pro_devices_connected");
  assert.equal(box.temps.length, 3);
  assert.equal(fmtRate(toBps(hass.states[box.scalars.rate_down]), { language: "en" }, {}), "26.6 MB/s");
  assert.equal(fmtRate(toBps(hass.states[box.scalars.rate_down]), { language: "fr" }, { rate_unit: "bits" }), "212 Mb/s");
});

test("MikroTik: rates on the interface devices, the WAN one first; interfaces are not network devices", () => {
  const hass = mock(
    "mikrotik_router",
    {
      rb: { name: "Mikrotik hAP ax3", model: "C53UiG+5HPaxD2HPaxD", sw_version: "7.19" },
      e1: { name: "Mikrotik ether1-WAN", via: "rb" },
      e2: { name: "Mikrotik ether2", via: "rb" },
    },
    [
      ["sensor.mikrotik_hap_ax3_cpu_load", "rb", null, "4", pct],
      ["sensor.mikrotik_hap_ax3_memory_usage", "rb", null, "21", pct],
      ["sensor.mikrotik_hap_ax3_uptime", "rb", null, "2026-11-01T10:00:00+00:00", { device_class: "timestamp" }],
      ["sensor.mikrotik_ether2_tx", "e2", null, "800", rate("B/s")],
      ["sensor.mikrotik_ether2_rx", "e2", null, "100", rate("B/s")],
      ["sensor.mikrotik_ether1_wan_tx", "e1", null, "1200", rate("B/s")],
      ["sensor.mikrotik_ether1_wan_rx", "e1", null, "98000", rate("B/s")],
      ["binary_sensor.mikrotik_ether1_wan_connection", "e1", null, "on", { device_class: "connectivity" }],
    ]
  );
  const box = discover(hass, "rb", {});
  assert.equal(box.scalars.rate_down, "sensor.mikrotik_ether1_wan_rx");
  assert.equal(box.scalars.rate_up, "sensor.mikrotik_ether1_wan_tx");
  assert.equal(box.scalars.wan, "binary_sensor.mikrotik_ether1_wan_connection");
  assert.equal(box.nodes.length, 0);
  assert.deepEqual(plain(listDevices(hass).map((d) => d.value)), ["rb"]);
});

test("MikroTik Extended: same discovery as MikroTik Router; routes and WireGuard peers are not the WAN", () => {
  const hass = mock(
    "mikrotik_extended",
    {
      rb: { name: "Mikrotik hEX S", model: "RB760iGS", sw_version: "7.20" },
      e1: { name: "Mikrotik ether1-WAN", via: "rb" },
      e2: { name: "Mikrotik ether2", via: "rb" },
      wg: { name: "Mikrotik WireGuard", via: "rb" },
    },
    [
      ["sensor.mikrotik_hex_s_cpu_load", "rb", "system_cpu_load", "7", pct],
      ["sensor.mikrotik_hex_s_memory_usage", "rb", "system_memory_usage", "34", pct],
      ["sensor.mikrotik_hex_s_uptime", "rb", "system_uptime", "2026-11-01T10:00:00+00:00", { device_class: "timestamp" }],
      ["sensor.mikrotik_ether2_tx", "e2", "traffic_tx", "800", rate("B/s")],
      ["sensor.mikrotik_ether2_rx", "e2", "traffic_rx", "100", rate("B/s")],
      ["sensor.mikrotik_ether1_wan_tx", "e1", "traffic_tx", "1200", rate("B/s")],
      ["sensor.mikrotik_ether1_wan_rx", "e1", "traffic_rx", "98000", rate("B/s")],
      ["binary_sensor.mikrotik_ether1_wan_connection", "e1", "interface_connection", "on", { device_class: "connectivity" }],
      ["binary_sensor.mikrotik_wireguard_peer_connected", "wg", "wireguard_peer", "off", { device_class: "connectivity" }],
    ]
  );
  const box = discover(hass, "rb", {});
  assert.equal(box.profile.name, "MikroTik");
  assert.equal(box.scalars.cpu, "sensor.mikrotik_hex_s_cpu_load");
  assert.equal(box.scalars.rate_down, "sensor.mikrotik_ether1_wan_rx");
  assert.equal(box.scalars.rate_up, "sensor.mikrotik_ether1_wan_tx");
  assert.equal(box.scalars.wan, "binary_sensor.mikrotik_ether1_wan_connection");
  assert.equal(box.nodes.length, 0);
  assert.deepEqual(plain(listDevices(hass).map((d) => d.value)), ["rb"]);
});

test("Linksys Velop and NETGEAR: the integration's own keys win (WAN status, speed test bandwidth)", () => {
  const velop = mock(
    "linksys_velop",
    { mesh: { name: "Velop Mesh", model: "Velop" } },
    [
      ["binary_sensor.velop_mesh_wan_status", "mesh", "wan_status", "on", { device_class: "connectivity" }],
      ["sensor.velop_mesh_wan_ip", "mesh", "wan_ip", "198.51.100.7", {}],
      ["sensor.velop_mesh_online_devices", "mesh", "online_devices", "21", {}],
      ["sensor.velop_mesh_download_bandwidth", "mesh", "download_bandwidth", "512", rate("Mbit/s")],
      ["sensor.velop_mesh_upload_bandwidth", "mesh", "upload_bandwidth", "48", rate("Mbit/s")],
      ["button.velop_mesh_reboot_the_whole_mesh", "mesh", "reboot_mesh", "unknown", { device_class: "restart" }],
    ]
  );
  const v = discover(velop, undefined, {}).scalars;
  assert.equal(v.wan, "binary_sensor.velop_mesh_wan_status");
  assert.equal(v.ip, "sensor.velop_mesh_wan_ip");
  assert.equal(v.clients, "sensor.velop_mesh_online_devices");
  assert.equal(v.st_down, "sensor.velop_mesh_download_bandwidth");
  assert.equal(v.rate_down, undefined, "a speed test result is not traffic");
  assert.equal(v.reboot, undefined, "rebooting the whole mesh is not the device's restart");
  const netgear = mock(
    "netgear",
    { r: { name: "Orbi RBR860", model: "RBR860" } },
    [
      ["sensor.orbi_rbr860_downlink_bandwidth", "r", "downlink_bandwidth", "940", rate("Mbit/s")],
      ["sensor.orbi_rbr860_cpu_utilization", "r", "cpu_utilization", "15", pct],
    ]
  );
  assert.equal(discover(netgear, undefined, {}).scalars.st_down, "sensor.orbi_rbr860_downlink_bandwidth");
});

test("OpenWrt (FaserF): WAN interface rates, mwan state, public IP, storage, firmware update", () => {
  const hass = mock(
    "openwrt",
    { r: { name: "OpenWrt", model: "Banana Pi BPI-R4", sw_version: "24.10.4" } },
    [
      ["sensor.openwrt_wan_rx_rate", "r", "net_rx_rate", "5400", rate("kB/s")],
      ["sensor.openwrt_wan_tx_rate", "r", "net_tx_rate", "640", rate("kB/s")],
      ["sensor.openwrt_lan_rx_rate", "r", "net_rx_rate", "700", rate("kB/s")],
      ["binary_sensor.openwrt_wan_mwan_online", "r", "mwan_online", "on", { device_class: "connectivity" }],
      ["sensor.openwrt_public_ip", "r", "public_ip", "192.0.2.10", {}],
      ["sensor.openwrt_cpu_usage", "r", "cpu_usage", "3", pct],
      ["sensor.openwrt_memory_usage", "r", "memory_usage", "35", pct],
      ["sensor.openwrt_storage_usage", "r", "storage_usage", "12", pct],
      ["sensor.openwrt_connected_clients", "r", "connected_clients", "19", {}],
      ["button.openwrt_reboot", "r", "reboot", "unknown", { device_class: "restart" }],
      ["button.openwrt_wan_reconnect", "r", "interface_reconnect", "unknown", { device_class: "restart" }],
      ["update.openwrt_firmware", "r", "firmware_update", "off", {}],
    ]
  );
  const sc = discover(hass, undefined, {}).scalars;
  assert.equal(sc.rate_down, "sensor.openwrt_wan_rx_rate");
  assert.equal(sc.rate_up, "sensor.openwrt_wan_tx_rate");
  assert.equal(sc.wan, "binary_sensor.openwrt_wan_mwan_online");
  assert.equal(sc.ip, "sensor.openwrt_public_ip");
  assert.equal(sc.disk, "sensor.openwrt_storage_usage");
  assert.equal(sc.clients, "sensor.openwrt_connected_clients");
  assert.equal(sc.reboot, "button.openwrt_reboot");
  assert.equal(sc.update, "update.openwrt_firmware");
});

test("OpenWrt ubus (#24): access points count their `connected_clients` (unit \"clients\"), never a BSSID or SSID", () => {
  const keys = ["ssid", "bssid", "channel", "mode", "hardware_mode", "ht_mode", "country", "connected_clients"];
  const devices = { r: { name: "OpenWrt", model: "GL-MT6000" }, hub: { name: "Access Points", via: "r" } };
  const rows = [["sensor.openwrt_cpu_usage", "r", null, "3", pct], ["sensor.access_points_total_wireless_clients", "hub", null, "27", { unit_of_measurement: "clients" }]];
  const aps = { a: ["Home 2G", "96:83:C4:DA:C7:2F", "0"], b: ["Home 5G", "94:83:C4:DA:C7:30", "4"], c: ["Office", "94:83:C4:DA:C7:31", "unavailable"] };
  for (const [d, [name, bssid, n]] of Object.entries(aps)) {
    devices[d] = { name, model: "Access Point", via: "hub" };
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "_");
    const value = { ssid: name, bssid, channel: "36", mode: "Master", hardware_mode: "802.11ax", ht_mode: "HE80", country: "FR", connected_clients: n };
    for (const k of keys) rows.push([`sensor.${slug}_${k}`, d, null, value[k], k === "connected_clients" ? { unit_of_measurement: "clients", state_class: "measurement" } : {}]);
  }
  const nodes = plain(discover(mock("openwrt_ubus", devices, rows), undefined, {}).nodes);
  assert.deepEqual(
    nodes.map((n) => [n.name, n.clients, n.online]),
    [
      ["Home 2G", "sensor.home_2g_connected_clients", null],
      ["Home 5G", "sensor.home_5g_connected_clients", null],
      ["Office", "sensor.office_connected_clients", null],
    ]
  );
});

test("a node's clients sensor: a count unit and a numeric state; a sensor without translation key is not the profile's key", () => {
  const hass = mock("openwrt_ubus", { r: { name: "Router" }, ap: { name: "AP", via: "r" } }, [
    ["sensor.router_cpu_usage", "r", null, "3", pct],
    ["sensor.ap_bitrate", "ap", null, "144", {}],
    ["sensor.ap_client_count", "ap", null, "a:b", {}],
  ]);
  assert.deepEqual(plain(discover(hass, undefined, {}).nodes), []);
});

test("an integration the card does not know: shown from the kind and words of its entities", () => {
  const hass = mock(
    "some_router",
    { r: { name: "Edge Router", model: "ER-X" } },
    [
      ["sensor.edge_router_wan_download", "r", "wan_download", "1500", rate("kB/s")],
      ["sensor.edge_router_wan_upload", "r", "wan_upload", "200", rate("kB/s")],
      ["sensor.edge_router_cpu", "r", "cpu", "12", pct],
      ["binary_sensor.edge_router_internet", "r", "internet", "on", { device_class: "connectivity" }],
    ]
  );
  assert.deepEqual(plain(listDevices(hass)), [], "not listed in the editor");
  const box = discover(hass, "r", {});
  assert.equal(box.profile.platform, "some_router");
  assert.equal(box.scalars.rate_down, "sensor.edge_router_wan_download");
  assert.equal(box.scalars.cpu, "sensor.edge_router_cpu");
  assert.equal(box.scalars.wan, "binary_sensor.edge_router_internet");
});

test("an integration with trackers only: the integration is the router, its trackers the clients", () => {
  const hass = mock("ruckus_unleashed", {}, [], [["device_tracker.phone", "home"], ["device_tracker.tv", "not_home"]]);
  assert.deepEqual(plain(listDevices(hass)), [{ value: "platform:ruckus_unleashed", label: "Ruckus Unleashed" }]);
  const box = discover(hass, undefined, {});
  assert.equal(box.kind, "ap");
  assert.equal(box.trackers.length, 2);
});

test("the entities option replaces the sensors found; empty pickers leave no option", () => {
  const hass = integrations.asuswrt;
  const box = boxFor(hass, { entities: { rate_down: "sensor.my_wan_rx", cpu: "" } });
  assert.equal(box.scalars.rate_down, "sensor.my_wan_rx");
  assert.equal(box.scalars.cpu, "sensor.rt_ax88u_pro_cpu_usage");
  assert.equal(cleanEntities({ cpu: "", speedtest: { download: "" } }), undefined);
  assert.deepEqual(plain(cleanEntities({ cpu: "sensor.x", speedtest: { ping: "sensor.p", upload: "" } })), { cpu: "sensor.x", speedtest: { ping: "sensor.p" } });
});

test("WAN and node states read from binary sensors and status sensors", () => {
  const s = (state) => ({ state, attributes: {} });
  assert.equal(onlineOf(s("on")), true);
  assert.equal(onlineOf(s("connected")), true);
  assert.equal(onlineOf(s("Online")), true);
  assert.equal(onlineOf(s("disconnected")), false);
  assert.equal(onlineOf(s("down")), false);
  assert.equal(onlineOf(s("upgrading")), null);
  assert.equal(onlineOf(s("unavailable")), null);
});

test("the render signature compares states by identity", () => {
  const a = {};
  assert.ok(sameSig([a, 1], [a, 1]));
  assert.ok(!sameSig([a, 1], [{}, 1]));
  assert.ok(!sameSig(undefined, [a]));
});

test("Cudy (ha-cudy-router): English names without translation keys; total rates, not the top downloader; mesh units are not clients (#9)", () => {
  const hass = mock(
    "cudy_router",
    {
      wr: { name: "WR3000", model: "WR3000", sw_version: "2.4.19 BZ", url: "http://192.168.10.1" },
      m1: { name: "Mesh Bedroom", model: "WR1300", via: "wr" },
    },
    [
      ["sensor.wr3000_total_download_speed", "wr", null, "84.2", rate("Mbit/s")],
      ["sensor.wr3000_total_upload_speed", "wr", null, "9.1", rate("Mbit/s")],
      ["sensor.wr3000_top_downloader_speed", "wr", null, "61.5", rate("Mbit/s")],
      ["sensor.wr3000_top_uploader_speed", "wr", null, "4.2", rate("Mbit/s")],
      ["sensor.wr3000_session_download", "wr", null, "1843", { unit_of_measurement: "MB", device_class: "data_size" }],
      ["sensor.wr3000_cpu_usage", "wr", null, "1.67", pct],
      ["sensor.wr3000_ram_usage", "wr", null, "60.74", pct],
      ["sensor.wr3000_uptime", "wr", null, "864000", { unit_of_measurement: "s", device_class: "duration" }],
      ["sensor.wr3000_public_ip", "wr", null, "203.0.113.7", {}],
      ["sensor.wr3000_wan_ip", "wr", null, "100.64.12.3", {}],
      ["sensor.wr3000_mesh_devices_connected", "wr", null, "1", {}],
      ["sensor.wr3000_device_count", "wr", null, "22", {}],
      ["sensor.wr3000_total_clients", "wr", null, "22", {}],
      ["sensor.wr3000_wired_clients", "wr", null, "6", {}],
      ["sensor.wr3000_wifi_2_4g_clients", "wr", null, "13", {}],
      ["switch.wr3000_wifi_2_4g_enabled", "wr", null, "on", {}],
      ["switch.wr3000_wifi_5g_enabled", "wr", null, "on", {}],
      ["switch.wr3000_wifi_2_4g_hidden_network", "wr", null, "off", {}],
      ["switch.wr3000_wifi_5g_separate_clients", "wr", null, "off", {}],
      ["switch.wr3000_led", "wr", null, "on", {}],
      ["switch.wr3000_vpn_enabled", "wr", null, "on", {}],
      ["button.wr3000_reboot", "wr", null, "unknown", {}],
      ["sensor.mesh_bedroom_status", "m1", null, "online", {}],
      ["sensor.mesh_bedroom_connected_devices", "m1", null, "3", {}],
    ]
  );
  assert.equal(listDevices(hass)[0].value, "wr");
  const box = discover(hass, undefined, {});
  assert.equal(box.profile.name, "Cudy");
  const sc = box.scalars;
  assert.equal(sc.rate_down, "sensor.wr3000_total_download_speed");
  assert.equal(sc.rate_up, "sensor.wr3000_total_upload_speed");
  assert.equal(sc.cpu, "sensor.wr3000_cpu_usage");
  assert.equal(sc.ram, "sensor.wr3000_ram_usage");
  assert.equal(sc.boot, "sensor.wr3000_uptime");
  assert.equal(sc.ip, "sensor.wr3000_public_ip");
  assert.equal(sc.clients, "sensor.wr3000_total_clients");
  assert.equal(sc.wired, "sensor.wr3000_wired_clients");
  assert.equal(sc.reboot, "button.wr3000_reboot");
  assert.deepEqual(plain(box.wifi.map((w) => w.id)).sort(), ["switch.wr3000_wifi_2_4g_enabled", "switch.wr3000_wifi_5g_enabled"]);
  assert.deepEqual(plain(box.nodes.map((n) => n.name)), ["Mesh Bedroom"]);
});

test("Buffalo AirStation: internet state, addresses and clients by the integration's keys; packet counters are not traffic", () => {
  const packets = { unit_of_measurement: "packets", state_class: "total_increasing" };
  const hass = mock(
    "buffalo_airstation",
    { ap: { name: "Buffalo AirStation", model: "WSR-1166DHPL2", sw_version: "2.07", url: "http://192.168.11.1/" } },
    [
      ["binary_sensor.buffalo_airstation_internet", "ap", "internet", "on", { device_class: "connectivity" }],
      ["binary_sensor.buffalo_airstation_wi_fi_5_ghz", "ap", "wifi_5g", "on", {}],
      ["sensor.buffalo_airstation_etat_d_internet", "ap", "internet_status", "connected", { device_class: "enum" }],
      ["sensor.buffalo_airstation_lien_wan", "ap", "wan_link", "1000Base-T", {}],
      ["sensor.buffalo_airstation_adresse_ipv4", "ap", "ipv4_address", "203.0.113.7", {}],
      ["sensor.buffalo_airstation_adresse_ipv6", "ap", "ipv6_address", "2001:db8::7", {}],
      ["sensor.buffalo_airstation_baux_dhcp", "ap", "dhcp_leases", "37", {}],
      ["sensor.buffalo_airstation_appareils_connectes", "ap", "connected_devices", "26", {}],
      ["sensor.buffalo_airstation_appareils_en_wi_fi", "ap", "wifi_devices", "11", {}],
      ["sensor.buffalo_airstation_appareils_filaires", "ap", "wired_devices", "15", {}],
      ["sensor.buffalo_airstation_paquets_recus_internet", "ap", "wan_packets_received", "27405757", packets],
      ["sensor.buffalo_airstation_paquets_envoyes_internet", "ap", "wan_packets_sent", "59629567", packets],
    ]
  );
  assert.equal(listDevices(hass)[0].value, "ap");
  const box = discover(hass, undefined, {});
  assert.equal(box.profile.name, "Buffalo");
  assert.deepEqual(plain(box.scalars), {
    wan: "binary_sensor.buffalo_airstation_internet",
    ip: "sensor.buffalo_airstation_adresse_ipv4",
    ip6: "sensor.buffalo_airstation_adresse_ipv6",
    clients: "sensor.buffalo_airstation_appareils_connectes",
    wireless: "sensor.buffalo_airstation_appareils_en_wi_fi",
    wired: "sensor.buffalo_airstation_appareils_filaires",
  });
});

test("night picture: the dark theme alone; illustration_theme wins", () => {
  const h = (state, darkMode = false) => ({ states: state ? { "sun.sun": { state } } : {}, themes: { darkMode } });
  assert.equal(rcIsNight(h("above_horizon", true), {}), true);
  assert.equal(rcIsNight(h("above_horizon"), {}), false);
  assert.equal(rcIsNight(h("below_horizon"), {}), false, "light theme after sunset: day");
  assert.equal(rcIsNight(h("below_horizon", true), {}), true);
  assert.equal(rcIsNight(h("unavailable", true), {}), true);
  assert.equal(rcIsNight(h(null), {}), false);
  assert.equal(rcIsNight(h("below_horizon", true), { illustration_theme: "day" }), false);
  assert.equal(rcIsNight(h("above_horizon"), { illustration_theme: "night" }), true);
});

test("Speedtest.net stands in for a router without its own speed test (Fast.com otherwise), looked up once per registry", () => {
  const hass = mock("asuswrt", { rt: { name: "RT-AX88U", model: "RT-AX88U" } }, [
    ["sensor.rt_ax88u_download_speed", "rt", null, "1200", rate("kB/s")],
    ["sensor.rt_ax88u_upload_speed", "rt", null, "300", rate("kB/s")],
  ]);
  const add = (id, platform, key, state) => {
    hass.states[id] = { entity_id: id, state, attributes: {} };
    hass.entities[id] = { entity_id: id, platform, translation_key: key };
  };
  add("sensor.fast_com_download", "fastdotcom", "download", "480");
  add("sensor.speedtest_download", "speedtestdotnet", "download", "512.4");
  add("sensor.speedtest_upload", "speedtestdotnet", "upload", "48.1");
  add("sensor.speedtest_ping", "speedtestdotnet", "ping", "9");
  add("sensor.speedtest_hidden", "speedtestdotnet", "ping", "9");
  hass.entities["sensor.speedtest_hidden"].hidden = true;
  const box = discover(hass, "rt", {});
  const found = speedtestOf(hass, box, {});
  assert.deepEqual(plain(found), { download: "sensor.speedtest_download", upload: "sensor.speedtest_upload", ping: "sensor.speedtest_ping" });
  // Same registry and states: the same lookup, whatever the state changes.
  assert.deepEqual(plain(speedtestOf({ ...hass, states: { ...hass.states } }, box, {})), plain(found));
  // The entities option's speed test replaces it.
  assert.deepEqual(plain(speedtestOf(hass, box, { entities: { speedtest: { download: "sensor.libre_down" } } })), { download: "sensor.libre_down" });
  delete hass.entities["sensor.speedtest_download"];
  delete hass.entities["sensor.speedtest_upload"];
  delete hass.entities["sensor.speedtest_ping"];
  delete hass.entities["sensor.speedtest_hidden"];
  const fast = { ...hass, entities: { ...hass.entities } };
  assert.deepEqual(plain(speedtestOf(fast, discover(fast, "rt", {}), {})), { download: "sensor.fast_com_download" });
});

test("the editor hands its data and schema to the form only when they change, not on every state change", () => {
  const { RouterCardEditor } = load("router-card.js", ["RouterCardEditor"]);
  const hass = { ...integrations.firewalla, language: "en" };
  const ed = new RouterCardEditor();
  ed.appendChild = () => {};
  ed.setConfig({ type: "custom:router-card", device: discover(hass, undefined, {}).id });
  ed.hass = hass;
  const form = ed._form;
  const data = form.data;
  const schema = form.schema;
  assert.ok(data && schema);
  // A state change elsewhere: a new hass, the same registries and set of states.
  ed.hass = { ...hass, states: { ...hass.states } };
  assert.equal(form.data, data);
  assert.equal(form.schema, schema);
  ed.setConfig({ ...ed._config, show_lan: false });
  assert.notEqual(form.data, data);
  assert.equal(form.data.show_lan, false);
});

test("the editor sets its schema and labels again once the language's translations are in", () => {
  const { RouterCardEditor, STRINGS } = load("router-card.js", ["RouterCardEditor", "STRINGS"]);
  const hass = { ...integrations.firewalla, language: "fr" };
  // Until its file has loaded, a language reads the English texts (scripts/i18n-split.mjs).
  const fr = { ...STRINGS.fr };
  for (const k of Object.keys(fr)) STRINGS.fr[k] = STRINGS.en[k];
  const ed = new RouterCardEditor();
  ed.appendChild = () => {};
  ed.setConfig({ type: "custom:router-card", device: discover(hass, undefined, {}).id });
  ed.hass = hass;
  const form = ed._form;
  const [schema, label] = [form.schema, form.computeLabel];
  assert.equal(label({ name: "language" }), STRINGS.en.language);
  Object.assign(STRINGS.fr, fr);
  // The redraw the translations loader asks for once the file is in.
  ed.setConfig(ed._config);
  assert.notEqual(form.schema, schema);
  assert.notEqual(form.computeLabel, label);
  assert.ok(JSON.stringify(form.schema).includes(JSON.stringify(fr.lang_auto)));
  assert.equal(form.computeLabel({ name: "language" }), fr.language);
});

test("the registry index is reused for the same states object and rebuilt when a registered entity gets a state", () => {
  const { index } = load("router-card.js", ["index"]);
  const hass = { ...integrations.unifi };
  const a = index(hass);
  // Another card on the same hass, then a state change with the same set of states: no rebuild.
  assert.equal(index({ ...hass }), a);
  assert.equal(index({ ...hass, states: { ...hass.states } }), a);
  // A registered entity that had no state gets one: rebuilt, and it is listed.
  const [id] = Object.keys(hass.entities);
  const states = { ...hass.states };
  delete states[id];
  const without = index({ ...hass, states });
  assert.notEqual(without, a);
  assert.ok(![...without.byPlatform.values()].flat().some((e) => e.entity_id === id));
  const back = index({ ...hass, states: { ...states, [id]: hass.states[id] } });
  assert.notEqual(back, without);
  assert.ok([...back.byPlatform.values()].flat().some((e) => e.entity_id === id));
});

test("the mini card's height follows its content and the view re-measures it on zoom", () => {
  const { RouterMiniCard } = load("router-card.js", ["RouterMiniCard"]);
  const card = new RouterMiniCard();
  const events = [];
  card.dispatchEvent = (e) => events.push(e.type);
  card._update = () => {};
  assert.deepEqual(JSON.parse(JSON.stringify(card.getGridOptions())), { columns: 6, min_columns: 6, rows: "auto" });
  card._zoom(true);
  assert.deepEqual(JSON.parse(JSON.stringify(card.getGridOptions())), { columns: 12, min_columns: 9, rows: "auto" });
  assert.deepEqual(events, ["iron-resize"]);
  card._zoom(true);
  assert.deepEqual(events, ["iron-resize"]);
});

test("charter: no filled button — an outline on a see-through face, in the popup too; tiles with a 10 px radius", () => {
  const { BASE_STYLE, BANNER_STYLE, DIALOG_STYLE } = load("router-card.js", ["BASE_STYLE", "BANNER_STYLE", "DIALOG_STYLE"]);
  const css = BASE_STYLE + BANNER_STYLE + DIALOG_STYLE;
  // Every rule that styles a button (outside of hover) leaves its face see-through.
  for (const [, sel, body] of css.matchAll(/([^{}]*(?:button|\.action|\.zoom)[^{}]*)\{([^}]*)\}/g)) {
    // The round buttons on the illustrated banner keep their frosted face (ha-* charter).
    if (/:hover|\.banner/.test(sel)) continue;
    const bg = body.match(/background(?:-color)?:\s*([^;]+)/);
    if (bg) assert.match(bg[1].trim(), /^(none|transparent)$/, `${sel.trim()} is filled: ${bg[1]}`);
  }
  assert.match(DIALOG_STYLE, /\.modal button\.act \{[^}]*border: 1px solid color-mix\(in srgb, var\(--primary-text-color, #212121\) 18%, transparent\)/);
  assert.match(DIALOG_STYLE, /\.modal button\.act \{[^}]*border-radius: 18px/);
  assert.match(DIALOG_STYLE, /\.modal button\.danger \{ border-color: color-mix\(in srgb, var\(--rc-crit\) 60%, transparent\)/);
  assert.match(BASE_STYLE, /\.tile \{[^}]*border-radius: 10px/);
});
