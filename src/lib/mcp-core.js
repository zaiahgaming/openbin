import { APP_NAME, APP_VERSION } from './constants.js';
import { SCREENS, FLOWS, SECTIONS } from '../data/index.js';
import { searchItems, computeFacets } from './search.js';
import { inspectLiveUrl, formatTokens } from './inspect.js';
import {
  listCollections,
  createCollection,
  saveItemToCollection,
  getCollectionContents,
  addComment
} from './store.js';
import {
  getApprovedCommunityScreens,
  listSubmissions,
  createSubmission,
  reviewSubmission
} from './submissions.js';

export const MCP_PROTOCOL_VERSION = '2025-03-26';
const SUPPORTED_VERSIONS = new Set(['2025-03-26', '2024-11-05']);

export const MCP_TOOLS = [
  {
    name: 'search_screens',
    description: 'Search and filter curated UI screens by keyword, platform, category, screen type, theme, UI element, or app.',
    inputSchema: {
      type: 'object',
      properties: {
        q: { type: 'string', description: 'Search query (fuzzy + weighted keywords).' },
        platform: { type: 'string', enum: ['web', 'ios', 'android'] },
        category: { type: 'string' },
        screenType: { type: 'string' },
        theme: { type: 'string', enum: ['dark', 'light'] },
        element: { type: 'string', description: 'UI element or component name.' },
        app: { type: 'string' },
        sort: { type: 'string', enum: ['popularity', 'recent', 'title'] },
        limit: { type: 'number', minimum: 1, maximum: 100 }
      }
    }
  },
  {
    name: 'get_screen',
    description: 'Fetch complete metadata, design tokens, layout notes, UX takeaways, and screenshot URL for a single screen by id.',
    inputSchema: {
      type: 'object',
      properties: {
        id: { type: 'string', description: 'Screen ID.' }
      },
      required: ['id']
    }
  },
  {
    name: 'search_flows',
    description: 'Search multi-step UX flows (onboarding, checkout, auth, upgrade, etc.) across web, iOS, and Android apps.',
    inputSchema: {
      type: 'object',
      properties: {
        q: { type: 'string' },
        platform: { type: 'string', enum: ['web', 'ios', 'android'] },
        category: { type: 'string' },
        flowType: { type: 'string' },
        theme: { type: 'string', enum: ['dark', 'light'] },
        app: { type: 'string' },
        limit: { type: 'number', minimum: 1, maximum: 100 }
      }
    }
  },
  {
    name: 'get_flow',
    description: 'Fetch a multi-step UX flow including every step, screenshot URL, friction score, and UX takeaways.',
    inputSchema: {
      type: 'object',
      properties: {
        id: { type: 'string', description: 'Flow ID.' }
      },
      required: ['id']
    }
  },
  {
    name: 'search_sections',
    description: 'Search individual UI sections (hero, pricing table, bento grid, navbar, FAQ, CTA, footer, etc.).',
    inputSchema: {
      type: 'object',
      properties: {
        q: { type: 'string' },
        category: { type: 'string' },
        sectionType: { type: 'string' },
        theme: { type: 'string', enum: ['dark', 'light'] },
        element: { type: 'string' },
        app: { type: 'string' },
        limit: { type: 'number', minimum: 1, maximum: 100 }
      }
    }
  },
  {
    name: 'get_section',
    description: 'Fetch full details for a single UI section by id.',
    inputSchema: {
      type: 'object',
      properties: {
        id: { type: 'string', description: 'Section ID.' }
      },
      required: ['id']
    }
  },
  {
    name: 'inspect_live_url',
    description: 'Safely inspect any public live URL to extract screenshot URLs, title, palette hex colors, fonts, headings, and CSS design tokens.',
    inputSchema: {
      type: 'object',
      properties: {
        url: { type: 'string', description: 'Public http/https URL to inspect.' }
      },
      required: ['url']
    }
  },
  {
    name: 'get_design_tokens',
    description: 'Export design tokens for a screen or section in json, css (:root), or tailwind config format.',
    inputSchema: {
      type: 'object',
      properties: {
        id: { type: 'string', description: 'Screen or section ID.' },
        kind: { type: 'string', enum: ['screen', 'section'], default: 'screen' },
        format: { type: 'string', enum: ['json', 'css', 'tailwind'], default: 'css' }
      },
      required: ['id']
    }
  },
  {
    name: 'list_facets',
    description: 'List available filter facets (categories, screenTypes, flowTypes, sectionTypes, platforms, themes, apps, elements, tags) with counts.',
    inputSchema: {
      type: 'object',
      properties: {}
    }
  },
  {
    name: 'list_collections',
    description: 'List all saved UI reference collections.',
    inputSchema: {
      type: 'object',
      properties: {}
    }
  },
  {
    name: 'create_collection',
    description: 'Create a new collection to save screens, flows, or sections.',
    inputSchema: {
      type: 'object',
      properties: {
        name: { type: 'string' },
        description: { type: 'string' }
      },
      required: ['name']
    }
  },
  {
    name: 'save_content',
    description: 'Save a screen, flow, or section into a collection with an optional note.',
    inputSchema: {
      type: 'object',
      properties: {
        collectionId: { type: 'string' },
        kind: { type: 'string', enum: ['screen', 'flow', 'section'] },
        id: { type: 'string' },
        note: { type: 'string' }
      },
      required: ['collectionId', 'kind', 'id']
    }
  },
  {
    name: 'get_collection_contents',
    description: 'Get a collection with its resolved screens, flows, sections, and comments.',
    inputSchema: {
      type: 'object',
      properties: {
        collectionId: { type: 'string' }
      },
      required: ['collectionId']
    }
  },
  {
    name: 'add_comment',
    description: 'Add a note or review comment to a collection or a specific item inside a collection.',
    inputSchema: {
      type: 'object',
      properties: {
        collectionId: { type: 'string' },
        targetType: { type: 'string', enum: ['collection', 'screen', 'flow', 'section'], default: 'collection' },
        targetId: { type: 'string' },
        author: { type: 'string' },
        text: { type: 'string' }
      },
      required: ['collectionId', 'text']
    }
  },
  {
    name: 'submit_screen',
    description: 'Submit a community UI screenshot/screen to the OpenBin pending vetting queue.',
    inputSchema: {
      type: 'object',
      properties: {
        title: { type: 'string' },
        app: { type: 'string' },
        category: { type: 'string' },
        platform: { type: 'string', enum: ['web', 'ios', 'android'] },
        screenType: { type: 'string' },
        theme: { type: 'string', enum: ['dark', 'light'] },
        sourceUrl: { type: 'string' },
        imageUrl: { type: 'string' },
        imageData: { type: 'string' },
        tags: { type: 'array', items: { type: 'string' } },
        notes: { type: 'string' },
        submitterName: { type: 'string' }
      },
      required: ['title', 'app']
    }
  },
  {
    name: 'list_submissions',
    description: 'List community-submitted screens awaiting vetting or already reviewed.',
    inputSchema: {
      type: 'object',
      properties: {
        status: { type: 'string', enum: ['all', 'pending', 'approved', 'rejected'], default: 'pending' }
      }
    }
  },
  {
    name: 'review_submission',
    description: 'Approve, reject, or return a community submission to pending in the vetting queue.',
    inputSchema: {
      type: 'object',
      properties: {
        id: { type: 'string' },
        status: { type: 'string', enum: ['approved', 'rejected', 'pending'] },
        moderatorNote: { type: 'string' }
      },
      required: ['id', 'status']
    }
  }
];

