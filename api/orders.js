
export default async function handler(req, res) {
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "POST") {
    return res.status(405).json({
      success: false,
      message: "Bu işlem için POST isteği gerekli."
    });
  }

  try {
    const {
      customer,
      items
    } = req.body || {};

    if (!customer || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Müşteri ve ürün bilgileri gerekli."
      });
    }

    if (
      !customer.name ||
      !customer.email ||
      !customer.phone ||
      !customer.address
    ) {
      return res.status(400).json({
        success: false,
        message: "Müşteri bilgileri eksik."
      });
    }

    if (items.length > 30) {
      return res.status(400).json({
        success: false,
        message: "Sepette çok fazla ürün var."
      });
    }

    for (const item of items) {
      if (
        !item.productId ||
        !Number.isInteger(item.quantity) ||
        item.quantity < 1 ||
        item.quantity > 20
      ) {
        return res.status(400).json({
          success: false,
          message: "Geçersiz ürün veya adet bilgisi."
        });
      }
    }

    if (
      typeof process.env.SUPABASE_URL !== "string" ||
      typeof process.env.SUPABASE_SERVICE_ROLE_KEY !== "string"
    ) {
      return res.status(503).json({
        success: false,
        message: "Sipariş sistemi henüz yapılandırılmadı."
      });
    }

    // Sipariş kaydı ve fiyat doğrulaması
    // Supabase veritabanı kurulumu sonraki adımda yapılacak.

    return res.status(503).json({
      success: false,
      message: "Sipariş veritabanı henüz hazır değil."
    });

  } catch (error) {
    console.error("Order error:", error);

    return res.status(500).json({
      success: false,
      message: "Sipariş oluşturulamadı."
    });
  }
}
