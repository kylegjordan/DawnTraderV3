---
name: staging-browser-access
description: Use browser-scoped Chrome automation for DawnTrader staging UI checks on a Codex shift. Use for Step 7 page evidence, staging tab navigation, and PM handoffs; never use desktop-wide Computer Use for this work.
---

# DawnTrader staging browser access

Use the browser-scoped **Google Chrome** connection exposed by the bundled Browser runtime. In the desktop app this connection is installed and managed under **Settings → Computer Use → Google Chrome**; it uses the official ChatGPT Chrome extension and its native bridge. It is separate from **Any App** / desktop-wide Computer Use, which remains disabled. Read and follow the installed `control-in-app-browser` skill before the first browser action. OS app discovery, `list_apps`, and desktop accessibility-tree walks are not part of this workflow.

Kyle normally keeps the signed-in DawnTrader staging tab open in one of two long-lived Chrome windows. Discover Chrome through the Browser plugin, inspect the browser-scoped tab inventory across the connected Chrome windows, and select the tab whose title is **Dawn Trader** or whose URL begins `https://188.245.193.8.sslip.io/`. Do not identify the window from whichever tab happens to be active, and do not conclude staging is absent after inspecting only one window or one tab.

Reuse the selected Chrome and tab bindings for the current run. Navigate within that tab, read the rendered page, click or scroll as the verification requires, and capture screenshots when useful. For a Step 7 check, verify the affected page rather than the stale landing dashboard.

Do not ask Kyle to foreground the tab or provide screenshots while browser-scoped Chrome is connected and the signed-in tab is available. Ask Kyle only when the Chrome backend is unavailable after its documented troubleshooting, the staging tab is absent after the complete browser-scoped tab inventory, or the existing session has expired.

If the Chrome connection is unavailable, repair it only through the official desktop flow: **Settings → Computer Use → Google Chrome → Install/Reinstall**, then install or enable the official ChatGPT extension in the Chrome profile that holds the staging tab. Confirm Chrome shows **Manage** in desktop settings. Do not create native-host manifests or registry entries manually. Never type a password into a login form, enable **Any App**, or enable desktop-wide Computer Use as a fallback.
