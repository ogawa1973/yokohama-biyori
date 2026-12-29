/**
 * Cloudflare Pages Function: /api/votes
 * KV Namespace binding name: VOTES_KV
 *
 * GET  /api/votes?id=<slug>
 * POST /api/votes  { id: string, reaction: 'helpful' | 'want', action?: 'add' | 'remove' }
 */

const VALID_ID_RE = /^[a-zA-Z0-9_-]{1,80}$/;
const VALID_REACTIONS = new Set(['helpful', 'want']);

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

async function readCounts(kv, id) {
  if (!kv) return { helpful: 0, want: 0, configured: false };
  try {
    const raw = await kv.get(`votes:${id}`, 'json');
    return {
      helpful: Math.max(0, Number(raw?.helpful || 0)),
      want: Math.max(0, Number(raw?.want || 0)),
      configured: true,
    };
  } catch {
    return { helpful: 0, want: 0, configured: true };
  }
}

export async function onRequestGet(context) {
  const url = new URL(context.request.url);
  const id = (url.searchParams.get('id') || '').trim();
  if (!VALID_ID_RE.test(id)) {
    return jsonResponse({ error: 'Invalid article id' }, 400);
  }
  const kv = context.env?.VOTES_KV;
  const counts = await readCounts(kv, id);
  return jsonResponse(counts);
}

export async function onRequestPost(context) {
  let body;
  try {
    body = await context.request.json();
  } catch {
    return jsonResponse({ error: 'Invalid JSON' }, 400);
  }

  const id = String(body?.id || '').trim();
  const reaction = String(body?.reaction || '').trim();
  const action = body?.action === 'remove' ? 'remove' : 'add';

  if (!VALID_ID_RE.test(id) || !VALID_REACTIONS.has(reaction)) {
    return jsonResponse({ error: 'Invalid parameters' }, 400);
  }

  const kv = context.env?.VOTES_KV;
  if (!kv) {
    return jsonResponse({ helpful: 0, want: 0, configured: false });
  }

  const current = await readCounts(kv, id);
  const delta = action === 'remove' ? -1 : 1;
  const next = {
    helpful: reaction === 'helpful' ? Math.max(0, current.helpful + delta) : current.helpful,
    want: reaction === 'want' ? Math.max(0, current.want + delta) : current.want,
  };

  await kv.put(`votes:${id}`, JSON.stringify(next));
  return jsonResponse({ ...next, configured: true });
}
