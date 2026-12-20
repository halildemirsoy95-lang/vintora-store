
/* =====================================
   VINTORA - MAIN APPLICATION
===================================== */

const VintoraApp = {
  products: [],
  cart: JSON.parse(localStorage.getItem("vintora_cart") || "[]"),
  favorites: JSON.parse(localStorage.getItem("vintora_favorites") || "[]"),

  async init() {
    this.updateCartCount();
    this.setupMenu();
    this.setupLanguage();
    this.setupNewsletter();
    this.updateYear();
    await this.loadProducts();
  },

  async loadProducts() {
    const grid = document.getElementById("productGrid");

    if (!grid) return;

    try {
      const response = await fetch("/api/products", {
        headers: { Accept: "application/json" }
      });

      if (!response.ok) {
        throw new Error("Ürünler yüklenemedi.");
      }

      const data = await response.json();

      this.products = Array.isArray(data)
        ? data
        : Array.isArray(data.products)
          ? data.products
          : [];

      this.renderProducts();

    } catch (error) {
      console.error(error);

      grid.innerHTML = `
        <p class="loading-message">
          Ürünler şu anda yüklenemiyor.
          Lütfen daha sonra tekrar deneyin.
        </p>
      `;
    }
  },

  renderProducts() {
    const grid = document.getElementById("productGrid");

    if (!grid) return;

    if (this.products.length === 0) {
      grid.innerHTML = `
        <p class="loading-message">
          Henüz satışa sunulan ürün bulunmuyor.
        </p>
      `;
      return;
    }

    grid.innerHTML = this.products.map(product => {
      const id = String(product.id);
      const name = this.escape(product.name || product.title || "Vintage Ürün");
      const image = this.safeImage(product.image || product.imageUrl);
      const price = Number(product.price);

      if (!Number.isFinite(price) || price < 0) return "";

      const formattedPrice = new Intl.NumberFormat("tr-TR", {
        style: "currency",
        currency: "TRY"
      }).format(price);

      const favorite = this.favorites.includes(id);

      return `
        <article class="product-card">
          <div class="product-image">
            <img
              src="${image}"
              alt="${name}"
              loading="lazy"
            >
            <button
              type="button"
              class="favorite-button"
              data-favorite="${this.escape(id)}"
              aria-label="Favorilere ekle"
            >${favorite ? "♥" : "♡"}</button>
          </div>

          <div class="product-info">
            <h3>${name}</h3>
            <p>${formattedPrice}</p>
            <button
              type="button"
              data-add="${this.escape(id)}"
            >
              ${this.escape(
                window.VintoraI18n?.t("addToCart") || "Sepete Ekle"
              )}
            </button>
          </div>
        </article>
      `;
    }).join("");

    grid.querySelectorAll("[data-add]").forEach(button => {
      button.addEventListener("click", () => {
        this.addToCart(button.dataset.add);
      });
    });

    grid.querySelectorAll("[data-favorite]").forEach(button => {
      button.addEventListener("click", () => {
        this.toggleFavorite(button.dataset.favorite);
      });
    });
  },

  addToCart(id) {
    const product = this.products.find(
      item => String(item.id) === String(id)
    );

    if (!product) return;

    const existing = this.cart.find(
      item => String(item.productId) === String(id)
    );

    if (existing) {
      existing.quantity += 1;
    } else {
      this.cart.push({
        productId: id,
        quantity: 1
      });
    }

    this.saveCart();
    this.toast("Ürün sepete eklendi.");
  },

  removeFromCart(id) {
    this.cart = this.cart.filter(
      item => String(item.productId) !== String(id)
    );

    this.saveCart();
  },

  toggleFavorite(id) {
    if (this.favorites.includes(id)) {
      this.favorites = this.favorites.filter(item => item !== id);
      this.toast("Favorilerden çıkarıldı.");
    } else {
      this.favorites.push(id);
      this.toast("Favorilere eklendi.");
    }

    localStorage.setItem(
      "vintora_favorites",
      JSON.stringify(this.favorites)
    );

    this.renderProducts();
  },

  saveCart() {
    localStorage.setItem(
      "vintora_cart",
      JSON.stringify(this.cart)
    );

    this.updateCartCount();
  },

  updateCartCount() {
    const counter = document.getElementById("cartCount");

    if (counter) {
      counter.textContent = this.cart.reduce(
        (total, item) => total + item.quantity,
        0
      );
    }
  },

  setupMenu() {
    const button = document.getElementById("menuButton");
    const menu = document.getElementById("mobileNav");

    if (!button || !menu) return;

    button.addEventListener("click", () => {
      menu.classList.toggle("active");
    });

    menu.querySelectorAll("a").forEach(link => {
      link.addEventListener("click", () => {
        menu.classList.remove("active");
      });
    });
  },

  setupLanguage() {
    const select = document.getElementById("languageSelect");

    if (!select || !window.VintoraI18n) return;

    select.value = window.VintoraI18n.current;

    select.addEventListener("change", () => {
      window.VintoraI18n.setLanguage(select.value);
    });
  },

  setupNewsletter() {
    const form = document.getElementById("newsletterForm");
    const message = document.getElementById("newsletterMessage");

    if (!form || !message) return;

    form.addEventListener("submit", event => {
      event.preventDefault();

      message.textContent =
        "Abonelik sistemi henüz etkinleştirilmedi.";

      form.reset();
    });
  },

  updateYear() {
    const year = document.getElementById("currentYear");

    if (year) {
      year.textContent = new Date().getFullYear();
    }
  },

  safeImage(value) {
    try {
      const url = new URL(value, window.location.origin);

      if (
        url.protocol === "https:" ||
        url.origin === window.location.origin
      ) {
        return this.escape(url.href);
      }
    } catch {}

    return "";
  },

  escape(value) {
    return String(value).replace(/[&<>"']/g, char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[char]);
  },

  toast(message) {
    const element = document.getElementById("toast");

    if (!element) return;

    element.textContent = message;
    element.classList.add("show");

    clearTimeout(this.toastTimer);

    this.toastTimer = setTimeout(() => {
      element.classList.remove("show");
    }, 2500);
  }
};

document.addEventListener("DOMContentLoaded", () => {
  VintoraApp.init();
});

window.VintoraApp = VintoraApp;
