const PROD_KEY = 'vintora_products_v1';
const CART_KEY = 'vintora_cart_v1';
const FAV_KEY = 'vintora_fav_v1';

const params = new URLSearchParams(window.location.search);
const isAdmin = params.get('admin') === '1';
const focusProductId = params.get('product') || '';

let products = [];
let cart = [];
let favs = [];
let activeCategory = 'Tümü';
let onlyFavs = false;
let searchQuery = '';
let sortBy = 'featured';
let editingId = null;
let imageData = '';

function esc(s) {
  return String(s || '').replace(/[&<>"']/g, (m) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[m]));
}

function fmtPrice(n) {
  return `${Number(n || 0).toLocaleString('tr-TR')} TL`;
}

function toast(msg) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(toast._t);
  toast._t = setTimeout(() => { el.hidden = true; }, 2200);
}

function saveState() {
  try {
    localStorage.setItem(PROD_KEY, JSON.stringify(products));
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    localStorage.setItem(FAV_KEY, JSON.stringify(favs));
  } catch {}
}

function loadState() {
  try { cart = JSON.parse(localStorage.getItem(CART_KEY) || '[]') || []; } catch { cart = []; }
  try { favs = JSON.parse(localStorage.getItem(FAV_KEY) || '[]') || []; } catch { favs = []; }
}

function setupModeUI() {
  const customerUrl = `${window.location.origin}/`;
  const linkInput = document.getElementById('customerLinkInput');
  if (linkInput) linkInput.value = customerUrl;

  document.getElementById('openAddProductBtn').hidden = !isAdmin;
  document.getElementById('copyCustomerLinkBtn').hidden = !isAdmin;
  document.getElementById('shareBar').hidden = !isAdmin;
  document.getElementById('modeBadge').textContent = isAdmin ? 'Yönetici Paneli' : 'Müşteri Vitrini';
  document.getElementById('announceMode').textContent = isAdmin ? 'Satıcı Modu' : 'Müşteri Vitrini';

  const sw = document.getElementById('adminSwitchLink');
  sw.textContent = isAdmin ? 'Vitrin' : 'Panel';
  sw.href = isAdmin ? '/' : '/?admin=1';
}

function getFilteredProducts() {
  let list = [...products];
  if (focusProductId) list = list.filter((p) => p.id === focusProductId);
  if (onlyFavs) list = list.filter((p) => favs.includes(p.id));
  if (activeCategory !== 'Tümü') {
    list = list.filter((p) => (p.category || 'Koleksiyon') === activeCategory);
  }
  if (searchQuery.trim()) {
    const q = searchQuery.toLowerCase();
    list = list.filter((p) =>
      `${p.name} ${p.category} ${p.description}`.toLowerCase().includes(q)
    );
  }
  if (sortBy === 'price-asc') list.sort((a, b) => Number(a.price) - Number(b.price));
  if (sortBy === 'price-desc') list.sort((a, b) => Number(b.price) - Number(a.price));
  if (sortBy === 'stock-desc') list.sort((a, b) => Number(b.stock || 0) - Number(a.stock || 0));
  return list;
}

function renderChips() {
  const cats = ['Tümü', ...new Set(products.map((p) => p.category || 'Koleksiyon'))];
  const wrap = document.getElementById('categoryChips');
  wrap.innerHTML = cats.map((c) => `
    <button type="button" class="v-chip ${activeCategory === c && !onlyFavs ? 'active' : ''}" data-cat="${esc(c)}">${esc(c)}</button>
  `).join('');
  wrap.querySelectorAll('[data-cat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      onlyFavs = false;
      activeCategory = btn.getAttribute('data-cat');
      renderChips();
      renderGrid();
    });
  });
}

