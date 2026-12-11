# Cove — Separate Child & Parent iPhone Simulators

Cove is packaged as **two completely separate standalone iPhone 17 Pro simulator apps** — one for the child and one for the parent/caregiver — with zero web-app chrome.

## Easiest Way to Share (Mac or Windows — Zero Setup)

Send either (or both) of these standalone single-file HTML apps via Slack, iMessage, email, AirDrop, or Google Drive:

1. **Child App:** `shareable/Cove-Child-iPhone.html` (~363 KB)
2. **Parent App:** `shareable/Cove-Parent-iPhone.html` (~414 KB)

Your partner simply **double-clicks** either file on Mac or Windows — it opens directly inside a realistic **iPhone 17 Pro Simulator** frame in Chrome, Safari, or Edge, with zero installs and full offline support.

> **Live Sync Bonus:** Open both `Cove-Child-iPhone.html` and `Cove-Parent-iPhone.html` (or `/child.html` and `/parent.html`) in two separate browser windows side-by-side — help requests, replies, familiar phrase edits, photos, and "Implement now" picture checklists sync live across both phones!

## Local URLs (`npm run dev`)

- Launcher: `http://localhost:5173/`
- **Child iPhone App:** `http://localhost:5173/child.html`
- **Parent iPhone App:** `http://localhost:5173/parent.html`

## Rebuild Standalone Bundles

```bash
npm run build:all
```
