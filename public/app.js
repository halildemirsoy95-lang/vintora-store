const STORAGE_KEY = 'vintora_products_v1';

const state = {
  products: [],
  editingId: null,
  imageData: ''
};

function compressImageToDataUrl(file, maxWidth = 900, quality = 0.78) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = reject;
      img.src = reader.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function saveLocal() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.products));
}

function loadLocal() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = JSON.parse(raw || 'null');
    return Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

async function syncToServer(pin) {
  const statusEl = document.getElementById('prodStatus');
  try {
    const res = await fetch('/api/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pin, products: state.products })
    });
    const data = await res.json();
    if (data.persisted) {
      statusEl.textContent = 'Kaydedildi ve GitHub üzerinden herkese yayınlandı.';
    } else {
      statusEl.textContent = 'Bu cihazda kaydedildi (kalıcı yayın için GitHub env ayarı opsiyonel).';
    }
  } catch {
    statusEl.textContent = 'Bu cihazda kaydedildi.';
  }
}

function openProductModal(product = null) {
  const modal = document.getElementById('productModal');
  const title = document.getElementById('productModalTitle');
  const delBtn = document.getElementById('deleteProductBtn');
  const preview = document.getElementById('prodPreview');
  const statusEl = document.getElementById('prodStatus');

  statusEl.textContent = '';
  document.getElementById('prodFile').value = '';

  if (product) {
    state.editingId = product.id;
    state.imageData = product.image || '';
    title.textContent = 'Ürünü Düzenle';
    document.getElementById('prodId').value = product.id;
    document.getElementById('prodName').value = product.name || '';
    document.getElementById('prodPrice').value = product.price ?? 0;
    document.getElementById('prodStock').value = product.stock ?? 1;
    document.getElementById('prodCategory').value = product.category || 'Koleksiyon';
    document.getElementById('prodDesc').value = product.description || '';
    document.getElementById('prodImageUrl').value = product.image?.startsWith('http') ? product.image : '';
    document.getElementById('prodCheckout').value = product.checkoutUrl || 'https://www.shopier.com/vintoraa';
    delBtn.hidden = false;
  } else {
    state.editingId = null;
    state.imageData = '';
    title.textContent = 'Yeni Ürün Ekle';
    document.getElementById('productForm').reset();
    document.getElementById('prodStock').value = 1;
    document.getElementById('prodCategory').value = 'Koleksiyon';
    document.getElementById('prodCheckout').value = 'https://www.shopier.com/vintoraa';
    document.getElementById('prodPin').value = '2026';
    delBtn.hidden = true;
  }

  if (state.imageData) {
    preview.src = state.imageData;
    preview.hidden = false;
  } else {
    preview.hidden = true;
  }

  modal.hidden = false;
}

function closeProductModal() {
  document.getElementById('productModal').hidden = true;
}

async function initProducts() {
  const local = loadLocal();
  if (local && local.length) {
    state.products = local;
  } else {
    const res = await fetch('/api/products');
    const data = await res.json();
    state.products = Array.isArray(data.products) ? data.products : [];
    saveLocal();
  }

  if (typeof window.renderVintoraProducts === 'function') {
    window.renderVintoraProducts(state.products);
  }
}

document.getElementById('openAddProductBtn')?.addEventListener('click', () => openProductModal(null));
document.getElementById('closeProductModalBtn')?.addEventListener('click', closeProductModal);

document.getElementById('prodFile')?.addEventListener('change', async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  state.imageData = await compressImageToDataUrl(file);
  const preview = document.getElementById('prodPreview');
  preview.src = state.imageData;
  preview.hidden = false;
});

document.getElementById('productForm')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const urlVal = document.getElementById('prodImageUrl').value.trim();
  const finalImage = state.imageData || urlVal || '';

  const item = {
    id: state.editingId || `prod-${Date.now()}`,
    name: document.getElementById('prodName').value.trim(),
    price: Number(document.getElementById('prodPrice').value || 0),
    currency: 'TRY',
    stock: Number(document.getElementById('prodStock').value || 0),
    category: document.getElementById('prodCategory').value.trim() || 'Koleksiyon',
    description: document.getElementById('prodDesc').value.trim(),
    image: finalImage,
    checkoutUrl: document.getElementById('prodCheckout').value.trim() || 'https://www.shopier.com/vintoraa'
  };

  if (state.editingId) {
    state.products = state.products.map((p) => (p.id === state.editingId ? item : p));
  } else {
    state.products = [item, ...state.products];
  }

  saveLocal();
  if (typeof window.renderVintoraProducts === 'function') {
    window.renderVintoraProducts(state.products);
  }

  const pin = document.getElementById('prodPin').value;
  await syncToServer(pin);
  closeProductModal();
});

document.getElementById('deleteProductBtn')?.addEventListener('click', async () => {
  if (!state.editingId) return;
  state.products = state.products.filter((p) => p.id !== state.editingId);
  saveLocal();
  if (typeof window.renderVintoraProducts === 'function') {
    window.renderVintoraProducts(state.products);
  }
  const pin = document.getElementById('prodPin').value;
  await syncToServer(pin);
  closeProductModal();
});

window.openEditProductModal = (id) => {
  const found = state.products.find((p) => p.id === id);
  if (found) openProductModal(found);
};

initProducts();