function renderGrid() {
  const list = getFilteredProducts();
  document.getElementById('prodCount').textContent = `${list.length} ürün`;
  document.getElementById('favCount').textContent = favs.length;

  const grid = document.getElementById('productsGrid');
  if (!list.length) {
    grid.innerHTML = '<p>Filtreye uygun ürün bulunamadı.</p>';
    return;
  }

  grid.innerHTML = list.map((p) => {
    const isFav = favs.includes(p.id);
    const link = `${window.location.origin}/?product=${encodeURIComponent(p.id)}`;
    return `
      <article class="v-card">
        <div class="v-media" data-detail="${esc(p.id)}">
          ${p.image ? `<img src="${esc(p.image)}" alt="${esc(p.name)}" />` : '<span class="v-ph">VINTORA</span>'}
          <span class="v-badge-stock">Stok: ${p.stock ?? 0}</span>
          <button type="button" class="v-fav-btn" data-fav="${esc(p.id)}" aria-label="Favori">${isFav ? '♥' : '♡'}</button>
        </div>
        <div class="v-body">
          <span class="v-cat">${esc(p.category || 'Koleksiyon')}${p.size ? ` · ${esc(p.size)}` : ''}</span>
          <h3 class="v-title" data-detail="${esc(p.id)}">${esc(p.name)}</h3>
          <div class="v-price">${fmtPrice(p.price)}</div>
          <p class="v-desc">${esc(p.description || '')}</p>
          <div class="v-card-actions">
            <button type="button" class="v-btn" data-add-cart="${esc(p.id)}">Sepete Ekle</button>
            <button type="button" class="v-btn-ghost" data-detail="${esc(p.id)}">Detay</button>
            ${isAdmin ? `
              <div class="v-admin-row">
                <button type="button" class="v-btn-ghost v-full" data-edit="${esc(p.id)}">Düzenle</button>
                <button type="button" class="v-btn-ghost" data-share="${esc(link)}">Link</button>
              </div>
            ` : ''}
          </div>
        </div>
      </article>
    `;
  }).join('');

  grid.querySelectorAll('[data-detail]').forEach((el) => el.addEventListener('click', (e) => {
    if (e.target.closest('[data-fav]')) return;
    openDetail(el.getAttribute('data-detail'));
  }));
  grid.querySelectorAll('[data-fav]').forEach((btn) => btn.addEventListener('click', (e) => {
    e.stopPropagation();
    const id = btn.getAttribute('data-fav');
    favs = favs.includes(id) ? favs.filter((x) => x !== id) : [...favs, id];
    saveState();
    renderGrid();
  }));
  grid.querySelectorAll('[data-add-cart]').forEach((btn) => btn.addEventListener('click', () => addToCart(btn.getAttribute('data-add-cart'))));
  grid.querySelectorAll('[data-edit]').forEach((btn) => btn.addEventListener('click', () => openModal(btn.getAttribute('data-edit'))));
  grid.querySelectorAll('[data-share]').forEach((btn) => btn.addEventListener('click', () => copyLink(btn.getAttribute('data-share'))));
}

function addToCart(id) {
  const prod = products.find((p) => p.id === id);
  if (!prod) return;
  const existing = cart.find((c) => c.id === id);
  if (existing) existing.qty += 1;
  else cart.push({ id: prod.id, name: prod.name, price: Number(prod.price || 0), qty: 1, checkoutUrl: prod.checkoutUrl });
  saveState();
  renderCart();
  toast('Sepete eklendi.');
}

function renderCart() {
  const totalQty = cart.reduce((s, i) => s + i.qty, 0);
  const totalPrice = cart.reduce((s, i) => s + i.qty * Number(i.price || 0), 0);
  document.getElementById('cartCount').textContent = totalQty;
  document.getElementById('cartTotal').textContent = fmtPrice(totalPrice);

  const box = document.getElementById('cartItems');
  if (!cart.length) {
    box.innerHTML = '<p>Sepetiniz boş.</p>';
    return;
  }
  box.innerHTML = cart.map((i) => `
    <div class="v-cart-item">
      <div>
        <strong>${esc(i.name)}</strong>
        <div>${fmtPrice(i.price)}</div>
      </div>
      <div>
        <button type="button" class="v-btn-ghost" data-qty="${esc(i.id)}" data-d="-1">-</button>
        <span>${i.qty}</span>
        <button type="button" class="v-btn-ghost" data-qty="${esc(i.id)}" data-d="1">+</button>
      </div>
    </div>
  `).join('');

  box.querySelectorAll('[data-qty]').forEach((btn) => btn.addEventListener('click', () => {
    const id = btn.getAttribute('data-qty');
    const d = Number(btn.getAttribute('data-d'));
    cart = cart.map((i) => (i.id === id ? { ...i, qty: i.qty + d } : i)).filter((i) => i.qty > 0);
    saveState();
    renderCart();
  }));
}

