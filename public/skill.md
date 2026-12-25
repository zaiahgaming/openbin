---
name: openbin
description: Free, open-source, zero-API-key Mobbin alternative for UI/UX design research. Use when designing or redesigning screens, researching UX flows, picking hero/pricing/bento/feature sections, extracting design tokens and color palettes from live URLs, or saving design references and collections via MCP or REST API.
---

# OpenBin — Zero-Key UI Design Reference Skill

OpenBin is a free, open, zero-API-key Mobbin alternative providing curated **UI screens**, **multi-step UX flows**, **page sections**, a **live URL design token inspector**, and **collaborative collections** over both **MCP** and **REST API**.

## When to Use OpenBin

Reach for OpenBin whenever you are:
- **Designing or redesigning a screen** (Landing, Pricing, Dashboard, Login / Signup, Onboarding, Checkout, Settings, Search, Feed, Profile, Empty State, Documentation, Changelog, Command Palette, Billing, Analytics, Kanban / Board, Chat / Assistant, Paywall, Marketplace).
- **Researching multi-step UX flows** (Onboarding, Sign Up / Auth, Pricing to Checkout, First-Run Setup, Upgrade / Paywall, Search & Filter, Command Palette, Settings & Security, Team Invite, Publishing / Deploy, Support & Feedback, AI Prompting).
- **Selecting page sections** (Hero, Navbar, Pricing Table, Feature Grid, Bento Grid, Social Proof, Testimonials, FAQ, CTA, Footer, Comparison Table, Stats Bar, Interactive Demo, Changelog List).
- **Extracting design tokens from a live website** (palette, fonts, headings, Open Graph metadata, theme color, desktop/mobile screenshots, and ready-to-paste CSS custom properties).
- **Saving references into collections** with notes and comments for design reviews or handoffs.

## OpenBin MCP Tools

When the OpenBin MCP server is connected (stdio via `openbin-mcp` / `node mcp-server.mjs` or remote Streamable HTTP at `<OPENBIN_URL>/mcp`), prefer these tools directly:

| Tool | Purpose | Key Arguments |
|---|---|---|
| `search_screens` | Search curated UI screens with faceted filtering | `query`, `category`, `platform`, `screenType`, `theme`, `sort`, `limit`, `offset` |
| `get_screen` | Fetch full details, tokens, layout notes, and UX takeaways for one screen | `id` |
| `search_flows` | Search multi-step UX flows by intent, friction score, or category | `query`, `category`, `platform`, `flowType`, `theme`, `sort`, `limit`, `offset` |
| `get_flow` | Fetch a full flow with step-by-step screenshots, UI elements, and tips | `id` |
| `search_sections` | Search reusable web sections (Hero, Pricing Table, Bento Grid, FAQ, etc.) | `query`, `category`, `sectionType`, `theme`, `sort`, `limit`, `offset` |
| `get_section` | Fetch full section metadata, layout notes, palette, and UX takeaways | `id` |
| `inspect_live_url` | Inspect any public `http(s)` URL for palette, fonts, headings, meta, CSS tokens, and screenshots | `url` |
| `get_design_tokens` | Export design tokens for a screen in `css`, `json`, or `tailwind` format | `id`, `format` (`css` \| `json` \| `tailwind`) |
| `list_facets` | List available categories, screen types, flow types, section types, platforms, and themes with counts | `kind` (optional: `screen` \| `flow` \| `section`) |
| `list_collections` | List all saved collections | — |
| `create_collection` | Create a new collection to organize design references | `name`, `description` |
| `save_content` | Save a screen, flow, or section into a collection | `collectionId`, `kind`, `id`, `note` (optional) |
| `get_collection_contents` | Retrieve a collection with its resolved items and comments | `collectionId` |
| `add_comment` | Add a comment to a collection or item | `collectionId`, `targetType`, `targetId`, `author`, `text` |

## Fallback Zero-Key REST API (`curl`)

If MCP tools are not connected in your session, query the REST API directly with no API key required. Set `OPENBIN_URL` to your deployed OpenBin instance (or `http://localhost:3000` for local dev).

```bash
export OPENBIN_URL="${OPENBIN_URL:-https://openbin.vercel.app}"

# Search dark-mode pricing screens in SaaS
curl -s "$OPENBIN_URL/api/screens?q=pricing&theme=dark&category=SaaS&limit=5"

# Search onboarding UX flows
curl -s "$OPENBIN_URL/api/flows?q=onboarding&platform=web&limit=4"

# Search Bento Grid sections
curl -s "$OPENBIN_URL/api/sections?sectionType=Bento+Grid&limit=4"

# Fetch one screen and export its Tailwind / CSS tokens
curl -s "$OPENBIN_URL/api/screens/linear-dashboard"
curl -s "$OPENBIN_URL/api/tokens?id=linear-dashboard&format=css"

# Inspect a live public URL (SSRF-protected)
curl -s "$OPENBIN_URL/api/inspect?url=https://linear.app"

# List facets & counts
curl -s "$OPENBIN_URL/api/facets"

# Create a collection & save a reference
curl -s -X POST "$OPENBIN_URL/api/collections" \
  -H "Content-Type: application/json" \
  -d '{"name":"Pricing Redesign","description":"Dark SaaS pricing references"}'
```

## Design Synthesis Workflow

Follow this 4-step workflow whenever using OpenBin to guide UI implementation:

1. **Search 2–4 references** — Call `search_screens`, `search_flows`, or `search_sections` (or query the REST API) with concrete intent keywords, `theme`, `platform`, and `category` to gather 2–4 strong references.
2. **Inspect tokens & UX takeaways** — Fetch details with `get_screen` / `get_flow` / `get_section`, extract copy-paste tokens via `get_design_tokens`, and optionally call `inspect_live_url` on a live competitor or target brand URL. Note what works: visual hierarchy, friction score, layout blueprint, typography pairing, and spacing rhythm.
3. **Propose concrete layout & token decisions** — Summarize the chosen direction explicitly before writing UI code: color tokens (`--primary`, `--background`, `--surface`, `--text`, `--muted`, `--border`), radius, heading/body/mono fonts, key sections or flow steps, and accessibility/contrast notes.
4. **Implement cleanly** — Build the UI using semantic HTML, CSS custom properties (or Tailwind config derived from the tokens), responsive layout rules, and accessible interactive states. Optionally save the final references into an OpenBin collection for traceability.
