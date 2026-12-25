import {
  listCollections,
  getCollection,
  createCollection,
  deleteCollection,
  saveItemToCollection,
  removeItemFromCollection,
  addComment,
  getCollectionContents
} from '../src/lib/store.js';
import { handleOptions, sendJson, getQuery, parseBody } from '../src/lib/http.js';

export default async function handler(req, res) {
  if (handleOptions(req, res)) return;
  const q = getQuery(req);

  try {
    if (req.method === 'GET') {
      if (q.id) {
        if (q.action === 'contents') {
          const contents = getCollectionContents(q.id);
          if (!contents) return sendJson(res, 404, { error: `Collection not found: ${q.id}` });
          return sendJson(res, 200, contents);
        }
        const col = getCollection(q.id);
        if (!col) return sendJson(res, 404, { error: `Collection not found: ${q.id}` });
        return sendJson(res, 200, col);
      }
      return sendJson(res, 200, { collections: listCollections() });
    }

    if (req.method === 'POST') {
      const body = await parseBody(req);
      const action = body?.action || q.action || 'create';

      if (action === 'save' || action === 'addItem') {
        const collectionId = body?.collectionId || q.id;
        if (!collectionId) return sendJson(res, 400, { error: 'collectionId is required' });
        const item = body?.item || {};
        const itemId = body?.itemId || item.id || (body?.id !== collectionId ? body?.id : undefined);
        const updated = saveItemToCollection(collectionId, {
          kind: body?.kind || item.kind || 'screen',
          id: itemId,
          note: body?.note || item.note
        });
        if (!updated) return sendJson(res, 404, { error: `Collection not found: ${collectionId}` });
        return sendJson(res, 200, updated);
      }

      if (action === 'remove' || action === 'removeItem') {
        const collectionId = body?.collectionId || q.id;
        if (!collectionId) return sendJson(res, 400, { error: 'collectionId is required' });
        const item = body?.item || {};
        const itemId = body?.itemId || item.id || (body?.id !== collectionId ? body?.id : undefined);
        const updated = removeItemFromCollection(collectionId, {
          kind: body?.kind || item.kind || 'screen',
          id: itemId
        });
        if (!updated) return sendJson(res, 404, { error: `Collection not found: ${collectionId}` });
        return sendJson(res, 200, updated);
      }

      if (action === 'comment' || action === 'addComment') {
        const collectionId = body?.collectionId || q.id;
        if (!collectionId) return sendJson(res, 400, { error: 'collectionId is required' });
        const c = body?.comment || {};
        const comment = addComment(collectionId, {
          targetType: body?.targetType || c.targetType || 'collection',
          targetId: body?.targetId || c.targetId || collectionId,
          author: body?.author || c.author || 'Anonymous',
          text: body?.text || c.text
        });
        if (!comment) return sendJson(res, 404, { error: `Collection not found: ${collectionId}` });
        return sendJson(res, 201, comment);
      }

      // Default: create collection
      const created = createCollection({
        name: body?.name,
        description: body?.description
      });
      return sendJson(res, 201, created);
    }

    if (req.method === 'DELETE') {
      const collectionId = q.id || q.collectionId;
      if (!collectionId) {
        return sendJson(res, 400, { error: 'Collection id is required' });
      }
      if (q.itemId) {
        const updated = removeItemFromCollection(collectionId, {
          kind: q.kind,
          id: q.itemId
        });
        if (!updated) return sendJson(res, 404, { error: `Collection not found: ${collectionId}` });
        return sendJson(res, 200, updated);
      }
      const deleted = deleteCollection(collectionId);
      if (!deleted) return sendJson(res, 404, { error: `Collection not found: ${collectionId}` });
      return sendJson(res, 200, { deleted: true, id: collectionId });
    }

    return sendJson(res, 405, { error: 'Method not allowed' });
  } catch (err) {
    return sendJson(res, err?.statusCode || 400, { error: err?.message || 'Bad request' });
  }
}
