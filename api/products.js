const FALLBACK = [
  {
    id: '1',
    name: 'Atelier Vintage Trençkot',
    category: 'Dış Giyim',
    description: 'Avrupa vintage kesim, zamansız kruvaze form ve seçkin dokuma kumaş.',
    price: 4250,
    image: '',
    checkoutUrl: 'https://www.shopier.com/vintoraa',
    stock: 1
  },
  {
    id: '2',
    name: 'Heritage Yün Blazer',
    category: 'Ceket',
    description: 'Keskin omuz hattı ve sofistike astar detaylarıyla ikonik silüet.',
    price: 3600,
    image: '',
    checkoutUrl: 'https://www.shopier.com/vintoraa',
    stock: 2
  },
  {
    id: '3',
    name: 'Klasik İpek Gömlek',
    category: 'Üst Giyim',
    description: 'Akışkan doku, sade zarafet ve gün boyu konfor.',
    price: 2150,
    image: '',
    checkoutUrl: 'https://www.shopier.com/vintoraa',
    stock: 4
  }
];

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Sadece GET isteği desteklenir.' });
  }

  const token = process.env.SHOPIER_PAT;
  if (!token) {
    res.setHeader('Cache-Control', 's-maxage=60, stale-while-revalidate');
    return res.status(200).json({ source: 'fallback', products: FALLBACK });
  }

  try {
    const response = await fetch('https://api.shopier.com/v1/products?limit=50', {
      headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' }
    });
    if (!response.ok) {
      return res.status(200).json({ source: 'fallback', products: FALLBACK });
    }
    const raw = await response.json();
    const list = Array.isArray(raw) ? raw : raw.data || [];
    const products = list.map((item) => ({
      id: String(item.id),
      name: item.title || item.name || 'VINTORA Koleksiyon Parçası',
      category: item.categories?.[0]?.name || 'Koleksiyon',
      description: item.description || 'VINTORA zamansız vintage tasarım.',
      price: Number(item.priceData?.price ?? item.price ?? 0),
      currency: item.priceData?.currency || 'TRY',
      image: item.media?.[0]?.url || item.image || '',
      stock: item.stockQuantity ?? 1,
      checkoutUrl: item.url || 'https://www.shopier.com/vintoraa'
    }));
    res.setHeader('Cache-Control', 's-maxage=60, stale-while-revalidate');
    return res.status(200).json({ source: 'shopier', products: products.length ? products : FALLBACK });
  } catch {
    return res.status(200).json({ source: 'fallback', products: FALLBACK });
  }
}
