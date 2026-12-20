(() => {
  const K = { p: 'vintora_products_v1', c: 'vintora_cart_v1', f: 'vintora_fav_v1', pin: 'vintora_admin_pin_v1', l: 'vintora_lang_v1' };
  const WA = '905418280560', OWNER = 'Halil Demirsoy', IBAN = 'TR49 0001 0090 1081 1617 3050 04', SHOP = 'https://www.shopier.com/vintoraa';
  const T = {
    tr: { mC: 'Müşteri Vitrini', mS: 'Satıcı Modu', pin: 'Panel Kilitli — PIN Gerekli', open: 'Yönetici Paneli (Açık)', q: 'Ürün ara...', all: 'Tümü', out: 'Tükendi', st: 'Stok', add: 'Sepete Ekle', det: 'Detay', edit: 'Düzenle', empty: 'Ürün bulunamadı.', cartE: 'Sepetiniz boş.', ok: 'Kopyalandı.', added: 'Sepete eklendi.', hi: 'Merhaba VINTORA, sipariş:' },
    en: { mC: 'Storefront', mS: 'Seller Mode', pin: 'Locked — PIN Required', open: 'Admin Panel', q: 'Search...', all: 'All', out: 'Sold Out', st: 'Stock', add: 'Add to Cart', det: 'Details', edit: 'Edit', empty: 'No products.', cartE: 'Cart is empty.', ok: 'Copied.', added: 'Added.', hi: 'Hello VINTORA, order:' },
    ku: { mC: 'Vîrîna Kiriyar', mS: 'Moda Firoşkar', pin: 'Kilîtkirî — PIN', open: 'Panel (Vekirî)', q: 'Bigere...', all: 'Hemû', out: 'Qediya', st: 'Stok', add: 'Bixe Selikê', det: 'Hûrgilî', edit: 'Biguherîne', empty: 'Berhem tune.', cartE: 'Selik vala ye.', ok: 'Hat kopîkirin.', added: 'Hat zêdekirin.', hi: 'Silav VINTORA, siparîş:' }
  };
  const qp = new URLSearchParams(location.search), isAdmin = qp.get('admin') === '1', focus = (qp.get('product') || '').trim();
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s || '').replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  const tl = (n) => `${Number(n || 0).toLocaleString('tr-TR')} TL`;
  const price = (p) => (Number(p.salePrice) > 0 && Number(p.salePrice) < Number(p.price) ? Number(p.salePrice) : Number(p.price || 0));
  const imgs = (p) => (Array.isArray(p.images) && p.images.length ? p.images.filter(Boolean) : (p.image ? [p.image] : []));
  let products = [], cart = [], favs = [], cat = 'Tümü', q = '', onlyFav = false, pin = '', lang = 'tr', editId = null, imgsBuf = [];
  try { pin = sessionStorage.getItem(K.pin) || ''; } catch {}
  try { const l = localStorage.getItem(K.l); if (T[l]) lang = l; } catch {}
  try { cart = JSON.parse(localStorage.getItem(K.c) || '[]') || []; } catch {}
  try { favs = JSON.parse(localStorage.getItem(K.f) || '[]') || []; } catch {}
  const canEdit = () => isAdmin && Boolean(pin);
  const t = (k) => (T[lang] && T[lang][k]) || T.tr[k];
  const toast = (m) => { const e = $('toast'); if (!e) return; e.textContent = m; e.hidden = false; clearTimeout(toast._t); toast._t = setTimeout(() => { e.hidden = true; }, 2000); };
  const save = () => { try { localStorage.setItem(K.p, JSON.stringify(products)); localStorage.setItem(K.c, JSON.stringify(cart)); localStorage.setItem(K.f, JSON.stringify(favs)); } catch {} };
  const copy = async (v) => { try { await navigator.clipboard.writeText(v); } catch {} toast(t('ok')); };
  const listFrom = (d) => Array.isArray(d) ? d : (d?.products || d?.items || []);

  function mode() {
    ['openAddProductBtn', 'copyCustomerLinkBtn', 'shareBar', 'exportJsonBtn', 'importJsonLabel', 'lockAdminBtn'].forEach((id) => { if ($(id)) $(id).hidden = !canEdit(); });
    if ($('modeBadge')) $('modeBadge').textContent = canEdit() ? t('open') : isAdmin ? t('pin') : t('mC');
    if ($('announceMode')) $('announceMode').textContent = canEdit() ? t('mS') : t('mC');
    const sw = $('adminSwitchLink'); if (sw) { sw.hidden = !isAdmin; sw.textContent = 'Vitrin'; sw.href = '/'; }
    if ($('customerLinkInput')) $('customerLinkInput').value = `${location.origin}/`;
    if ($('ibanHolder')) $('ibanHolder').textContent = OWNER;
    if ($('ibanValue')) $('ibanValue').textContent = IBAN;
    if ($('searchInput')) $('searchInput').placeholder = t('q');
  }

  function renderCart() {
    if ($('cartCount')) $('cartCount').textContent = String(cart.reduce((s, i) => s + i.qty, 0));
    if ($('cartTotal')) $('cartTotal').textContent = tl(cart.reduce((s, i) => s + i.qty * Number(i.price || 0), 0));
    const box = $('cartItems'); if (!box) return;
    box.innerHTML = cart.length ? cart.map((i) => `<div class="v-cart-item"><div><strong>${esc(i.name)}</strong><div>${tl(i.price)}</div></div><div><button type="button" class="v-btn-ghost" data-q="${esc(i.id)}" data-d="-1">-</button><span>${i.qty}</span><button type="button" class="v-btn-ghost" data-q="${esc(i.id)}" data-d="1">+</button></div></div>`).join('') : `<p>${esc(t('cartE'))}</p>`;
    box.querySelectorAll('[data-q]').forEach((b) => b.addEventListener('click', () => {
      const id = b.dataset.q, d = Number(b.dataset.d);
      cart = cart.map((i) => (i.id === id ? { ...i, qty: i.qty + d } : i)).filter((i) => i.qty > 0);
      save(); renderCart();
    }));
  }

  function addCart(id) {
    const p = products.find((x) => x.id === id); if (!p || Number(p.stock ?? 0) <= 0) return toast(t('out'));
    const ex = cart.find((c) => c.id === id);
    if (ex) ex.qty += 1; else cart.push({ id: p.id, name: p.name, price: price(p), qty: 1, checkoutUrl: p.checkoutUrl || SHOP });
    save(); renderCart(); toast(t('added'));
  }

  function renderChips() {
    const w = $('categoryChips'); if (!w) return;
    const cats = ['Tümü', ...new Set(products.map((p) => p.category || 'Koleksiyon'))];
    w.innerHTML = cats.map((c) => `<button type="button" class="v-chip ${cat === c && !onlyFav ? 'active' : ''}" data-cat="${esc(c)}">${esc(c === 'Tümü' ? t('all') : c)}</button>`).join('');
    w.querySelectorAll('[data-cat]').forEach((b) => b.addEventListener('click', () => { onlyFav = false; cat = b.dataset.cat; renderChips(); renderGrid(); }));
  }

  function openDetail(id) {
    const p = products.find((x) => x.id === id); if (!p || !$('detailModal')) return;
    const im = imgs(p), out = Number(p.stock ?? 0) <= 0;
    if ($('detailTitle')) $('detailTitle').textContent = p.name;
    if ($('detailBody')) {
      $('detailBody').innerHTML = `<div><div class="v-gallery-main">${im[0] ? `<img src="${esc(im[0])}" alt="${esc(p.name)}" />` : '<div class="v-ph">VINTORA</div>'}</div></div><div class="v-form"><div class="v-price">${tl(price(p))}</div><p class="v-desc">${esc(p.description || '')}</p><button type="button" class="v-btn" id="dAdd" ${out ? 'disabled' : ''}>${out ? t('out') : t('add')}</button><a class="v-btn-ghost v-center" href="${esc(p.checkoutUrl || SHOP)}" target="_blank" rel="noopener">Shopier</a></div>`;
      $('dAdd')?.addEventListener('click', () => { addCart(p.id); $('detailModal').hidden = true; });
    }
    $('detailModal').hidden = false;
  }

  async function sync() {
    try { await fetch('/api/products', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ pin, products }) }); } catch {}
  }

  function openModal(id = null) {
    if (!canEdit()) { if ($('pinModal')) $('pinModal').hidden = false; return; }
    const p = id ? products.find((x) => x.id === id) : null; editId = p ? p.id : null; imgsBuf = p ? imgs(p) : [];
    if ($('prodName')) $('prodName').value = p?.name || ''; if ($('prodPrice')) $('prodPrice').value = p?.price ?? ''; if ($('prodSalePrice')) $('prodSalePrice').value = p?.salePrice ?? '';
    if ($('prodStock')) $('prodStock').value = p?.stock ?? 1; if ($('prodBadge')) $('prodBadge').value = p?.badge || ''; if ($('prodCategory')) $('prodCategory').value = p?.category || 'Koleksiyon';
    if ($('prodSize')) $('prodSize').value = p?.size || ''; if ($('prodDesc')) $('prodDesc').value = p?.description || '';
    if ($('prodImageUrl')) $('prodImageUrl').value = imgsBuf.filter((x) => x.startsWith('http')).join('\n');
    if ($('prodCheckout')) $('prodCheckout').value = p?.checkoutUrl || SHOP;
    if ($('deleteProductBtn')) $('deleteProductBtn').hidden = !p;
    if ($('productModal')) $('productModal').hidden = false;
  }

  function renderGrid() {
    const g = $('productsGrid'); if (!g) return;
    let list = [...products];
    if (focus) { const m = list.filter((p) => String(p.id) === focus); if (m.length) list = m; }
    if (onlyFav) list = list.filter((p) => favs.includes(p.id));
    if (cat !== 'Tümü') list = list.filter((p) => (p.category || 'Koleksiyon') === cat);
    if (q.trim()) { const s = q.toLowerCase(); list = list.filter((p) => `${p.name} ${p.category} ${p.description}`.toLowerCase().includes(s)); }
    if ($('prodCount')) $('prodCount').textContent = String(list.length);
    if ($('favCount')) $('favCount').textContent = String(favs.length);
    if (!list.length) { g.innerHTML = `<div class="v-empty-box"><strong>${esc(t('empty'))}</strong></div>`; return; }
    const edit = canEdit();
    g.innerHTML = list.map((p) => {
      const im = imgs(p), out = Number(p.stock ?? 0) <= 0, sale = Number(p.salePrice || 0), pr = Number(p.price || 0), hasSale = sale > 0 && sale < pr;
      return `<article class="v-card"><div class="v-media" data-d="${esc(p.id)}">${im[0] ? `<img src="${esc(im[0])}" alt="${esc(p.name)}" />` : '<span class="v-ph">VINTORA</span>'}<span class="v-badge-stock">${out ? t('out') : `${t('st')}: ${p.stock}`}</span><button type="button" class="v-fav-btn" data-f="${esc(p.id)}">${favs.includes(p.id) ? '♥' : '♡'}</button></div><div class="v-body"><h3 class="v-title" data-d="${esc(p.id)}">${esc(p.name)}</h3><div class="v-price-row"><span class="v-price">${tl(hasSale ? sale : pr)}</span>${hasSale ? `<span class="v-price-old">${tl(pr)}</span>` : ''}</div><p class="v-desc">${esc(p.description || '')}</p><div class="v-card-actions"><button type="button" class="v-btn" data-a="${esc(p.id)}" ${out ? 'disabled' : ''}>${out ? t('out') : t('add')}</button><button type="button" class="v-btn-ghost" data-d="${esc(p.id)}">${t('det')}</button>${edit ? `<button type="button" class="v-btn-ghost" data-e="${esc(p.id)}">${t('edit')}</button>` : ''}</div></div></article>`;
    }).join('');
    g.querySelectorAll('[data-d]').forEach((e) => e.addEventListener('click', (ev) => { if (!ev.target.closest('[data-f]')) openDetail(e.dataset.d); }));
    g.querySelectorAll('[data-f]').forEach((b) => b.addEventListener('click', (ev) => { ev.stopPropagation(); const id = b.dataset.f; favs = favs.includes(id) ? favs.filter((x) => x !== id) : [...favs, id]; save(); renderGrid(); }));
    g.querySelectorAll('[data-a]').forEach((b) => b.addEventListener('click', () => addCart(b.dataset.a)));
    g.querySelectorAll('[data-e]').forEach((b) => b.addEventListener('click', () => openModal(b.dataset.e)));
  }

  function bind() {
    $('searchInput')?.addEventListener('input', (e) => { q = e.target.value; renderGrid(); });
    $('openFavBtn')?.addEventListener('click', () => { onlyFav = !onlyFav; renderGrid(); });
    $('openCartBtn')?.addEventListener('click', () => { if ($('cartDrawer')) $('cartDrawer').hidden = false; });
    $('closeCartBtn')?.addEventListener('click', () => { if ($('cartDrawer')) $('cartDrawer').hidden = true; });
    $('closeDetailBtn')?.addEventListener('click', () => { if ($('detailModal')) $('detailModal').hidden = true; });
    $('openAddProductBtn')?.addEventListener('click', () => openModal(null));
    $('closeProductModalBtn')?.addEventListener('click', () => { if ($('productModal')) $('productModal').hidden = true; });
    $('closePinModalBtn')?.addEventListener('click', () => { if ($('pinModal')) $('pinModal').hidden = true; });
    $('lockAdminBtn')?.addEventListener('click', () => { pin = ''; try { sessionStorage.removeItem(K.pin); } catch {} mode(); renderGrid(); });
    $('copyIbanBtn')?.addEventListener('click', () => copy(`${OWNER} - ${IBAN}`));
    $('copyCustomerLinkInlineBtn')?.addEventListener('click', () => copy(`${location.origin}/`));
    $('copyOrderSummaryBtn')?.addEventListener('click', () => copy(cart.map((i) => `${t('hi')} ${i.name} x${i.qty}`).join('\n') || t('cartE')));
    $('whatsappOrderBtn')?.addEventListener('click', () => { if (!cart.length) return toast(t('cartE')); window.open(`https://wa.me/${WA}?text=${encodeURIComponent(cart.map((i) => `${t('hi')} ${i.name} x${i.qty}`).join('\n'))}`, '_blank', 'noopener'); });
    document.querySelectorAll('.v-lang-btn').forEach((b) => b.addEventListener('click', () => { if (T[b.dataset.lang]) { lang = b.dataset.lang; try { localStorage.setItem(K.l, lang); } catch {} mode(); renderChips(); renderGrid(); renderCart(); } }));
    if (isAdmin && !pin && $('pinModal')) $('pinModal').hidden = false;
    $('pinForm')?.addEventListener('submit', async (e) => {
      e.preventDefault(); const v = ($('loginPinInput')?.value || '').trim(); if (!v) return;
      const r = await fetch('/api/products', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'verify', pin: v }) });
      if (!r.ok) { if ($('loginPinStatus')) $('loginPinStatus').textContent = 'PIN hatalı'; return; }
      pin = v; try { sessionStorage.setItem(K.pin, pin); } catch {} if ($('pinModal')) $('pinModal').hidden = true; mode(); renderGrid();
    });
    $('productForm')?.addEventListener('submit', async (e) => {
      e.preventDefault(); if (!canEdit()) return;
      const urls = ($('prodImageUrl')?.value || '').split(/[\n,]+/).map((s) => s.trim()).filter(Boolean);
      const item = { id: editId || `p-${Date.now()}`, name: ($('prodName')?.value || '').trim(), price: Number($('prodPrice')?.value || 0), salePrice: Number($('prodSalePrice')?.value || 0) || null, stock: Number($('prodStock')?.value || 0), badge: ($('prodBadge')?.value || '').trim(), category: ($('prodCategory')?.value || '').trim() || 'Koleksiyon', size: ($('prodSize')?.value || '').trim(), description: ($('prodDesc')?.value || '').trim(), image: urls[0] || imgsBuf[0] || '', images: urls.length ? urls : imgsBuf, checkoutUrl: ($('prodCheckout')?.value || '').trim() || SHOP };
      products = editId ? products.map((p) => (p.id === editId ? item : p)) : [item, ...products];
      save(); renderChips(); renderGrid(); await sync(); if ($('productModal')) $('productModal').hidden = true;
    });
    $('deleteProductBtn')?.addEventListener('click', async () => {
      if (!canEdit() || !editId) return;
      products = products.filter((p) => p.id !== editId);
      save(); renderChips(); renderGrid(); await sync(); if ($('productModal')) $('productModal').hidden = true;
    });
  }

  (async () => {
    mode(); bind(); renderCart();
    for (const u of ['/api/products', '/products-data.json']) {
      try { const r = await fetch(u, { cache: 'no-store' }); if (!r.ok) continue; const l = listFrom(await r.json()); if (l.length) { products = l; break; } } catch {}
    }
    if (!products.length) { try { products = listFrom(JSON.parse(localStorage.getItem(K.p) || 'null')); } catch {} }
    save(); renderChips(); renderGrid();
  })();
})();
