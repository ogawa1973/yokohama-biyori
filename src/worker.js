/**
 * Cloudflare Worker for yokohama-biyori
 * Handles /api/votes using KV binding VOTES_KV and serves static assets via env.ASSETS.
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

async function handleVotes(request, env) {
  if (request.method === 'GET') {
    const url = new URL(request.url);
    const id = (url.searchParams.get('id') || '').trim();
    if (!VALID_ID_RE.test(id)) {
      return jsonResponse({ error: 'Invalid article id' }, 400);
    }
    const counts = await readCounts(env?.VOTES_KV || env?.KV, id);
    return jsonResponse(counts);
  }

  if (request.method === 'POST') {
    let body;
    try {
      body = await request.json();
    } catch {
      return jsonResponse({ error: 'Invalid JSON' }, 400);
    }

    const id = String(body?.id || '').trim();
    const reaction = String(body?.reaction || '').trim();
    const action = body?.action === 'remove' ? 'remove' : 'add';

    if (!VALID_ID_RE.test(id) || !VALID_REACTIONS.has(reaction)) {
      return jsonResponse({ error: 'Invalid parameters' }, 400);
    }

    const kv = env?.VOTES_KV || env?.KV;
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

  return jsonResponse({ error: 'Method not allowed' }, 405);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/votes') {
      return handleVotes(request, env);
    }
    return env.ASSETS.fetch(request);
  },
};
