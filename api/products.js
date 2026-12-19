const DATA_PATH = 'public/products-data.json';

function parseBody(req) {
  if (!req.body) return {};
  if (typeof req.body === 'string') {
    try { return JSON.parse(req.body); } catch { return {}; }
  }
  return req.body;
}

async function readRepoFile(repo, token) {
  const url = `https://api.github.com/repos/${repo}/contents/${DATA_PATH}`;
  const res = await fetch(url, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json'
    }
  });
  if (res.status === 404) return { products: [], sha: null };
  if (!res.ok) throw new Error(`GitHub read failed (${res.status})`);
  const json = await res.json();
  const raw = Buffer.from(json.content || '', 'base64').toString('utf8');
  let parsed = [];
  try { parsed = JSON.parse(raw); } catch { parsed = []; }
  return {
    products: Array.isArray(parsed) ? parsed : (parsed.products || []),
    sha: json.sha || null
  };
}

async function writeRepoFile(repo, token, products, sha) {
  const url = `https://api.github.com/repos/${repo}/contents/${DATA_PATH}`;
  const content = Buffer.from(JSON.stringify(products, null, 2), 'utf8').toString('base64');
  const body = {
    message: 'Update products via VINTORA admin',
    content,
    ...(sha ? { sha } : {})
  };
  const res = await fetch(url, {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json',
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(body)
  });
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`GitHub write failed (${res.status}): ${errText.slice(0, 180)}`);
  }
}

export default async function handler(req, res) {
  const repo = process.env.GITHUB_REPO || '';
  const token = process.env.GITHUB_TOKEN || '';
  const adminPin = process.env.ADMIN_PIN || '2026';

  if (req.method === 'GET') {
    if (repo && token) {
      try {
        const data = await readRepoFile(repo, token);
        return res.status(200).json({ products: data.products, source: 'github' });
      } catch (err) {
        return res.status(200).json({ products: [], source: 'fallback', warning: err.message });
      }
    }
    return res.status(200).json({ products: [], source: 'local-only' });
  }

  if (req.method === 'POST') {
    const body = parseBody(req);
    if (String(body.pin || '') !== String(adminPin)) {
      return res.status(401).json({ error: 'PIN kodu hatalı.' });
    }

    if (body.action === 'verify') {
      return res.status(200).json({ ok: true, verified: true });
    }

    const list = Array.isArray(body.products) ? body.products : [];
    if (!repo || !token) {
      return res.status(200).json({ ok: true, persisted: false, reason: 'GITHUB_REPO veya GITHUB_TOKEN eksik' });
    }
    try {
      const current = await readRepoFile(repo, token);
      await writeRepoFile(repo, token, list, current.sha);
      return res.status(200).json({ ok: true, persisted: true, count: list.length });
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
