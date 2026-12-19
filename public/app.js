const PROD_KEY = 'vintora_products_v1';
const CART_KEY = 'vintora_cart_v1';
const FAV_KEY = 'vintora_fav_v1';
const AUTH_KEY = 'vintora_admin_auth_v1';

const WHATSAPP_PHONE = '905418280560';
const DEFAULT_PIN = '2026';
const IBAN_HOLDER = 'Halil Demirsoy';
const IBAN_NUMBER = 'TR49 0001 0090 1081 1617 3050 04';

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
let adminUnlocked = false;

try { adminUnlocked = sessionStorage.getItem(AUTH_KEY) === '1'; } catch {}

const $ = (id) => document.getElementById(id);

function esc(s) {
  return String(s || '').replace(/[&<>"']/g, (m) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[m]));
}

function fmtPrice(n) {
  return `${Number(n || 0).toLocaleString('tr-TR')} TL`;
}

function toast(msg) {
  const el = $('toast');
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

const canEditProducts = () => isAdmin && adminUnlocked;

function updateAdminAccessUI() {
  const canEdit = canEditProducts();
  if ($('openAddProductBtn')) $('openAddProductBtn').hidden = !canEdit;
  if ($('copyCustomerLinkBtn')) $('copyCustomerLinkBtn').hidden = !canEdit;
  if ($('shareBar')) $('shareBar').hidden = !canEdit;
  if ($('modeBadge')) {
    $('modeBadge').textContent = canEdit ? 'Yönetici Paneli (Açık)' : isAdmin ? 'Panel Kilitli — PIN Gerekli' : 'Müşteri Vitrini';
  }
  if ($('announceMode')) $('announceMode').textContent = canEdit ? 'Satıcı Modu' : 'Müşteri Vitrini';
}

function setupModeUI() {
  if ($('customerLinkInput')) $('customerLinkInput').value = `${window.location.origin}/`;
  const sw = $('adminSwitchLink');
  if (sw) {
    sw.textContent = isAdmin ? 'Vitrin' : 'Panel';
    sw.href = isAdmin ? '/' : '/?admin=1';
  }
  if ($('ibanHolder')) $('ibanHolder').textContent = `Hesap Sahibi: ${IBAN_HOLDER}`;
  if ($('ibanValue')) $('ibanValue').textContent = IBAN_NUMBER;
  updateAdminAccessUI();
}

function openPinModal() {
  if (!$('pinModal')) return false;
  if ($('loginPinInput')) $('loginPinInput').value = '';
  if ($('loginPinStatus')) $('loginPinStatus').textContent = '';
  $('pinModal').hidden = false;
  return false;
}

function getFilteredProducts() {
  let list = [...products];
  if (focusProductId) list = list.filter((p) => p.id === focusProductId);
  if (onlyFavs) list = list.filter((p) => favs.includes(p.id));
  if (activeCategory !== 'Tümü') list = list.filter((p) => (p.category || 'Koleksiyon') === activeCategory);
  if (searchQuery.trim()) {
    const q = searchQuery.toLowerCase();
    list = list.filter((p) => `${p.name} ${p.category} ${p.description}`.toLowerCase().includes(q));
  }
  if (sortBy === 'price-asc') list.sort((a, b) => Number(a.price) - Number(b.price));
  if (sortBy === 'price-desc') list.sort((a, b) => Number(b.price) - Number(a.price));
  if (sortBy === 'stock-desc') list.sort((a, b) => Number(b.stock || 0) - Number(a.stock || 0));
  return list;
}

function renderChips() {
  const wrap = $('categoryChips');
  if (!wrap) return;
  const cats = ['Tümü', ...new Set(products.map((p) => p.category || 'Koleksiyon'))];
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
  const canEdit = canEditProducts();
  const list = getFilteredProducts();
  if ($('prodCount')) $('prodCount').textContent = `${list.length} ürün`;
  if ($('favCount')) $('favCount').textContent = String(favs.length);
  const grid = $('productsGrid');
  if (!grid) return;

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
            ${canEdit ? `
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
  if ($('cartCount')) $('cartCount').textContent = String(totalQty);
  if ($('cartTotal')) $('cartTotal').textContent = fmtPrice(totalPrice);
  const box = $('cartItems');
  if (!box) return;
  if (!cart.length) {
    box.innerHTML = '<p>Sepetiniz boş.</p>';
    return;
  }
  box.innerHTML = cart.map((i) => `
    <div class="v-cart-item">
      <div><strong>${esc(i.name)}</strong><div>${fmtPrice(i.price)}</div></div>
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
  if (!p || !$('detailModal')) return;
  if ($('detailTitle')) $('detailTitle').textContent = p.name;
  if ($('detailBody')) {
    $('detailBody').innerHTML = `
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
    $('detailAddBtn')?.addEventListener('click', () => { addToCart(p.id); $('detailModal').hidden = true; });
    $('detailShareBtn')?.addEventListener('click', () => copyLink(`${window.location.origin}/?product=${encodeURIComponent(p.id)}`));
  }
  $('detailModal').hidden = false;
}

async function copyLink(url) {
  try { await navigator.clipboard.writeText(url); } catch {}
  toast('Kopyalandı.');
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
  if (!canEditProducts()) return openPinModal();
  const item = id ? products.find((p) => p.id === id) : null;
  editingId = item ? item.id : null;
  imageData = item ? (item.image || '') : '';
  if ($('productModalTitle')) $('productModalTitle').textContent = item ? 'Ürünü Düzenle' : 'Yeni Ürün Ekle';
  if ($('prodName')) $('prodName').value = item?.name || '';
  if ($('prodPrice')) $('prodPrice').value = item?.price ?? '';
  if ($('prodStock')) $('prodStock').value = item?.stock ?? 1;
  if ($('prodCategory')) $('prodCategory').value = item?.category || 'Koleksiyon';
  if ($('prodSize')) $('prodSize').value = item?.size || '';
  if ($('prodDesc')) $('prodDesc').value = item?.description || '';
  if ($('prodImageUrl')) $('prodImageUrl').value = item?.image?.startsWith('http') ? item.image : '';
  if ($('prodCheckout')) $('prodCheckout').value = item?.checkoutUrl || 'https://www.shopier.com/vintoraa';
  if ($('prodStatus')) $('prodStatus').textContent = '';
  if ($('deleteProductBtn')) $('deleteProductBtn').hidden = !item;
  const prev = $('prodPreview');
  if (prev) {
    if (imageData) { prev.src = imageData; prev.hidden = false; }
    else prev.hidden = true;
  }
  if ($('productModal')) $('productModal').hidden = false;
}

async function syncProducts(pin) {
  const statusEl = $('prodStatus');
  try {
    const res = await fetch('/api/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pin, products })
    });
    const data = await res.json();
    if (!res.ok) {
      if (statusEl) statusEl.textContent = data.error || 'Sunucu doğrulaması başarısız.';
      return false;
    }
    if (statusEl) {
      statusEl.textContent = data.persisted
        ? 'GitHub üzerinden herkese yayınlandı.'
        : `Bu cihazda kaydedildi (${data.reason || 'kalıcı yayın kapalı'}).`;
    }
    return true;
  } catch {
    if (statusEl) statusEl.textContent = 'Bu cihazda kaydedildi.';
    return false;
  }
}

function bindEvents() {
  $('searchInput')?.addEventListener('input', (e) => { searchQuery = e.target.value; renderGrid(); });
  $('sortSelect')?.addEventListener('change', (e) => { sortBy = e.target.value; renderGrid(); });
  $('openFavBtn')?.addEventListener('click', () => { onlyFavs = !onlyFavs; renderGrid(); });
  $('openCartBtn')?.addEventListener('click', () => { if ($('cartDrawer')) $('cartDrawer').hidden = false; });
  $('closeCartBtn')?.addEventListener('click', () => { if ($('cartDrawer')) $('cartDrawer').hidden = true; });
  $('closeDetailBtn')?.addEventListener('click', () => { if ($('detailModal')) $('detailModal').hidden = true; });
  $('openAddProductBtn')?.addEventListener('click', () => openModal(null));
  $('closeProductModalBtn')?.addEventListener('click', () => { if ($('productModal')) $('productModal').hidden = true; });
  $('closePinModalBtn')?.addEventListener('click', () => { if ($('pinModal')) $('pinModal').hidden = true; });
  $('copyCustomerLinkBtn')?.addEventListener('click', () => copyLink(`${window.location.origin}/`));
  $('copyCustomerLinkInlineBtn')?.addEventListener('click', () => copyLink($('customerLinkInput')?.value || `${window.location.origin}/`));
  $('copyIbanBtn')?.addEventListener('click', () => copyLink(`${IBAN_HOLDER} - ${IBAN_NUMBER}`));

  if (isAdmin && !adminUnlocked) openPinModal();

  $('pinForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const entered = ($('loginPinInput')?.value || '').trim();
    if (entered === DEFAULT_PIN) {
      adminUnlocked = true;
      try { sessionStorage.setItem(AUTH_KEY, '1'); } catch {}
      if ($('pinModal')) $('pinModal').hidden = true;
      updateAdminAccessUI();
      renderGrid();
      toast('Panel kilidi açıldı.');
    } else if ($('loginPinStatus')) {
      $('loginPinStatus').textContent = 'PIN hatalı. Tekrar deneyin.';
    }
  });

  $('whatsappOrderBtn')?.addEventListener('click', () => {
    if (!cart.length) return toast('Sepet boş.');
    const buyerName = ($('buyerNameInput')?.value || '').trim();
    const buyerNote = ($('buyerNoteInput')?.value || '').trim();
    const lines = cart.map((i) => `- ${i.name} x${i.qty} (${fmtPrice(i.price * i.qty)})`).join('\n');
    const total = fmtPrice(cart.reduce((s, i) => s + i.qty * Number(i.price || 0), 0));
    const rawMsg = [
      'Merhaba VINTORA, sipariş oluşturmak istiyorum:',
      buyerName ? `Müşteri: ${buyerName}` : '',
      lines,
      `Toplam: ${total}`,
      `IBAN: ${IBAN_NUMBER} (${IBAN_HOLDER})`,
      buyerNote ? `Not: ${buyerNote}` : ''
    ].filter(Boolean).join('\n');
    const digits = WHATSAPP_PHONE.replace(/\D/g, '');
    window.open(`${digits ? `https://wa.me/${digits}` : 'https://wa.me/'}?text=${encodeURIComponent(rawMsg)}`, '_blank', 'noopener');
  });

  $('prodFile')?.addEventListener('change', async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    imageData = await compress(f);
    const prev = $('prodPreview');
    if (prev) { prev.src = imageData; prev.hidden = false; }
  });

  $('productForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!canEditProducts()) return openPinModal();
    const urlVal = ($('prodImageUrl')?.value || '').trim();
    const item = {
      id: editingId || `p-${Date.now()}`,
      name: ($('prodName')?.value || '').trim(),
      price: Number($('prodPrice')?.value || 0),
      stock: Number($('prodStock')?.value || 0),
      category: ($('prodCategory')?.value || '').trim() || 'Koleksiyon',
      size: ($('prodSize')?.value || '').trim(),
      description: ($('prodDesc')?.value || '').trim(),
      image: imageData || urlVal || '',
      checkoutUrl: ($('prodCheckout')?.value || '').trim() || 'https://www.shopier.com/vintoraa'
    };
    products = editingId ? products.map((p) => (p.id === editingId ? item : p)) : [item, ...products];
    saveState();
    renderChips();
    renderGrid();
    await syncProducts(($('prodPin')?.value || '').trim() || DEFAULT_PIN);
    if ($('productModal')) $('productModal').hidden = true;
  });

  $('deleteProductBtn')?.addEventListener('click', async () => {
    if (!canEditProducts() || !editingId) return;
    products = products.filter((p) => p.id !== editingId);
    saveState();
    renderChips();
    renderGrid();
    await syncProducts(($('prodPin')?.value || '').trim() || DEFAULT_PIN);
    if ($('productModal')) $('productModal').hidden = true;
  });

  window.addEventListener('scroll', () => {
    const bar = $('scrollBar');
    if (!bar) return;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.width = `${max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0}%`;
  }, { passive: true });
}

async function init() {
  loadState();
  setupModeUI();
  bindEvents();

  let remoteProducts = null;
  try {
    const res = await fetch('/api/products', { cache: 'no-store' });
    const data = await res.json();
    if (Array.isArray(data?.products)) remoteProducts = data.products;
  } catch {}

  if (remoteProducts && remoteProducts.length) {
    products = remoteProducts;
  } else {
    try {
      const local = JSON.parse(localStorage.getItem(PROD_KEY) || 'null');
      products = Array.isArray(local) ? local : [];
    } catch { products = []; }
  }

  saveState();
  renderChips();
  renderGrid();
  renderCart();
}

init();
