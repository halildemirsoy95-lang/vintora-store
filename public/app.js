const WHATSAPP_PHONE = '905000000000'; // Kendi WhatsApp numaranı 905... formatında yaz
const AUTH_KEY = 'vintora_admin_auth_v1';
const DEFAULT_PIN = '2026';

let adminUnlocked = sessionStorage.getItem(AUTH_KEY) === '1';

function getServerPin() {
  const inputPin = document.getElementById('prodPin')?.value?.trim();
  return inputPin || DEFAULT_PIN;
}

function updateAdminAccessUI() {
  const canEdit = isAdmin && adminUnlocked;
  document.getElementById('openAddProductBtn').hidden = !canEdit;
  document.getElementById('copyCustomerLinkBtn').hidden = !canEdit;
  document.getElementById('shareBar').hidden = !canEdit;
  document.getElementById('modeBadge').textContent = canEdit
    ? 'Yönetici Paneli (Açık)'
    : isAdmin
      ? 'Panel Kilitli — PIN Gerekli'
      : 'Müşteri Vitrini';
}

function requestAdminUnlock() {
  if (!isAdmin) return false;
  if (adminUnlocked) return true;
  document.getElementById('loginPinInput').value = '';
  document.getElementById('loginPinStatus').textContent = '';
  document.getElementById('pinModal').hidden = false;
  return false;
}

document.getElementById('closePinModalBtn')?.addEventListener('click', () => {
  document.getElementById('pinModal').hidden = true;
});

document.getElementById('pinForm')?.addEventListener('submit', (e) => {
  e.preventDefault();
  const entered = document.getElementById('loginPinInput').value.trim();
  const status = document.getElementById('loginPinStatus');
  if (entered === DEFAULT_PIN) {
    adminUnlocked = true;
    sessionStorage.setItem(AUTH_KEY, '1');
    document.getElementById('pinModal').hidden = true;
    updateAdminAccessUI();
    renderGrid();
    toast('Panel kilidi açıldı.');
  } else {
    status.textContent = 'PIN hatalı. Tekrar deneyin.';
  }
});

// WhatsApp sipariş akışı (numara tanımlıysa doğrudan o hatta gider)
document.getElementById('whatsappOrderBtn')?.addEventListener('click', () => {
  if (!cart.length) return toast('Sepet boş.');
  const buyerName = document.getElementById('buyerNameInput')?.value?.trim() || '';
  const buyerNote = document.getElementById('buyerNoteInput')?.value?.trim() || '';
  const lines = cart.map((i) => `- ${i.name} x${i.qty} (${fmtPrice(i.price * i.qty)})`).join('\n');
  const total = fmtPrice(cart.reduce((s, i) => s + i.qty * Number(i.price || 0), 0));
  const rawMsg = [
    'Merhaba VINTORA, sipariş oluşturmak istiyorum:',
    buyerName ? `Müşteri: ${buyerName}` : '',
    lines,
    `Toplam: ${total}`,
    buyerNote ? `Not: ${buyerNote}` : ''
  ].filter(Boolean).join('\n');

  const base = WHATSAPP_PHONE.replace(/\D/g, '')
    ? `https://wa.me/${WHATSAPP_PHONE.replace(/\D/g, '')}`
    : 'https://wa.me/';
  window.open(`${base}?text=${encodeURIComponent(rawMsg)}`, '_blank', 'noopener');
});
