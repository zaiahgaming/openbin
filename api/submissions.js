import {
  listSubmissions,
  getSubmission,
  createSubmission,
  reviewSubmission,
  deleteSubmission,
  getSubmissionCounts,
  isBlobEnabled
} from '../src/lib/submissions.js';
import { handleOptions, sendJson, getQuery, parseBody } from '../src/lib/http.js';

function checkModeratorAuth(req, body, q) {
  const requiredKey = process.env.OPENBIN_MOD_KEY;
  if (!requiredKey) return true; // Default zero-key mode
  const provided =
    req.headers?.['x-moderator-key'] ||
    body?.moderatorKey ||
    q?.moderatorKey ||
    '';
  return provided === requiredKey;
}

export default async function handler(req, res) {
  if (handleOptions(req, res)) return;
  const q = getQuery(req);

  try {
    if (req.method === 'GET') {
      if (q.id) {
        const sub = await getSubmission(q.id);
        if (!sub) return sendJson(res, 404, { error: `Submission not found: ${q.id}` });
        return sendJson(res, 200, sub, { 'Cache-Control': 'no-store' });
      }
      const data = await listSubmissions(q.status || 'all');
      return sendJson(res, 200, {
        ...data,
        moderatorKeyRequired: Boolean(process.env.OPENBIN_MOD_KEY)
      }, { 'Cache-Control': 'no-store' });
    }

    if (req.method === 'POST') {
      const body = await parseBody(req);
      const action = body?.action || q.action || 'submit';

      if (action === 'approve' || action === 'reject' || action === 'pending') {
        if (!checkModeratorAuth(req, body, q)) {
          return sendJson(res, 401, { error: 'Valid moderator key required.' });
        }
        const id = body?.id || q.id;
        if (!id) return sendJson(res, 400, { error: 'Submission id is required.' });
        const status = action === 'approve' ? 'approved' : action === 'reject' ? 'rejected' : 'pending';
        const updated = await reviewSubmission(id, { status, moderatorNote: body?.moderatorNote || '' });
        if (!updated) return sendJson(res, 404, { error: `Submission not found: ${id}` });
        return sendJson(res, 200, { submission: updated, counts: await getSubmissionCounts(), storage: isBlobEnabled() ? 'vercel-blob' : 'local-tmp' });
      }

      const created = await createSubmission(body || {});
      return sendJson(res, 201, {
        submission: created,
        counts: await getSubmissionCounts(),
        storage: isBlobEnabled() ? 'vercel-blob' : 'local-tmp',
        message: 'Submitted to the persistent vetting queue!'
      });
    }

    if (req.method === 'PATCH') {
      const body = await parseBody(req);
      if (!checkModeratorAuth(req, body, q)) {
        return sendJson(res, 401, { error: 'Valid moderator key required.' });
      }
      const id = body?.id || q.id;
      if (!id) return sendJson(res, 400, { error: 'Submission id is required.' });
      const updated = await reviewSubmission(id, {
        status: body?.status || 'approved',
        moderatorNote: body?.moderatorNote || ''
      });
      if (!updated) return sendJson(res, 404, { error: `Submission not found: ${id}` });
      return sendJson(res, 200, { submission: updated, counts: await getSubmissionCounts(), storage: isBlobEnabled() ? 'vercel-blob' : 'local-tmp' });
    }

    if (req.method === 'DELETE') {
      if (!checkModeratorAuth(req, null, q)) {
        return sendJson(res, 401, { error: 'Valid moderator key required.' });
      }
      const id = q.id;
      if (!id) return sendJson(res, 400, { error: 'Submission id is required.' });
      const ok = await deleteSubmission(id);
      if (!ok) return sendJson(res, 404, { error: `Submission not found: ${id}` });
      return sendJson(res, 200, { deleted: true, id, counts: await getSubmissionCounts(), storage: isBlobEnabled() ? 'vercel-blob' : 'local-tmp' });
    }

    return sendJson(res, 405, { error: 'Method not allowed' });
  } catch (err) {
    return sendJson(res, err?.statusCode || 400, { error: err?.message || 'Bad request' });
  }
}
