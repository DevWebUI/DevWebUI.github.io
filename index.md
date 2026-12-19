# DevWebUI

> GUI + MCP control plane for your local dev servers. Humans click, agents automate the same daemon.

Last updated: 2026-12-19. Current version: 1.2.0. Publisher: LunarWerx Studios (LunarWerx LLC).
Canonical URL: https://devwebui.lunarwerx.com/
Pricing (machine-readable): https://devwebui.lunarwerx.com/pricing.md
Source: https://github.com/LunarWerxs/devwebui

## What is DevWebUI?

DevWebUI is a free, source-available GUI and MCP control plane that runs every local dev server in a repo from one pane. Drop a `.devwebui` file listing a project's servers, then start, stop, and restart them by click, or let an AI coding agent drive the exact same daemon over MCP so nothing drifts between the UI and your agent.

## Key capabilities

- One-click control: start, stop, and restart any dev server with live status, CPU, memory, and streamed logs.
- MCP-native: ships a zero-dependency MCP server with 31 tools driving the same daemon as the GUI.
- One panel per project: `.devwebui` files group every process under one collapsible header, remembered on restart.
- Port-conflict rescue: detects clashes on a port, names the process holding it, and frees it in one click.
- Persistent de-duplicated error log: survives restarts and crashes, readable in the pane and by agents over MCP.
- Windows tray app: runs the daemon hidden with no console window, plus cross-platform source execution via Bun on Windows, macOS, and Linux.

## Comparison

| Tool | Local GUI | MCP server | Port-conflict rescue | Pricing |
| --- | --- | --- | --- | --- |
| DevWebUI | Bundled web pane + Windows tray | 31 MCP tools (same daemon) | Detect and free in one click | Free personal (PolyForm Noncommercial); commercial quote |
| PM2 / PM2 Plus | Paid web dashboard (PM2 Plus) | No | No | Free CLI; PM2 Plus from ~$39/mo |
| hotel | Browser UI (`.localhost`) | No | No | Free (no recent releases) |
| exo | Browser UI (Procfile / Compose) | No | No | Free (no recent releases) |

## Pricing and licensing

- **Personal and noncommercial use:** Free under the PolyForm Noncommercial License 1.0.0. No subscription, no seat limit, no account required.
- **Commercial use:** Separate licence from LunarWerx, quoted on request at https://github.com/LunarWerxs/DevWebUI/issues/new?template=licence_quote.yml.
- **Built with:** Bun + Hono, Vue 3 + Vite, shadcn-vue, Tailwind v4, and a zero-dependency MCP engine.

## Links

- Website: https://devwebui.lunarwerx.com/
- Contact and support: https://devwebui.lunarwerx.com/contact.html
- Full AI brief: https://devwebui.lunarwerx.com/llms-full.txt
- Short AI brief: https://devwebui.lunarwerx.com/llms.txt
- GitHub source and issues: https://github.com/LunarWerxs/devwebui
- LunarWerx Studios: https://lunarwerx.com/
