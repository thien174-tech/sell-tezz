<template>
  <div class="shell">
    <div class="switcher card">
      <div>
        <p class="eyebrow">Laptop Sell Project</p>
        <h1>Vue UI theo dung chuc nang User / Admin / AI</h1>
      </div>
      <div class="row">
        <button :class="['btn', currentView === 'user' && 'active']" @click="currentView = 'user'">User UI</button>
        <button :class="['btn', currentView === 'admin' && 'active']" @click="currentView = 'admin'">Admin UI</button>
      </div>
    </div>

    <section v-if="currentView === 'user'" class="page">
      <header class="card header">
        <div>
          <p class="eyebrow">THIEN LAPTOP</p>
          <h2>Premium Laptop Store</h2>
        </div>
        <nav class="row wrap">
          <button v-for="item in userTabs" :key="item" :class="['btn ghost', page === item && 'active']" @click="page = item">
            {{ item }}
          </button>
        </nav>
      </header>

      <div class="hero-grid">
        <article class="card hero">
          <span class="pill">Laptop chinh hang • AI tu van • Gia tot</span>
          <h2>Giao dien web ban laptop that cho project cua ban</h2>
          <p>
            Co day du tim kiem, loc san pham, wishlist, gio hang, checkout, lich su don hang, profile
            va AI goi y theo ngan sach.
          </p>
          <div class="stats">
            <div class="mini-card"><strong>1.200+</strong><span>San pham</span></div>
            <div class="mini-card"><strong>7</strong><span>Thuong hieu</span></div>
            <div class="mini-card"><strong>24/7</strong><span>AI ho tro</span></div>
          </div>
        </article>

        <article class="card ai-box">
          <div class="section-head">
            <div>
              <p class="eyebrow">AI Advisor</p>
              <h3>{{ aiLabel }}</h3>
            </div>
            <strong>{{ aiScore }}%</strong>
          </div>
          <label>Ngan sach: {{ formatPrice(budget) }}</label>
          <input v-model="budget" type="range" min="12000000" max="45000000" step="1000000" />
          <div class="progress"><span :style="{ width: aiScore + '%' }"></span></div>
          <div class="note">
            <p><b>Ly do:</b> Phu hop hoc tap, van phong, code va gaming pho thong.</p>
            <p><b>Canh bao:</b> Nen xem them tan nhiet, pin va kha nang nang cap.</p>
          </div>
          <button class="btn active full">Bat dau chat voi AI</button>
        </article>
      </div>

      <div class="content-grid">
        <aside class="card sidebar">
          <div class="section-head">
            <div>
              <p class="eyebrow">Bo loc</p>
              <h3>Tim laptop</h3>
            </div>
          </div>
          <input v-model="search" class="field" placeholder="Tim theo ten, hang, CPU, GPU" />
          <select v-model="selectedBrand" class="field">
            <option>Tat ca</option>
            <option v-for="brand in brands" :key="brand">{{ brand }}</option>
          </select>
          <select v-model="selectedCategory" class="field">
            <option>Tat ca</option>
            <option v-for="category in categories" :key="category">{{ category }}</option>
          </select>
          <div class="chips">
            <span v-for="need in needs" :key="need" class="chip">{{ need }}</span>
          </div>
        </aside>

        <main class="card">
          <div class="section-head">
            <div>
              <p class="eyebrow">Storefront</p>
              <h3>{{ filteredProducts.length }} san pham phu hop</h3>
            </div>
          </div>
          <div class="product-grid">
            <article v-for="product in filteredProducts" :key="product.id" class="product-card">
              <div class="product-cover">
                <span class="pill white">{{ product.badge }}</span>
                <button class="heart" @click="toggleWishlist(product.id)">{{ wishlist.includes(product.id) ? '♥' : '♡' }}</button>
              </div>
              <div class="product-body">
                <div class="meta">
                  <span>{{ product.brand }} • {{ product.category }}</span>
                  <span>★ {{ product.rating }}</span>
                </div>
                <h4>{{ product.name }}</h4>
                <p>{{ product.cpu }} • {{ product.gpu }} • {{ product.ram }}</p>
                <p>Ton kho: {{ product.stock }}</p>
                <div class="price">
                  <strong>{{ formatPrice(product.price) }}</strong>
                  <span>{{ formatPrice(product.oldPrice) }}</span>
                </div>
                <div class="row wrap">
                  <button class="btn active" @click="addToCart(product)">Them gio</button>
                  <button class="btn ghost">Chi tiet</button>
                </div>
              </div>
            </article>
          </div>
        </main>
      </div>

      <div class="bottom-grid">
        <section class="card">
          <div class="section-head">
            <div>
              <p class="eyebrow">Cart</p>
              <h3>Gio hang</h3>
            </div>
          </div>
          <div v-if="!cartItems.length" class="empty">Gio hang dang trong.</div>
          <div v-else class="list">
            <div v-for="item in cartItems" :key="item.id" class="list-row">
              <div>
                <strong>{{ item.name }}</strong>
                <p>So luong: {{ item.qty }}</p>
              </div>
              <div class="row">
                <strong>{{ formatPrice(item.price) }}</strong>
                <button class="btn ghost" @click="removeFromCart(item.id)">Xoa</button>
              </div>
            </div>
          </div>
        </section>

        <section class="card light">
          <div class="section-head dark">
            <div>
              <p class="eyebrow dark-label">Checkout</p>
              <h3>Tong thanh toan</h3>
            </div>
          </div>
          <div class="summary">
            <div><span>Tam tinh</span><b>{{ formatPrice(cartTotal) }}</b></div>
            <div><span>Giam gia</span><b>-1.000.000d</b></div>
            <div><span>Van chuyen</span><b>Mien phi</b></div>
            <div class="total"><span>Tong cong</span><b>{{ formatPrice(Math.max(cartTotal - 1000000, 0)) }}</b></div>
          </div>
          <input class="field light-field" placeholder="Ho va ten nguoi nhan" />
          <input class="field light-field" placeholder="So dien thoai" />
          <input class="field light-field" placeholder="Dia chi giao hang" />
          <button class="btn dark full">Tien hanh dat hang</button>
        </section>
      </div>

      <div class="bottom-grid">
        <section class="card">
          <div class="section-head">
            <div>
              <p class="eyebrow">Orders</p>
              <h3>Lich su don hang</h3>
            </div>
          </div>
          <div class="table">
            <div class="table-row head"><span>Ma don</span><span>Ngay</span><span>Trang thai</span><span>Tong</span></div>
            <div v-for="order in orders" :key="order.id" class="table-row"><span>{{ order.id }}</span><span>{{ order.date }}</span><span>{{ order.status }}</span><span>{{ order.total }}</span></div>
          </div>
        </section>

        <section class="card">
          <div class="section-head">
            <div>
              <p class="eyebrow">Profile</p>
              <h3>Ho so ca nhan</h3>
            </div>
          </div>
          <div :class="['auth-state', isLoggedIn ? 'ok' : 'warn']">
            {{ isLoggedIn ? 'Da dang nhap - truy cap khu vuc user' : 'Chua dang nhap - se bi chan o cac trang can auth' }}
          </div>
          <div class="stack">
            <input class="field" placeholder="Ho va ten" />
            <input class="field" placeholder="Email" />
            <input class="field" placeholder="So dien thoai" />
            <div class="row wrap">
              <button class="btn active">Cap nhat ho so</button>
              <button class="btn ghost">Doi mat khau</button>
            </div>
          </div>
        </section>
      </div>
    </section>

    <section v-else class="page admin-grid">
      <aside class="card admin-sidebar">
        <div>
          <p class="eyebrow">THIEN ADMIN</p>
          <h2>Control Center</h2>
        </div>
        <div class="stack">
          <button v-for="tab in adminTabs" :key="tab" :class="['btn ghost left', activeAdminTab === tab && 'active']" @click="activeAdminTab = tab">
            {{ tab }}
          </button>
        </div>
        <div class="status">
          <span class="dot"></span>
          <div>
            <strong>AI key status</strong>
            <p>Connected</p>
          </div>
        </div>
      </aside>

      <main class="stack">
        <section class="card header">
          <div>
            <p class="eyebrow">Admin Panel</p>
            <h2>Quan tri web ban laptop</h2>
          </div>
          <div class="row wrap">
            <button class="btn ghost">Kiem tra AI key</button>
            <button class="btn active">Tao san pham</button>
          </div>
        </section>

        <section v-if="activeAdminTab === 'Dashboard'" class="stack">
          <div class="stat-grid">
            <div class="card mini-card"><span>Nguoi dung</span><strong>12.480</strong></div>
            <div class="card mini-card"><span>San pham</span><strong>1.284</strong></div>
            <div class="card mini-card"><span>Don hang</span><strong>8.042</strong></div>
            <div class="card mini-card"><span>Doanh thu</span><strong>4,8 ty</strong></div>
          </div>
          <div class="bottom-grid">
            <section class="card">
              <div class="section-head">
                <div>
                  <p class="eyebrow">Orders</p>
                  <h3>Don hang gan day</h3>
                </div>
              </div>
              <div class="table">
                <div class="table-row head"><span>Ma don</span><span>Khach hang</span><span>Tong</span><span>Trang thai</span></div>
                <div v-for="order in adminOrders" :key="order.id" class="table-row"><span>{{ order.id }}</span><span>{{ order.customer }}</span><span>{{ order.total }}</span><span>{{ order.status }}</span></div>
              </div>
            </section>
            <section class="card">
              <div class="section-head">
                <div>
                  <p class="eyebrow">AI / System</p>
                  <h3>Khung quan tri</h3>
                </div>
              </div>
              <div class="stack">
                <div class="feature">AI tu van laptop theo du lieu that cua shop</div>
                <div class="feature">Quan ly user, product, brand, category, order, review</div>
                <div class="feature">JWT auth, validate ObjectId, error handler</div>
                <div class="feature">Ho tro OpenRouter va fallback sang OpenAI</div>
              </div>
            </section>
          </div>
        </section>

        <section v-else class="card">
          <div class="section-head">
            <div>
              <p class="eyebrow">{{ activeAdminTab }}</p>
              <h3>Man hinh quan ly {{ activeAdminTab.toLowerCase() }}</h3>
            </div>
          </div>
          <div class="stack">
            <div v-for="item in adminPanelItems" :key="item" class="feature">{{ item }}</div>
          </div>
        </section>
      </main>
    </section>

    <transition name="fade">
      <div v-if="toast" class="toast" @click="toast = ''">{{ toast }}</div>
    </transition>
  </div>
