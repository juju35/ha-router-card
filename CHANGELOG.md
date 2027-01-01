# Changelog

## 1.9.0 - 2027-01-02

### Features
- **Signal of a mesh node over 24 h**: a **24 h** button next to the signal of a node linked by Wi-Fi opens its curve in dBm, with a numbered mark at each change of parent or band. The curve stops when the parent changes; an outage (the node is said to be offline) and a missing reading are drawn apart. It only reads the history Home Assistant has: nothing more is asked to the router (#59).

## 1.8.0 - 2027-01-01

### Features
- **`animations: false`**: stops everything that moves in one card, its animations and its transitions, and keeps its states and its buttons. In YAML and in the visual editor, for the full card and the mini card. Nothing changes without it, and the reduced motion setting of the system still stops them everywhere.

### Performance
- The JavaScript files of the release are minified: they are about a quarter smaller, so dashboards download and read them faster. Nothing else changes.

## 1.7.1 - 2026-12-27

### Fixes
- With the classic header (`illustration: false`), a page scrolled to its end no longer moves up when the card places its status pill again (a new drawing or a new width).

## 1.7.0 - 2026-12-25

### Features
- **Mesh topology** (#47): with [AsusRouter](https://github.com/Vaskivskyi/ha-asusrouter), the AiMesh nodes are drawn as a tree under the router, on the full card and the detail view of the mini card. Each node shows its link (Ethernet, Wi-Fi with its band, MLO, MoCA, powerline), its signal when the *Backhaul RSSI* sensor is enabled, and the monitored clients on it. A node whose parent is not known is listed apart and the topology is marked partial; unavailable, unknown and last known values each say so. With AsusRouter 0.x, which gives no usable parent for most nodes, it is found from their level when a single node fits. `show_topology: false` keeps the plain list.
- `topology` option (YAML only): completes or corrects the units found, or describes the mesh of another integration.

### Fixes
- **AsusRouter 1.0 and later**: the connected clients are the total of the mesh, not those of the router alone.

## 1.6.1 - 2026-12-25

### Fixes
- **Buffalo AirStation**: the brand logo replaces the drawn router icon.

## 1.6.0 - 2026-12-24

### Features
- **Buffalo AirStation** routers ([ha-buffalo-airstation](https://github.com/AudricSan/ha-buffalo-airstation), custom): internet state, IPv4 / IPv6 addresses, connected devices (wired, Wi-Fi). The router gives no throughput nor uptime: the sensors of the built-in UPnP/IGD integration can be set in `entities`.

## 1.5.7 - 2026-12-24

### Fixes
- **UniFi**: with **Track network devices** on, the access points and switches are listed in the network devices again, and are no longer counted as clients (#44). Each has a tracker then, which made the card take it for a client.
- **UniFi**: when no client is tracked and the *Clients* sensor of the gateway is off, the clients of the Wi-Fi networks are added up (#44).
- **UniFi, Home Assistant 2026.9 and later**: the download and upload rates of the gateway's WAN port are found again. Ports are now devices of their own, inside the gateway.

## 1.5.6 - 2026-12-10

### Fixes
- Translations: a card built while its language file was loading, before being attached to the page (masonry view, cached view, cold start of the iOS app), is redrawn once the file is in instead of staying in English. A file that fails to load is fetched again (after 1, 2, 4, 8 then 16 s), and the language picked in Home Assistant is fetched as soon as the card loads, along with the page's.
- Visual editor: option labels and choices are translated again once the language's file is in.
- Restart popup: outlined buttons on a see-through face, like the other ha-* cards (no filled button), the Restart button outlined in red; same size as before.

## 1.5.5 - 2026-12-10

### Fixes
- Status pill: placed again whenever the card's width changes, even by a fraction of a pixel. The width was rounded, so a card crossing a CSS breakpoint by a quarter of a pixel kept the old placement, the title cut beside the label.

## 1.5.4 - 2026-11-24

### Maintenance
- The card source is split into ES modules: `src/` (entry `src/index.js`), cut at its sections, with the translations in one file per language (`i18n/<lang>.js`). `scripts/bundle.mjs` concatenates them back, in their original order, into the same single file and per-language files as before; the tests evaluate that bundle.

## 1.5.3 - 2026-11-22

### Performance
- Card picker: the previews are back (`preview: true`), and light. Each card's preview is drawn only once it scrolls into view of Home Assistant's card picker, which otherwise builds the preview of every card at once: until then it holds Home Assistant's state (no render, no history request, no animation). On a dashboard or in the card editor the card is drawn as before.

## 1.5.2 - 2026-11-22

### Performance
- Card picker: the cards no longer ask Home Assistant for a live preview (`preview: false` in `window.customCards`). The picker drew every card at once (history requests, animations), which made the list slow to open; it now shows each card's description instead.

## 1.5.1 - 2026-11-21

### Fixes
- **Network devices** (#24): an access point of OpenWrt ubus showed the first byte of its BSSID as its client count. A device's sensor without translation key matched the clients key of an integration that has none, so the first sensor without unit was taken; the clients sensor must now name clients and hold a number. A count unit (`clients`, `devices`, `hosts`…) is accepted, so OpenWrt ubus's `connected_clients` (unit `clients`) is the one counted, on the router as on its access points.
- A network device with no state entity (OpenWrt ubus access points) no longer shows a grey dot as if its state were unknown, and is left out of the "online / total" count in the mini card's footer instead of counting as offline.

## 1.5.0 - 2026-11-20

### Features
- **System gauges as tiles**: the CPU, RAM, disk and temperature gauges each sit in a neutral tile (the calm look of the rate tiles), the 24 h curve in an 18 px band at the tile's foot; every gauge tile has the same height, temperatures included, so the curves no longer look like a detached strip under the row.
- The Router Mini Card's visual editor also offers **Speed test**, **Network devices** and **LAN** (`show_speedtest`, `show_nodes`, `show_lan`): its detail view is the full card, which shows them (README: "both").

### Performance
- The registry index counts the states once per states object (shared by every card on the page) and without building a key array, no longer on every card's `hass` update.
- The Speedtest.net / Fast.com sensors are looked up once per registry and set of states, no longer through every entity of Home Assistant on each state change.
- The visual editor hands its data to the form only when the configuration changes, and builds its schema (devices, detected kind) only when the registries, the device or the language change, no longer on every state change.

### Fixes
- Router Mini Card: its height follows its content (`rows: "auto"`, compact or zoomed) and it asks the view to re-measure it when it expands or collapses, like the sibling mini cards.
- System section: the gauges keep four to a row down to a 300 px card (64 px minimum width instead of 76 px), no longer 3 + 1.
- Entity ids are escaped in the card's attributes like every other value (ids from the `entities` option included).
- Leaving the page also cancels a pending header measurement.

### Maintenance
- The unit tests report the card's own coverage; new tests for the Speedtest.net and Fast.com fallback and for the editor.

## 1.3.0 - 2026-11-18

### Features
- **MikroTik Extended** ([#14](https://github.com/juju35/ha-router-card/issues/14), requested by @MackoMici): the [MikroTik Extended](https://github.com/Csontikka/ha-mikrotik-extended) integration (`mikrotik_extended`, custom), a fork of MikroTik Router, is supported with the MikroTik logo — CPU, memory, disk, temperatures, fans, uptime, clients and firmware update on the router, the rates and connection of the WAN interface from its interface device; its interfaces, routes, WireGuard peers and LTE modem are not listed as network devices.

## 1.2.1 - 2026-11-18

### Fixes
- Illustrated header: `auto` now follows the Home Assistant theme alone — a light theme keeps the day picture after sunset, a dark theme still shows the night one.

## 1.2.0 - 2026-11-17

### Features
- **Illustrated header** on the full and mini cards (90 px): a network scene with the WAN cable arriving into the device's own drawing (firewall, router, mesh unit or access point, in the brand's colour), standing on a network ground strip, with Wi-Fi waves and packets travelling to the connected clients. WAN down: the cable is cut in red with a cross, links and waves grey, a red-dashed strip; WAN unavailable: everything grey. The header icon keeps the WAN state colour and the brand logo badge; the WAN state is the status pill right after the title, and the firmware update pill after it, only while the whole title and the pills' whole labels fit on that row (measured in the real fonts, so in every language), otherwise on their own line under a one-line subtitle, keeping their dot or icon alone when even that would not fit above the ground strip and at 200 px or less, on the mini card too (the classic header follows the same rule, its pill right after the title rather than in a column at the right); the subtitle shows the clients connected, model and firmware. Night version when the sun is below the horizon or with a dark theme (even while the sun is up), forced with `illustration_theme: day | night`; animations stop with reduced motion; `illustration: false` brings back the classic header. Both options are in the visual editors.
- The detail button of the mini card sits in the top right corner of the banner (round, frosted), the restart button on its left on the same line.

### Fixes
- The 24 h sparklines no longer run under the text: the download / upload tiles and the CPU / RAM gauges draw theirs in a 24 px band of their own under the rate or the ring and its label.

## 1.1.0 - 2026-11-14

### Features
- **Cudy** ([#9](https://github.com/juju35/ha-router-card/issues/9), requested by @scmsohel): the [Cudy Router](https://github.com/usersaynoso/ha-cudy-router) integration (`cudy_router`, custom) is supported, with its logo — WR3000, WR1300 and the other Cudy routers it reads. Its entities have English names and no translation keys: the total download / upload speed (not the top downloader's), CPU, RAM, uptime, public IP, clients, the 2.4 / 5 GHz Wi-Fi switches, restart and the mesh units are found from their words.

### Fixes
- A count of mesh units ("Mesh devices connected") is no longer taken for the connected clients, and the settings switches of a Wi-Fi network (hidden network, separate / isolated clients) are no longer listed as Wi-Fi networks.

## 1.0.2 - 2026-11-13

### Fixes
- Folding back on a tap elsewhere now works on iOS (Safari and the companion app): a tap on something that is not clickable sent no click to the page, so what a click elsewhere folds (unfolded sections, the detailed view of the mini card, popups) stayed open. The press and the release are caught instead; a slider dragged out of the card and a scroll do not fold anything.
- Leaving the card (another dashboard view, a conditional card hidden) brings it back in its default state.
- A click could do nothing: Home Assistant updates the card several times a second, and a rewrite of the card between the press and the release replaced the element pressed, so that the click was lost. The card is no longer rewritten while a press is in progress; the pending update is drawn right after the click.

## 1.0.1 - 2026-11-13

### Fixes
- **eero**: the header shows the eero logo as a badge, missing in 1.0.0.

## 1.0.0 - 2026-11-12

First release: generic Lovelace cards for firewalls, routers and mesh Wi-Fi systems, asked for Firewalla ([juju35/ha-internet-box-card#105](https://github.com/juju35/ha-internet-box-card/issues/105)) and TP-Link Deco ([juju35/ha-internet-box-card#106](https://github.com/juju35/ha-internet-box-card/issues/106)) by ssilence5.

### Features
- **Router Card** (`custom:router-card`) and **Router Mini Card** (`custom:router-mini-card`), with a detail button that shows the full card in place of the mini card.
- Supported integrations: Firewalla Local, OPNsense, pfSense, UniFi Network, TP-Link Omada, TP-Link Deco, TP-Link router, MikroTik (core and MikroTik Router), ASUSWRT and AsusRouter, NETGEAR, Keenetic NDMS2, OpenWrt, LuCI, GL.iNet, Xiaomi Mi Wi-Fi, eero, Linksys Velop and Ruckus Unleashed; any other router integration by setting its device.
- Discovery by the integration's translation keys and attributes, then by the kind and the words of each entity, in any language.
- WAN state, download / upload rates with their 24 h curves, WAN IP, uptime, latency and packet loss, last speed test.
- CPU, RAM and disk gauges with their 24 h curves, temperatures, fans, load average.
- Mesh units, access points and switches with their state and clients; connected clients; Wi-Fi switches, turned off after a confirmation.
- Restart button with a confirmation popup, firmware update chip.
- Thresholds for CPU, RAM, disk and temperatures; sensors of your choice (`entities`); kind of device (`kind`).
- Visual editor, light and dark themes, 22 languages loaded on demand.
