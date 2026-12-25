#!/usr/bin/env node
import readline from 'node:readline';
import { handleMcpRpc } from './src/lib/mcp-core.js';

const remoteApiUrl = (process.env.OPENBIN_API_URL || '').trim().replace(/\/+$/, '');

function writeResponse(obj) {
  if (obj === null || obj === undefined) return;
  process.stdout.write(`${JSON.stringify(obj)}\n`);
}

async function dispatch(message) {
  if (remoteApiUrl) {
    const endpoint = remoteApiUrl.endsWith('/api/mcp')
      ? remoteApiUrl
      : `${remoteApiUrl}/api/mcp`;
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify(message)
      });
      if (res.status === 202 || res.status === 204) return null;
      const data = await res.json();
      return data;
    } catch (err) {
      if (message?.id === undefined || message?.id === null) return null;
      return {
        jsonrpc: '2.0',
        id: message.id,
        error: {
          code: -32603,
          message: `Remote OpenBin MCP request failed: ${err?.message || 'network error'}`
        }
      };
    }
  }

  return handleMcpRpc(message, { baseUrl: 'http://localhost:3456' });
}

const rl = readline.createInterface({
  input: process.stdin,
  crlfDelay: Infinity
});

let queue = Promise.resolve();

rl.on('line', (line) => {
  const trimmed = line.trim();
  if (!trimmed) return;

  queue = queue.then(async () => {
    let parsed;
    try {
      parsed = JSON.parse(trimmed);
    } catch {
      writeResponse({
        jsonrpc: '2.0',
        id: null,
        error: { code: -32700, message: 'Parse error: invalid JSON' }
      });
      return;
    }

    if (Array.isArray(parsed)) {
      const responses = [];
      for (const msg of parsed) {
        const resp = await dispatch(msg);
        if (resp !== null && resp !== undefined) responses.push(resp);
      }
      if (responses.length > 0) writeResponse(responses);
      return;
    }

    const resp = await dispatch(parsed);
    writeResponse(resp);
  }).catch((err) => {
    process.stderr.write(`[openbin-mcp] Unexpected error: ${err?.message || err}\n`);
  });
});

rl.on('close', () => {
  queue.finally(() => process.exit(0));
});