</template>

<script setup>
import { computed, ref } from "vue";

const currentView = ref("user");
const page = ref("Trang chu");
const activeAdminTab = ref("Dashboard");
const budget = ref(25000000);
const search = ref("");
const selectedBrand = ref("Tat ca");
const selectedCategory = ref("Tat ca");
const isLoggedIn = ref(true);
const toast = ref("Da them ASUS ROG Strix G16 vao gio hang");

const userTabs = ["Trang chu", "San pham", "Don hang", "Tai khoan", "Gio hang"];
const adminTabs = ["Dashboard", "Products", "Brands", "Categories", "Orders", "Users", "Reviews", "AI / System"];
const brands = ["ASUS", "Dell", "Lenovo", "HP", "Acer", "MSI", "Apple"];
const categories = ["Gaming", "Van phong", "Mong nhe", "Doanh nhan", "Do hoa", "Sinh vien"];
const needs = ["Hoc tap", "Van phong", "Gaming", "Thiet ke", "Lap trinh", "Livestream"];

const products = ref([
  { id: 1, name: "ASUS ROG Strix G16", brand: "ASUS", category: "Gaming", cpu: "Core i7-14650HX", gpu: "RTX 4060", ram: "16GB", stock: 12, price: 32990000, oldPrice: 35490000, rating: 4.9, badge: "Ban chay" },
  { id: 2, name: "Dell XPS 14", brand: "Dell", category: "Doanh nhan", cpu: "Core Ultra 7", gpu: "Intel Arc", ram: "32GB", stock: 6, price: 38490000, oldPrice: 41990000, rating: 4.8, badge: "Cao cap" },
  { id: 3, name: "Lenovo LOQ 15IRX9", brand: "Lenovo", category: "Gaming", cpu: "Core i7-13650HX", gpu: "RTX 4050", ram: "24GB", stock: 18, price: 23990000, oldPrice: 25490000, rating: 4.7, badge: "Hot" },
  { id: 4, name: "MacBook Air 13 M3", brand: "Apple", category: "Mong nhe", cpu: "Apple M3", gpu: "10-core GPU", ram: "16GB", stock: 9, price: 27990000, oldPrice: 29990000, rating: 4.9, badge: "Moi" },
  { id: 5, name: "HP Victus 16", brand: "HP", category: "Gaming", cpu: "Ryzen 7 8845HS", gpu: "RTX 4060", ram: "16GB", stock: 14, price: 26990000, oldPrice: 28990000, rating: 4.6, badge: "Gia tot" },
  { id: 6, name: "Acer Swift Go 14", brand: "Acer", category: "Van phong", cpu: "Core Ultra 5", gpu: "Intel Arc", ram: "16GB", stock: 20, price: 20990000, oldPrice: 22490000, rating: 4.5, badge: "Van phong" },
]);

