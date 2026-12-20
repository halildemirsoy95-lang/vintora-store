(() => {
  const PROD_KEY = 'vintora_products_v1';
  const CART_KEY = 'vintora_cart_v1';
  const FAV_KEY = 'vintora_fav_v1';
  const PIN_KEY = 'vintora_admin_pin_v1';
  const LANG_KEY = 'vintora_lang_v1';

  const WA_PHONE = '905418280560';
  const IBAN_OWNER = 'Halil Demirsoy';
  const IBAN_NO = 'TR49 0001 0090 1081 1617 3050 04';
  const SHOPIER_URL = 'https://www.shopier.com/vintoraa';

  const I18N = {
    tr: {
      ann: 'Ücretsiz Kargo Seçenekleri · Güvenli Alışveriş',
      cMode: 'Müşteri Vitrini', sMode: 'Satıcı Modu',
      locked: 'Panel Kilitli — PIN Gerekli', open: 'Yönetici Paneli (Açık)',
      search: 'Ürün, kategori veya parça ara...',
      fav: 'Favori', cart: 'Sepet', panel: 'Panel', store: 'Vitrin',
      add: '+ Ürün Ekle', link: 'Müşteri Linki', lock: 'Kilitle',
      kicker: 'VINTORA ARCHIVE', h1: 'FROM THE PAST, FOR TODAY.',
      sub: 'JI BORÎ, JI BO ÎRO · Kürasyonlu parça, net stok, hızlı yönlendirme.',
      cta: 'Koleksiyonu İncele', all: 'Tümü',
      sort: ['Önerilen', 'Fiyat: Düşükten Yükseğe', 'Fiyat: Yüksekten Düşüğe', 'Stok: Çoktan Aza'],
      item: 'ürün', empty: 'Filtreye uygun ürün bulunamadı.', reset: 'Filtreleri Sıfırla',
      noProducts: 'Henüz yayınlanmış ürün bulunamadı.',
      out: 'Tükendi', stock: 'Stok', addCart: 'Sepete Ekle', detail: 'Detay', edit: 'Düzenle',
      cTitle: 'Sepetim', cEmpty: 'Sepetiniz boş.', subtot: 'Ara Toplam',
      name: 'Ad Soyad (opsiyonel)', note: 'Beden / adres notu (opsiyonel)',
      ibanT: 'Havale / EFT IBAN', copy: 'Kopyala', owner: 'Hesap Sahibi',
      ibanN: 'Açıklamaya ad-soyad ve ürün adını yazın.',
      sum: 'Sipariş Özetini Kopyala', wa: 'WhatsApp ile Sipariş Oluştur', shopier: 'Shopier Mağazasına Git',
      copied: 'Kopyalandı.', added: 'Sepete eklendi.', updated: 'Güncellendi.',
      hi: 'Merhaba VINTORA, sipariş oluşturmak istiyorum:', cust: 'Müşteri', tot: 'Toplam', nLabel: 'Not'
    },
    en: {
      ann: 'Free Shipping Options · Secure Shopping',
      cMode: 'Storefront', sMode: 'Seller Mode',
      locked: 'Panel Locked — PIN Required', open: 'Admin Panel (Unlocked)',
      search: 'Search product, category, or piece...',
      fav: 'Favorites', cart: 'Cart', panel: 'Panel', store: 'Store',
      add: '+ Add Product', link: 'Customer Link', lock: 'Lock',
      kicker: 'VINTORA ARCHIVE', h1: 'FROM THE PAST, FOR TODAY.',
      sub: 'JI BORÎ, JI BO ÎRO · Curated pieces, clear stock, fast checkout.',
      cta: 'Explore Collection', all: 'All',
      sort: ['Featured', 'Price: Low to High', 'Price: High to Low', 'Stock: High to Low'],
      item: 'items', empty: 'No products match your filter.', reset: 'Reset Filters',
      noProducts: 'No published products found yet.',
      out: 'Sold Out', stock: 'Stock', addCart: 'Add to Cart', detail: 'Details', edit: 'Edit',
      cTitle: 'My Cart', cEmpty: 'Your cart is empty.', subtot: 'Subtotal',
      name: 'Full Name (optional)', note: 'Size / address note (optional)',
      ibanT: 'Bank Transfer IBAN', copy: 'Copy', owner: 'Account Holder',
      ibanN: 'Include your full name and product name in the note.',
      sum: 'Copy Order Summary', wa: 'Order via WhatsApp', shopier: 'Go to Shopier Store',
      copied: 'Copied.', added: 'Added to cart.', updated: 'Updated.',
      hi: 'Hello VINTORA, I would like to place an order:', cust: 'Customer', tot: 'Total', nLabel: 'Note'
    },
    ku: {
      ann: 'Vebijarkên Şandina Belaş · Kirîna Ewle',
      cMode: 'Vîrîna Kiriyar', sMode: 'Moda Firoşkar',
      locked: 'Panel Girtî ye — PIN Pêwîst e', open: 'Panela Rêveberiyê (Vekirî)',
      search: 'Berhem, beş an parçeyekê bigere...',
      fav: 'Bijare', cart: 'Selik', panel: 'Panel', store: 'Vîrîn',
      add: '+ Berhemê Zêde Bike', link: 'Lînka Kiriyar', lock: 'Kilît Bike',
      kicker: 'VINTORA ARCHIVE', h1: 'JI BORÎ, JI BO ÎRO.',
      sub: 'Parçeyên hilbijartî, stoka zelal, rêvekirina bilez.',
      cta: 'Koleksiyonê Bibîne', all: 'Hemû',
      sort: ['Pêşniyarî', 'Biha: Kêm-Zêde', 'Biha: Zêde-Kêm', 'Stok: Zêde-Kêm'],
      item: 'berhem', empty: 'Tu berhem nehatin dîtin.', reset: 'Parzûnan Betal Bike',
      noProducts: 'Hêj tu berhem nehatine weşandin.',
      out: 'Qediya', stock: 'Stok', addCart: 'Bixe Selikê', detail: 'Hûrgilî', edit: 'Biguherîne',
      cTitle: 'Selika Min', cEmpty: 'Selika te vala ye.', subtot: 'Komê Binî',
      name: 'Nav û Paşnav', note: 'Mezinahî / navnîşan',
      ibanT: 'IBANa Hawaleyê', copy: 'Kopî Bike', owner: 'Xwediyê Hesabî',
      ibanN: 'Nav û berhemê binivîsin.',
      sum: 'Kurteyê Kopî Bike', wa: 'Bi WhatsAppê Siparîşê Bide', shopier: 'Biçe Dikanê Shopier',
      copied: 'Hat kopîkirin.', added: 'Li selikê hat zêdekirin.', updated: 'Hat nûkirin.',
      hi: 'Silav VINTORA, siparîş:', cust: 'Kiriyar', tot: 'Giştî', nLabel: 'Têbînî'
    }
  };

  const qP = new URLSearchParams(location.search);
  const isAdmin = qP.get('admin') === '1';
  const focusId = (qP.get('product') || '').trim();

  let products = [], cart = [], favs = [], cat = 'Tümü', onlyFav = false, qText = '';
  let minP = null, maxP = null, sortBy = 'featured', editId = null, imgsBuf = [], pin = '', lang = 'tr';

  try { pin = sessionStorage.getItem(PIN_KEY) || ''; } catch {}
  try { const l = localStorage.getItem(LANG_KEY); if (I18N[l]) lang = l; } catch {}

  const $ = (id) => document.getElementById(id);
  const t = (k) => (I18N[lang] && I18N[lang][k]) || I18N.tr[k] || k;
  const esc = (s) => String(s || '').replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  const tl = (n) => `${Number(n || 0).toLocaleString('tr-TR')} TL`;
  const priceOf = (p) => (Number(p.salePrice || 0) > 0 && Number(p.salePrice) < Number(p.price || 0) ? Number(p.salePrice) : Number(p.price || 0));
  const imgsOf = (p) => (Array.isArray(p.images) && p.images.length ? p.images.filter(Boolean) : (p.image ? [p.image] : []));
  const canEdit = () => isAdmin && Boolean(pin);
  const extractList = (d) => Array.isArray(d) ? d : (d?.products || d?.items || []);

  function toast(m) {
    const e = $('toast'); if (!e) return;
    e.textContent = m; e.hidden = false;
    clearTimeout(toast._t); toast._t = setTimeout(() => { e.hidden = true; }, 2200);
  }
  function save() {
    try {
      localStorage.setItem(PROD_KEY, JSON.stringify(products));
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
      localStorage.setItem(FAV_KEY, JSON.stringify(favs));
    } catch {}
  }
  function load() {
    try { cart = JSON.parse(localStorage.getItem(CART_KEY) || '[]') || []; } catch { cart = []; }
    try { favs = JSON.parse(localStorage.getItem(FAV_KEY) || '[]') || []; } catch { favs = []; }
  }
  function updateMode() {
    ['openAddProductBtn', 'copyCustomerLinkBtn', 'shareBar', 'exportJsonBtn', 'importJsonLabel', 'lockAdminBtn'].forEach((id) => { if ($(id)) $(id).hidden = !canEdit(); });
    if ($('modeBadge')) $('modeBadge').textContent = canEdit() ? t('open') : isAdmin ? t('locked') : t('cMode');
    if ($('announceMode')) $('announceMode').textContent = canEdit() ? t('sMode') : t('cMode');
    if ($('customerLinkInput')) $('customerLinkInput').value = `${location.origin}/`;
    const sw = $('adminSwitchLink'); if (sw) { sw.textContent = isAdmin ? t('store') : t('panel'); sw.href = isAdmin ? '/' : '/?admin=1'; }
    if ($('ibanHolder')) $('ibanHolder').textContent = `${t('owner')}: ${IBAN_OWNER}`;
    if ($('ibanValue')) $('ibanValue').textContent = IBAN_NO;
  }
  function openPin() {
    if (!$('pinModal')) return false;
    if ($('loginPinInput')) $('loginPinInput').value = '';
    if ($('loginPinStatus')) $('loginPinStatus').textContent = '';
    $('pinModal').hidden = false; return false;
  }
  function lockPanel() {
    pin = ''; try { sessionStorage.removeItem(PIN_KEY); } catch {}
    updateMode(); renderGrid(); toast(t('locked')); if (isAdmin) openPin();
  }
  function applyLang() {
    document.documentElement.lang = lang;
    document.querySelectorAll('.v-lang-btn').forEach((b) => b.classList.toggle('active', b.dataset.lang === lang));
    const set = (sel, val) => { const el = document.querySelector(sel); if (el) el.textContent = val; };
    set('.v-announce span:first-child', t('ann')); set('.v-kicker', t('kicker')); set('.v-hero h1', t('h1')); set('.v-sub', t('sub')); set('.v-hero-cta .v-btn', t('cta'));
    set('#cartDrawer .v-box-top h3', t('cTitle')); set('.v-cart-total span', t('subtot')); set('.v-iban-head span', t('ibanT')); set('.v-iban-card small', t('ibanN'));
    if ($('searchInput')) $('searchInput').placeholder = t('search');
    if ($('copyCustomerLinkBtn')) $('copyCustomerLinkBtn').textContent = t('link');
    if ($('openAddProductBtn')) $('openAddProductBtn').textContent = t('add');
    if ($('lockAdminBtn')) $('lockAdminBtn').textContent = t('lock');
    if ($('openFavBtn')) $('openFavBtn').innerHTML = `${t('fav')} (<span id="favCount">${favs.length}</span>)`;
    if ($('openCartBtn')) $('openCartBtn').innerHTML = `${t('cart')} (<span id="cartCount">${cart.reduce((s, i) => s + i.qty, 0)}</span>)`;
    if ($('buyerNameInput')) $('buyerNameInput').placeholder = t('name'); if ($('buyerNoteInput')) $('buyerNoteInput').placeholder = t('note');
    if ($('copyIbanBtn')) $('copyIbanBtn').textContent = t('copy'); if ($('copyOrderSummaryBtn')) $('copyOrderSummaryBtn').textContent = t('sum');
    if ($('whatsappOrderBtn')) $('whatsappOrderBtn').textContent = t('wa'); if ($('shopierCheckoutLink')) $('shopierCheckoutLink').textContent = t('shopier');
    const sEl = $('sortSelect'); if (sEl) [...sEl.options].forEach((o, i) => { if (t('sort')[i]) o.textContent = t('sort')[i]; });
    updateMode(); renderChips(); renderGrid(); renderCart();
  }
  function filtered() {
    let list = [...products];
    if (focusId) { const m = list.filter((p) => String(p.id || '') === focusId); if (m.length) list = m; }
    if (onlyFav) list = list.filter((p) => favs.includes(p.id));
    if (cat !== 'Tümü' && cat !== 'All') list = list.filter((p) => (p.category || 'Koleksiyon') === cat);
    if (qText.trim()) { const q = qText.toLowerCase(); list = list.filter((p) => `${p.name} ${p.category} ${p.description} ${p.badge || ''}`.toLowerCase().includes(q)); }
    if (minP !== null && !Number.isNaN(minP)) list = list.filter((p) => priceOf(p) >= minP);
    if (maxP !== null && !Number.isNaN(maxP)) list = list.filter((p) => priceOf(p) <= maxP);
    if (sortBy === 'price-asc') list.sort((a, b) => priceOf(a) - priceOf(b));
    if (sortBy === 'price-desc') list.sort((a, b) => priceOf(b) - priceOf(a));
    if (sortBy === 'stock-desc') list.sort((a, b) => Number(b.stock || 0) - Number(a.stock || 0));
    return list;
  }
  function renderChips() {
    const w = $('categoryChips'); if (!w) return;
    const cats = ['Tümü', ...new Set(products.map((p) => p.category || 'Koleksiyon'))];
    w.innerHTML = cats.map((c) => `<button type="button" class="v-chip ${cat === c && !onlyFav ? 'active' : ''}" data-cat="${esc(c)}">${esc(c === 'Tümü' ? t('all') : c)}</button>`).join('');
    w.querySelectorAll('[data-cat]').forEach((b) => b.addEventListener('click', () => { onlyFav = false; cat = b.dataset.cat; renderChips(); renderGrid(); }));
  }
  function renderGrid() {
    const edit = canEdit(), list = filtered(), g = $('productsGrid');
    if ($('prodCount')) $('prodCount').textContent = `${list.length} ${t('item')}`;
    if ($('favCount')) $('favCount').textContent = String(favs.length);
    if (!g) return;
    if (!products.length) { g.innerHTML = `<div class="v-empty-box"><strong>${esc(t('noProducts'))}</strong><a href="/?admin=1" class="v-btn">${esc(t('add'))}</a></div>`; return; }
    if (!list.length) {
      g.innerHTML = `<div class="v-empty-box"><strong>${esc(t('empty'))}</strong><button type="button" class="v-btn-ghost" id="resetFiltersBtn">${esc(t('reset'))}</button></div>`;
      $('resetFiltersBtn')?.addEventListener('click', () => { cat = 'Tümü'; onlyFav = false; qText = ''; minP = maxP = null; sortBy = 'featured'; ['searchInput', 'minPriceInput', 'maxPriceInput'].forEach((id) => { if ($(id)) $(id).value = ''; }); if ($('sortSelect')) $('sortSelect').value = 'featured'; renderChips(); renderGrid(); });
      return;
    }
    g.innerHTML = list.map((p, i) => {
      const imgs = imgsOf(p), st = Number(p.stock ?? 0), out = st <= 0, sale = Number(p.salePrice || 0), pr = Number(p.price || 0), hasSale = sale > 0 && sale < pr, link = `${location.origin}/?product=${encodeURIComponent(p.id)}`;
      return `<article class="v-card" style="animation-delay:${Math.min(i * 45, 360)}ms"><div class="v-media" data-detail="${esc(p.id)}">${imgs[0] ? `<img src="${esc(imgs[0])}" alt="${esc(p.name)}" />` : '<span class="v-ph">VINTORA</span>'}${p.badge ? `<span class="v-badge-tag">${esc(p.badge)}</span>` : ''}<span class="v-badge-stock">${out ? t('out') : `${t('stock')}: ${st}`}</span><button type="button" class="v-fav-btn" data-fav="${esc(p.id)}">${favs.includes(p.id) ? '♥' : '♡'}</button></div><div class="v-body"><span class="v-cat">${esc(p.category || 'Koleksiyon')}${p.size ? ` · ${esc(p.size)}` : ''}</span><h3 class="v-title" data-detail="${esc(p.id)}">${esc(p.name)}</h3><div class="v-price-row"><span class="v-price">${tl(hasSale ? sale : pr)}</span>${hasSale ? `<span class="v-price-old">${tl(pr)}</span>` : ''}</div><p class="v-desc">${esc(p.description || '')}</p><div class="v-card-actions"><button type="button" class="v-btn" data-add="${esc(p.id)}" ${out ? 'disabled' : ''}>${out ? t('out') : t('addCart')}</button><button type="button" class="v-btn-ghost" data-detail="${esc(p.id)}">${t('detail')}</button>${edit ? `<div class="v-admin-row"><button type="button" class="v-btn-ghost v-full" data-edit="${esc(p.id)}">${t('edit')}</button>${i > 0 ? `<button type="button" class="v-btn-ghost" data-up="${esc(p.id)}">↑</button>` : ''}<button type="button" class="v-btn-ghost" data-share="${esc(link)}">Link</button></div>` : ''}</div></div></article>`;
    }).join('');
    g.querySelectorAll('[data-detail]').forEach((e) => e.addEventListener('click', (ev) => { if (!ev.target.closest('[data-fav]')) openDetail(e.dataset.detail); }));
    g.querySelectorAll('[data-fav]').forEach((b) => b.addEventListener('click', (ev) => { ev.stopPropagation(); const id = b.dataset.fav; favs = favs.includes(id) ? favs.filter((x) => x !== id) : [...favs, id]; save(); renderGrid(); }));
    g.querySelectorAll('[data-add]').forEach((b) => b.addEventListener('click', () => addCart(b.dataset.add)));
    g.querySelectorAll('[data-edit]').forEach((b) => b.addEventListener('click', () => openModal(b.dataset.edit)));
    g.querySelectorAll('[data-up]').forEach((b) => b.addEventListener('click', () => moveUp(b.dataset.up)));
    g.querySelectorAll('[data-share]').forEach((b) => b.addEventListener('click', () => copyText(b.dataset.share)));
  }
  function addCart(id) {
    const p = products.find((x) => x.id === id); if (!p) return;
    const max = Number(p.stock ?? 0); if (max <= 0) return toast(t('out'));
    const ex = cart.find((c) => c.id === id), next = (ex ? ex.qty : 0) + 1;
    if (next > max) return toast(`${t('stock')}: ${max}`);
    if (ex) ex.qty = next; else cart.push({ id: p.id, name: p.name, price: priceOf(p), qty: 1, checkoutUrl: p.checkoutUrl || SHOPIER_URL });
    save(); renderCart(); toast(t('added'));
  }
  function renderCart() {
    if ($('cartCount')) $('cartCount').textContent = String(cart.reduce((s, i) => s + i.qty, 0));
    if ($('cartTotal')) $('cartTotal').textContent = tl(cart.reduce((s, i) => s + i.qty * Number(i.price || 0), 0));
    const box = $('cartItems'); if (!box) return;
    if (!cart.length) { box.innerHTML = `<p>${esc(t('cEmpty'))}</p>`; return; }
    box.innerHTML = cart.map((i) => `<div class="v-cart-item"><div><strong>${esc(i.name)}</strong><div>${tl(i.price)}</div></div><div><button type="button" class="v-btn-ghost" data-q="${esc(i.id)}" data-d="-1">-</button><span>${i.qty}</span><button type="button" class="v-btn-ghost" data-q="${esc(i.id)}" data-d="1">+</button></div></div>`).join('');
    box.querySelectorAll('[data-q]').forEach((b) => b.addEventListener('click', () => {
      const id = b.dataset.q, d = Number(b.dataset.d), p = products.find((x) => x.id === id), max = p ? Number(p.stock ?? 0) : Infinity;
      cart = cart.map((i) => (i.id === id ? { ...i, qty: Math.min(max, i.qty + d) } : i)).filter((i) => i.qty > 0);
      save(); renderCart();
    }));
  }
  function summary() {
    const n = ($('buyerNameInput')?.value || '').trim(), note = ($('buyerNoteInput')?.value || '').trim();
    return [t('hi'), n ? `${t('cust')}: ${n}` : '', cart.map((i) => `- ${i.name} x${i.qty} (${tl(i.price * i.qty)})`).join('\n'), `${t('tot')}: ${tl(cart.reduce((s, i) => s + i.qty * Number(i.price || 0), 0))}`, `IBAN: ${IBAN_NO} (${IBAN_OWNER})`, note ? `${t('nLabel')}: ${note}` : ''].filter(Boolean).join('\n');
  }
  function openDetail(id) {
    const p = products.find((x) => x.id === id); if (!p || !$('detailModal')) return;
    const imgs = imgsOf(p), st = Number(p.stock ?? 0), out = st <= 0;
    if ($('detailTitle')) $('detailTitle').textContent = p.name;
    if ($('detailBody')) {
      $('detailBody').innerHTML = `<div><div class="v-gallery-main">${imgs[0] ? `<img id="detailMainImg" src="${esc(imgs[0])}" alt="${esc(p.name)}" />` : '<div class="v-ph">VINTORA</div>'}</div>${imgs.length > 1 ? `<div class="v-gallery-thumbs">${imgs.map((s, i) => `<button type="button" class="${i === 0 ? 'active' : ''}" data-thumb="${esc(s)}"><img src="${esc(s)}" alt="" /></button>`).join('')}</div>` : ''}</div><div class="v-form"><span class="v-cat">${esc(p.category || 'Koleksiyon')}${p.size ? ` · ${esc(p.size)}` : ''}</span><div class="v-price">${tl(priceOf(p))} · ${out ? t('out') : `${t('stock')}: ${st}`}</div><p class="v-desc" style="-webkit-line-clamp:unset">${esc(p.description || '')}</p><button type="button" class="v-btn" id="detailAddBtn" ${out ? 'disabled' : ''}>${out ? t('out') : t('addCart')}</button><a class="v-btn-ghost v-center" href="${esc(p.checkoutUrl || SHOPIER_URL)}" target="_blank" rel="noopener">Shopier</a><button type="button" class="v-btn-ghost" id="detailShareBtn">${t('link')}</button></div>`;
      $('detailBody').querySelectorAll('[data-thumb]').forEach((b) => b.addEventListener('click', () => { if ($('detailMainImg')) $('detailMainImg').src = b.dataset.thumb; $('detailBody').querySelectorAll('[data-thumb]').forEach((x) => x.classList.remove('active')); b.classList.add('active'); }));
      $('detailAddBtn')?.addEventListener('click', () => { addCart(p.id); $('detailModal').hidden = true; });
      $('detailShareBtn')?.addEventListener('click', () => copyText(`${location.origin}/?product=${encodeURIComponent(p.id)}`));
    }
    $('detailModal').hidden = false;
  }
  async function copyText(v) { try { await navigator.clipboard.writeText(v); } catch {} toast(t('copied')); }
  function compress(f) { return new Promise((r) => { const fr = new FileReader(); fr.onload = () => { const img = new Image(); img.onload = () => { const s = Math.min(1, 900 / img.width), c = document.createElement('canvas'); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); r(c.toDataURL('image/jpeg', 0.78)); }; img.src = fr.result; }; fr.readAsDataURL(f); }); }
  function renderPrev() { if ($('prodPreviewList')) $('prodPreviewList').innerHTML = imgsBuf.map((s) => `<img src="${esc(s)}" alt="" class="v-prev-thumb" />`).join(''); }
  function openModal(id = null) {
    if (!canEdit()) return openPin();
    const it = id ? products.find((p) => p.id === id) : null; editId = it ? it.id : null; imgsBuf = it ? imgsOf(it) : [];
    if ($('productModalTitle')) $('productModalTitle').textContent = it ? t('edit') : t('add');
    if ($('prodName')) $('prodName').value = it?.name || ''; if ($('prodPrice')) $('prodPrice').value = it?.price ?? ''; if ($('prodSalePrice')) $('prodSalePrice').value = it?.salePrice ?? '';
    if ($('prodStock')) $('prodStock').value = it?.stock ?? 1; if ($('prodBadge')) $('prodBadge').value = it?.badge || ''; if ($('prodCategory')) $('prodCategory').value = it?.category || 'Koleksiyon';
    if ($('prodSize')) $('prodSize').value = it?.size || ''; if ($('prodDesc')) $('prodDesc').value = it?.description || '';
    if ($('prodImageUrl')) $('prodImageUrl').value = imgsBuf.filter((x) => x.startsWith('http')).join('\n');
    if ($('prodCheckout')) $('prodCheckout').value = it?.checkoutUrl || SHOPIER_URL;
    if ($('prodStatus')) $('prodStatus').textContent = ''; if ($('deleteProductBtn')) $('deleteProductBtn').hidden = !it; if ($('moveUpBtn')) $('moveUpBtn').hidden = !it;
    renderPrev(); if ($('productModal')) $('productModal').hidden = false;
  }
  async function sync(silent = false) {
    try {
      const r = await fetch('/api/products', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ pin, products }) });
      const d = await r.json();
      if (!r.ok) { if (r.status === 401) lockPanel(); if (!silent && $('prodStatus')) $('prodStatus').textContent = d.error || 'Hata'; return; }
      if (!silent && $('prodStatus')) $('prodStatus').textContent = d.persisted ? 'GitHub üzerinden yayınlandı.' : 'Bu cihazda kaydedildi.';
    } catch { if (!silent && $('prodStatus')) $('prodStatus').textContent = 'Bu cihazda kaydedildi.'; }
  }
  async function moveUp(id) {
    if (!canEdit()) return openPin();
    const i = products.findIndex((p) => p.id === id); if (i <= 0) return;
    const c = [...products]; [c[i - 1], c[i]] = [c[i], c[i - 1]]; products = c; save(); renderGrid(); await sync(true); toast(t('updated'));
  }
  function bind() {
    $('searchInput')?.addEventListener('input', (e) => { qText = e.target.value; renderGrid(); });
    $('minPriceInput')?.addEventListener('input', (e) => { minP = e.target.value === '' ? null : Number(e.target.value); renderGrid(); });
    $('maxPriceInput')?.addEventListener('input', (e) => { maxP = e.target.value === '' ? null : Number(e.target.value); renderGrid(); });
    $('sortSelect')?.addEventListener('change', (e) => { sortBy = e.target.value; renderGrid(); });
    $('openFavBtn')?.addEventListener('click', () => { onlyFav = !onlyFav; renderGrid(); });
    $('openCartBtn')?.addEventListener('click', () => { if ($('cartDrawer')) $('cartDrawer').hidden = false; });
    $('closeCartBtn')?.addEventListener('click', () => { if ($('cartDrawer')) $('cartDrawer').hidden = true; });
    $('closeDetailBtn')?.addEventListener('click', () => { if ($('detailModal')) $('detailModal').hidden = true; });
    $('openAddProductBtn')?.addEventListener('click', () => openModal(null)); $('lockAdminBtn')?.addEventListener('click', lockPanel);
    $('exportJsonBtn')?.addEventListener('click', () => { const u = URL.createObjectURL(new Blob([JSON.stringify(products, null, 2)], { type: 'application/json' })), a = document.createElement('a'); a.href = u; a.download = 'vintora-products.json'; a.click(); URL.revokeObjectURL(u); });
    $('closeProductModalBtn')?.addEventListener('click', () => { if ($('productModal')) $('productModal').hidden = true; });
    $('closePinModalBtn')?.addEventListener('click', () => { if ($('pinModal')) $('pinModal').hidden = true; });
    $('copyCustomerLinkBtn')?.addEventListener('click', () => copyText(`${location.origin}/`));
    $('copyCustomerLinkInlineBtn')?.addEventListener('click', () => copyText($('customerLinkInput')?.value || `${location.origin}/`));
    $('copyIbanBtn')?.addEventListener('click', () => copyText(`${IBAN_OWNER} - ${IBAN_NO}`));
    $('copyOrderSummaryBtn')?.addEventListener('click', () => (cart.length ? copyText(summary()) : toast(t('cEmpty'))));
    document.querySelectorAll('.v-lang-btn').forEach((b) => b.addEventListener('click', () => { if (I18N[b.dataset.lang]) { lang = b.dataset.lang; try { localStorage.setItem(LANG_KEY, lang); } catch {} applyLang(); } }));
    $('importJsonInput')?.addEventListener('change', async (e) => { if (!canEdit()) return openPin(); const f = e.target.files?.[0]; if (!f) return; try { const l = extractList(JSON.parse(await f.text())); if (!l.length) return; products = l; save(); applyLang(); await sync(true); } catch {} e.target.value = ''; });
    if (isAdmin && !pin) openPin();
    $('pinForm')?.addEventListener('submit', async (e) => {
      e.preventDefault(); const v = ($('loginPinInput')?.value || '').trim(); if (!v) return;
      try {
        const r = await fetch('/api/products', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'verify', pin: v }) });
        if (!r.ok) { if ($('loginPinStatus')) $('loginPinStatus').textContent = 'PIN hatalı.'; return; }
        pin = v; try { sessionStorage.setItem(PIN_KEY, pin); } catch {} if ($('pinModal')) $('pinModal').hidden = true; updateMode(); renderGrid(); toast(t('open'));
      } catch { if ($('loginPinStatus')) $('loginPinStatus').textContent = 'Bağlantı hatası.'; }
    });
    $('whatsappOrderBtn')?.addEventListener('click', async () => {
      if (!cart.length) return toast(t('cEmpty'));
      window.open(`https://wa.me/${WA_PHONE}?text=${encodeURIComponent(summary())}`, '_blank', 'noopener');
      products = products.map((p) => { const o = cart.find((c) => c.id === p.id); return o ? { ...p, stock: Math.max(0, Number(p.stock ?? 0) - Number(o.qty || 0)) } : p; });
      cart = []; save(); renderGrid(); renderCart(); if (pin) await sync(true);
    });
    $('prodFile')?.addEventListener('change', async (e) => { const fs = [...(e.target.files || [])]; if (!fs.length) return; imgsBuf = [...imgsBuf, ...await Promise.all(fs.map(compress))]; renderPrev(); });
    $('moveUpBtn')?.addEventListener('click', async () => { if (editId) { await moveUp(editId); if ($('productModal')) $('productModal').hidden = true; } });
    $('productForm')?.addEventListener('submit', async (e) => {
      e.preventDefault(); if (!canEdit()) return openPin();
      const urls = ($('prodImageUrl')?.value || '').split(/[\n,]+/).map((s) => s.trim()).filter(Boolean), merged = [...new Set([...urls, ...imgsBuf])], sv = $('prodSalePrice')?.value === '' ? null : Number($('prodSalePrice').value);
      const item = { id: editId || `p-${Date.now()}`, name: ($('prodName')?.value || '').trim(), price: Number($('prodPrice')?.value || 0), salePrice: sv > 0 ? sv : null, stock: Math.max(0, Number($('prodStock')?.value || 0)), badge: ($('prodBadge')?.value || '').trim(), category: ($('prodCategory')?.value || '').trim() || 'Koleksiyon', size: ($('prodSize')?.value || '').trim(), description: ($('prodDesc')?.value || '').trim(), image: merged[0] || '', images: merged, checkoutUrl: ($('prodCheckout')?.value || '').trim() || SHOPIER_URL };
      products = editId ? products.map((p) => (p.id === editId ? item : p)) : [item, ...products];
      save(); applyLang(); await sync(false); if ($('productModal')) $('productModal').hidden = true;
    });
    $('deleteProductBtn')?.addEventListener('click', async () => {
      if (!canEdit() || !editId) return;
      products = products.filter((p) => p.id !== editId);
      save(); applyLang(); await sync(false); if ($('productModal')) $('productModal').hidden = true;
    });
    window.addEventListener('scroll', () => { const b = $('scrollBar'); if (!b) return; const m = document.documentElement.scrollHeight - innerHeight; b.style.width = `${m > 0 ? Math.min(100, (scrollY / m) * 100) : 0}%`; }, { passive: true });
  }

  (async function init() {
    load(); updateMode(); bind();
    for (const u of ['/api/products', '/products-data.json']) {
      try { const r = await fetch(u, { cache: 'no-store' }); if (!r.ok) continue; const l = extractList(await r.json()); if (l.length) { products = l; break; } } catch {}
    }
    if (!products.length) { try { products = extractList(JSON.parse(localStorage.getItem(PROD_KEY) || 'null')); } catch { products = []; } }
    save(); applyLang();
  })();
})();
