
const VintoraLanguages = {
  tr: {
    name: "Türkçe",
    home: "Ana Sayfa",
    shop: "Mağaza",
    categories: "Kategoriler",
    about: "Hakkımızda",
    contact: "İletişim",
    search: "Ürün ara...",
    cart: "Sepetim",
    favorites: "Favorilerim",
    account: "Hesabım",
    addToCart: "Sepete Ekle",
    buyNow: "Hemen Satın Al",
    newArrivals: "Yeni Gelenler",
    bestSellers: "Çok Satanlar",
    allProducts: "Tüm Ürünler",
    price: "Fiyat",
    size: "Beden",
    quantity: "Adet",
    checkout: "Ödemeye Geç",
    subtotal: "Ara Toplam",
    shipping: "Kargo",
    total: "Toplam",
    emptyCart: "Sepetiniz henüz boş.",
    continueShopping: "Alışverişe Devam Et",
    newsletter: "Yeniliklerden haberdar ol",
    email: "E-posta adresiniz",
    subscribe: "Abone Ol"
  },

  en: {
    name: "English",
    home: "Home",
    shop: "Shop",
    categories: "Categories",
    about: "About Us",
    contact: "Contact",
    search: "Search products...",
    cart: "My Cart",
    favorites: "Favorites",
    account: "My Account",
    addToCart: "Add to Cart",
    buyNow: "Buy Now",
    newArrivals: "New Arrivals",
    bestSellers: "Best Sellers",
    allProducts: "All Products",
    price: "Price",
    size: "Size",
    quantity: "Quantity",
    checkout: "Proceed to Checkout",
    subtotal: "Subtotal",
    shipping: "Shipping",
    total: "Total",
    emptyCart: "Your cart is empty.",
    continueShopping: "Continue Shopping",
    newsletter: "Stay Updated",
    email: "Your email address",
    subscribe: "Subscribe"
  },

  ku: {
    name: "Kurdî",
    home: "Destpêk",
    shop: "Firotgeh",
    categories: "Kategorî",
    about: "Derbarê Me",
    contact: "Têkilî",
    search: "Li hilberan bigere...",
    cart: "Selika Min",
    favorites: "Bijareyên Min",
    account: "Hesabê Min",
    addToCart: "Bixe Selikê",
    buyNow: "Niha Bikirre",
    newArrivals: "Nû Hatine",
    bestSellers: "Herî Zêde Têne Firotin",
    allProducts: "Hemû Hilber",
    price: "Bihayê",
    size: "Mezinahî",
    quantity: "Hejmara",
    checkout: "Biçe Dayîna Pereyan",
    subtotal: "Biha",
    shipping: "Barkirin",
    total: "Tevahî",
    emptyCart: "Selika te vala ye.",
    continueShopping: "Kirînê Bidomîne",
    newsletter: "Ji nûçeyan haydar be",
    email: "Navnîşana e-nameya te",
    subscribe: "Abone Bibe"
  }
};

const VintoraI18n = {
  current: localStorage.getItem("vintora_language") || "tr",

  setLanguage(lang) {
    if (!VintoraLanguages[lang]) return;

    this.current = lang;
    localStorage.setItem("vintora_language", lang);

    document.documentElement.lang = lang;

    document.querySelectorAll("[data-i18n]").forEach(element => {
      const key = element.dataset.i18n;
      const value = VintoraLanguages[lang][key];

      if (value !== undefined) {
        element.textContent = value;
      }
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach(element => {
      const key = element.dataset.i18nPlaceholder;
      const value = VintoraLanguages[lang][key];

      if (value !== undefined) {
        element.placeholder = value;
      }
    });

    document.dispatchEvent(
      new CustomEvent("vintora:languageChanged", {
        detail: { language: lang }
      })
    );
  },

  t(key) {
    return VintoraLanguages[this.current][key]
      ?? VintoraLanguages.tr[key]
      ?? key;
  }
};

window.VintoraI18n = VintoraI18n;
window.VintoraLanguages = VintoraLanguages;