const cartItems = ref([
  { id: 1, name: "ASUS ROG Strix G16", qty: 1, price: 32990000 },
  { id: 2, name: "Lenovo LOQ 15IRX9", qty: 1, price: 23990000 },
]);

const wishlist = ref([1, 4]);
const orders = ref([
  { id: "#OD-1032", date: "08/04/2026", status: "Dang xu ly", total: "24.990.000d" },
  { id: "#OD-1019", date: "05/04/2026", status: "Da giao", total: "32.990.000d" },
  { id: "#OD-1008", date: "01/04/2026", status: "Cho xac nhan", total: "18.990.000d" },
]);
const adminOrders = ref([
  { id: "#OD-2041", customer: "Nguyen Van A", total: "32.990.000d", status: "Dang xu ly" },
  { id: "#OD-2040", customer: "Pham Thi B", total: "27.990.000d", status: "Da giao" },
  { id: "#OD-2039", customer: "Tran Duc C", total: "23.990.000d", status: "Cho xac nhan" },
]);

const adminPanelItems = computed(() => {
  if (activeAdminTab.value === "Products") return products.value.slice(0, 5).map((item) => `${item.name} • ${item.brand} • ${item.cpu}`);
  if (activeAdminTab.value === "Brands") return brands;
  if (activeAdminTab.value === "Categories") return categories;
  if (activeAdminTab.value === "Orders") return adminOrders.value.map((item) => `${item.id} • ${item.customer} • ${item.status}`);
  if (activeAdminTab.value === "Users") return ["Nguyen Van A • user • active", "Tran Van B • admin • active", "Le Minh C • user • blocked"];
  if (activeAdminTab.value === "Reviews") return ["ROG Strix G16 • review tot", "Dell XPS 14 • review man hinh dep"];
  return ["Muc do phu hop", "Ket luan tu van", "Ly do chinh", "Canh bao", "Fallback OpenAI khi OpenRouter loi"];
});

