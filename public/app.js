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
  return `${Number(n \vert{}\vert{} 0).toLocaleString('tr-TR')} TL`; }  function toast(msg) { const el = $('toast'); if (!el) return; el.textContent = msg; el.hidden = false; clearTimeout(toast._t); toast._t = setTimeout(() => { el.hidden = true; }, 2200); }  function saveState() { try { localStorage.setItem(PROD_KEY, JSON.stringify(products)); localStorage.setItem(CART_KEY, JSON.stringify(cart)); localStorage.setItem(FAV_KEY, JSON.stringify(favs)); } catch {} }  function loadState() { try { cart = JSON.parse(localStorage.getItem(CART_KEY) \vert{}\vert{} '[]') \vert{}\vert{} []; } catch { cart = []; } try { favs = JSON.parse(localStorage.getItem(FAV_KEY) \vert{}\vert{} '[]') \vert{}\vert{} []; } catch { favs = []; } }  const canEditProducts = () => isAdmin && adminUnlocked;  function updateAdminAccessUI() { const canEdit = canEditProducts(); if ($('openAddProductBtn')) $('openAddProductBtn').hidden = !canEdit; if ($('copyCustomerLinkBtn')) $('copyCustomerLinkBtn').hidden = !canEdit; if ($('shareBar')) $('shareBar').hidden = !canEdit; if ($('modeBadge')) { $('modeBadge').textContent = canEdit ? 'Yönetici Paneli (Açık)' : isAdmin ? 'Panel Kilitli — PIN Gerekli' : 'Müşteri Vitrini'; } if ($('announceMode')) $('announceMode').textContent = canEdit ? 'Satıcı Modu' : 'Müşteri Vitrini'; }  function setupModeUI() { if ($('customerLinkInput')) $('customerLinkInput').value = `${window.location.origin}/`;
  const sw = $('adminSwitchLink');
  if (sw) {
    sw.textContent = isAdmin ? 'Vitrin' : 'Panel';
    sw.href = isAdmin ? '/' : '/?admin=1';
  }
  if ($('ibanHolder')) $('ibanHolder').textContent = `Hesap Sahibi: ${IBAN_HOLDER}`; if ($('ibanValue')) $('ibanValue').textContent = IBAN_NUMBER; updateAdminAccessUI(); }  function openPinModal() { if (!$('pinModal')) return false; if ($('loginPinInput')) $('loginPinInput').value = ''; if ($('loginPinStatus')) $('loginPinStatus').textContent = ''; $('pinModal').hidden = false; return false; }  function getFilteredProducts() { let list = [...products]; if (focusProductId) list = list.filter((p) => p.id === focusProductId); if (onlyFavs) list = list.filter((p) => favs.includes(p.id)); if (activeCategory !== 'Tümü') list = list.filter((p) => (p.category \vert{}\vert{} 'Koleksiyon') === activeCategory); if (searchQuery.trim()) { const q = searchQuery.toLowerCase(); list = list.filter((p) => `${p.name} ${p.category}${p.description}`.toLowerCase().includes(q));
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
  if ($('prodCount')) $('prodCount').textContent = `${list.length} ürün`; if ($('favCount')) $('favCount').textContent = String(favs.length); const grid = $('productsGrid'); if (!grid) return;  if (!list.length) { grid.innerHTML = '<p>Filtreye uygun ürün bulunamadı.</p>'; return; }  grid.innerHTML = list.map((p) => { const isFav = favs.includes(p.id); const link = `${window.location.origin
