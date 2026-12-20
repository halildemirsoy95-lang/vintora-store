
/* =====================================
   VINTORA - MAIN APPLICATION
===================================== */

const VintoraApp = {
  products: [],
  cart: JSON.parse(localStorage.getItem("vintora_cart") || "[]"),
  favorites: JSON.parse(localStorage.getItem("vintora_favorites") || "[]"),
  selectedProduct: null,
  toastTimer: null,

  async init() {
    this.updateCartCount();
    this.setupMenu();
    this.setupLanguage();
    this.setupNewsletter();
    this.setupModal();
    this.setupCart();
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

      if (!response.ok) throw new Error("Ürünler yüklenemedi.");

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
        </p>
      `;
    }
  },

  renderProducts() {
    const grid = document.getElementById("productGrid");
    if (!grid) return;

    if (!this.products.length) {
      grid.innerHTML = `
        <p class="loading-message">
          Henüz satışa sunulan ürün bulunmuyor.
        </p>
      `;
      return;
    }

    grid.innerHTML = this.products.map(product => {
      const id = this.escape(product.id);
      const name = this.escape(
        product.name || product.title || "Vintage Ürün"
      );
      const image = this.safeImage(
        product.image || product.imageUrl
      );
      const price = Number(product.price);

      if (!Number.isFinite(price) || price < 0) return "";

      const favorite = this.favorites.includes(String(product.id));

      return `
        <article class="product-card" data-product="${id}">
          <div class="product-image">
            <img src="${image}" alt="${name}" loading="lazy">

            <button
              type="button"
              class="favorite-button"
              data-favorite="${id}"
            >${favorite ? "♥" : "♡"}</button>
          </div>

          <div class="product-info">
            <h3>${name}</h3>
            <p>${this.formatPrice(price)}</p>

            <button type="button" data-details="${id}">
              Ürünü İncele
            </button>
          </div>
        </article>
      `;
    }).join("");
  },

  setupModal() {
    if (document.getElementById("productModal")) return;

    document.body.insertAdjacentHTML("beforeend", `
      <div class="product-modal" id="productModal"
           role="dialog" aria-modal="true">
        <div class="product-modal-content">
          <button type="button"
                  class="product-modal-close"
                  id="closeProductModal">×</button>

          <div class="product-modal-image">
            <img id="modalProductImage" src="" alt="">
          </div>

          <div class="product-modal-info">
            <p class="eyebrow">VINTORA COLLECTION</p>
            <h2 id="modalProductName"></h2>
            <p class="product-modal-price"
               id="modalProductPrice"></p>
            <p id="modalProductDescription"></p>
            <p class="product-modal-stock"
               id="modalProductStock"></p>

            <label for="modalProductSize">BEDEN SEÇİN</label>
            <select class="product-size-select"
                    id="modalProductSize"></select>

            <label for="modalProductQuantity">ADET</label>
            <input class="product-quantity"
                   id="modalProductQuantity"
                   type="number" min="1" value="1">

            <button type="button"
                    class="product-modal-add"
                    id="modalAddToCart">
              SEPETE EKLE
            </button>
          </div>
        </div>
      </div>
    `);

    document.getElementById("closeProductModal")
      .addEventListener("click", () => this.closeModal());

    document.getElementById("productModal")
      .addEventListener("click", event => {
        if (event.target.id === "productModal") {
          this.closeModal();
        }
      });

    document.getElementById("modalAddToCart")
      .addEventListener("click", () => this.addSelectedProduct());

    const grid = document.getElementById("productGrid");

    if (grid) {
      grid.addEventListener("click", event => {
        const favorite = event.target.closest("[data-favorite]");

        if (favorite) {
          event.stopPropagation();
          this.toggleFavorite(favorite.dataset.favorite);
          return;
        }

        const details = event.target.closest("[data-details]");

        if (details) {
          this.openProduct(details.dataset.details);
          return;
        }

        const card = event.target.closest("[data-product]");

        if (card) this.openProduct(card.dataset.product);
      });
    }

    document.addEventListener("keydown", event => {
      if (event.key === "Escape") this.closeModal();
    });
  },

  openProduct(id) {
    const product = this.products.find(
      item => String(item.id) === String(id)
    );

    if (!product) return;

    this.selectedProduct = product;

    const stock = Math.max(0, Number(product.stock) || 0);

    document.getElementById("modalProductImage").src =
      this.safeImage(product.image || product.imageUrl);

    document.getElementById("modalProductName").textContent =
      product.name || product.title || "Vintage Ürün";

    document.getElementById("modalProductPrice").textContent =
      this.formatPrice(Number(product.price) || 0);

    document.getElementById("modalProductDescription").textContent =
      product.description ||
      "VINTORA koleksiyonundan özel bir vintage parça.";

    document.getElementById("modalProductStock").textContent =
      stock > 0 ? `Stokta ${stock} adet mevcut.` : "Ürün stokta yok.";

    const sizes = ["S", "M", "L", "XL"];

    document.getElementById("modalProductSize").innerHTML =
      sizes.map(size => `<option value="${size}">${size}</option>`)
        .join("");

    const quantity = document.getElementById("modalProductQuantity");
    quantity.value = 1;
    quantity.max = stock;
    quantity.disabled = stock <= 0;

    const addButton = document.getElementById("modalAddToCart");
    addButton.disabled = stock <= 0;
    addButton.textContent = stock > 0 ? "SEPETE EKLE" : "STOKTA YOK";

    document.getElementById("productModal").classList.add("active");
    document.body.style.overflow = "hidden";
  },

  closeModal() {
    const modal = document.getElementById("productModal");
    if (modal) modal.classList.remove("active");

    document.body.style.overflow = "";
    this.selectedProduct = null;
  },

  addSelectedProduct() {
    if (!this.selectedProduct) return;

    const product = this.selectedProduct;
    const size = document.getElementById("modalProductSize").value;
    const quantity = Number(
      document.getElementById("modalProductQuantity").value
    );
    const stock = Math.max(0, Number(product.stock) || 0);

    if (!Number.isInteger(quantity) || quantity < 1) {
      this.toast("Geçerli bir adet girin.");
      return;
    }

    const existing = this.cart.find(item =>
      String(item.productId) === String(product.id) &&
      item.size === size
    );

    const current = existing ? Number(existing.quantity) || 0 : 0;

    if (current + quantity > stock) {
      this.toast("Stokta yeterli ürün bulunmuyor.");
      return;
    }

    if (existing) {
      existing.quantity += quantity;
    } else {
      this.cart.push({
        productId: String(product.id),
        name: product.name || product.title || "Vintage Ürün",
        price: Number(product.price) || 0,
        image: product.image || product.imageUrl || "",
        size,
        quantity
      });
    }

    this.saveCart();
    this.closeModal();
    this.toast("Ürün sepetinize eklendi.");
  },

  setupCart() {
    const cartButton = document.getElementById("cartButton");
    const closeButton = document.getElementById("closeCart");
    const overlay = document.getElementById("cartOverlay");
    const checkout = document.getElementById("checkoutButton");

    if (cartButton) {
      cartButton.addEventListener("click", () => this.openCart());
    }

    if (closeButton) {
      closeButton.addEventListener("click", () => this.closeCart());
    }

    if (overlay) {
      overlay.addEventListener("click", event => {
        if (event.target === overlay) this.closeCart();
      });
    }

    if (checkout) {
      checkout.addEventListener("click", () => {
        if (!this.cart.length) return;
        this.toast("Shopier ödeme bağlantısı henüz etkinleştirilmedi.");
      });
    }

    document.addEventListener("keydown", event => {
      if (event.key === "Escape") this.closeCart();
    });
  },

  openCart() {
    const overlay = document.getElementById("cartOverlay");
    if (!overlay) return;

    this.renderCart();
    overlay.classList.add("active");
    document.body.style.overflow = "hidden";
  },

  closeCart() {
    const overlay = document.getElementById("cartOverlay");
    if (overlay) overlay.classList.remove("active");

    document.body.style.overflow = "";
  },

  renderCart() {
    const container = document.getElementById("cartItems");
    const totalElement = document.getElementById("cartTotal");
    const checkout = document.getElementById("checkoutButton");

    if (!container || !totalElement) return;

    if (!this.cart.length) {
      container.innerHTML = `
        <p class="cart-empty">Sepetiniz henüz boş.</p>
      `;

      totalElement.textContent = this.formatPrice(0);
      if (checkout) checkout.disabled = true;
      return;
    }

    let total = 0;

    container.innerHTML = this.cart.map(item => {
      const product = this.products.find(
        p => String(p.id) === String(item.productId)
      );

      const name = this.escape(
        item.name || product?.name || product?.title || "Vintage Ürün"
      );

      const price = Number(item.price ?? product?.price ?? 0);
      const quantity = Math.max(1, Number(item.quantity) || 1);
      const image = this.safeImage(
        item.image || product?.image || product?.imageUrl
      );

      total += price * quantity;

      return `
        <div class="cart-item">
          <img src="${image}" alt="${name}">

          <div>
            <h3>${name}</h3>
            <p>Beden: ${this.escape(item.size || "Belirtilmedi")}</p>
            <p>Adet: ${quantity}</p>

            <button
              type="button"
              class="cart-remove"
              data-remove-id="${this.escape(item.productId)}"
              data-remove-size="${this.escape(item.size || "")}"
            >
              KALDIR
            </button>
          </div>

          <strong class="cart-item-price">
            ${this.formatPrice(price * quantity)}
          </strong>
        </div>
      `;
    }).join("");

    totalElement.textContent = this.formatPrice(total);
    if (checkout) checkout.disabled = false;

    container.querySelectorAll("[data-remove-id]")
      .forEach(button => {
        button.addEventListener("click", () => {
          this.removeFromCart(
            button.dataset.removeId,
            button.dataset.removeSize || undefined
          );
        });
      });
  },

  removeFromCart(id, size) {
    this.cart = this.cart.filter(item =>
      !(
        String(item.productId) === String(id) &&
        (!size || item.size === size)
      )
    );

    this.saveCart();
    this.renderCart();
    this.toast("Ürün sepetten çıkarıldı.");
  },

  saveCart() {
    localStorage.setItem("vintora_cart", JSON.stringify(this.cart));
    this.updateCartCount();
  },

  updateCartCount() {
    const counter = document.getElementById("cartCount");

    if (counter) {
      counter.textContent = this.cart.reduce(
        (total, item) => total + (Number(item.quantity) || 0),
        0
      );
    }
  },

  toggleFavorite(id) {
    id = String(id);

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
    if (year) year.textContent = new Date().getFullYear();
  },

  formatPrice(price) {
    return new Intl.NumberFormat("tr-TR", {
      style: "currency",
      currency: "TRY"
    }).format(price);
  },

  safeImage(value) {
    try {
      if (!value) return "";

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