const filteredProducts = computed(() => {
  const key = search.value.trim().toLowerCase();
  return products.value.filter((item) => {
    const matchBrand = selectedBrand.value === "Tat ca" || item.brand === selectedBrand.value;
    const matchCategory = selectedCategory.value === "Tat ca" || item.category === selectedCategory.value;
    const matchSearch =
      !key ||
      [item.name, item.brand, item.cpu, item.gpu]
        .join(" ")
        .toLowerCase()
        .includes(key);
    return matchBrand && matchCategory && matchSearch;
  });
});

const cartTotal = computed(() => cartItems.value.reduce((sum, item) => sum + item.qty * item.price, 0));
const aiScore = computed(() => {
  if (budget.value < 18000000) return 68;
  if (budget.value < 25000000) return 82;
  if (budget.value < 32000000) return 90;
  return 96;
});
const aiLabel = computed(() => {
  if (aiScore.value < 75) return "Kha phu hop";
  if (aiScore.value < 90) return "Phu hop cao";
  return "Rat phu hop";
});

function formatPrice(value) {
  return new Intl.NumberFormat("vi-VN").format(value) + "d";
}

function toggleWishlist(id) {
  if (wishlist.value.includes(id)) {
    wishlist.value = wishlist.value.filter((item) => item !== id);
    toast.value = "Da xoa san pham khoi wishlist";
  } else {
    wishlist.value.push(id);
    toast.value = "Da them san pham vao wishlist";
  }
}

