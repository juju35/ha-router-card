# ha-router-card

<!-- ha-marketplace:exclude-start -->
[![Marketplace](https://img.shields.io/badge/Marketplace-Custom-41BDF5.svg)](https://www.home-assistant.io/integrations/marketplace/)
[![HACS Validation](https://github.com/juju35/ha-router-card/actions/workflows/hacs.yml/badge.svg)](https://github.com/juju35/ha-router-card/actions/workflows/hacs.yml)
[![Validate](https://github.com/juju35/ha-router-card/actions/workflows/validate.yml/badge.svg)](https://github.com/juju35/ha-router-card/actions/workflows/validate.yml)
[![Lint](https://github.com/juju35/ha-router-card/actions/workflows/lint.yml/badge.svg)](https://github.com/juju35/ha-router-card/actions/workflows/lint.yml)
[![Release](https://img.shields.io/github/v/release/juju35/ha-router-card)](https://github.com/juju35/ha-router-card/releases/latest)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://github.com/juju35/ha-router-card/blob/main/LICENSE)
[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-FFDD00?logo=buymeacoffee&logoColor=black)](https://buymeacoffee.com/julienstep9)
<!-- ha-marketplace:exclude-end -->

<p align="center"><img src="https://raw.githubusercontent.com/juju35/ha-router-card/main/images/icon.svg" alt="Router Card" width="120"></p>

<p align="center">💛 <b>Free and open source.</b> Support my work with a coffee or a <a href="https://github.com/juju35/ha-router-card">star on GitHub ⭐</a><br>
<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="36"></a></p>

<p align="center">
  <img src="https://raw.githubusercontent.com/juju35/ha-router-card/main/images/firewalla.svg" alt="Firewalla" height="36">&nbsp;&nbsp;&nbsp;
  <img src="https://raw.githubusercontent.com/juju35/ha-router-card/main/images/opnsense.svg" alt="OPNsense" height="36">&nbsp;&nbsp;&nbsp;
  <img src="https://raw.githubusercontent.com/juju35/ha-router-card/main/images/pfsense.svg" alt="pfSense" height="36">&nbsp;&nbsp;&nbsp;
  <img src="https://raw.githubusercontent.com/juju35/ha-router-card/main/images/ubiquiti.svg" alt="Ubiquiti UniFi" height="36">&nbsp;&nbsp;&nbsp;
  <img src="https://raw.githubusercontent.com/juju35/ha-router-card/main/images/tp-link.svg" alt="TP-Link" height="36">&nbsp;&nbsp;&nbsp;
  <img src="https://raw.githubusercontent.com/juju35/ha-router-card/main/images/mikrotik.svg" alt="MikroTik" height="36">&nbsp;&nbsp;&nbsp;
  <img src="https://raw.githubusercontent.com/juju35/ha-router-card/main/images/asus.svg" alt="ASUS" height="36"><br><br>
  <img src="https://raw.githubusercontent.com/juju35/ha-router-card/main/images/netgear.svg" alt="NETGEAR" height="36">&nbsp;&nbsp;&nbsp;
  <img src="https://raw.githubusercontent.com/juju35/ha-router-card/main/images/keenetic.svg" alt="Keenetic" height="36">&nbsp;&nbsp;&nbsp;
  <img src="https://raw.githubusercontent.com/juju35/ha-router-card/main/images/openwrt.svg" alt="OpenWrt" height="36">&nbsp;&nbsp;&nbsp;
  <img src="https://raw.githubusercontent.com/juju35/ha-router-card/main/images/glinet.svg" alt="GL.iNet" height="36">&nbsp;&nbsp;&nbsp;
  <img src="https://raw.githubusercontent.com/juju35/ha-router-card/main/images/xiaomi.svg" alt="Xiaomi" height="36">&nbsp;&nbsp;&nbsp;
  <picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/juju35/ha-router-card/main/images/cudy-white.png"><img src="https://raw.githubusercontent.com/juju35/ha-router-card/main/images/cudy.png" alt="Cudy" height="28"></picture>&nbsp;&nbsp;&nbsp;
  <img src="https://raw.githubusercontent.com/juju35/ha-router-card/main/images/buffalo.svg" alt="Buffalo" height="36">&nbsp;&nbsp;&nbsp;
  <img src="https://raw.githubusercontent.com/juju35/ha-router-card/main/images/linksys.svg" alt="Linksys" height="36">&nbsp;&nbsp;&nbsp;
  <img src="https://raw.githubusercontent.com/juju35/ha-router-card/main/images/eero.svg" alt="eero" height="36">&nbsp;&nbsp;&nbsp;
  <img src="https://raw.githubusercontent.com/juju35/ha-router-card/main/images/ruckus.png" alt="Ruckus" height="36">
</p>

Lovelace cards for Home Assistant to monitor a **firewall**, a **router** or a **mesh Wi-Fi system** at a glance: WAN state, download / upload rates, CPU, RAM, temperatures, uptime, the mesh units and access points, connected clients and Wi-Fi networks. They work with **Firewalla**, **OPNsense**, **pfSense**, **UniFi**, **TP-Link Deco**, **Omada** and TP-Link routers, **MikroTik**, **ASUS**, **NETGEAR** (Orbi), **Keenetic**, **OpenWrt**, **GL.iNet**, **Xiaomi**, **eero**, **Linksys Velop**, **Ruckus Unleashed** and **Buffalo AirStation** ([list](#supported-integrations)), and with other router integrations whose entities say what they are; each section shows only what the integration exposes.

Entities are **discovered automatically**, you don't have to pick them one by one.

[![Open your Home Assistant instance and open a repository inside the Marketplace.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-router-card&category=plugin)

| Router Card | Router Mini Card |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-router-card/main/screenshots/card.png" alt="router-card" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-router-card/main/screenshots/mini-card.png" alt="router-mini-card" width="400"> |

## Features

- Two cards: a full **Router Card** and a compact **Router Mini Card**
- Detail button at the top right of the mini card: it shows the full card in its place (same device and options), and the collapse button, or a click anywhere outside the card, brings the compact view back (`zoom: false` removes it)
- Automatic discovery of the router's entities, by the integration's own translation keys and attributes first, then by the kind of each entity (device class, unit) and the words of its key and entity id, in any language. An integration the card does not know still shows what it can recognise
- Illustrated header, 90 px on both cards: a network scene with the WAN cable arriving into the device's drawing (standing on a network ground strip), Wi-Fi waves and packets travelling to the connected clients; when the WAN is down the cable is cut in red, links and waves turn grey and the strip turns red. Night version (with a dark Home Assistant theme, or `illustration_theme`), animations off with reduced motion; `illustration: false` brings back the classic header
- Header icon of the kind of device (firewall, router, mesh unit, access point) coloured with the WAN state like the status pill (green online, red offline, grey unavailable; the brand colour when the integration reports no WAN state), with the brand logo as a badge
- A drawing of the kind of device, in the brand's colour, opening the admin interface; model and firmware under the name; a chip when a firmware update is waiting
- Download / upload rates of the WAN, in bytes (kB/s, MB/s) or bits (kb/s, Mb/s), with their last 24 hours drawn behind each tile (recorder statistics), on the full card and the mini card
- WAN IP address, uptime, latency and packet loss, and the last speed test: the router's own (Firewalla, NETGEAR, Linksys Velop), else the [Speedtest.net](https://www.home-assistant.io/integrations/speedtestdotnet/) or [Fast.com](https://www.home-assistant.io/integrations/fastdotcom/) integration's, or another one set in `entities`
- System: CPU, RAM, disk and temperature gauges as neutral tiles of one height, the last 24 hours of CPU, RAM and disk at the foot of their tile (0-100 % scale), fans, load average
- Mesh and network devices: every mesh unit, access point or switch of the router's integration, with its state and its clients (the main unit first on a mesh system)
- Mesh topology (AsusRouter, or described in YAML): the units as a tree under the router, with the link of each to its parent (Ethernet, Wi-Fi and its band), its signal, and the clients known to be on it ([details](#mesh-topology))
- Signal of a mesh node over the last 24 hours, with its outages, its missing readings and each change of parent or band ([details](#signal-over-24-h))
- Local network: connected clients (with the wired / Wi-Fi / guest split when the integration gives it), and a tile per Wi-Fi network with a switch that turns it on, or off after a confirmation popup
- A restart button at the top right of the full card reboots the device, after a confirmation popup; shown only when the integration exposes it
- Colours turn orange / red when a threshold is crossed (CPU, RAM, disk, temperatures); every threshold can be set
- Sensors of your choice for the router's values and the speed test, in YAML or in the visual editor (the WAN interface of a MikroTik, say)
- Click any value to open its Home Assistant history (more-info dialog), the logo to open the brand's website
- Visual editor in the dashboard UI for both cards (no YAML needed)
- Light and dark mode, 22 languages (see [Translations](#translations))
- Unavailable entities (for example while the router restarts) are shown as unavailable, not as offline or Wi-Fi off; the restart button is disabled meanwhile
- Sections view: the full card needs at least 9 columns, the mini card 6, and its height follows its content (compact or expanded); on a narrow card the picture gets smaller then hidden, and the status pill shows only its coloured dot
- Single file, no external dependency: the drawings and brand logos are embedded; only English is in it, the other languages are loaded when needed

## Supported integrations

Each section shows only what the integration exposes. Built-in integrations ship with Home Assistant; custom ones are installed from their repository.

### Firewalls

| Integration | Discovered |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-router-card/main/images/firewalla.svg" alt="" width="16"> [Firewalla Local](https://github.com/ccpk1/firewalla-local-ha) (`firewalla_local`, custom) | CPU, RAM, uptime, WAN IP and online / total hosts (attributes of the System Status sensor), ping latency and packet loss, speed test, SSID switches, AP7 access points with their clients |
| <img src="https://raw.githubusercontent.com/juju35/ha-router-card/main/images/opnsense.svg" alt="" width="16"> [OPNsense](https://github.com/travisghansen/hass-opnsense) (`opnsense`, custom) | WAN interface traffic rates, gateway status, delay and loss, CPU, memory, filesystem, load average, boot time, temperatures, firmware update, trackers |
| <img src="https://raw.githubusercontent.com/juju35/ha-router-card/main/images/pfsense.svg" alt="" width="16"> [pfSense](https://github.com/travisghansen/hass-pfsense) (`pfsense`, custom) | Same as OPNsense |

### Routers

| Integration | Discovered |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-router-card/main/images/unifi.png" alt="" width="16"> [UniFi Network](https://www.home-assistant.io/integrations/unifi/) (`unifi`, built in) | Gateway: WAN port bandwidth, CPU, memory, temperatures, uptime, WAN latency, clients, firmware update, restart; access points and switches with their state and clients; WLAN switches. Pick an access point to see it on its own |
| <img src="https://raw.githubusercontent.com/juju35/ha-router-card/main/images/tp-link.svg" alt="" width="16"> [TP-Link Omada](https://www.home-assistant.io/integrations/tplink_omada/) (`tplink_omada`, built in) | Gateway WAN link, CPU, memory, access points and switches with their state |
| <img src="https://raw.githubusercontent.com/juju35/ha-router-card/main/images/tp-link.svg" alt="" width="16"> [TP-Link router](https://github.com/AlexandrErohin/home-assistant-tplink-router) (`tplink_router`, custom) | CPU, memory, WAN IP and uptime, clients (wired, Wi-Fi, guest), Wi-Fi switches, restart, LTE rates |
| <img src="https://raw.githubusercontent.com/juju35/ha-router-card/main/images/mikrotik.svg" alt="" width="16"> [MikroTik Router](https://github.com/tomaae/homeassistant-mikrotik_router) (`mikrotik_router`, custom), <img src="https://raw.githubusercontent.com/juju35/ha-router-card/main/images/mikrotik.svg" alt="" width="16"> [MikroTik Extended](https://github.com/Csontikka/ha-mikrotik-extended) (`mikrotik_extended`, custom) and <img src="https://raw.githubusercontent.com/juju35/ha-router-card/main/images/mikrotik.svg" alt="" width="16"> [MikroTik](https://www.home-assistant.io/integrations/mikrotik/) (`mikrotik`, built in) | Rates and connection of the WAN interface (an interface named WAN, else set it in `entities`), CPU, memory, disk, temperatures, fans, uptime, wired / wireless clients, firmware update |
| <img src="https://raw.githubusercontent.com/juju35/ha-router-card/main/images/asuswrt.png" alt="" width="16"> [ASUSWRT](https://www.home-assistant.io/integrations/asuswrt/) (`asuswrt`, built in) and <img src="https://raw.githubusercontent.com/juju35/ha-router-card/main/images/asusrouter.png" alt="" width="16"> [AsusRouter](https://github.com/Vaskivskyi/ha-asusrouter) (`asusrouter`, custom) | Download / upload speed, CPU, memory, CPU and radio temperatures, boot time, load average, connected devices, WAN state and IP, Wi-Fi switches, restart. AsusRouter: AiMesh nodes with their state and clients, and the [mesh topology](#mesh-topology) |
| <img src="https://raw.githubusercontent.com/juju35/ha-router-card/main/images/netgear.svg" alt="" width="16"> [NETGEAR](https://www.home-assistant.io/integrations/netgear/) (`netgear`, built in, Orbi included) | CPU, memory, speed test (downlink / uplink bandwidth, average ping), guest Wi-Fi switches, firmware update, restart |
| <img src="https://raw.githubusercontent.com/juju35/ha-router-card/main/images/keenetic.svg" alt="" width="16"> [Keenetic NDMS2](https://www.home-assistant.io/integrations/keenetic_ndms2/) (`keenetic_ndms2`, built in) | Connection state, trackers |
| <img src="https://raw.githubusercontent.com/juju35/ha-router-card/main/images/openwrt.svg" alt="" width="16"> [OpenWrt](https://github.com/kvj/hass_openwrt) (`openwrt`, custom), <img src="https://raw.githubusercontent.com/juju35/ha-router-card/main/images/openwrt.svg" alt="" width="16"> [OpenWrt (FaserF)](https://github.com/FaserF/ha-openwrt) (`openwrt`, custom), <img src="https://raw.githubusercontent.com/juju35/ha-router-card/main/images/openwrt.svg" alt="" width="16"> [OpenWrt ubus](https://github.com/FUjr/homeassistant-openwrt-ubus) (`openwrt_ubus`, custom) and [LuCI](https://www.home-assistant.io/integrations/luci/) (`luci`, built in, trackers only) | WAN rates, CPU, memory, load, uptime, wireless clients, mesh peers, Wi-Fi switches, as each integration exposes them |
| <img src="https://raw.githubusercontent.com/juju35/ha-router-card/main/images/glinet.svg" alt="" width="16"> [GL.iNet](https://github.com/HarvsG/ha-glinet4-integration) (`glinet`, custom) and <img src="https://raw.githubusercontent.com/juju35/ha-router-card/main/images/glinet.svg" alt="" width="16"> [GL.iNet Router](https://github.com/vithurshanselvarajah/ha-glinet-router) (`glinet_router`, custom) | WAN status, CPU temperature, load, memory, flash, uptime, clients, restart |
| <img src="https://raw.githubusercontent.com/juju35/ha-router-card/main/images/cudy.png" alt="" width="16"> [Cudy Router](https://github.com/usersaynoso/ha-cudy-router) (`cudy_router`, custom) | Total download / upload speed, CPU, RAM, uptime, public IP, total / wired / Wi-Fi / guest clients, the 2.4 / 5 GHz Wi-Fi switches, restart, mesh units with their state and clients |
| <img src="https://raw.githubusercontent.com/juju35/ha-router-card/main/images/buffalo.svg" alt="" width="16"> [Buffalo AirStation](https://github.com/AudricSan/ha-buffalo-airstation) (`buffalo_airstation`, custom) | Internet state, IPv4 / IPv6 addresses, connected devices (wired, Wi-Fi). The router gives no throughput nor uptime: set the sensors of the built-in [UPnP/IGD](https://www.home-assistant.io/integrations/upnp/) integration in `entities` (`rate_down`, `rate_up`, `boot`) to add them |
| <img src="https://raw.githubusercontent.com/juju35/ha-router-card/main/images/xiaomi.svg" alt="" width="16"> [Xiaomi Mi Wi-Fi](https://github.com/dmamontov/hass-miwifi) (`miwifi`, custom) | WAN download / upload speed, memory, temperature, uptime, devices, Wi-Fi switches |

### Mesh Wi-Fi and access points

| Integration | Discovered |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-router-card/main/images/tp-link.svg" alt="" width="16"> [TP-Link Deco](https://github.com/amosyuen/ha-tplink-deco) (`tplink_deco`, custom) | Total download / upload of the clients, internet state, CPU and memory (smoothed), every Deco with its state and clients, trackers |
| <img src="https://raw.githubusercontent.com/juju35/ha-router-card/main/images/eero.svg" alt="" width="16"> [eero](https://github.com/schmittx/home-assistant-eero) (`eero`, custom) | Public IP, connected clients, every eero with its state and clients |
| <img src="https://raw.githubusercontent.com/juju35/ha-router-card/main/images/linksys.svg" alt="" width="16"> [Linksys Velop](https://github.com/uvjim/linksys_velop) (`linksys_velop`, custom) | WAN status and IP, online devices, speed test, every node with its state and clients |
| <img src="https://raw.githubusercontent.com/juju35/ha-router-card/main/images/ruckus.png" alt="" width="16"> [Ruckus Unleashed](https://www.home-assistant.io/integrations/ruckus_unleashed/) (`ruckus_unleashed`, built in) | Clients (trackers) |

### Any other integration

Set `device` to the device id of a router, firewall or access point of another integration (the device page's address ends with it): the card recognises its entities by their kind and their names (`download` / `rx` / `in`, `cpu`, `memory`, `uptime`, `wan`, `clients`…) and shows what it finds, in the integration's neutral colours. Open an issue to add the integration's branding and anything the card misses.

<!-- ha-marketplace:exclude-start -->
## Installation

### Via the Marketplace (recommended)

Click the button below to add the repository directly:

[![Add to the Marketplace](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-router-card&category=plugin)

Then click **Install**, and reload your browser when the Marketplace asks you to. The resource is `/local/community/ha-router-card/router-card.js`.

Or manually:

1. Open **Settings → Marketplace → Add from link** (top right; this needs a GitHub account connected)
2. Add `https://github.com/juju35/ha-router-card` — Type: **Dashboard**
3. Open **Router Card** and click **Install**
4. Clear your browser cache and refresh

### Manual

1. Download `router-card.js` and the `router-card.i18n.*.js` translation files from the [latest release](https://github.com/juju35/ha-router-card/releases/latest)
2. Copy them all to `/config/www/` (without the translation files, the cards show in English)
3. Go to **Settings → Dashboards → ⋮ → Resources** → Add resource:
   - URL: `/local/router-card.js`
   - Type: **JavaScript Module**
4. Clear your browser cache and refresh
<!-- ha-marketplace:exclude-end -->

## Configuration

### Visual editor

Edit a dashboard, click **Add card** and search for **Router Card** or **Router Mini Card**. The router is preselected; pick another device in the list if you have several, set an optional title, choose the sections to display, the thresholds, the rate unit and the language. The preview updates live, and options left at their default are kept out of the generated YAML.

### Minimal

```yaml
type: custom:router-card
```

```yaml
type: custom:router-mini-card
```

### Full options

```yaml
type: custom:router-card
device: 0123456789abcdef0123456789abcdef
title: Firewall
kind: firewall
admin_url: https://192.168.1.1
show_title: true
show_subtitle: true
show_image: true
show_logo: true
illustration: true
illustration_theme: auto
show_network: true
show_history: true
show_speedtest: true
show_system: true
show_nodes: true
show_topology: true
show_lan: true
cpu_warning: 80
cpu_critical: 95
ram_warning: 80
ram_critical: 90
disk_warning: 80
disk_critical: 90
temp_warning: 75
temp_critical: 90
rate_unit: bits
language: fr
entities:
  rate_down: sensor.mikrotik_ether1_wan_rx
  rate_up: sensor.mikrotik_ether1_wan_tx
  speedtest:
    download: sensor.librespeed_download
    upload: sensor.librespeed_upload
    ping: sensor.librespeed_ping
```

```yaml
type: custom:router-mini-card
device: 0123456789abcdef0123456789abcdef
title: Mesh
show_network: true
show_history: true
show_system: true
zoom: true
rate_unit: bits
```

### Options reference

| Option | Card | Default | Description |
|---|---|---|---|
| `device` | both | First router found | Device to display: its device id (pick it in the visual editor), or `platform:<integration>` for an integration with trackers only (Ruckus Unleashed, LuCI) |
| `title` | both | Device name | Card title |
| `show_title` | both | `true` | Show the title in the header (e.g. `false` under a section heading of your own) |
| `show_subtitle` | both | `true` | Show the subtitle (WAN state and clients on the illustrated header, then model and firmware) |
| `kind` | both | Detected | Kind of device, for the header icon and the drawing: `firewall`, `router`, `mesh` or `ap` (the integration's, or from the model for UniFi and Omada) |
| `admin_url` | both | Device's own | Admin interface opened when clicking the picture (else the device's configuration URL, else the brand's usual address) |
| `show_image` | both | `true` | Show the drawing of the kind of device |
| `show_logo` | both | `true` | Show the header icon, coloured with the WAN state, with the brand logo (opens the brand website when clicked) |
| `illustration` | both | `true` | Illustrated header (network scene with the device's drawing, WAN state, clients); `false` for the classic header |
| `animations` | both | `true` | The animations and the transitions: `false` stops everything that moves in this card, as the reduced motion setting of the system does for all of them |
| `illustration_theme` | both | `auto` | `auto` (follows the Home Assistant theme: night with a dark theme, day with a light theme), `day` or `night` |
| `show_network` | both | `true` | Download / upload rates (and WAN IP, uptime, latency, speed test on the full card) |
| `show_history` | both | `true` | 24 h curves at the foot of the rate tiles and the CPU / RAM / disk gauge tiles, from the recorder's 5-minute statistics (sensors with a `state_class`): the curve breaks where the recorder has no data. Also the **24 h** button of the mesh nodes ([Signal over 24 h](#signal-over-24-h)) |
| `show_speedtest` | both | `true` | The last speed test in the network section (download, upload and ping; its time on hover) |
| `show_system` | both | `true` | CPU, RAM, disk and temperature gauges, fans and load average (CPU and hottest temperature on the mini card) |
| `show_nodes` | both | `true` | Mesh units, access points and switches of the router's integration |
| `show_topology` | both | `true` | Draw the mesh units as a tree when the links between them are known ([Mesh topology](#mesh-topology)); `false` keeps the list. Part of `show_nodes`: hidden with it |
| `topology` | both | — | Units of the mesh to complete, correct or add (YAML only, [see below](#describing-the-mesh-in-yaml)) |
| `show_lan` | both | `true` | Connected clients and Wi-Fi networks |
| `entities` | both | — | Sensors of your choice (see below) |
| `cpu_warning`, `cpu_critical` | both | `80`, `95` | CPU usage (%) from which the gauge turns orange, red |
| `ram_warning`, `ram_critical` | both | `80`, `90` | RAM usage (%) from which the gauge turns orange, red |
| `disk_warning`, `disk_critical` | both | `80`, `90` | Disk usage (% used) from which the gauge turns orange, red |
| `temp_warning`, `temp_critical` | both | `75`, `90` | Temperature (°C, whatever the sensor's unit) from which a gauge turns orange, red |
| `zoom` | mini | `true` | Detail button at the top right: shows the full card in place of the mini card, and back |
| `rate_unit` | both | `bytes` | Rates unit: `bytes` (kB/s, MB/s) or `bits` (kb/s, Mb/s) |
| `language` | both | Auto | Force language: `en`, `fr`, `de`, `es`, `sr`, `sr-Latn`, `it`, `nl`, `pt`, `pl`, `ro`, `da`, `sv`, `bg`, `ru`, `uk`, `hu`, `sk`, `cs`, `sl`, `lv` or `el` (auto-detects from HA settings) |

### Sensors of your choice

The cards find the router's sensors and the speed test by themselves. `entities` sets others, in YAML or in the visual editor under **Sensors of your choice**.

| Key | Value |
|---|---|
| `rate_down`, `rate_up` | Download and upload rates of the WAN |
| `wan` | WAN state (a connectivity binary sensor, or a sensor whose state is online / offline, connected / disconnected, up / down) |
| `ip`, `boot` | WAN IP address, uptime (a boot date or a duration) |
| `cpu`, `ram` | CPU and RAM usage, in % |
| `clients` | Number of connected clients |
| `speedtest` | `download`, `upload` and `ping` sensors of a speed test; set, they replace the one found |

### Mesh topology

With [AsusRouter](https://github.com/Vaskivskyi/ha-asusrouter), the AiMesh nodes are drawn as a tree under the router, on the full card and the detail view of the mini card. Nothing to set: the card shows what the integration exposes, and no more.

| Shown | AsusRouter 1.0 and later | AsusRouter 0.x |
|---|---|---|
| Node online / offline | *Connected* binary sensor | *AiMesh …* binary sensor |
| Link: Ethernet, Wi-Fi 2.4 / 5 / 6 GHz, MLO, MoCA, powerline | State of the *Backhaul* sensor | `parent.connection` attribute (Ethernet or Wi-Fi) |
| Parent | `parent` attribute of the *Backhaul* sensor | `parent.mac` attribute, the address of the parent's radio, when it is also the address of a node; else the `level` attributes (Wi-Fi hops up to the router), when a single node can be the parent |
| Signal | *Backhaul RSSI* sensor, **disabled by default**: enable it on the node's device page | `parent.rssi` attribute |
| Clients of a node | *Node* and *Connection* sensors of the clients you monitor (**Monitored client** in the integration) | `node` and `connection_type` attributes of the trackers |

- **Partial**: a node whose parent is not known (not reported, not a known node, or going round in circles) is listed apart under *Parent unknown*, with what hangs from it, and the topology is marked *Partial*. This is the normal state of a node that is offline with AsusRouter 1.x, and with 0.x of the nodes that several others could be the parent of (an Ethernet node beside the router, say).
- **Unavailable, unknown, last known**: *Unavailable* is an entity Home Assistant has no value for, *Unknown* a value the integration does not tell. *Last known value* is shown only when the integration keeps one: the link of an offline node (0.x), and the node of a client that has left (integration versions after 1.0, which keep the client's device linked to it).
- Two nodes of the same name cannot be told apart by the *Node* sensor of a client: give each its own name in the ASUS app. The client is listed under *Clients on an unknown unit* meanwhile.
- Up to 12 clients are named per node, the others counted.

The card runs in the browser and only reads states: it creates no entity and **writes nothing to the Recorder**. The integration's own sensors are recorded by Home Assistant as usual; a signal changes often, so once enabled you may leave it out of the database, if you do without its [24 h curve](#signal-over-24-h) (check the entity ids, they follow the language of Home Assistant):

```yaml
recorder:
  exclude:
    entity_globs:
      - sensor.*_backhaul_rssi
```

#### Signal over 24 h

A node linked by Wi-Fi has a **24 h** button next to its signal. It opens, under the node, the signal of its link over the last 24 hours, in dBm:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-router-card/main/screenshots/mesh-signal.png" alt="signal of a mesh node over 24 h" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-router-card/main/screenshots/mesh-signal-dark.png" alt="signal of a mesh node over 24 h dark" width="400"> |

- **Changes**: a numbered mark, and a line that says when, for each change of parent or of band. The curve stops at a change of parent, as it is another link from there.
- **Outage** (red): only while the integration says the node is offline.
- **No reading** (hatched): the node is not said to be offline, but no signal was recorded, or the sensor was unavailable.
- **Wired** (grey): the node was on a cable, which has no signal.

Everything comes from the history Home Assistant already has, read when the curve is opened and then every 5 minutes at most while it stays open: nothing more is asked to the router. It needs the *Backhaul RSSI* sensor (AsusRouter 1.0 and later) **turned on and recorded**: with the exclusion above, the card says that no signal was recorded. With `topology`, the `rssi`, `online` and `backhaul` entities of the unit are used. `show_history: false` removes the button.

#### Describing the mesh in YAML

`topology` completes or corrects the units found, or describes the mesh of another integration, whose units are then those of the list:

```yaml
type: custom:router-card
topology:
  - node: ZenWiFi XT9 (Office)
    parent: router
  - name: Garage
    parent: ZenWiFi XT9 (Office)
    online: binary_sensor.garage_node
    backhaul: sensor.garage_backhaul
    rssi: sensor.garage_backhaul_rssi
    clients: sensor.garage_clients
```

| Key | Value |
|---|---|
| `node` | Unit found by the card: its device id, MAC address or name |
| `name` | Name shown; without `node`, the name of the unit to add |
| `parent` | `router`, or the device id, MAC address or name of another unit of the tree |
| `online`, `backhaul`, `rssi`, `clients` | Entities of the unit, replacing those found: its state, its link (`wired`, `wireless_5g1`, `5ghz`…, with the parent's MAC address in a `parent` attribute if there is one), its signal and its number of clients |

## Screenshots

### Integrations

| Firewalla | TP-Link Deco |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-router-card/main/screenshots/card-firewalla.png" alt="Firewalla" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-router-card/main/screenshots/card-deco.png" alt="TP-Link Deco" width="400"> |

| OPNsense | ASUSWRT |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-router-card/main/screenshots/card-opnsense.png" alt="OPNsense" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-router-card/main/screenshots/card-asuswrt.png" alt="ASUSWRT" width="400"> |

| AsusRouter (AiMesh topology) |
|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-router-card/main/screenshots/card-asusrouter.png" alt="AsusRouter AiMesh topology" width="400"> |

### Dark mode

| Router Card | Router Mini Card |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-router-card/main/screenshots/card-dark.png" alt="router-card dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-router-card/main/screenshots/mini-card-dark.png" alt="router-mini-card dark" width="400"> |

| Firewalla | TP-Link Deco |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-router-card/main/screenshots/card-firewalla-dark.png" alt="Firewalla dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-router-card/main/screenshots/card-deco-dark.png" alt="TP-Link Deco dark" width="400"> |

| OPNsense | ASUSWRT |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-router-card/main/screenshots/card-opnsense-dark.png" alt="OPNsense dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-router-card/main/screenshots/card-asuswrt-dark.png" alt="ASUSWRT dark" width="400"> |

| AsusRouter (AiMesh topology) |
|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-router-card/main/screenshots/card-asusrouter-dark.png" alt="AsusRouter AiMesh topology dark" width="400"> |

### Mini card

After a click on the detail button, the mini card shows the full card in its place:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-router-card/main/screenshots/mini-card-zoom.png" alt="router-mini-card zoomed" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-router-card/main/screenshots/mini-card-zoom-dark.png" alt="router-mini-card zoomed dark" width="400"> |

### Animated captures

WAN up, the WAN cable flows into the device, packets travel to the connected clients and the Wi-Fi waves blink (WAN down or unavailable, the scene stands still; animations stop with reduced motion):

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-router-card/main/screenshots/header-online.gif" alt="animated header, WAN up" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-router-card/main/screenshots/header-online-dark.gif" alt="animated header, WAN up, dark" width="400"> |

### Drawings

| Firewall | Router | Mesh unit | Access point |
|---|---|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-router-card/main/images/device-firewall.svg" alt="Firewall" width="150"> | <img src="https://raw.githubusercontent.com/juju35/ha-router-card/main/images/device-router.svg" alt="Router" width="150"> | <img src="https://raw.githubusercontent.com/juju35/ha-router-card/main/images/device-mesh.svg" alt="Mesh unit" width="150"> | <img src="https://raw.githubusercontent.com/juju35/ha-router-card/main/images/device-ap.svg" alt="Access point" width="150"> |

## How it works

The cards read the entity and device registries of Home Assistant. A device of a supported integration is a router when its entities tell its traffic, its WAN state or its system (CPU, RAM, uptime…); the editor lists them, the gateway first. Each value of the device is then found:

1. by the integration's own translation keys, when the card knows them (UniFi `device_cpu_utilization`, Omada `wan_link`, Linksys Velop `wan_status`…);
2. by the integration's attributes (Firewalla gives its CPU, RAM, uptime, WAN IP and hosts as attributes of its System Status sensor);
3. by the kind of entity and its words: a data-rate sensor whose key or entity id says `rx` / `in` / `download` is a download rate, a `%` sensor that says `cpu` is the CPU usage, a timestamp that says `uptime` / `boot` the boot date, a connectivity binary sensor that says `wan` / `internet` the WAN state… The integrations without translation keys name their entities in English, so their entity ids are English whatever the user's language; those with translation keys keep English keys in every language.

The WAN is preferred to the other interfaces (a rate that says `wan` or `internet` wins over `lan`, `guest` or `vpn`), totals to per-unit values (TP-Link Deco), smoothed values to raw ones, and the rates of an interface device of the router (MikroTik) are used when the router itself has none. A speed test result, a backhaul or a link speed is never taken for traffic.

The network devices are the other devices of the router's integration entry (UniFi access points and switches, Deco, eero and Velop units, Firewalla AP7) that tell their state or their clients; a device with a tracker is a client, not a unit, except the UniFi access points and switches, which have one with *Track network devices* on. The clients are the integration's count, else the sum of its wired / Wi-Fi / guest counts, else its trackers at home, else the sum of its Wi-Fi networks' clients (UniFi). On a mesh system whose count is the main unit's own (Deco), the clients of every unit are added up.

Thresholds:

| Value | Orange | Red |
|---|---|---|
| CPU | 80 % | 95 % |
| RAM | 80 % | 90 % |
| Disk | 80 % | 90 % |
| Temperatures | 75 °C | 90 °C |

Temperatures are shown in the unit of their sensor (°F with the imperial unit system) and compared to these thresholds after conversion to °C.

## Development

```bash
npm install
npm run build        # bundles src/router-card.js + the embedded logos (images/*.svg) into dist/router-card.js
npm run check        # builds and checks the card (run in CI)
npm test             # unit and browser tests (Chromium through Playwright; CHROMIUM_PATH for a local one)
npm run screenshots  # renders the cards with mock data (scripts/mock-states.mjs) into screenshots/
```

The source is split into ES modules under `src/` (entry `src/index.js`); `npm run build` assembles them (`scripts/bundle.mjs`) into the single file the Marketplace serves.

`dist/` is not committed: `npm run build` creates it locally, CI builds it on every push, and the release workflow attaches the built file to the release, which is where the Marketplace installs it from.

### Releasing

1. Bump `version` in `package.json` (and `package-lock.json`: `npm install`)
2. Add a `## <version>` section at the top of [CHANGELOG.md](https://github.com/juju35/ha-router-card/blob/main/CHANGELOG.md)
3. Merge to `main`, then run the **Release** workflow by hand (`gh workflow run release.yml`): it builds the card, creates the tag and the GitHub release with the changelog section as notes, and attaches `router-card.js` with its translation files

## Translations

The cards auto-detect the language from your Home Assistant settings. Currently supported:

| Language | Code |
|---|---|
| English | `en` |
| Français | `fr` |
| Deutsch | `de` |
| Español | `es` |
| Српски (Serbian, Cyrillic) | `sr` |
| Srpski (Serbian, Latin) | `sr-Latn` |
| Italiano | `it` |
| Nederlands | `nl` |
| Português (European) | `pt` |
| Polski | `pl` |
| Română | `ro` |
| Dansk | `da` |
| Svenska | `sv` |
| Български | `bg` |
| Русский | `ru` |
| Українська | `uk` |
| Magyar | `hu` |
| Slovenčina | `sk` |
| Čeština | `cs` |
| Slovenščina | `sl` |
| Latviešu | `lv` |
| Ελληνικά | `el` |

Contributions for additional languages are welcome!

## License

[MIT](https://github.com/juju35/ha-router-card/blob/main/LICENSE)

The brand names and logos belong to their owners (logos from [Simple Icons](https://simpleicons.org), CC0, the Home Assistant [brands](https://github.com/home-assistant/brands) repository for Ruckus, Cudy's own wordmark for Cudy). This project is not affiliated with any of them.

## Support

If you find this project useful, you can support its development:

<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="50"></a>
