export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Sadece GET isteği desteklenir.' });
  }

  const token = process.env.SHOPIER_PAT;
  if (!token) {
    return res.status(200).json({
      source: 'fallback',
      message: 'SHOPIER_PAT ortam değişkeni henüz eklenmedi.',
      products: []
    });
  }

  try {
    const response = await fetch('https://api.shopier.com/v1/products?limit=50', {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json'
      }
    });

    if (!response.ok) {
      return res.status(response.status).json({ error: 'Shopier ürünleri alınamadı.' });
    }

    const rawData = await response.json();
    const list = Array.isArray(rawData) ? rawData : rawData.data || [];

    const products = list.map((item) => ({
      id: String(item.id),
      name: item.title || item.name || 'VINTORA Koleksiyon Parçası',
      category: item.categories?.[0]?.name || 'Koleksiyon',
      description: item.description || 'VINTORA zamansız vintage tasarım.',
      price: Number(item.priceData?.price ?? item.price ?? 0),
      currency: item.priceData?.currency || 'TRY',
      image: item.media?.[0]?.url || item.image || '',
      stock: item.stockQuantity ?? 1,
      checkoutUrl: item.url || `https://www.shopier.com/ShowProductNew/products.php?id=${item.id}`
    }));

    res.setHeader('Cache-Control', 's-maxage=60, stale-while-revalidate');
    return res.status(200).json({ source: 'shopier', products });
  } catch (err) {
    console.error('Shopier API hatası:', err);
    return res.status(500).json({ error: 'Sunucu hatası oluştu.' });
  }
}
