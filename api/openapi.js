import { APP_NAME, APP_VERSION, APP_TAGLINE } from '../src/lib/constants.js';
import { handleOptions, sendJson, getBaseUrl } from '../src/lib/http.js';

export default async function handler(req, res) {
  if (handleOptions(req, res)) return;
  if (req.method !== 'GET') {
    return sendJson(res, 405, { error: 'Method not allowed' });
  }

  const baseUrl = getBaseUrl(req);

  const spec = {
    openapi: '3.1.0',
    info: {
      title: `${APP_NAME} API`,
      version: APP_VERSION,
      description: APP_TAGLINE
    },
    servers: [{ url: baseUrl }],
    security: [],
    paths: {
      '/api/health': {
        get: {
          summary: 'Health check and catalog stats',
          responses: { '200': { description: 'Service status, catalog stats, and endpoint links' } }
        }
      },
      '/api/screens': {
        get: {
          summary: 'List/search UI screens or fetch one by id',
          parameters: [
            { name: 'id', in: 'query', schema: { type: 'string' } },
            { name: 'q', in: 'query', schema: { type: 'string' } },
            { name: 'category', in: 'query', schema: { type: 'string' } },
            { name: 'platform', in: 'query', schema: { type: 'string', enum: ['web', 'ios', 'android'] } },
            { name: 'theme', in: 'query', schema: { type: 'string', enum: ['dark', 'light'] } },
            { name: 'screenType', in: 'query', schema: { type: 'string' } },
            { name: 'app', in: 'query', schema: { type: 'string' } },
            { name: 'element', in: 'query', schema: { type: 'string' } },
            { name: 'tag', in: 'query', schema: { type: 'string' } },
            { name: 'sort', in: 'query', schema: { type: 'string', enum: ['popularity', 'recent', 'title'] } },
            { name: 'limit', in: 'query', schema: { type: 'integer', default: 24, maximum: 100 } },
            { name: 'offset', in: 'query', schema: { type: 'integer', default: 0 } },
            { name: 'format', in: 'query', schema: { type: 'string', enum: ['tokens', 'css', 'tailwind'] } }
          ],
          responses: { '200': { description: 'Search results or single screen object' }, '404': { description: 'Screen not found' } }
        }
      },
      '/api/flows': {
        get: {
          summary: 'List/search multi-step UX flows or fetch one by id',
          parameters: [
            { name: 'id', in: 'query', schema: { type: 'string' } },
            { name: 'q', in: 'query', schema: { type: 'string' } },
            { name: 'category', in: 'query', schema: { type: 'string' } },
            { name: 'platform', in: 'query', schema: { type: 'string', enum: ['web', 'ios', 'android'] } },
            { name: 'flowType', in: 'query', schema: { type: 'string' } },
            { name: 'theme', in: 'query', schema: { type: 'string', enum: ['dark', 'light'] } },
            { name: 'app', in: 'query', schema: { type: 'string' } },
            { name: 'limit', in: 'query', schema: { type: 'integer', default: 24, maximum: 100 } },
            { name: 'offset', in: 'query', schema: { type: 'integer', default: 0 } }
          ],
          responses: { '200': { description: 'Search results or single flow object' }, '404': { description: 'Flow not found' } }
        }
      },
      '/api/sections': {
        get: {
          summary: 'List/search UI sections or fetch one by id',
          parameters: [
            { name: 'id', in: 'query', schema: { type: 'string' } },
            { name: 'q', in: 'query', schema: { type: 'string' } },
            { name: 'category', in: 'query', schema: { type: 'string' } },
            { name: 'sectionType', in: 'query', schema: { type: 'string' } },
            { name: 'theme', in: 'query', schema: { type: 'string', enum: ['dark', 'light'] } },
            { name: 'app', in: 'query', schema: { type: 'string' } },
            { name: 'element', in: 'query', schema: { type: 'string' } },
            { name: 'limit', in: 'query', schema: { type: 'integer', default: 24, maximum: 100 } },
            { name: 'offset', in: 'query', schema: { type: 'integer', default: 0 } }
          ],
          responses: { '200': { description: 'Search results or single section object' }, '404': { description: 'Section not found' } }
        }
      },
      '/api/search': {
        get: {
          summary: 'Unified search across screens, flows, and sections',
          parameters: [
            { name: 'q', in: 'query', schema: { type: 'string' } },
            { name: 'kind', in: 'query', schema: { type: 'string', enum: ['all', 'screen', 'flow', 'section'], default: 'all' } },
            { name: 'category', in: 'query', schema: { type: 'string' } },
            { name: 'platform', in: 'query', schema: { type: 'string', enum: ['web', 'ios', 'android'] } },
            { name: 'theme', in: 'query', schema: { type: 'string', enum: ['dark', 'light'] } },
            { name: 'limit', in: 'query', schema: { type: 'integer', default: 24, maximum: 100 } },
            { name: 'offset', in: 'query', schema: { type: 'integer', default: 0 } }
          ],
          responses: { '200': { description: 'Unified search results with facets' } }
        }
      },
      '/api/inspect': {
        get: {
          summary: 'Inspect a public live URL and extract design tokens',
          parameters: [{ name: 'url', in: 'query', required: true, schema: { type: 'string', format: 'uri' } }],
          responses: { '200': { description: 'Extracted metadata, screenshots, palette, fonts, and CSS tokens' } }
        },
        post: {
          summary: 'Inspect a public live URL (JSON body)',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: { type: 'object', required: ['url'], properties: { url: { type: 'string', format: 'uri' } } }
              }
            }
          },
          responses: { '200': { description: 'Extracted metadata, screenshots, palette, fonts, and CSS tokens' } }
        }
      },
      '/api/tokens': {
        get: {
          summary: 'Export design tokens for a screen or section',
          parameters: [
            { name: 'id', in: 'query', required: true, schema: { type: 'string' } },
            { name: 'kind', in: 'query', schema: { type: 'string', enum: ['screen', 'section'], default: 'screen' } },
            { name: 'format', in: 'query', schema: { type: 'string', enum: ['json', 'css', 'tailwind'], default: 'json' } }
          ],
          responses: { '200': { description: 'Design tokens in requested format' }, '404': { description: 'Item not found' } }
        }
      },
      '/api/collections': {
        get: {
          summary: 'List collections, get one by id, or fetch resolved contents (?action=contents)',
          parameters: [
            { name: 'id', in: 'query', schema: { type: 'string' } },
            { name: 'action', in: 'query', schema: { type: 'string', enum: ['contents'] } }
          ],
          responses: { '200': { description: 'Collections list or single collection' } }
        },
        post: {
          summary: 'Create a collection, save/remove an item, or add a comment',
          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    action: { type: 'string', enum: ['create', 'save', 'remove', 'comment'], default: 'create' },
                    name: { type: 'string' },
                    description: { type: 'string' },
                    collectionId: { type: 'string' },
                    kind: { type: 'string', enum: ['screen', 'flow', 'section'] },
                    id: { type: 'string' },
                    note: { type: 'string' },
                    targetType: { type: 'string', enum: ['collection', 'screen', 'flow', 'section'] },
                    targetId: { type: 'string' },
                    author: { type: 'string' },
                    text: { type: 'string' }
                  }
                }
              }
            }
          },
          responses: { '200': { description: 'Updated collection' }, '201': { description: 'Created collection or comment' } }
        },
        delete: {
          summary: 'Delete a collection or remove an item from a collection',
          parameters: [
            { name: 'id', in: 'query', required: true, schema: { type: 'string' } },
            { name: 'itemId', in: 'query', schema: { type: 'string' } },
            { name: 'kind', in: 'query', schema: { type: 'string', enum: ['screen', 'flow', 'section'] } }
          ],
          responses: { '200': { description: 'Deleted confirmation or updated collection' } }
        }
      },
      '/api/mcp': {
        get: {
          summary: 'MCP server metadata and tool listing',
          responses: { '200': { description: 'Streamable HTTP MCP server info' } }
        },
        post: {
          summary: 'Streamable HTTP MCP JSON-RPC 2.0 endpoint (single or batch)',
          responses: { '200': { description: 'JSON-RPC response' }, '202': { description: 'Notification accepted' } }
        },
        delete: {
          summary: 'Terminate MCP session (stateless no-op)',
          responses: { '204': { description: 'No content' } }
        }
      }
    }
  };

  return sendJson(res, 200, spec, { 'Cache-Control': 'public, max-age=300' });
}
