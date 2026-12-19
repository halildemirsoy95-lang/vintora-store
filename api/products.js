const PRODUCTS = [
  {
    id: 'kolye-1',
    name: 'Kürdistan kolye',
    category: 'Koleksiyon',
    description: 'Özenle seçilmiş, el işçiliği detaylara sahip özel parça.',
    price: 2000000,
    currency: 'TRY',
    image: '/products/kolye.jpg',
    stock: 1,
    checkoutUrl: 'https://www.shopier.com/vintoraa'
  }
];

export default function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Sadece GET isteği desteklenir.' });
  }

  res.setHeader('Cache-Control', 's-maxage=60, stale-while-revalidate');
  return res.status(200).json({
    source: 'manual',
    products: PRODUCTS
  });
}
