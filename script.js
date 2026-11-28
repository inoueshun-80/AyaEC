// ===== 商品データ（ここがデータベース代わり）=====
const products = [
  {
    id: 1,
    category: "DETERGENT",
    name: "プレミアム多用途クリーナー 5点セット",
    desc: "キッチン・浴室・床・ガラス・トイレ用。プロ愛用の洗剤をまとめた基本セット。",
    price: 6800,
    art: "bottle",
    image: "" // 写真を使うときは画像URLを入れる
  },
  {
    id: 2,
    category: "VACUUM",
    name: "コードレススティック掃除機 Pro",
    desc: "軽量で吸引力が強く、フローリングからラグまで対応。家事代行の現場品質。",
    price: 48000,
    art: "vacuum",
    image: ""
  },
  {
    id: 3,
    category: "CLOTH & MOP",
    name: "マイクロファイバークロス＆モップ一式",
    desc: "拭き跡が残りにくい高密度クロス10枚と、フラットモップのセット。",
    price: 9800,
    art: "cloth",
    image: ""
  }
];

// ===== 商品イラスト（SVG）=====
const G = "#c9a96a";
const arts = {
  bottle: `<svg viewBox="0 0 200 200" fill="none" stroke="${G}" stroke-width="2">
    <rect x="70" y="80" width="60" height="95" rx="8"/>
    <rect x="88" y="60" width="24" height="20"/>
    <path d="M84 60h40l12-12h-32"/>
    <rect x="80" y="110" width="40" height="30" stroke-opacity=".5"/>
    <circle cx="150" cy="150" r="14" stroke-opacity=".4"/>
    <rect x="40" y="125" width="28" height="50" rx="5" stroke-opacity=".4"/>
  </svg>`,
  vacuum: `<svg viewBox="0 0 200 200" fill="none" stroke="${G}" stroke-width="2">
    <path d="M140 25 L90 135"/>
    <rect x="128" y="18" width="24" height="12" rx="4" transform="rotate(25 140 24)"/>
    <rect x="72" y="125" width="34" height="30" rx="8" transform="rotate(25 89 140)"/>
    <path d="M62 165h70l10 10H52z"/>
    <circle cx="100" cy="140" r="5" stroke-opacity=".5"/>
  </svg>`,
  cloth: `<svg viewBox="0 0 200 200" fill="none" stroke="${G}" stroke-width="2">
    <rect x="45" y="120" width="110" height="18" rx="3"/>
    <rect x="52" y="100" width="96" height="18" rx="3" stroke-opacity=".7"/>
    <rect x="59" y="80" width="82" height="18" rx="3" stroke-opacity=".5"/>
    <path d="M100 75V30"/>
    <path d="M70 160h60l8 14H62z"/>
  </svg>`
};
const artHTML = p => p.image
  ? `<img src="${p.image}" alt="${p.name}">`
  : arts[p.art];

// ===== ユーティリティ =====
const yen = n => "¥" + n.toLocaleString("ja-JP");
const $ = id => document.getElementById(id);

// ===== カート（localStorageに保存）=====
let cart = load();
function load() {
  try { return JSON.parse(localStorage.getItem("cart")) || []; }
  catch (e) { return []; }
}
function save() {
  try { localStorage.setItem("cart", JSON.stringify(cart)); } catch (e) {}
}

function addToCart(id) {
  const found = cart.find(i => i.id === id);
  found ? found.qty++ : cart.push({ id, qty: 1 });
  update();
  openDrawer();
}
function changeQty(id, d) {
  const item = cart.find(i => i.id === id);
  if (!item) return;
  item.qty += d;
  if (item.qty <= 0) cart = cart.filter(i => i.id !== id);
  update();
}
function removeItem(id) {
  cart = cart.filter(i => i.id !== id);
  update();
}

// ===== 描画 =====
function renderProducts() {
  $("productGrid").innerHTML = products.map(p => `
    <article class="card">
      <div class="card-img">${artHTML(p)}</div>
      <div class="card-body">
        <span class="cat">${p.category}</span>
        <h3>${p.name}</h3>
        <p>${p.desc}</p>
        <div class="card-foot">
          <span class="price">${yen(p.price)}</span>
          <button class="add" data-add="${p.id}">カートに入れる</button>
        </div>
      </div>
    </article>`).join("");
}

function renderCart() {
  const body = $("cartItems");
  if (!cart.length) {
    body.innerHTML = `<p class="empty">カートは空です</p>`;
  } else {
    body.innerHTML = cart.map(i => {
      const p = products.find(x => x.id === i.id);
      return `
      <div class="item">
        <div class="item-thumb">${artHTML(p)}</div>
        <div class="item-info">
          <div>${p.name}</div>
          <small>${yen(p.price * i.qty)}</small>
          <div class="qty">
            <button data-minus="${p.id}">−</button>
            <span>${i.qty}</span>
            <button data-plus="${p.id}">＋</button>
            <button class="remove" data-remove="${p.id}">削除</button>
          </div>
        </div>
      </div>`;
    }).join("");
  }
  const total = cart.reduce((s, i) => s + products.find(x => x.id === i.id).price * i.qty, 0);
  $("cartTotal").textContent = yen(total);
  $("cartCount").textContent = cart.reduce((s, i) => s + i.qty, 0);
}

function update() { save(); renderCart(); }

// ===== ドロワー開閉 =====
function openDrawer() { $("drawer").classList.add("open"); $("overlay").classList.add("open"); }
function closeDrawer() { $("drawer").classList.remove("open"); $("overlay").classList.remove("open"); }

// ===== イベント =====
function init() {
  document.addEventListener("click", e => {
    const t = e.target;
    if (t.dataset.add) addToCart(+t.dataset.add);
    if (t.dataset.plus) changeQty(+t.dataset.plus, 1);
    if (t.dataset.minus) changeQty(+t.dataset.minus, -1);
    if (t.dataset.remove) removeItem(+t.dataset.remove);
  });

  const on = (id, fn) => {
    const el = $(id);
    if (el) el.addEventListener("click", fn);
  };
  on("openCart", openDrawer);
  on("closeCart", closeDrawer);
  on("overlay", closeDrawer);
  on("checkout", () => {
    if (!cart.length) return alert("カートが空です");
    alert("サンプルサイトのため、ここから先の決済は未実装です。");
  });

  renderProducts();
  renderCart();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}