function deriveSectionTokens(section) {
  const palette = section.palette || [];
  const dark = section.theme === 'dark';
  return {
    primary: palette[1] || palette[0] || '#6366f1',
    secondary: palette[2] || palette[0] || '#0ea5e9',
    background: palette[0] || (dark ? '#09090b' : '#ffffff'),
    surface: dark ? '#18181b' : '#f8fafc',
    text: dark ? '#f4f4f5' : '#0f172a',
    muted: dark ? '#a1a1aa' : '#64748b',
    border: dark ? '#27272a' : '#e2e8f0',
    radius: '12px',
    fontHeading: section.typography?.heading || 'Inter',
    fontBody: section.typography?.body || 'Inter'
  };
}

function toolResult(data, isError = false) {
  return {
    content: [
      {
        type: 'text',
        text: typeof data === 'string' ? data : JSON.stringify(data, null, 2)
      }
    ],
    ...(isError ? { isError: true } : {})
  };
}

async function runTool(name, args = {}) {
  const allScreens = [...(await getApprovedCommunityScreens()), ...SCREENS];
  switch (name) {
    case 'search_screens':
      return toolResult(searchItems(allScreens, args));

    case 'get_screen': {
      const item = allScreens.find((s) => s.id === args.id);
      if (!item) return toolResult({ error: `Screen not found: ${args.id}` }, true);
      return toolResult(item);
    }

    case 'search_flows':
      return toolResult(searchItems(FLOWS, args));

    case 'get_flow': {
      const item = FLOWS.find((f) => f.id === args.id);
      if (!item) return toolResult({ error: `Flow not found: ${args.id}` }, true);
      return toolResult(item);
    }

    case 'search_sections':
      return toolResult(searchItems(SECTIONS, args));

    case 'get_section': {
      const item = SECTIONS.find((s) => s.id === args.id);
      if (!item) return toolResult({ error: `Section not found: ${args.id}` }, true);
      return toolResult(item);
    }

    case 'inspect_live_url': {
      const result = await inspectLiveUrl(args.url);
      return toolResult(result);
    }

    case 'get_design_tokens': {
      const kind = args.kind || 'screen';
      const format = ['json', 'css', 'tailwind'].includes(args.format) ? args.format : 'css';
      let item = null;
      let tokens = null;
      if (kind === 'section') {
        item = SECTIONS.find((s) => s.id === args.id);
        if (item) tokens = item.tokens || deriveSectionTokens(item);
      } else {
        item = SCREENS.find((s) => s.id === args.id);
        if (item) tokens = item.tokens;
      }
      if (!item) return toolResult({ error: `${kind} not found: ${args.id}` }, true);
      const formatted = formatTokens(tokens, format);
      return toolResult({ id: item.id, kind, format, tokens: formatted });
    }

    case 'list_facets':
      return toolResult({
        screens: computeFacets(SCREENS),
        flows: computeFacets(FLOWS),
        sections: computeFacets(SECTIONS)
      });

    case 'list_collections':
      return toolResult({ collections: listCollections() });

    case 'create_collection':
      return toolResult(createCollection({ name: args.name, description: args.description }));

    case 'save_content': {
      const updated = saveItemToCollection(args.collectionId, {
        kind: args.kind,
        id: args.id,
        note: args.note
      });
      if (!updated) return toolResult({ error: `Collection not found: ${args.collectionId}` }, true);
      return toolResult(updated);
    }

    case 'get_collection_contents': {
      const contents = getCollectionContents(args.collectionId);
      if (!contents) return toolResult({ error: `Collection not found: ${args.collectionId}` }, true);
      return toolResult(contents);
    }

    case 'add_comment': {
      const comment = addComment(args.collectionId, {
        targetType: args.targetType || 'collection',
        targetId: args.targetId,
        author: args.author,
        text: args.text
      });
      if (!comment) return toolResult({ error: `Collection not found: ${args.collectionId}` }, true);
      return toolResult(comment);
    }

    case 'submit_screen': {
      const created = await createSubmission(args);
      return toolResult({ submission: created, message: 'Submitted to persistent vetting queue.' });
    }

    case 'list_submissions':
      return toolResult(await listSubmissions(args.status || 'pending'));

    case 'review_submission': {
      const updated = await reviewSubmission(args.id, {
        status: args.status,
        moderatorNote: args.moderatorNote || ''
      });
      if (!updated) return toolResult({ error: `Submission not found: ${args.id}` }, true);
      return toolResult({ submission: updated });
    }

    default:
      return toolResult({ error: `Unknown tool: ${name}` }, true);
  }
}

