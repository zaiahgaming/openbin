# OpenBin Engineering Notes

Shared lessons-learned ledger for verified architectural decisions and gotchas.

## Screenshot Previews: `image.thum.io` vs `s0.wp.com/mshots`
- **Decision:** Use `https://image.thum.io/get/width/{w}/crop/{h}/noanimate/{url}` via `buildScreenshotUrl()` in `src/lib/constants.js`.
- **Why:** Verified live responses show `image.thum.io` returns **200 OK** with zero API keys and no cookie/auth friction, whereas `s0.wp.com/mshots` frequently returns **403 Forbidden** from headless/server environments.
- **Implication:** Compute `screenshotUrl` dynamically from `sourceUrl` (or step `url`) at runtime so catalog files stay compact and URLs remain consistent across Web UI, REST API, and MCP responses.

## Modal Dismissal: Native `<dialog closedby="any">` + Safari Fallback
- **Decision:** Use the native HTML `<dialog>` element with `closedby="any"` for light-dismiss behavior, paired with a small backdrop-click fallback listener for Safari / older engines that do not yet implement `closedby`.
- **Why:** Zero-dependency accessibility, proper focus trapping, top-layer rendering, and ESC handling out of the box, while keeping cross-browser light-dismiss consistent.

## Live URL Inspector: SSRF Guards on `/api/inspect`
- **Decision:** Enforce strict protocol and host validation before issuing outbound requests in `inspectLiveUrl()` / `/api/inspect`.
- **Blocked targets:**
  - Non-HTTP(S) schemes (e.g. `file://`, `ftp://`, `javascript:`, `data:`)
  - Loopback hosts (`localhost`, `127.0.0.1`, `::1`, `0.0.0.0`)
  - Cloud metadata endpoints (`169.254.169.254`, link-local `169.254.0.0/16`)
  - Private RFC 1918 IP ranges (`10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`)
- **Why:** `/api/inspect` accepts user- and agent-supplied URLs and must never act as an internal network proxy or credential leak vector.

## Runtime Parity: Zero-Build ESM Between Vercel & Local `server.mjs`
- **Decision:** Keep the entire codebase zero-build pure ES Modules (`"type": "module"` in `package.json`, Node ≥ 20).
- **Why:** The exact same `src/lib/*`, `src/data/*`, and `api/*` handlers run directly in both Vercel Serverless Functions and the local `server.mjs` HTTP server with no bundler, transpiler, or drift between local dev and production.
- **Rewrites:** Keep `vercel.json` rewrites (`/api/screens/:id`, `/api/flows/:id`, `/api/sections/:id`, `/api/collections/:id/contents`, `/api/collections/:id`, `/mcp`, `/openapi.json`) mirrored in `server.mjs`.
