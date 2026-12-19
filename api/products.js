const SEED = [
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

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'GET') {
    return res.status(200).json({ source: 'manual-seed', products: SEED });
  }
  if (req.method === 'POST') {
    return res.status(200).json({ ok: true, persisted: false });
  }
  return res.status(405).json({ error: 'Desteklenmeyen metot.' });
}