export async function handleMcpRpc(message, { baseUrl } = {}) {
  if (!message || typeof message !== 'object' || message.jsonrpc !== '2.0' || typeof message.method !== 'string') {
    return {
      jsonrpc: '2.0',
      id: message?.id ?? null,
      error: { code: -32600, message: 'Invalid JSON-RPC 2.0 request' }
    };
  }

  const { id, method, params } = message;
  const isNotification = id === undefined || id === null;

  try {
    switch (method) {
      case 'initialize': {
        const requestedVersion = params?.protocolVersion;
        const protocolVersion = SUPPORTED_VERSIONS.has(requestedVersion)
          ? requestedVersion
          : MCP_PROTOCOL_VERSION;
        return {
          jsonrpc: '2.0',
          id,
          result: {
            protocolVersion,
            capabilities: {
              tools: { listChanged: false }
            },
            serverInfo: {
              name: APP_NAME.toLowerCase(),
              version: APP_VERSION
            },
            instructions: `${APP_NAME} is a free, zero-API-key UI design reference library (screens, flows, sections, live URL token inspector, collections).${baseUrl ? ` Web & API base: ${baseUrl}` : ''}`
          }
        };
      }

      case 'notifications/initialized':
      case 'notifications/cancelled':
        return null;

      case 'ping':
        return { jsonrpc: '2.0', id, result: {} };

      case 'tools/list':
        return {
          jsonrpc: '2.0',
          id,
          result: { tools: MCP_TOOLS }
        };

      case 'tools/call': {
        const toolName = params?.name;
        if (!toolName || typeof toolName !== 'string') {
          return {
            jsonrpc: '2.0',
            id,
            error: { code: -32602, message: 'Missing tool name' }
          };
        }
        const toolExists = MCP_TOOLS.some((t) => t.name === toolName);
        if (!toolExists) {
          return {
            jsonrpc: '2.0',
            id,
            error: { code: -32602, message: `Unknown tool: ${toolName}` }
          };
        }
        const result = await runTool(toolName, params?.arguments || {});
        return { jsonrpc: '2.0', id, result };
      }

      default:
        if (isNotification) return null;
        return {
          jsonrpc: '2.0',
          id,
          error: { code: -32601, message: `Method not found: ${method}` }
        };
    }
  } catch (err) {
    if (isNotification) return null;
    return {
      jsonrpc: '2.0',
      id,
      result: toolResult({ error: err?.message || 'Internal tool error' }, true)
    };
  }
}
