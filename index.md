# DevWebUI

> GUI + MCP control plane for your local dev servers. Humans click, agents automate the same daemon.

Last updated: 2027-01-01. Current version: 1.4.1 for Windows and Linux, 1.4.0 for macOS. Publisher: LunarWerx Studios (LunarWerx LLC).
Canonical URL: https://devwebui.lunarwerx.com/
Pricing (machine-readable): https://devwebui.lunarwerx.com/pricing.md
Downloads: https://github.com/LunarWerxs/DevWebUI/releases/latest

## What is DevWebUI?

DevWebUI is a free GUI and MCP control plane that runs every local dev server in a repo from one pane. Drop a `.devwebui` file listing a project's servers, then start, stop, and restart them by click, or let an AI coding agent drive the exact same daemon over MCP so nothing drifts between the UI and your agent.

## Key capabilities

- One-click control: start, stop, and restart any dev server with live status, CPU, memory, and streamed logs.
- MCP-native: ships a zero-dependency MCP server with 45 tools driving the same daemon as the GUI.
- One panel per project: `.devwebui` files group every process under one collapsible header, remembered on restart.
- Port-conflict rescue: detects clashes on a port, names the process holding it and frees it; by default it also clears a server's port before starting it.
- Persistent de-duplicated error log: survives restarts and crashes, readable in the pane and by agents over MCP.
- Windows tray app: runs the daemon hidden with no console window, plus one download each for Windows, macOS, and Linux that updates itself.

## Comparison

| Tool | Local GUI | MCP server | Port-conflict rescue | Pricing |
| --- | --- | --- | --- | --- |
| DevWebUI | Bundled web pane + Windows tray | 45 MCP tools (same daemon) | Names the holder and frees it; clears the port on start (can be off) | Free personal (PolyForm Noncommercial); commercial quote |
| PM2 / PM2 Plus | None; PM2 Plus is a hosted, paid dashboard | Not built in | No | Free CLI; PM2 Plus from ~$39/mo |
| hotel | Browser UI (`.localhost`) | Not built in | Gives each app a random port | Free (last release 2023) |
| exo | Browser UI (Procfile / Compose) | Not built in | No | Free (last release 2021) |

## Pricing and licensing

- **Personal and noncommercial use:** Free under the PolyForm Noncommercial License 1.0.0. No subscription, no seat limit, no account required.
- **Commercial use:** Separate licence from LunarWerx, quoted on request at https://github.com/LunarWerxs/DevWebUI/issues/new?template=licence_quote.yml.
- **Built with:** Bun + Hono, Vue 3 + Vite, shadcn-vue, Tailwind v4, and a zero-dependency MCP engine.

## Links

- Website: https://devwebui.lunarwerx.com/
- Contact and support: https://devwebui.lunarwerx.com/contact.html
- Full AI brief: https://devwebui.lunarwerx.com/llms-full.txt
- Short AI brief: https://devwebui.lunarwerx.com/llms.txt
- GitHub downloads and issues: https://github.com/LunarWerxs/devwebui
- LunarWerx Studios: https://lunarwerx.com/
