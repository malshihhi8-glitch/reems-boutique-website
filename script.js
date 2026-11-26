/* =========================================
   الإعدادات — عدّليها حسب متجرك
   ========================================= */
const WHATSAPP_NUMBER = "96890000000"; // رقم الواتساب بالصيغة الدولية بدون + (مثال: 968xxxxxxxx)
const CURRENCY = "ر.ع";               // العملة

/* =========================================
   المنتجات — أضيفي / احذفي / عدّلي هنا
   category: clothes = ملابس | abaya = عبايات | nails = أظافر | lenses = عدسات
   image: مسار الصورة داخل مجلد images/products
   ========================================= */
const PRODUCTS = [
  { id: 1,  name: "فستان سهرة",        desc: "قماش ناعم وقصة أنيقة",      price: 25,  category: "clothes", image: "images/products/dress1.jpg" },
  { id: 2,  name: "عباية مطرزة",       desc: "تطريز يدوي فاخر",           price: 30,  category: "abaya",   image: "images/products/abaya1.jpg" },
  { id: 3,  name: "بلوزة صيفية",       desc: "قطن خفيف ومريح",            price: 12,  category: "clothes", image: "images/products/blouse1.jpg" },
  { id: 4,  name: "طقم كاجوال",        desc: "مناسب للخروجات اليومية",    price: 18,  category: "clothes", image: "images/products/set1.jpg" },
  { id: 5,  name: "أظافر فرنش",        desc: "24 قطعة + غراء",            price: 4,   category: "nails",   image: "images/products/nails1.jpg" },
  { id: 6,  name: "أظافر لامعة",       desc: "تصميم جليتر بنفسجي",        price: 5,   category: "nails",   image: "images/products/nails2.jpg" },
  { id: 7,  name: "أظافر طويلة",       desc: "شكل كوفين عصري",            price: 5.5, category: "nails",   image: "images/products/nails3.jpg" },
  { id: 8,  name: "عدسات عسلي",        desc: "لون طبيعي — استخدام شهري", price: 7,   category: "lenses",  image: "images/products/lens1.jpg" },
  { id: 9,  name: "عدسات رمادي",       desc: "لون ناعم — استخدام شهري",  price: 7,   category: "lenses",  image: "images/products/lens2.jpg" },
  { id: 10, name: "عدسات أخضر",        desc: "لون جذاب — استخدام سنوي",  price: 9,   category: "lenses",  image: "images/products/lens3.jpg" },
];

const CAT_LABEL = { clothes: "ملابس", abaya: "عبايات", nails: "أظافر", lenses: "عدسات" };
const CAT_ICON  = { clothes: "👗",   abaya: "🧕",   nails: "💅",   lenses: "👁️" };

/* ========================================= */
const $ = (s) => document.querySelector(s);
const fmt = (n) => `${Number(n.toFixed(3))} ${CURRENCY}`;

let filter = "all";
let query = "";
let cart = [];
try { cart = JSON.parse(localStorage.getItem("cart")) || []; } catch (e) { cart = []; }

function imgBox(src, cat, cls) {
  return `<div class="${cls} img-box">
    <img src="${src}" alt="" loading="lazy" onerror="this.remove()">
    <span class="img-box__ph">${CAT_ICON[cat]}</span>
  </div>`;
}

/* ---------- عرض المنتجات ---------- */
function renderProducts() {
  const list = PRODUCTS.filter(p =>
    (filter === "all" || p.category === filter) &&
    (p.name + p.desc).includes(query)
  );
  $("#grid").innerHTML = list.map(p => `
    <article class="card">
      <div style="position:relative">
        ${imgBox(p.image, p.category, "card__img")}
        <span class="card__tag">${CAT_LABEL[p.category]}</span>
      </div>
      <div class="card__body">
        <h3 class="card__name">${p.name}</h3>
        <p class="card__desc">${p.desc}</p>
        <div class="card__row">
          <span class="price">${fmt(p.price)}</span>
          <button class="add-btn" data-add="${p.id}">+ أضيفي للسلة</button>
        </div>
      </div>
    </article>`).join("");
  $("#empty").hidden = list.length > 0;
}

