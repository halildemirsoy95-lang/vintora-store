const SEED_PRODUCTS = [
  {
    id: 'kolye-1',
    name: 'Kürdistan kolye',
    category: 'Koleksiyon',
    description: 'Özenle seçilmiş, el işçiliği detaylara sahip özel parça.',
    price: 2000000,
    currency: 'TRY',
    image: '',
    stock: 1,
    checkoutUrl: 'https://www.shopier.com/vintoraa'
  }
];

async function readBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const raw = Buffer.concat(chunks).toString('utf8');
  return raw ? JSON.parse(raw) : {};
}

// İsteğe bağlı: GitHub deposundaki public/products-data.json dosyasına kalıcı yazar
async function saveToGitHub(products) {
  const token = process.env.GITHUB_TOKEN;
  const repo = process.env.GITHUB_REPO; // örn: halildemirsoy95-lang/vintora-store
  const branch = process.env.GITHUB_BRANCH || 'main';
  const path = 'public/products-data.json';

  if (!token || !repo) return { persisted: false, reason: 'GITHUB_TOKEN veya GITHUB_REPO yok' };

  const headers = {
    Authorization: `Bearer ${token}`,
    Accept: 'application/vnd.github+json',
    'Content-Type': 'application/json'
  };

  let sha;
  const getRes = await fetch(`https://api.github.com/repos/${repo}/contents/${path}?ref=${branch}`, { headers });
  if (getRes.ok) {
    const info = await getRes.json();
    sha = info.sha;
  }

  const content = Buffer.from(JSON.stringify({ updatedAt: new Date().toISOString(), products }, null, 2), 'utf8').toString('base64');
  const putRes = await fetch(`https://api.github.com/repos/${repo}/contents/${path}`, {
    method: 'PUT',
    headers,
    body: JSON.stringify({
      message: 'chore: update VINTORA products from admin panel',
      content,
      branch,
      ...(sha ? { sha } : {})
    })
  });

  if (!putRes.ok) {
    const errText = await putRes.text().catch(() => '');
    return { persisted: false, reason: `GitHub API ${putRes.status}: ${errText.slice(0, 140)}` };
  }
  return { persisted: true };
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method === 'GET') {
    const repo = process.env.GITHUB_REPO;
    const branch = process.env.GITHUB_BRANCH || 'main';
    if (repo) {
      try {
        const r = await fetch(`https://raw.githubusercontent.com/${repo}/${branch}/public/products-data.json`, {
          cache: 'no-store'
        });
        if (r.ok) {
          const data = await r.json();
          if (Array.isArray(data?.products)) {
            return res.status(200).json({ source: 'github-json', products: data.products });
          }
        }
      } catch {
        // Seed'e düş
      }
    }
    return res.status(200).json({ source: 'manual-seed', products: SEED_PRODUCTS });
  }

  if (req.method === 'POST') {
    const adminPin = process.env.ADMIN_PIN || '2026';
    const body = await readBody(req);
    if (String(body.pin || '') !== String(adminPin)) {
      return res.status(401).json({ error: 'PIN hatalı.' });
    }
    const products = Array.isArray(body.products) ? body.products : [];
    const result = await saveToGitHub(products);
    return res.status(200).json({ ok: true, ...result });
  }

  return res.status(405).json({ error: 'Desteklenmeyen metot.' });
}
