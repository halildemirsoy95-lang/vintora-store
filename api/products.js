const FALLBACK = [
  {
    id: 'shopier-1',
    name: 'Kürdistan kolye',
    category: 'Koleksiyon',
    description: 'VINTORA seçki parçası.',
    price: 2000000,
    currency: 'TRY',
    image: '',
    stock: 1,
    checkoutUrl: 'https://www.shopier.com/vintoraa'
  }
];

function normalizeImage(item) {
  const raw =
    item?.media?.[0]?.url ||
    item?.images?.[0]?.url ||
    item?.image ||
    item?.thumbnail ||
    '';
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('//')) return `https:${trimmed}`;
  return trimmed;
}

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Sadece GET isteği desteklenir.' });
  }

  const token = process.env.SHOPIER_PAT;
  res.setHeader('Cache-Control', 'no-store');

  if (!token) {
    return res.status(200).json({
      source: 'fallback',
      debugError: 'SHOPIER_PAT tanımlı değil.',
      products: FALLBACK
    });
  }

  try {
    const response = await fetch('https://api.shopier.com/v1/products?limit=50', {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json'
      }
    });

    if (!response.ok) {
      const bodyText = await response.text().catch(() => '');
      return res.status(200).json({
        source: 'fallback',
        debugError: `Shopier HTTP ${response.status}: ${bodyText.slice(0, 200)}`,
        products: FALLBACK
      });
    }

    const raw = await response.json();
    const list = Array.isArray(raw) ? raw : raw.data || raw.products || [];

    const products = list.map((item) => ({
      id: String(item.id),
      name: item.title || item.name || 'VINTORA Koleksiyon Parçası',
      category: item.categories?.[0]?.name || 'Koleksiyon',
      description: item.description || 'VINTORA zamansız vintage tasarım.',
      price: Number(item.priceData?.price ?? item.price ?? 0),
      currency: item.priceData?.currency || 'TRY',
      image: normalizeImage(item),
      stock: item.stockQuantity ?? item.stock ?? 1,
      checkoutUrl: item.url || 'https://www.shopier.com/vintoraa'
    }));

    if (!products.length) {
      return res.status(200).json({
        source: 'fallback',
        debugError: 'Shopier boş ürün listesi döndürdü.',
        products: FALLBACK
      });
    }

    return res.status(200).json({ source: 'shopier', products });
  } catch (err) {
    return res.status(200).json({
      source: 'fallback',
      debugError: err?.message || 'Bilinmeyen fetch hatası',
      products: FALLBACK
    });
  }
}
