const KEY = 'vintora_products_v1';
let products = [];
let editingId = null;
let imageData = '';

const params = new URLSearchParams(window.location.search);
const isAdmin = params.get('admin') === '1';
const focusProductId = params.get('product') || '';

function esc(s) {
  return String(s || '').replace(/[&<>"']/g, (m) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[m]));
}

function setupModeUI() {
  const addBtn = document.getElementById('openAddProductBtn');
  const copyTopBtn = document.getElementById('copyCustomerLinkBtn');
  const shareBar = document.getElementById('shareBar');
  const switchLink = document.getElementById('adminSwitchLink');
  const badge = document.getElementById('modeBadge');
  const hint = document.getElementById('modeHint');
  const linkInput = document.getElementById('customerLinkInput');

  const customerUrl = `${window.location.origin}/`;
  if (linkInput) linkInput.value = customerUrl;

  if (isAdmin) {
    if (addBtn) addBtn.hidden = false;
    if (copyTopBtn) copyTopBtn.hidden = false;
    if (shareBar) shareBar.hidden = false;
    if (switchLink) {
      switchLink.textContent = 'Müşteri Vitrini';
      switchLink.href = '/';
    }
    if (badge) badge.textContent = 'Yönetici Paneli';
    if (hint) hint.textContent = 'Ürün ekleyebilir, düzenleyebilir ve müşterilere paylaşım linki üretebilirsin.';
  } else {
    if (addBtn) addBtn.hidden = true;
    if (copyTopBtn) copyTopBtn.hidden = true;
    if (shareBar) shareBar.hidden = true;
    if (switchLink) {
      switchLink.textContent = 'Panel';
      switchLink.href = '/?admin=1';
    }
    if (badge) badge.textContent = 'Müşteri Vitrini';
    if (hint) hint.textContent = 'Seçili parçaları inceleyebilir ve doğrudan satın alabilirsin.';
  }
}

async function copyText(text, label = 'Müşteri linki kopyalandı.') {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const tmp = document.createElement('textarea');
    tmp.value = text;
    document.body.appendChild(tmp);
    tmp.select();
    document.execCommand('copy');
    tmp.remove();
  }
  const status = document.getElementById('prodStatus');
  if (status) status.textContent = label;
  const topBtn = document.getElementById('copyCustomerLinkBtn');
  if (topBtn && isAdmin) {
    const old = topBtn.textContent;
    topBtn.textContent = 'Kopyalandı ✓';
    setTimeout(() => { topBtn.textContent = old; }, 1600);
  }
}

function observeCards() {
  const cards = document.querySelectorAll('.v-card');
  if (!('IntersectionObserver' in window)) {
    cards.forEach((c) => c.classList.add('is-visible'));
    return;
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry, idx) => {
      if (entry.isIntersecting) {
        setTimeout(() => entry.target.classList.add('is-visible'), idx * 55);
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08 });
  cards.forEach((c) => io.observe(c));
}

function render() {
  const grid = document.getElementById('productsGrid');
  const count = document.getElementById('prodCount');
  const list = focusProductId ? products.filter((p) => p.id === focusProductId) : products;

  if (count) count.textContent = `${list.length} ürün`;
  if (!grid) return;

  if (!list.length) {
    grid.innerHTML = isAdmin
      ? '<p>Henüz ürün yok. "+ Ürün Ekle" ile ekleyebilirsin.</p>'
      : '<p>Şu an görüntülenecek ürün bulunmuyor.</p>';
    return;
  }

  grid.innerHTML = list.map((p) => {
    const productLink = `${window.location.origin}/?product=${encodeURIComponent(p.id)}`;
    return `
      <article class="v-card">
        <div class="v-media">
          ${p.image ? `<img src="${esc(p.image)}" alt="${esc(p.name)}" />` : '<span class="v-ph">VINTORA</span>'}
        </div>
        <div class="v-body">
          <small>${esc(p.category || 'Koleksiyon')}</small>
          <strong>${esc(p.name)}</strong>
          <div class="v-price">${Number(p.price || 0).toLocaleString('tr-TR')} TL · Stok: ${p.stock ?? 0}</div>
          <p class="v-desc">${esc(p.description || '')}</p>
          <div class="v-card-actions ${isAdmin ? '' : 'single-col'}">
            <a class="v-buy" href="${esc(p.checkoutUrl || 'https://www.shopier.com/vintoraa')}" target="_blank" rel="noopener">Satın Al</a>
            ${isAdmin ? `
              <button class="v-edit" type="button" data-edit="${esc(p.id)}">Düzenle</button>
              <button class="v-share-item" type="button" data-share="${esc(productLink)}">Link</button>
            ` : ''}
          </div>
        </div>
      </article>
    `;
  }).join('');

  grid.querySelectorAll('[data-edit]').forEach((btn) => {
    btn.addEventListener('click', () => openModal(btn.getAttribute('data-edit')));
  });
  grid.querySelectorAll('[data-share]').forEach((btn) => {
    btn.addEventListener('click', () => copyText(btn.getAttribute('data-share'), 'Ürün müşteri linki kopyalandı.'));
  });

  observeCards();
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
  const modal = document.getElementById('productModal');
  const del = document.getElementById('deleteProductBtn');
  const prev = document.getElementById('prodPreview');
  document.getElementById('prodStatus').textContent = '';
  document.getElementById('prodFile').value = '';

  const item = id ? products.find((p) => p.id === id) : null;
  if (item) {
    editingId = item.id;
    imageData = item.image || '';
    document.getElementById('productModalTitle').textContent = 'Ürünü Düzenle';
    document.getElementById('prodName').value = item.name || '';
    document.getElementById('prodPrice').value = item.price ?? 0;
    document.getElementById('prodStock').value = item.stock ?? 1;
    document.getElementById('prodCategory').value = item.category || 'Koleksiyon';
    document.getElementById('prodDesc').value = item.description || '';
    document.getElementById('prodImageUrl').value = item.image?.startsWith('http') ? item.image : '';
    document.getElementById('prodCheckout').value = item.checkoutUrl || 'https://www.shopier.com/vintoraa';
    del.hidden = false;
  } else {
    editingId = null;
    imageData = '';
    document.getElementById('productModalTitle').textContent = 'Yeni Ürün Ekle';
    document.getElementById('productForm').reset();
    document.getElementById('prodStock').value = 1;
    document.getElementById('prodCategory').value = 'Koleksiyon';
    document.getElementById('prodCheckout').value = 'https://www.shopier.com/vintoraa';
    document.getElementById('prodPin').value = '2026';
    del.hidden = true;
  }

  if (imageData) { prev.src = imageData; prev.hidden = false; } else { prev.hidden = true; }
  modal.hidden = false;
}

function closeModal() {
  document.getElementById('productModal').hidden = true;
}

function saveLocal() {
  try { localStorage.setItem(KEY, JSON.stringify(products)); } catch {}
}

function setupLogoFallback() {
  const img = document.getElementById('brandLogoImg');
  const svg = document.getElementById('brandLogoFallback');
  if (!img || !svg) return;
  svg.style.display = 'none';
  img.addEventListener('error', () => {
    img.style.display = 'none';
    svg.style.display = 'inline-flex';
  });
}

function setupScrollBar() {
  const bar = document.getElementById('scrollBar');
  if (!bar) return;
  window.addEventListener('scroll', () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const pct = max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0;
    bar.style.width = `${pct}%`;
  }, { passive: true });
}

