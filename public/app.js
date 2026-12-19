const PROD_KEY = 'vintora_products_v1';
const CART_KEY = 'vintora_cart_v1';
const FAV_KEY = 'vintora_fav_v1';
const PIN_SESSION_KEY = 'vintora_admin_pin_v1';

const WHATSAPP_PHONE = '905418280560';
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
let minPrice = null;
let maxPrice = null;
let sortBy = 'featured';
let editingId = null;
let galleryImages = [];
let verifiedPin = '';

try { verifiedPin = sessionStorage.getItem(PIN_SESSION_KEY) || ''; } catch {}

const $ = (id) => document.getElementById(id);

function esc(s) {
  return String(s || '').replace(/[&<>"']/g, (m) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[m]));
}

function fmtPrice(n) {
  return `${Number(n || 0).toLocaleString('tr-TR')} TL`;
}

function effectivePrice(p) {
  const sale = Number(p.salePrice || 0);
  const price = Number(p.price || 0);
  return sale > 0 && sale < price ? sale : price;
}

function getImages(p) {
  if (Array.isArray(p.images) && p.images.length) return p.images.filter(Boolean);
  return p.image ? [p.image] : [];
}

function toast(msg) {
  const el = $('toast');
  if (!el) return;
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(toast._t);
  toast._t = setTimeout(() => { el.hidden = true; }, 2400);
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

const canEditProducts = () => isAdmin && Boolean(verifiedPin);

function updateAdminAccessUI() {
  const canEdit = canEditProducts();
  ['openAddProductBtn', 'copyCustomerLinkBtn', 'shareBar', 'exportJsonBtn', 'importJsonLabel', 'lockAdminBtn']
    .forEach((id) => { if ($(id)) $(id).hidden = !canEdit; });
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

function lockAdminPanel() {
  verifiedPin = '';
  try { sessionStorage.removeItem(PIN_SESSION_KEY); } catch {}
  updateAdminAccessUI();
  renderGrid();
  toast('Panel kilitlendi.');
  if (isAdmin) openPinModal();
}

function getFilteredProducts() {
  let list = [...products];
  if (focusProductId) list = list.filter((p) => p.id === focusProductId);
  if (onlyFavs) list = list.filter((p) => favs.includes(p.id));
  if (activeCategory !== 'Tümü') list = list.filter((p) => (p.category || 'Koleksiyon') === activeCategory);
  if (searchQuery.trim()) {
    const q = searchQuery.toLowerCase();
    list = list.filter((p) => `${p.name} ${p.category} ${p.description} ${p.badge || ''}`.toLowerCase().includes(q));
  }
  if (minPrice !== null && !Number.isNaN(minPrice)) list = list.filter((p) => effectivePrice(p) >= minPrice);
  if (maxPrice !== null && !Number.isNaN(maxPrice)) list = list.filter((p) => effectivePrice(p) <= maxPrice);
  if (sortBy === 'price-asc') list.sort((a, b) => effectivePrice(a) - effectivePrice(b));
  if (sortBy === 'price-desc') list.sort((a, b) => effectivePrice(b) - effectivePrice(a));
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

  grid.innerHTML = list.map((p, idx) => {
    const isFav = favs.includes(p.id);
    const imgs = getImages(p);
    const stock = Number(p.stock ?? 0);
    const soldOut = stock <= 0;
    const sale = Number(p.salePrice || 0);
    const price = Number(p.price || 0);
    const hasSale = sale > 0 && sale < price;
    const link = `${window.location.origin}/?product=${encodeURIComponent(p.id)}`;
    return `
      <article class="v-card">
        <div class="v-media" data-detail="${esc(p.id)}">
          ${imgs[0] ? `<img src="${esc(imgs[0])}" alt="${esc(p.name)}" />` : '<span class="v-ph">VINTORA</span>'}
          ${p.badge ? `<span class="v-badge-tag">${esc(p.badge)}</span>` : ''}
          <span class="v-badge-stock">${soldOut ? 'Tükendi' : `Stok: ${stock}`}</span>
          <button type="button" class="v-fav-btn" data-fav="${esc(p.id)}" aria-label="Favori">${isFav ? '♥' : '♡'}</button>
        </div>
        <div class="v-body">
          <span class="v-cat">${esc(p.category || 'Koleksiyon')}${p.size ? ` · ${esc(p.size)}` : ''}</span>
          <h3 class="v-title" data-detail="${esc(p.id)}">${esc(p.name)}</h3>
          <div class="v-price-row">
            <span class="v-price">${fmtPrice(hasSale ? sale : price)}</span>
            ${hasSale ? `<span class="v-price-old">${fmtPrice(price)}</span>` : ''}
          </div>
          <p class="v-desc">${esc(p.description || '')}</p>
          <div class="v-card-actions">
            <button type="button" class="v-btn" data-add-cart="${esc(p.id)}" ${soldOut ? 'disabled' : ''}>${soldOut ? 'Tükendi' : 'Sepete Ekle'}</button>
            <button type="button" class="v-btn-ghost" data-detail="${esc(p.id)}">Detay</button>
            ${canEdit ? `
              <div class="v-admin-row">
                <button type="button" class="v-btn-ghost v-full" data-edit="${esc(p.id)}">Düzenle</button>
                ${idx > 0 ? `<button type="button" class="v-btn-ghost" data-up="${esc(p.id)}" title="Yukarı">↑</button>` : ''}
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
  grid.querySelectorAll('[data-up]').forEach((btn) => btn.addEventListener('click', () => moveProductUp(btn.getAttribute('data-up'))));
  grid.querySelectorAll('[data-share]').forEach((btn) => btn.addEventListener('click', () => copyLink(btn.getAttribute('data-share'))));
}

function addToCart(id) {
  const prod = products.find((p) => p.id === id);
  if (!prod) return;
  const maxStock = Number(prod.stock ?? 0);
  if (maxStock <= 0) return toast('Bu ürün tükendi.');
  const existing = cart.find((c) => c.id === id);
  const nextQty = (existing ? existing.qty : 0) + 1;
  if (nextQty > maxStock) return toast(`En fazla ${maxStock} adet ekleyebilirsiniz.`);
  if (existing) existing.qty = nextQty;
  else cart.push({ id: prod.id, name: prod.name, price: effectivePrice(prod), qty: 1, checkoutUrl: prod.checkoutUrl });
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
    const prod = products.find((p) => p.id === id);
    const maxStock = prod ? Number(prod.stock ?? 0) : Infinity;
    cart = cart
      .map((i) => (i.id === id ? { ...i, qty: Math.min(maxStock, i.qty + d) } : i))
      .filter((i) => i.qty > 0);
    saveState();
    renderCart();
  }));
}

function buildOrderSummary() {
  const buyerName = ($('buyerNameInput')?.value || '').trim();
  const buyerNote = ($('buyerNoteInput')?.value || '').trim();
  const lines = cart.map((i) => `- ${i.name} x${i.qty} (${fmtPrice(i.price * i.qty)})`).join('\n');
  const total = fmtPrice(cart.reduce((s, i) => s + i.qty * Number(i.price || 0), 0));
  return [
    'Merhaba VINTORA, sipariş oluşturmak istiyorum:',
    buyerName ? `Müşteri: ${buyerName}` : '',
    lines,
    `Toplam: ${total}`,
    `IBAN: ${IBAN_NUMBER} (${IBAN_HOLDER})`,
    buyerNote ? `Not: ${buyerNote}` : ''
  ].filter(Boolean).join('\n');
}

function openDetail(id) {
  const p = products.find((x) => x.id === id);
  if (!p || !$('detailModal')) return;
  const imgs = getImages(p);
  const stock = Number(p.stock ?? 0);
  const soldOut = stock <= 0;
  if ($('detailTitle')) $('detailTitle').textContent = p.name;
  if ($('detailBody')) {
    $('detailBody').innerHTML = `
      <div>
        <div class="v-gallery-main">
          ${imgs[0] ? `<img id="detailMainImg" src="${esc(imgs[0])}" alt="${esc(p.name)}" />` : '<div class="v-ph">VINTORA</div>'}
        </div>
        ${imgs.length > 1 ? `
          <div class="v-gallery-thumbs">
            ${imgs.map((src, i) => `<button type="button" class="${i === 0 ? 'active' : ''}" data-thumb="${esc(src)}"><img src="${esc(src)}" alt="" /></button>`).join('')}
          </div>
        ` : ''}
      </div>
      <div class="v-form">
        <span class="v-cat">${esc(p.category || 'Koleksiyon')}${p.size ? ` · ${esc(p.size)}` : ''}${p.badge ? ` · ${esc(p.badge)}` : ''}</span>
        <div class="v-price">${fmtPrice(effectivePrice(p))} · ${soldOut ? 'Tükendi' : `Stok: ${stock}`}</div>
        <p class="v-desc" style="-webkit-line-clamp:unset">${esc(p.description || '')}</p>
        <button type="button" class="v-btn" id="detailAddBtn" ${soldOut ? 'disabled' : ''}>${soldOut ? 'Tükendi' : 'Sepete Ekle'}</button>
        <a class="v-btn-ghost v-center" href="${esc(p.checkoutUrl || 'https://www.shopier.com/vintoraa')}" target="_blank" rel="noopener">Shopier'de Aç</a>
        <button type="button" class="v-btn-ghost" id="detailShareBtn">Müşteri Linkini Kopyala</button>
      </div>
    `;
    $('detailBody').querySelectorAll('[data-thumb]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const mainImg = $('detailMainImg');
        if (mainImg) mainImg.src = btn.getAttribute('data-thumb');
        $('detailBody').querySelectorAll('[data-thumb]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
      });
    });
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

function renderPreviewList() {
  const wrap = $('prodPreviewList');
  if (!wrap) return;
  wrap.innerHTML = galleryImages.map((src) => `<img src="${esc(src)}" alt="" class="v-prev-thumb" />`).join('');
}

function openModal(id = null) {
  if (!canEditProducts()) return openPinModal();
  const item = id ? products.find((p) => p.id === id) : null;
  editingId = item ? item.id : null;
  galleryImages = item ? getImages(item) : [];
  if ($('productModalTitle')) $('productModalTitle').textContent = item ? 'Ürünü Düzenle' : 'Yeni Ürün Ekle';
  if ($('prodName')) $('prodName').value = item?.name || '';
  if ($('prodPrice')) $('prodPrice').value = item?.price ?? '';
  if ($('prodSalePrice')) $('prodSalePrice').value = item?.salePrice ?? '';
  if ($('prodStock')) $('prodStock').value = item?.stock ?? 1;
  if ($('prodBadge')) $('prodBadge').value = item?.badge || '';
  if ($('prodCategory')) $('prodCategory').value = item?.category || 'Koleksiyon';
  if ($('prodSize')) $('prodSize').value = item?.size || '';
  if ($('prodDesc')) $('prodDesc').value = item?.description || '';
  if ($('prodImageUrl')) $('prodImageUrl').value = galleryImages.filter((x) => x.startsWith('http')).join('\n');
  if ($('prodCheckout')) $('prodCheckout').value = item?.checkoutUrl || 'https://www.shopier.com/vintoraa';
  if ($('prodStatus')) $('prodStatus').textContent = '';
  if ($('deleteProductBtn')) $('deleteProductBtn').hidden = !item;
  if ($('moveUpBtn')) $('moveUpBtn').hidden = !item;
  renderPreviewList();
  if ($('productModal')) $('productModal').hidden = false;
}

async function syncProducts(pin, silent = false) {
  const statusEl = $('prodStatus');
  try {
    const res = await fetch('/api/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pin, products })
    });
    const data = await res.json();
    if (!res.ok) {
      if (res.status === 401) lockAdminPanel();
      if (!silent && statusEl) statusEl.textContent = data.error || 'Sunucu doğrulaması başarısız.';
      return false;
    }
    if (!silent && statusEl) {
      statusEl.textContent = data.persisted
        ? 'GitHub üzerinden herkese yayınlandı.'
        : `Bu cihazda kaydedildi (${data.reason || 'kalıcı yayın kapalı'}).`;
    }
    return true;
  } catch {
    if (!silent && statusEl) statusEl.textContent = 'Bu cihazda kaydedildi.';
    return false;
  }
}

async function moveProductUp(id) {
  if (!canEditProducts()) return openPinModal();
  const idx = products.findIndex((p) => p.id === id);
  if (idx <= 0) return;
  const copy = [...products];
  [copy[idx - 1], copy[idx]] = [copy[idx], copy[idx - 1]];
  products = copy;
  saveState();
  renderGrid();
  await syncProducts(verifiedPin, true);
  toast('Sıralama güncellendi.');
}

function exportJson() {
  const blob = new Blob([JSON.stringify(products, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'vintora-products.json';
  a.click();
  URL.revokeObjectURL(url);
}

function bindEvents() {
  $('searchInput')?.addEventListener('input', (e) => { searchQuery = e.target.value; renderGrid(); });
  $('minPriceInput')?.addEventListener('input', (e) => { minPrice = e.target.value === '' ? null : Number(e.target.value); renderGrid(); });
  $('maxPriceInput')?.addEventListener('input', (e) => { maxPrice = e.target.value === '' ? null : Number(e.target.value); renderGrid(); });
  $('sortSelect')?.addEventListener('change', (e) => { sortBy = e.target.value; renderGrid(); });
  $('openFavBtn')?.addEventListener('click', () => { onlyFavs = !onlyFavs; renderGrid(); });
  $('openCartBtn')?.addEventListener('click', () => { if ($('cartDrawer')) $('cartDrawer').hidden = false; });
  $('closeCartBtn')?.addEventListener('click', () => { if ($('cartDrawer')) $('cartDrawer').hidden = true; });
  $('closeDetailBtn')?.addEventListener('click', () => { if ($('detailModal')) $('detailModal').hidden = true; });
  $('openAddProductBtn')?.addEventListener('click', () => openModal(null));
  $('lockAdminBtn')?.addEventListener('click', lockAdminPanel);
  $('exportJsonBtn')?.addEventListener('click', exportJson);
  $('closeProductModalBtn')?.addEventListener('click', () => { if ($('productModal')) $('productModal').hidden = true; });
  $('closePinModalBtn')?.addEventListener('click', () => { if ($('pinModal')) $('pinModal').hidden = true; });
  $('copyCustomerLinkBtn')?.addEventListener('click', () => copyLink(`${window.location.origin}/`));
  $('copyCustomerLinkInlineBtn')?.addEventListener('click', () => copyLink($('customerLinkInput')?.value || `${window.location.origin}/`));
  $('copyIbanBtn')?.addEventListener('click', () => copyLink(`${IBAN_HOLDER} - ${IBAN_NUMBER}`));
  $('copyOrderSummaryBtn')?.addEventListener('click', () => {
    if (!cart.length) return toast('Sepet boş.');
    copyLink(buildOrderSummary());
  });

  $('importJsonInput')?.addEventListener('change', async (e) => {
    if (!canEditProducts()) return openPinModal();
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      const list = Array.isArray(parsed) ? parsed : (parsed.products || []);
      if (!Array.isArray(list)) return toast('Geçersiz JSON.');
      products = list;
      saveState();
      renderChips();
      renderGrid();
      await syncProducts(verifiedPin, true);
      toast('JSON içe aktarıldı.');
    } catch {
      toast('JSON okunamadı.');
    }
    e.target.value = '';
  });

  if (isAdmin && !verifiedPin) openPinModal();

  $('pinForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const entered = ($('loginPinInput')?.value || '').trim();
    if (!entered) return;
    try {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'verify', pin: entered })
      });
      if (!res.ok) {
        if ($('loginPinStatus')) $('loginPinStatus').textContent = 'PIN hatalı. Tekrar deneyin.';
        return;
      }
      verifiedPin = entered;
      try { sessionStorage.setItem(PIN_SESSION_KEY, verifiedPin); } catch {}
      if ($('pinModal')) $('pinModal').hidden = true;
      updateAdminAccessUI();
      renderGrid();
      toast('Panel kilidi açıldı.');
    } catch {
      if ($('loginPinStatus')) $('loginPinStatus').textContent = 'Doğrulama servisine ulaşılamadı.';
    }
  });

  $('whatsappOrderBtn')?.addEventListener('click', async () => {
    if (!cart.length) return toast('Sepet boş.');
    const rawMsg = buildOrderSummary();
    const digits = WHATSAPP_PHONE.replace(/\D/g, '');
    window.open(`${digits ? `https://wa.me/${digits}` : 'https://wa.me/'}?text=${encodeURIComponent(rawMsg)}`, '_blank', 'noopener');

    products = products.map((p) => {
      const ordered = cart.find((c) => c.id === p.id);
      if (!ordered) return p;
      return { ...p, stock: Math.max(0, Number(p.stock ?? 0) - Number(ordered.qty || 0)) };
    });
    cart = [];
    saveState();
    renderGrid();
    renderCart();
    if (verifiedPin) await syncProducts(verifiedPin, true);
    toast('Stok güncellendi.');
  });

  $('prodFile')?.addEventListener('change', async (e) => {
    const files = [...(e.target.files || [])];
    if (!files.length) return;
    const compressed = await Promise.all(files.map(compress));
    galleryImages = [...galleryImages, ...compressed];
    renderPreviewList();
  });

  $('moveUpBtn')?.addEventListener('click', async () => {
    if (!editingId) return;
    await moveProductUp(editingId);
    if ($('productModal')) $('productModal').hidden = true;
  });

  $('productForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!canEditProducts()) return openPinModal();
    const urlLines = ($('prodImageUrl')?.value || '')
      .split(/[\n,]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    const mergedImages = [...new Set([...urlLines, ...galleryImages])];
    const saleVal = $('prodSalePrice')?.value === '' ? null : Number($('prodSalePrice').value);
    const item = {
      id: editingId || `p-${Date.now()}`,
      name: ($('prodName')?.value || '').trim(),
      price: Number($('prodPrice')?.value || 0),
      salePrice: saleVal && saleVal > 0 ? saleVal : null,
      stock: Math.max(0, Number($('prodStock')?.value || 0)),
      badge: ($('prodBadge')?.value || '').trim(),
      category: ($('prodCategory')?.value || '').trim() || 'Koleksiyon',
      size: ($('prodSize')?.value || '').trim(),
      description: ($('prodDesc')?.value || '').trim(),
      image: mergedImages[0] || '',
      images: mergedImages,
      checkoutUrl: ($('prodCheckout')?.value || '').trim() || 'https://www.shopier.com/vintoraa'
    };
    products = editingId ? products.map((p) => (p.id === editingId ? item : p)) : [item, ...products];
    saveState();
    renderChips();
    renderGrid();
    await syncProducts(verifiedPin, false);
    if ($('productModal')) $('productModal').hidden = true;
  });

  $('deleteProductBtn')?.addEventListener('click', async () => {
    if (!canEditProducts() || !editingId) return;
    products = products.filter((p) => p.id !== editingId);
    saveState();
    renderChips();
    renderGrid();
    await syncProducts(verifiedPin, false);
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
