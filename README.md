# OpenBin

> **Free, open-source, zero-API-key Mobbin alternative** — searchable UI screens, multi-step UX flows, page sections, live URL design token inspector, REST API, Streamable HTTP MCP server, stdio MCP server, and installable Agent Skill.

No accounts. No API keys. No paywalls. Built with zero-build ES modules so it runs identically on Node.js (`server.mjs`) and Vercel Serverless Functions.

---

## OpenBin vs Paid Design Libraries

| Feature | OpenBin | Paid Design Libraries (e.g. Mobbin) |
|---|---|---|
| **Pricing** | Free & MIT-licensed | Subscription required |
| **API Key / Auth** | Zero-key (public read/inspect/MCP) | Account + API token required |
| **UI Screens** | 60+ curated screens with live previews & UX takeaways | Large proprietary library |
| **UX Flows** | 18+ step-by-step flows with friction scores | Included on paid tiers |
| **Page Sections** | 28+ reusable web sections (Hero, Pricing, Bento, FAQ, etc.) | Limited / paid |
| **Design Token Export** | Built-in `css`, `json`, and `tailwind` export | Manual inspection |
| **Live URL Inspector** | SSRF-guarded palette, font, heading & meta extraction | Not included |
| **MCP Server** | Both **stdio** (`mcp-server.mjs`) & **Streamable HTTP** (`/mcp`) | Proprietary / gated |
| **Agent Skill** | Ready-to-install `skill/SKILL.md` & hosted `/skill.md` | Not included |
| **Self-Hostable** | One-command local Node or Vercel deploy | Closed source |

---

## Quick Start

### 1. Local Development (Node.js ≥ 20)

```bash
git clone <your-repo-url> openbin
cd openbin
npm start        # Starts local server on http://localhost:3000
npm run dev      # Watch mode with node --watch
```

Run checks and tests:

```bash
npm run check    # Syntax, JSON, and catalog integrity checker
npm test         # Node built-in test suite (node --test)
```

### 2. MCP Server (stdio)

Connect OpenBin directly to Claude Desktop, Cursor, Windsurf, or any MCP-compatible coding agent:

```json
{
  "mcpServers": {
    "openbin": {
      "command": "node",
      "args": ["/path/to/openbin/mcp-server.mjs"]
    }
  }
}
```

Or run it directly via npm:

```bash
npm run mcp
```

### 3. Remote Streamable HTTP MCP

Every deployed OpenBin instance exposes a zero-key Streamable HTTP MCP endpoint at `/mcp`:

```json
{
  "mcpServers": {
    "openbin": {
      "url": "https://YOUR-OPENBIN-DEPLOY.vercel.app/mcp"
    }
  }
}
```

### 4. Agent Skill Install

Install the official OpenBin skill into your agent's skills directory (or fetch it from `/skill.md`):

```bash
mkdir -p ~/.claude/skills/openbin
curl -fsSL https://YOUR-OPENBIN-DEPLOY.vercel.app/skill.md -o ~/.claude/skills/openbin/SKILL.md
```

Or copy it locally from `skill/SKILL.md`.

### 5. Deploy to Vercel

OpenBin ships with zero build step and a preconfigured `vercel.json` (CORS, clean URLs, API rewrites, `/mcp`, `/openapi.json`, and `/skill.md` headers):

```bash
npx vercel --prod
```

---

## REST API Reference

All endpoints are open (CORS `*`), require zero API keys, and return JSON.

| Method & Endpoint | Description |
|---|---|
| `GET /api/screens` | Search screens (`q`, `category`, `platform`, `screenType`, `theme`, `sort`, `limit`, `offset`) |
| `GET /api/screens/:id` | Get a single screen with tokens, layout notes, UX takeaways, and screenshot URL |
| `GET /api/flows` | Search UX flows (`q`, `category`, `platform`, `flowType`, `theme`, `sort`, `limit`, `offset`) |
| `GET /api/flows/:id` | Get a single flow with ordered steps, friction score, and tips |
| `GET /api/sections` | Search web sections (`q`, `category`, `sectionType`, `theme`, `sort`, `limit`, `offset`) |
| `GET /api/sections/:id` | Get a single section with palette, typography, and UX takeaways |
| `GET /api/facets` | List all available filter facets and item counts |
| `GET /api/tokens?id=<id>&format=<css\|json\|tailwind>` | Export design tokens for a screen |
| `GET /api/inspect?url=<https://...>` | SSRF-guarded live URL inspector (palette, fonts, headings, meta, CSS tokens, screenshots) |
| `GET /api/collections` | List all collections |
| `POST /api/collections` | Create a new collection (`{ name, description }`) |
| `GET /api/collections/:id` | Get a collection by ID |
| `GET /api/collections/:id/contents` | Get a collection with resolved items and comments |
| `DELETE /api/collections/:id` | Delete a collection |
| `POST /mcp` | Remote Streamable HTTP MCP JSON-RPC endpoint |
| `GET /openapi.json` | OpenAPI specification |
| `GET /skill.md` | Raw Agent Skill markdown |

---

## MCP Tool Reference

| Tool | Description |
|---|---|
| `search_screens` | Search curated UI screens with faceted filtering and sorting |
| `get_screen` | Fetch full metadata, tokens, layout notes, and UX takeaways for a screen |
| `search_flows` | Search multi-step UX flows with friction scores and categories |
| `get_flow` | Fetch a flow with step-by-step details and screenshot URLs |
| `search_sections` | Search reusable web page sections (Hero, Pricing, Bento Grid, FAQ, etc.) |
| `get_section` | Fetch full details, palette, and UX takeaways for a section |
| `inspect_live_url` | Extract palette, fonts, headings, metadata, and CSS tokens from a live public URL |
| `get_design_tokens` | Export design tokens in `css`, `json`, or `tailwind` format |
| `list_facets` | List available categories, screen types, flow types, section types, platforms, and themes |
| `list_collections` | List all saved collections |
| `create_collection` | Create a new design reference collection |
| `save_content` | Save a screen, flow, or section into a collection |
| `get_collection_contents` | Retrieve a collection with resolved items and comments |
| `add_comment` | Add a comment to a collection or saved item |

---

## License

MIT © OpenBin Contributors