function addToCart(product) {
  const found = cartItems.value.find((item) => item.id === product.id);
  if (found) found.qty += 1;
  else cartItems.value.push({ id: product.id, name: product.name, qty: 1, price: product.price });
  toast.value = `Da them ${product.name} vao gio hang`;
}

function removeFromCart(id) {
  cartItems.value = cartItems.value.filter((item) => item.id !== id);
  toast.value = "Da xoa san pham khoi gio hang";
}
</script>

<style scoped>
:global(body) {
  margin: 0;
  font-family: Inter, "Segoe UI", sans-serif;
  background: #000;
  color: #fff;
}

:global(*),
:global(*::before),
:global(*::after) {
  box-sizing: border-box;
}

.shell {
  min-height: 100vh;
  padding: 24px;
  background: radial-gradient(circle at top, rgba(255, 255, 255, 0.08), transparent 28%), #000;
}

.page,
.stack {
  display: grid;
  gap: 24px;
}

.card {
  background: linear-gradient(180deg, #0a0a0a, #050505);
  border: 1px solid #202020;
  border-radius: 28px;
  padding: 22px;
}

.light {
  background: linear-gradient(180deg, #fff, #f2f2f2);
  color: #000;
  border-color: #d8d8d8;
}

.switcher,
.header,
.section-head,
.row,
.meta,
.price,
.list-row,
.summary div,
.table-row,
.status {
  display: flex;
  gap: 12px;
  align-items: center;
  justify-content: space-between;
}

.wrap {
  flex-wrap: wrap;
}

.left {
  justify-content: flex-start;
  text-align: left;
}

.eyebrow {
  margin: 0 0 6px;
  color: #8f8f8f;
  text-transform: uppercase;
  letter-spacing: 0.18em;
  font-size: 12px;
}

.dark-label {
  color: #666;
}

h1,
h2,
h3,
h4,
p {
  margin: 0;
}

.btn {
  border: 1px solid #2a2a2a;
  background: transparent;
  color: inherit;
  border-radius: 16px;
  padding: 12px 16px;
  cursor: pointer;
}

.btn.active {
  background: #fff;
  color: #000;
  border-color: #fff;
}

.btn.ghost:hover {
  background: #111;
}

.btn.dark {
  background: #000;
  color: #fff;
  border-color: #000;
}

.full {
  width: 100%;
}

.hero-grid,
.content-grid,
.bottom-grid {
  display: grid;
  grid-template-columns: 1.1fr 0.9fr;
  gap: 24px;
}

.content-grid {
  grid-template-columns: 320px 1fr;
}

.admin-grid {
  display: grid;
  grid-template-columns: 280px 1fr;
  gap: 24px;
}

.hero h2 {
  font-size: clamp(34px, 4vw, 58px);
  margin: 16px 0;
}

.hero p,
.product-body p,
.feature,
.status p,
.empty,
.summary span,
.table-row,
.mini-card span {
  color: #b2b2b2;
}

.pill,
.chip {
  display: inline-flex;
  align-items: center;
  border-radius: 999px;
  padding: 8px 14px;
  border: 1px solid #2d2d2d;
}

.pill.white {
  background: #fff;
  color: #000;
  border-color: #fff;
}

.stats,
.chips {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  margin-top: 18px;
}

.mini-card {
  padding: 16px;
  border-radius: 22px;
  border: 1px solid #232323;
  background: rgba(255, 255, 255, 0.02);
}

.ai-box,
.sidebar,
.stack,
.summary {
  display: grid;
  gap: 14px;
}

.field,
select,
input[type="range"] {
  width: 100%;
}

.field,
select {
  border: 1px solid #262626;
  background: #080808;
  color: #fff;
  border-radius: 16px;
  padding: 14px 16px;
}

.light-field {
  background: #fff;
  color: #000;
  border-color: #d0d0d0;
}

.progress {
  height: 12px;
  background: #171717;
  border-radius: 999px;
  overflow: hidden;
}

.progress span {
  display: block;
  height: 100%;
  background: linear-gradient(90deg, #fff, #ccc);
}

.note,
.feature,
.list-row,
.table-row,
.status,
.product-card {
  padding: 16px;
  border-radius: 22px;
  border: 1px solid #232323;
  background: #080808;
}

.product-grid,
.stat-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 18px;
}

.stat-grid {
  grid-template-columns: repeat(4, minmax(0, 1fr));
}

.product-cover {
  position: relative;
  min-height: 180px;
  border-radius: 22px;
  margin-bottom: 14px;
  background: linear-gradient(135deg, #111, #050505);
}

.heart {
  position: absolute;
  top: 14px;
  right: 14px;
  width: 40px;
  height: 40px;
  border-radius: 999px;
  border: 1px solid #2a2a2a;
  background: rgba(0, 0, 0, 0.6);
  color: #fff;
}

.product-body h4 {
  margin: 8px 0;
  font-size: 22px;
}

.price strong {
  font-size: 24px;
}

.price span {
  color: #707070;
  text-decoration: line-through;
}

.table {
  display: grid;
  gap: 12px;
}

.table-row.head {
  text-transform: uppercase;
  letter-spacing: 0.12em;
  font-size: 12px;
}

.auth-state {
  padding: 14px 16px;
  border-radius: 16px;
}

.auth-state.ok {
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid #303030;
}

.auth-state.warn {
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid #444;
}

.dot {
  width: 12px;
  height: 12px;
  border-radius: 999px;
  background: #fff;
}

.toast {
  position: fixed;
  right: 24px;
  bottom: 24px;
  background: #fff;
  color: #000;
  padding: 14px 18px;
  border-radius: 16px;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.35);
  cursor: pointer;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
  transform: translateY(8px);
}

@media (max-width: 1200px) {
  .hero-grid,
  .content-grid,
  .bottom-grid,
  .admin-grid {
    grid-template-columns: 1fr;
  }

  .product-grid,
  .stat-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .switcher,
  .header {
    flex-direction: column;
    align-items: stretch;
  }
}

@media (max-width: 768px) {
  .shell {
    padding: 14px;
  }

  .product-grid,
  .stat-grid {
    grid-template-columns: 1fr;
  }

  .table-row,
  .list-row,
  .header,
  .switcher {
    flex-direction: column;
    align-items: stretch;
  }
}
</style>
