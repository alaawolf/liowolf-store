// ===== LIOWOLF STORE CONFIG =====
const SB_URL   = 'https://txiyfvfvkmbyqxdhjwqk.supabase.co';
const SB_ANON  = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InR4aXlmdmZ2a21ieXF4ZGhqd3FrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MzQ1MzIzNTUsImV4cCI6MjA1MDEwODM1NX0.U7MzUCuHkJLXipxT5NXEhRNSQBt5cwnWY7KTFDIxxzc';
const HEADERS  = { 'apikey': SB_ANON, 'Authorization': 'Bearer ' + SB_ANON };

// ===== STATE =====
let allProducts = []; // { unit, colors: [{color, sizes:{s,m,l,...}}] }
let cart        = [];
let customOrder = null; // for fabric configurator

// ===== FETCH =====
async function loadProducts() {
  const res = await fetch(
    `${SB_URL}/rest/v1/inventory?select=unit,color,qty_s,qty_m,qty_l,qty_xl,qty_xxl,qty_3xl,qty_4xl,price&order=unit.asc&limit=2000`,
    { headers: HEADERS }
  );
  const rows = await res.json();
  // group by unit
  const map = {};
  for (const r of rows) {
    if (!map[r.unit]) map[r.unit] = { unit: r.unit, colors: [] };
    const totalQty = (r.qty_s||0)+(r.qty_m||0)+(r.qty_l||0)+(r.qty_xl||0)+(r.qty_xxl||0)+(r.qty_3xl||0)+(r.qty_4xl||0);
    if (totalQty > 0) {
      map[r.unit].colors.push({
        color: r.color,
        hex:   getColorHex(r.color),
        price: r.price || 0,
        sizes: { s:r.qty_s||0, m:r.qty_m||0, l:r.qty_l||0, xl:r.qty_xl||0, xxl:r.qty_xxl||0, '3xl':r.qty_3xl||0, '4xl':r.qty_4xl||0 }
      });
    }
  }
  allProducts = Object.values(map).filter(p => p.colors.length > 0);
  return allProducts;
}

// ===== CART =====
function cartAdd(item) {
  const key = item.unit + '|' + item.color + '|' + item.size;
  const ex  = cart.find(c => c.key === key);
  if (ex) { ex.qty += item.qty; }
  else     { cart.push({ ...item, key }); }
  cartSave();
  updateCartBadge();
}
function cartRemove(key) { cart = cart.filter(c => c.key !== key); cartSave(); updateCartBadge(); }
function cartSave()  { localStorage.setItem('lw_cart', JSON.stringify(cart)); }
function cartLoad()  { try { cart = JSON.parse(localStorage.getItem('lw_cart') || '[]'); } catch(e) { cart = []; } }
function cartTotal() { return cart.reduce((s, c) => s + (c.price * c.qty), 0); }
function updateCartBadge() {
  const total = cart.reduce((s,c) => s + c.qty, 0);
  document.querySelectorAll('.cart-badge').forEach(el => {
    el.textContent = total;
    el.style.display = total > 0 ? 'flex' : 'none';
  });
}

// ===== SUBMIT ORDER =====
async function submitOrder(orderData) {
  const res = await fetch(`${SB_URL}/rest/v1/store_orders`, {
    method:  'POST',
    headers: { ...HEADERS, 'Content-Type': 'application/json', 'Prefer': 'return=representation' },
    body:    JSON.stringify(orderData)
  });
  return res.ok;
}

// ===== UTILS =====
function fmt(n) { return Number(n || 0).toLocaleString('ar-IQ') + ' د.ع'; }
function esc(s) { const d = document.createElement('div'); d.textContent = s; return d.innerHTML; }
