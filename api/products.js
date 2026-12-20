
export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "GET") {
    return res.status(405).json({
      success: false,
      message: "Method not allowed."
    });
  }

  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !supabaseKey) {
    return res.status(503).json({
      success: false,
      message: "Ürün veritabanı henüz yapılandırılmadı.",
      products: []
    });
  }

  try {
    const response = await fetch(
      `${supabaseUrl.replace(/\/$/, "")}/rest/v1/products?select=id,name,price,image,stock&is_active=eq.true&order=created_at.desc`,
      {
        method: "GET",
        headers: {
          apikey: supabaseKey,
          Authorization: `Bearer ${supabaseKey}`,
          Accept: "application/json"
        }
      }
    );

    if (!response.ok) {
      throw new Error("Supabase ürün sorgusu başarısız.");
    }

    const products = await response.json();

    const safeProducts = products
      .filter(product =>
        product.id &&
        typeof product.name === "string" &&
        Number.isFinite(Number(product.price)) &&
        Number(product.price) >= 0
      )
      .map(product => ({
        id: String(product.id),
        name: product.name,
        price: Number(product.price),
        image: product.image || "",
        stock: Math.max(0, Number(product.stock) || 0)
      }));

    return res.status(200).json({
      success: true,
      products: safeProducts
    });

  } catch (error) {
    console.error("Products API error:", error);

    return res.status(500).json({
      success: false,
      message: "Ürünler yüklenemedi.",
      products: []
    });
  }
}