function openDetail(id) {
  const p = products.find((x) => x.id === id);
  if (!p) return;
  document.getElementById('detailTitle').textContent = p.name;
  document.getElementById('detailBody').innerHTML = `
    <div>${p.image ? `<img src="${esc(p.image)}" alt="${esc(p.name)}" />` : '<div class="v-ph">VINTORA</div>'}</div>
    <div class="v-form">
      <span class="v-cat">${esc(p.category || 'Koleksiyon')}${p.size ? ` · ${esc(p.size)}` : ''}</span>
      <div class="v-price">${fmtPrice(p.price)} · Stok: ${p.stock ?? 0}</div>
      <p class="v-desc" style="-webkit-line-clamp:unset">${esc(p.description || '')}</p>
      <button type="button" class="v-btn" id="detailAddBtn">Sepete Ekle</button>
      <a class="v-btn-ghost v-center" href="${esc(p.checkoutUrl || 'https://www.shopier.com/vintoraa')}" target="_blank" rel="noopener">Shopier'de Aç</a>
      <button type="button" class="v-btn-ghost" id="detailShareBtn">Müşteri Linkini Kopyala</button>
    </div>
  `;
  document.getElementById('detailAddBtn').addEventListener('click', () => { addToCart(p.id); document.getElementById('detailModal').hidden = true; });
  document.getElementById('detailShareBtn').addEventListener('click', () => copyLink(`${window.location.origin}/?product=${encodeURIComponent(p.id)}`));
  document.getElementById('detailModal').hidden = false;
}

async function copyLink(url) {
  try { await navigator.clipboard.writeText(url); } catch {}
  toast('Link kopyalandı.');
}

function compress(file) {
  return new Promise((resolve) => {
    const r = new FileReader();
    r.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, 900 / img.width);
        const c = document.createElement('canvas');
        c.width = Math.round(img.width * scale);
        c.height = Math.round(img.height * scale);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        resolve(c.toDataURL('image/jpeg', 0.78));
      };
      img.src = r.result;
    };
    r.readAsDataURL(file);
  });
}

function openModal(id = null) {
  if (!isAdmin) return;
  const item = id ? products.find((p) => p.id === id) : null;
  editingId = item ? item.id : null;
  imageData = item ? (item.image || '') : '';
  document.getElementById('productModalTitle').textContent = item ? 'Ürünü Düzenle' : 'Yeni Ürün Ekle';
  document.getElementById('prodName').value = item?.name || '';
  document.getElementById('prodPrice').value = item?.price ?? '';
  document.getElementById('prodStock').value = item?.stock ?? 1;
  document.getElementById('prodCategory').value = item?.category || 'Koleksiyon';
  document.getElementById('prodSize').value = item?.size || '';
  document.getElementById('prodDesc').value = item?.description || '';
  document.getElementById('prodImageUrl').value = item?.image?.startsWith('http') ? item.image : '';
  document.getElementById('prodCheckout').value = item?.checkoutUrl || 'https://www.shopier.com/vintoraa';
  document.getElementById('deleteProductBtn').hidden = !item;
  const prev = document.getElementById('prodPreview');
  if (imageData) { prev.src = imageData; prev.hidden = false; } else { prev.hidden = true; }
  document.getElementById('productModal').hidden = false;
}

async function syncProducts(pin) {
  try {
    const res = await fetch('/api/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pin, products })
    });
    const data = await res.json();
    document.getElementById('prodStatus').textContent = data.persisted
      ? 'GitHub üzerinden herkese yayınlandı.'
      : 'Bu cihazda kaydedildi (kalıcı yayın için GitHub env ayarı opsiyonel).';
  } catch {
    document.getElementById('prodStatus').textContent = 'Bu cihazda kaydedildi.';
  }
}