async function init() {
  setupModeUI();
  setupLogoFallback();
  setupScrollBar();

  try {
    const local = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (Array.isArray(local) && local.length) {
      products = local;
      render();
      return;
    }
  } catch {}

  try {
    const res = await fetch('/api/products');
    const data = await res.json();
    products = Array.isArray(data?.products) ? data.products : [];
    saveLocal();
  } catch {
    products = [];
  }
  render();
}

document.getElementById('openAddProductBtn')?.addEventListener('click', () => openModal(null));
document.getElementById('closeProductModalBtn')?.addEventListener('click', closeModal);
document.getElementById('copyCustomerLinkBtn')?.addEventListener('click', () => copyText(`${window.location.origin}/`));
document.getElementById('copyCustomerLinkInlineBtn')?.addEventListener('click', () => {
  const val = document.getElementById('customerLinkInput')?.value || `${window.location.origin}/`;
  copyText(val);
});

document.getElementById('prodFile')?.addEventListener('change', async (e) => {
  const f = e.target.files?.[0];
  if (!f) return;
  imageData = await compress(f);
  const prev = document.getElementById('prodPreview');
  prev.src = imageData;
  prev.hidden = false;
});

document.getElementById('productForm')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!isAdmin) return;
  const urlVal = document.getElementById('prodImageUrl').value.trim();
  const item = {
    id: editingId || `p-${Date.now()}`,
    name: document.getElementById('prodName').value.trim(),
    price: Number(document.getElementById('prodPrice').value || 0),
    currency: 'TRY',
    stock: Number(document.getElementById('prodStock').value || 0),
    category: document.getElementById('prodCategory').value.trim() || 'Koleksiyon',
    description: document.getElementById('prodDesc').value.trim(),
    image: imageData || urlVal || '',
    checkoutUrl: document.getElementById('prodCheckout').value.trim() || 'https://www.shopier.com/vintoraa'
  };
  products = editingId ? products.map((p) => (p.id === editingId ? item : p)) : [item, ...products];
  saveLocal();
  render();
  closeModal();
});

document.getElementById('deleteProductBtn')?.addEventListener('click', () => {
  if (!isAdmin || !editingId) return;
  products = products.filter((p) => p.id !== editingId);
  saveLocal();
  render();
  closeModal();
});

init();