function setFilter(f) {
  filter = f;
  document.querySelectorAll(".tab").forEach(t => t.classList.toggle("active", t.dataset.filter === f));
  renderProducts();
}

/* ---------- السلة ---------- */
function saveCart() {
  try { localStorage.setItem("cart", JSON.stringify(cart)); } catch (e) {}
  renderCart();
}

function addToCart(id) {
  const item = cart.find(i => i.id === id);
  item ? item.qty++ : cart.push({ id, qty: 1 });
  saveCart();
  toast("تمت الإضافة للسلة 💜");
}

function changeQty(id, d) {
  const item = cart.find(i => i.id === id);
  if (!item) return;
  item.qty += d;
  if (item.qty <= 0) cart = cart.filter(i => i.id !== id);
  saveCart();
}

function cartLines() {
  return cart.map(i => ({ ...PRODUCTS.find(p => p.id === i.id), qty: i.qty })).filter(l => l.name);
}

function renderCart() {
  const lines = cartLines();
  const count = lines.reduce((s, l) => s + l.qty, 0);
  const total = lines.reduce((s, l) => s + l.qty * l.price, 0);
  $("#cartCount").textContent = count;
  $("#cartTotal").textContent = fmt(total);
  $("#cartItems").innerHTML = lines.length ? lines.map(l => `
    <div class="ci">
      ${imgBox(l.image, l.category, "ci__img")}
      <div class="ci__info">
        <div class="ci__name">${l.name}</div>
        <div class="ci__price">${fmt(l.price * l.qty)}</div>
        <div class="qty">
          <button data-qty="${l.id}" data-d="1">+</button>
          <span>${l.qty}</span>
          <button data-qty="${l.id}" data-d="-1">−</button>
        </div>
      </div>
      <button class="remove" data-remove="${l.id}">حذف</button>
    </div>`).join("")
    : `<p class="cart__empty">السلة فارغة 🛍️</p>`;
}

function openCart(open) {
  $("#cart").classList.toggle("open", open);
  $("#overlay").classList.toggle("show", open);
}

function checkout() {
  const lines = cartLines();
  if (!lines.length) return toast("السلة فارغة");
  const name = $("#custName").value.trim();
  const addr = $("#custAddr").value.trim();
  if (!name || !addr) return toast("فضلاً اكتبي الاسم والعنوان");
  const total = lines.reduce((s, l) => s + l.qty * l.price, 0);
  const msg =
    `مرحباً، أود طلب:\n\n` +
    lines.map(l => `• ${l.name} × ${l.qty} = ${fmt(l.price * l.qty)}`).join("\n") +
    `\n\nالمجموع: ${fmt(total)}\nالاسم: ${name}\nالعنوان: ${addr}`;
  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`, "_blank");
}

/* ---------- تنبيه ---------- */
let toastTimer;
function toast(text) {
  const t = $("#toast");
  t.textContent = text;
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), 1800);
}

/* ---------- الأحداث ---------- */
document.addEventListener("click", (e) => {
  const el = e.target.closest("[data-add],[data-qty],[data-remove],[data-filter],[data-filter-link]");
  if (!el) return;
  if (el.dataset.add) addToCart(+el.dataset.add);
  else if (el.dataset.qty) changeQty(+el.dataset.qty, +el.dataset.d);
  else if (el.dataset.remove) changeQty(+el.dataset.remove, -Infinity);
  else if (el.dataset.filter) setFilter(el.dataset.filter);
  else if (el.dataset.filterLink) setFilter(el.dataset.filterLink);
});

$("#search").addEventListener("input", (e) => { query = e.target.value.trim(); renderProducts(); });
$("#cartBtn").addEventListener("click", () => openCart(true));
$("#closeCart").addEventListener("click", () => openCart(false));
$("#overlay").addEventListener("click", () => openCart(false));
$("#checkout").addEventListener("click", checkout);
$("#menuBtn").addEventListener("click", () => $("#nav").classList.toggle("open"));
document.querySelectorAll("#nav a").forEach(a => a.addEventListener("click", () => $("#nav").classList.remove("open")));

$("#waLink").href = `https://wa.me/${WHATSAPP_NUMBER}`;
$("#year").textContent = new Date().getFullYear();

renderProducts();
renderCart();