async function init() {
  loadState();
  setupModeUI();
  try {
    const local = JSON.parse(localStorage.getItem(PROD_KEY) || 'null');
    if (Array.isArray(local) && local.length) products = local;
    else {
      const res = await fetch('/api/products');
      const data = await res.json();
      products = Array.isArray(data?.products) ? data.products : [];
    }
  } catch { products = []; }
  saveState();
  renderChips();
  renderGrid();
  renderCart();
}

document.getElementById('searchInput').addEventListener('input', (e) => { searchQuery = e.target.value; renderGrid(); });
document.getElementById('sortSelect').addEventListener('change', (e) => { sortBy = e.target.value; renderGrid(); });
document.getElementById('openFavBtn').addEventListener('click', () => { onlyFavs = !onlyFavs; renderGrid(); });
document.getElementById('openCartBtn').addEventListener('click', () => { document.getElementById('cartDrawer').hidden = false; });
document.getElementById('closeCartBtn').addEventListener('click', () => { document.getElementById('cartDrawer').hidden = true; });
document.getElementById('closeDetailBtn').addEventListener('click', () => { document.getElementById('detailModal').hidden = true; });
document.getElementById('openAddProductBtn').addEventListener('click', () => openModal(null));
document.getElementById('closeProductModalBtn').addEventListener('click', () => { document.getElementById('productModal').hidden = true; });
document.getElementById('copyCustomerLinkBtn').addEventListener('click', () => copyLink(`${window.location.origin}/`));
document.getElementById('copyCustomerLinkInlineBtn').addEventListener('click', () => copyLink(document.getElementById('customerLinkInput').value));

document.getElementById('whatsappOrderBtn').addEventListener('click', () => {
  if (!cart.length) return toast('Sepet boş.');
  const lines = cart.map((i) => `- ${i.name} x${i.qty} (${fmtPrice(i.price * i.qty)})`).join('\n');
  const total = fmtPrice(cart.reduce((s, i) => s + i.qty * Number(i.price || 0), 0));
  const msg = encodeURIComponent(`Merhaba VINTORA, sipariş oluşturmak istiyorum:\n${lines}\nToplam: ${total}`);
  window.open(`https://wa.me/?text=${msg}`, '_blank', 'noopener');
});

document.getElementById('prodFile').addEventListener('change', async (e) => {
  const f = e.target.files?.[0];
  if (!f) return;
  imageData = await compress(f);
  const prev = document.getElementById('prodPreview');
  prev.src = imageData;
  prev.hidden = false;
});

document.getElementById('productForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!isAdmin) return;
  const urlVal = document.getElementById('prodImageUrl').value.trim();
  const item = {
    id: editingId || `p-${Date.now()}`,
    name: document.getElementById('prodName').value.trim(),
    price: Number(document.getElementById('prodPrice').value || 0),
    stock: Number(document.getElementById('prodStock').value || 0),
    category: document.getElementById('prodCategory').value.trim() || 'Koleksiyon',
    size: document.getElementById('prodSize').value.trim(),
    description: document.getElementById('prodDesc').value.trim(),
    image: imageData || urlVal || '',
    checkoutUrl: document.getElementById('prodCheckout').value.trim() || 'https://www.shopier.com/vintoraa'
  };
  products = editingId ? products.map((p) => (p.id === editingId ? item : p)) : [item, ...products];
  saveState();
  renderChips();
  renderGrid();
  await syncProducts(document.getElementById('prodPin').value);
  document.getElementById('productModal').hidden = true;
});

document.getElementById('deleteProductBtn').addEventListener('click', async () => {
  if (!isAdmin || !editingId) return;
  products = products.filter((p) => p.id !== editingId);
  saveState();
  renderChips();
  renderGrid();
  await syncProducts(document.getElementById('prodPin').value);
  document.getElementById('productModal').hidden = true;
});

window.addEventListener('scroll', () => {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  document.getElementById('scrollBar').style.width = `${max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0}%`;
}, { passive: true });

init();
