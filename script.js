const TAX_RATE = 0.10;
const ROUNDING_UNIT = 100;

const state = {};
document.querySelectorAll('.menu-card').forEach(card => {
  const levelSelect = card.querySelector('.level-select');
  const id = card.dataset.id;
  state[id] = {
    qty: 0,
    basePrice: Number(card.dataset.price || 0),
    name: card.dataset.name,
    level: levelSelect ? levelSelect.value : null,
    levelSelect
  };
});

const rupiah = n => 'Rp' + Math.max(0, Math.round(n)).toLocaleString('id-ID');
const parseMoney = value => Number(String(value).replace(/\D/g, '')) || 0;

function itemPrice(item) {
  if (item.id === 'mie-hompimpa' || item.id === 'mie-gacoan') {
    return item.level === '6' ? 10900 : 10000;
  }
  return item.basePrice;
}

function update() {
  let subtotal = 0, itemCount = 0;
  const cart = document.getElementById('cart');
  cart.innerHTML = '';

  Object.entries(state).forEach(([id, item]) => {
    if (!item.qty) return;
    item.id = id;
    const price = itemPrice(item);
    subtotal += price * item.qty;
    itemCount += item.qty;

    const levelText = item.level !== null
      ? ` · Lv ${item.level === '6' ? '6–8' : id === 'mie-gacoan' ? '0–4' : '1–4'}`
      : '';

    const row = document.createElement('div');
    row.className = 'cart-item';
    row.innerHTML = `
      <div>
        <div class="cart-name">${item.name}${levelText} × ${item.qty}</div>
        <div class="cart-meta">${rupiah(price)} / item</div>
        <button class="cart-remove" data-remove="${id}">Hapus</button>
      </div>
      <div class="cart-price">${rupiah(price * item.qty)}</div>`;
    cart.appendChild(row);
  });

  if (!itemCount) {
    cart.className = 'cart empty';
    cart.innerHTML = '<div class="empty-icon">🛒</div><p>Belum ada pesanan</p><small>Tekan tombol + pada menu.</small>';
  } else cart.className = 'cart';

  const tax = Math.round(subtotal * TAX_RATE);
  const beforeRounding = subtotal + tax;
  const grandTotal = Math.floor(beforeRounding / ROUNDING_UNIT) * ROUNDING_UNIT;
  const rounding = grandTotal - beforeRounding;

  document.getElementById('subtotal').textContent = rupiah(subtotal);
  document.getElementById('tax').textContent = rupiah(tax);
  document.getElementById('grandTotal').textContent = rupiah(grandTotal);
  document.getElementById('rounding').textContent = (rounding < 0 ? '−' : '') + rupiah(Math.abs(rounding));
  document.getElementById('itemCount').textContent = `${itemCount} item`;

  const cash = parseMoney(document.getElementById('cash').value);
  document.getElementById('change').textContent = rupiah(Math.max(0, cash - grandTotal));

  document.querySelectorAll('.menu-card').forEach(card => {
    const item = state[card.dataset.id];
    card.classList.toggle('active', item.qty > 0);
    card.querySelector('.qty b').textContent = item.qty;
  });
}

document.querySelectorAll('.menu-card').forEach(card => {
  const id = card.dataset.id;
  const select = card.querySelector('.level-select');

  if (select) {
    select.addEventListener('change', () => {
      state[id].level = select.value;
      update();
    });
  }

  card.querySelector('.plus').addEventListener('click', () => {
    state[id].qty++;
    update();
  });

  card.querySelector('.minus').addEventListener('click', () => {
    state[id].qty = Math.max(0, state[id].qty - 1);
    update();
  });
});

document.getElementById('cart').addEventListener('click', e => {
  const id = e.target.dataset.remove;
  if (id) {
    state[id].qty = 0;
    update();
  }
});

document.getElementById('cash').addEventListener('input', e => {
  const raw = parseMoney(e.target.value);
  e.target.value = raw ? raw.toLocaleString('id-ID') : '';
  update();
});

document.getElementById('resetBtn').addEventListener('click', () => {
  Object.values(state).forEach(i => {
    i.qty = 0;
    if (i.levelSelect) i.levelSelect.selectedIndex = 0;
    i.level = i.levelSelect ? i.levelSelect.value : null;
  });
  document.getElementById('cash').value = '';
  update();
});

document.getElementById('copyBtn').addEventListener('click', async () => {
  const lines = ['🍜 GACOAN BILL', ''];
  Object.entries(state).forEach(([id, item]) => {
    if (!item.qty) return;
    const price = itemPrice({...item, id});
    const levelText = item.level !== null ? ` Lv.${item.level === '6' ? '6–8' : id === 'mie-gacoan' ? '0–4' : '1–4'}` : '';
    lines.push(`${item.name}${levelText} × ${item.qty} = ${rupiah(price * item.qty)}`);
  });
  const subtotal = Object.entries(state).reduce((s, [id, i]) => s + itemPrice({...i, id}) * i.qty, 0);
  const tax = Math.round(subtotal * TAX_RATE);
  const total = Math.floor((subtotal + tax) / ROUNDING_UNIT) * ROUNDING_UNIT;
  lines.push('', `Subtotal: ${rupiah(subtotal)}`, `PB1 10%: ${rupiah(tax)}`, `TOTAL: ${rupiah(total)}`);
  try { await navigator.clipboard.writeText(lines.join('\n')); } catch {}
  const btn = document.getElementById('copyBtn');
  btn.textContent = '✓ Tersalin';
  setTimeout(() => btn.textContent = 'Salin Ringkasan', 1200);
});

update();
