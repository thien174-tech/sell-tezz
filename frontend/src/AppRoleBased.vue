<template>
  <div class="app-shell">
    <template v-if="isAdmin">
      <div class="admin-layout">
        <aside class="admin-sidebar panel">
          <div>
            <p class="eyebrow">SELL-TEZZ</p>
            <h2>Admin Center</h2>
            <p class="muted">Dang nhap bang tai khoan admin de quan ly he thong.</p>
          </div>

          <div class="admin-menu">
            <button
              v-for="item in adminTabs"
              :key="item"
              :class="['nav-btn', activeAdminTab === item && 'active']"
              @click="activeAdminTab = item"
            >
              {{ item }}
            </button>
          </div>

          <div class="admin-profile panel soft">
            <div class="row-between">
              <strong>{{ authState.user?.name }}</strong>
              <span class="badge">admin</span>
            </div>
            <p>{{ authState.user?.email }}</p>
            <button class="primary-btn full" @click="handleLogout">Dang xuat</button>
          </div>
        </aside>

        <main class="admin-main">
          <section class="topbar panel">
            <div>
              <p class="eyebrow">Admin Dashboard</p>
              <h1>Quan tri web ban laptop</h1>
            </div>
            <div class="row">
              <button class="ghost-btn">Kiem tra AI key</button>
              <button class="primary-btn">Tao san pham</button>
            </div>
          </section>

          <section class="stats-grid">
            <article class="panel stat-card">
              <span>Nguoi dung</span>
              <strong>12.480</strong>
            </article>
            <article class="panel stat-card">
              <span>San pham</span>
              <strong>{{ products.length }}</strong>
            </article>
            <article class="panel stat-card">
              <span>Don hang</span>
              <strong>8.042</strong>
            </article>
            <article class="panel stat-card">
              <span>Doanh thu</span>
              <strong>4,8 ty</strong>
            </article>
          </section>

          <section class="admin-content-grid">
            <article class="panel">
              <div class="section-head">
                <div>
                  <p class="eyebrow">{{ activeAdminTab }}</p>
                  <h3>{{ adminHeadline }}</h3>
                </div>
              </div>
              <div class="stack">
                <div v-for="item in adminItems" :key="item" class="soft list-card">{{ item }}</div>
              </div>
            </article>

            <article class="panel">
              <div class="section-head">
                <div>
                  <p class="eyebrow">System</p>
                  <h3>Khung chuc nang admin</h3>
                </div>
              </div>
              <div class="stack">
                <div class="soft list-card">Quan ly san pham, brand, category, order, review, user</div>
                <div class="soft list-card">Kiem tra trang thai AI / route / model</div>
                <div class="soft list-card">JWT auth, phan quyen user-admin, validate request</div>
                <div class="soft list-card">Ket noi backend hien tai cua project</div>
              </div>
            </article>
          </section>
        </main>
      </div>
    </template>

    <template v-else>
      <header class="shop-header">
        <div class="shop-header-top"></div>
        <div class="shop-header-main">
          <div class="brand-box">
            <div>
              <p class="brand-mark">SELL-TEZZ</p>
              <small>GEAR STYLE STORE</small>
            </div>
          </div>

          <button class="catalog-btn" type="button" @click="scrollToProducts">
            <span class="catalog-icon" aria-hidden="true">|||</span>
            <span>Danh muc</span>
          </button>

          <div class="search-box">
            <input v-model="search" placeholder="Ban can tim gi?" />
          </div>

          <div class="header-links">
            <button
              v-for="item in headerActions"
              :key="item.key"
              class="header-link action-link"
              type="button"
              @click="handleHeaderAction(item.key)"
            >
              <span>{{ item.title }}</span>
              <strong>{{ item.value }}</strong>
            </button>
            <button class="login-link" type="button" @click="handleHeaderAction('account')">
              <span>{{ isLoggedIn ? "Trang ca nhan" : "Dang nhap" }}</span>
              <strong>{{ accountLabel }}</strong>
            </button>
          </div>
        </div>
      </header>

      <main class="storefront">
        <section class="hero-banner panel">
          <div class="hero-copy">
            <p class="eyebrow">Laptop Gaming</p>
            <h1>Storefront user don gian, giong shop that</h1>
            <p>
              Giao dien mua hang theo style ban gui. Dang nhap bang tai khoan user se vao khu vuc
              khach hang, dang nhap bang admin se chuyen sang trang quan tri.
            </p>
            <div class="row wrap">
              <button class="primary-btn" @click="scrollToProducts">Mua ngay</button>
              <button class="ghost-btn" @click="openLoginModal">
                {{ isLoggedIn ? "Tai khoan" : "Dang nhap" }}
              </button>
            </div>
          </div>

          <div class="hero-panel">
            <div class="hero-chip" v-for="item in priceTabs" :key="item">{{ item }}</div>
          </div>
        </section>

        <section class="category-bar panel soft">
          <button
            v-for="tab in priceTabs"
            :key="tab"
            :class="['category-chip', activePriceTab === tab && 'active']"
            @click="activePriceTab = tab"
          >
            {{ tab }}
          </button>
        </section>

        <section class="ai-check-grid">
          <article class="panel ai-intro">
            <div class="section-head">
              <div>
                <p class="eyebrow">AI Performance Check</p>
                <h3>Trang kiem tra hieu nang may theo nhu cau khach hang</h3>
              </div>
              <span class="badge">{{ aiSummary.fit }}%</span>
            </div>
            <p class="ai-copy">
              Day la khu AI cua shop. Khach chon may, muc dich su dung, ngan sach va cau hoi, sau do AI
              danh gia do phu hop de ho tro chot don nhanh hon.
            </p>
            <div class="ai-summary-grid">
              <div class="soft list-card">
                <span>Muc do phu hop</span>
                <strong>{{ aiSummary.verdict }}</strong>
              </div>
              <div class="soft list-card">
                <span>May dang chon</span>
                <strong>{{ selectedAiProduct?.name || "Chua chon san pham" }}</strong>
              </div>
              <div class="soft list-card">
                <span>Muc tieu</span>
                <strong>{{ selectedGoalLabel }}</strong>
              </div>
              <div class="soft list-card">
                <span>Ngan sach</span>
                <strong>{{ aiForm.budget || "Chua nhap" }}</strong>
              </div>
            </div>
          </article>

          <article class="panel ai-form-panel">
            <div class="section-head">
              <div>
                <p class="eyebrow">AI Form</p>
                <h3>Danh gia hieu nang va do phu hop</h3>
              </div>
            </div>
            <form class="stack" @submit.prevent="runAiCheck">
              <select v-model="selectedAiProductId" class="filter-field">
                <option value="">Chon san pham de phan tich</option>
                <option v-for="product in products" :key="product.id" :value="product.id">{{ product.name }}</option>
              </select>
              <select v-model="aiForm.goal" class="filter-field">
                <option v-for="option in aiGoalOptions" :key="option.value" :value="option.value">{{ option.label }}</option>
              </select>
              <input v-model="aiForm.budget" class="filter-field" placeholder="Vi du: 20-25 trieu" />
              <textarea v-model="aiForm.extraNeeds" class="text-field" rows="3" placeholder="Nhu cau bo sung: pin lau, tan nhiet tot, man dep..." />
              <textarea v-model="aiForm.question" class="text-field" rows="4" placeholder="May nay co dap ung tot cho gaming, code va dung lau dai khong?" />
              <p v-if="aiError" class="error-text">{{ aiError }}</p>
              <button class="primary-btn full" :disabled="aiLoading">
                {{ aiLoading ? "AI dang phan tich..." : "Kiem tra bang AI" }}
              </button>
            </form>
          </article>
        </section>

        <section class="panel ai-result-panel">
          <div class="section-head">
            <div>
              <p class="eyebrow">AI Ket Qua</p>
              <h3>Danh gia cua AI cho nhu cau khach hang</h3>
            </div>
            <strong>{{ aiSummary.verdict }}</strong>
          </div>
          <div class="ai-result-grid">
            <div class="soft list-card">
              <h4>Ket luan</h4>
              <p>{{ aiSummary.answer }}</p>
            </div>
            <div class="soft list-card">
              <h4>Ly do chinh</h4>
              <ul class="plain-list">
                <li v-for="reason in aiSummary.reasons" :key="reason">{{ reason }}</li>
              </ul>
            </div>
            <div class="soft list-card">
              <h4>Canh bao</h4>
              <ul class="plain-list">
                <li v-for="warning in aiSummary.warnings" :key="warning">{{ warning }}</li>
              </ul>
            </div>
          </div>
        </section>

        <section ref="productsSection" class="product-section">
          <div class="section-title">
            <div>
              <p class="eyebrow">Best Seller</p>
              <h2>{{ sectionTitle }}</h2>
            </div>
            <div class="section-controls">
              <select v-model="selectedBrand" class="filter-field">
                <option>Tat ca hang</option>
                <option v-for="brand in brands" :key="brand">{{ brand }}</option>
              </select>
              <select v-model="sortBy" class="filter-field">
                <option value="featured">Noi bat</option>
                <option value="price-asc">Gia tang</option>
                <option value="price-desc">Gia giam</option>
              </select>
            </div>
          </div>

          <div v-if="loading" class="panel empty-state">Dang tai san pham...</div>
          <div v-else-if="error" class="panel empty-state error-state">{{ error }}</div>
          <div v-else class="product-grid">
            <article v-for="product in filteredProducts" :key="product.id" class="product-card">
              <div class="product-thumb">
                <img v-if="product.image" :src="product.image" :alt="product.name" />
                <div v-else class="thumb-fallback">{{ product.brand }}</div>
              </div>
              <h3>{{ product.name }}</h3>
              <div class="spec-box">
                <span>{{ product.cpu }}</span>
                <span>{{ product.gpu }}</span>
                <span>{{ product.ram }}</span>
                <span>{{ product.storage }}</span>
              </div>
              <div class="price-box">
                <span class="old-price" v-if="product.oldPrice">{{ formatPrice(product.oldPrice) }}</span>
                <strong>{{ formatPrice(product.price) }}</strong>
              </div>
              <div class="product-actions">
                <button class="primary-btn" @click="addToCart(product)">Them gio</button>
                <button class="ghost-btn" @click="toggleWishlist(product.id)">
                  {{ wishlistIds.includes(product.id) ? "Bo thich" : "Yeu thich" }}
                </button>
              </div>
            </article>
          </div>
        </section>

        <section class="user-grid">
          <article class="panel">
            <div class="section-head">
              <div>
                <p class="eyebrow">User</p>
                <h3>Chuc nang khi dang nhap bang user</h3>
              </div>
            </div>
            <div class="stack">
              <div class="soft list-card">Xem san pham, tim kiem, loc theo hang va muc gia</div>
              <div class="soft list-card">Them vao gio hang, wishlist, tien hanh dat hang</div>
              <div class="soft list-card">Xem profile va lich su don hang cua tai khoan</div>
              <div class="soft list-card">Neu chua dang nhap thi van xem duoc shop, nhung se can login de mua hang</div>
            </div>
          </article>

          <article class="panel">
            <div class="section-head">
              <div>
                <p class="eyebrow">Tai khoan</p>
                <h3>{{ isLoggedIn ? "Thong tin dang nhap" : "Dang nhap de dung chuc nang" }}</h3>
              </div>
            </div>
            <div v-if="isLoggedIn" class="stack">
              <div class="soft list-card">Ten: {{ authState.user?.name }}</div>
              <div class="soft list-card">Email: {{ authState.user?.email }}</div>
              <div class="soft list-card">Vai tro: {{ authState.user?.role }}</div>
              <button class="primary-btn full" @click="handleLogout">Dang xuat</button>
            </div>
            <div v-else class="stack">
              <div class="soft list-card">Dang nhap user de vao khu vuc mua hang</div>
              <div class="soft list-card">Dang nhap admin de vao dashboard quan tri</div>
              <button class="primary-btn full" @click="openLoginModal">Mo form dang nhap</button>
            </div>
          </article>
        </section>

        <section ref="orderSection" class="order-shell">
          <article class="panel order-form-panel">
            <div class="section-head">
              <div>
                <p class="eyebrow">Don hang</p>
                <h3>Dat hang va giao nhan</h3>
              </div>
              <strong>{{ cartCount }} san pham</strong>
            </div>

            <div v-if="!isLoggedIn" class="stack">
              <div class="soft list-card">Dang nhap tai khoan user de tao va tra cuu don hang.</div>
              <button class="primary-btn" type="button" @click="openLoginModal">Dang nhap de dat hang</button>
            </div>

            <form v-else class="stack" @submit.prevent="submitOrder">
              <div class="order-form-grid">
                <input v-model="checkoutForm.fullName" class="filter-field" placeholder="Ho ten nguoi nhan" />
                <input v-model="checkoutForm.phone" class="filter-field" placeholder="So dien thoai" />
              </div>
              <input v-model="checkoutForm.address" class="filter-field" placeholder="Dia chi nhan hang" />
              <textarea v-model="checkoutForm.note" class="text-field" rows="3" placeholder="Ghi chu giao hang, thoi gian nhan..." />
              <select v-model="checkoutForm.paymentMethod" class="filter-field">
                <option value="COD">COD</option>
                <option value="VNPAY">VNPAY</option>
                <option value="MOMO">MOMO</option>
              </select>
              <p v-if="orderError" class="error-text">{{ orderError }}</p>
              <button class="primary-btn" type="submit" :disabled="orderLoading || !cartItems.length">
                {{ orderLoading ? "Dang tao don..." : "Xac nhan dat hang" }}
              </button>
            </form>
          </article>

          <article class="panel order-history-panel">
            <div class="section-head">
              <div>
                <p class="eyebrow">Tra cuu</p>
                <h3>Lich su don hang</h3>
              </div>
              <button
                v-if="isLoggedIn"
                class="ghost-btn"
                type="button"
                :disabled="orderLoading"
                @click="loadMyOrders"
              >
                Tai lai
              </button>
            </div>

            <div v-if="isLoggedIn" class="order-tools">
              <input v-model="orderSearch" class="filter-field" placeholder="Tim theo ma don, ten nguoi nhan..." />
              <select v-model="orderStatusFilter" class="filter-field">
                <option value="all">Tat ca trang thai</option>
                <option value="pending">Cho xac nhan</option>
                <option value="confirmed">Da xac nhan</option>
                <option value="shipping">Dang giao</option>
                <option value="delivered">Da giao</option>
                <option value="cancelled">Da huy</option>
              </select>
            </div>

            <div v-if="!isLoggedIn" class="soft list-card">Dang nhap de xem lich su don hang cua tai khoan.</div>
            <div v-else-if="!normalizedOrders.length" class="soft list-card">Chua co don hang nao duoc tao.</div>
            <div v-else-if="!filteredOrders.length" class="soft list-card">Khong tim thay don hang phu hop bo loc hien tai.</div>
            <div v-else class="order-list">
              <div v-for="order in filteredOrders" :key="order.id" class="soft list-card order-item">
                <div class="row-between wrap">
                  <div>
                    <strong>{{ order.code }}</strong>
                    <p>{{ order.customer }} • {{ order.phone }}</p>
                  </div>
                  <span class="order-status-chip" :class="order.statusKey">{{ order.statusLabel }}</span>
                </div>
                <div class="order-meta-grid">
                  <span>{{ order.date }}</span>
                  <span>{{ order.paymentMethod }}</span>
                  <strong>{{ order.total }}</strong>
                </div>
                <p>{{ order.address }}</p>
                <div class="row-between wrap">
                  <span>{{ order.itemSummary }}</span>
                  <button
                    v-if="order.canCancel"
                    class="ghost-btn"
                    type="button"
                    :disabled="orderLoading"
                    @click="cancelOrder(order.id)"
                  >
                    Huy don
                  </button>
                </div>
              </div>
            </div>
          </article>
        </section>

        <section class="panel cart-panel">
          <div class="section-head">
            <div>
              <p class="eyebrow">Cart</p>
              <h3>Gio hang</h3>
            </div>
            <strong>{{ cartCount }} san pham</strong>
          </div>
          <div v-if="!cartItems.length" class="empty-state">Chua co san pham nao trong gio hang.</div>
          <div v-else class="stack">
            <div v-for="item in cartItems" :key="item.id" class="soft list-card row-between">
              <div>
                <strong>{{ item.name }}</strong>
                <p>{{ formatPrice(item.price) }} x {{ item.qty }}</p>
              </div>
              <div class="cart-actions">
                <div class="qty-control">
                  <button class="ghost-btn qty-btn" type="button" @click="changeCartQty(item.id, -1)">-</button>
                  <span>{{ item.qty }}</span>
                  <button class="ghost-btn qty-btn" type="button" @click="changeCartQty(item.id, 1)">+</button>
                </div>
                <button class="ghost-btn" @click="removeFromCart(item.id)">Xoa</button>
              </div>
            </div>
            <div class="checkout-row">
              <div>
                <span>Tong tam tinh</span>
                <strong>{{ formatPrice(cartTotal) }}</strong>
              </div>
              <button class="primary-btn" @click="notifyCheckout">Tien hanh dat hang</button>
            </div>
          </div>
        </section>
      </main>
    </template>

    <transition name="fade">
      <div v-if="toast" class="toast" @click="toast = ''">{{ toast }}</div>
    </transition>

    <div v-if="loginOpen" class="modal-backdrop" @click.self="loginOpen = false">
      <div class="modal-card">
        <div class="section-head">
          <div>
            <p class="eyebrow">Authentication</p>
            <h3>Dang nhap he thong</h3>
          </div>
          <button class="ghost-btn" @click="loginOpen = false">Dong</button>
        </div>

        <form class="stack" @submit.prevent="handleLogin">
          <input v-model="loginForm.email" class="modal-field" type="email" placeholder="Email" />
          <input v-model="loginForm.password" class="modal-field" type="password" placeholder="Mat khau" />
          <p v-if="authState.error" class="error-text">{{ authState.error }}</p>
          <button class="primary-btn full" :disabled="authState.loading">
            {{ authState.loading ? "Dang dang nhap..." : "Dang nhap" }}
          </button>
        </form>
      </div>
    </div>

    <div v-if="showroomOpen" class="modal-backdrop" @click.self="showroomOpen = false">
      <div class="modal-card showroom-modal">
        <div class="section-head">
          <div>
            <p class="eyebrow">Showroom</p>
            <h3>He thong cua hang SELL-TEZZ</h3>
          </div>
          <button class="ghost-btn" type="button" @click="showroomOpen = false">Dong</button>
        </div>

        <div class="stack">
          <div v-for="item in showroomLocations" :key="item.name" class="soft list-card showroom-item">
            <strong>{{ item.name }}</strong>
            <p>{{ item.address }}</p>
            <span>{{ item.hours }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from "vue";
import { askLaptopAI } from "./services/aiApi.js";
import { addToCartApi, clearCartApi } from "./services/cartApi.js";
import { cancelOrderApi, createOrderApi, getMyOrdersApi } from "./services/orderApi.js";
import { getProductsApi } from "./services/productApi.js";
import { authState, loginAction, logoutAction } from "./stores/authStore.js";
import { validateAiChatForm } from "./utils/validators.js";

const loginOpen = ref(false);
const loading = ref(false);
const error = ref("");
const search = ref("");
const selectedBrand = ref("Tat ca hang");
const sortBy = ref("featured");
const toast = ref("");
const showroomOpen = ref(false);
const activeAdminTab = ref("Dashboard");
const activePriceTab = ref("Laptop Gaming Best Seller");
const productsSection = ref(null);
const orderSection = ref(null);
const aiLoading = ref(false);
const aiError = ref("");
const orderLoading = ref(false);
const orderError = ref("");
const orderSearch = ref("");
const orderStatusFilter = ref("all");
const selectedAiProductId = ref("");

const products = ref([]);
const cartItems = ref([]);
const wishlistIds = ref([]);
const myOrders = ref([]);

const loginForm = reactive({
  email: "",
  password: "",
});

const aiForm = reactive({
  goal: "gaming",
  budget: "25000000",
  extraNeeds: "Tan nhiet on, man dep, dung lau dai",
  question: "",
});

const checkoutForm = reactive({
  fullName: "",
  phone: "",
  address: "",
  note: "",
  paymentMethod: "COD",
});

const aiResult = ref(null);

const fallbackProducts = [
  { id: "1", name: "Laptop gaming Lenovo LOQ 15IRX10", brand: "Lenovo", cpu: "i7-13650HX", gpu: "RTX 4050", ram: "16 GB", storage: "512 GB", price: 23990000, oldPrice: 25990000, image: "" },
  { id: "2", name: "Laptop gaming Acer Nitro ProPanel", brand: "Acer", cpu: "R5-7535HS", gpu: "RTX 3050", ram: "16 GB", storage: "512 GB", price: 24990000, oldPrice: 27990000, image: "" },
  { id: "3", name: "Laptop gaming Gigabyte G5", brand: "Gigabyte", cpu: "i5-12450H", gpu: "RTX 4050", ram: "16 GB", storage: "512 GB", price: 27990000, oldPrice: 29490000, image: "" },
  { id: "4", name: "Laptop gaming ASUS V16", brand: "ASUS", cpu: "Core 7 240H", gpu: "RTX 3050", ram: "16 GB", storage: "512 GB", price: 22490000, oldPrice: 24490000, image: "" },
  { id: "5", name: "Laptop gaming HP Victus 16", brand: "HP", cpu: "R5-7640HS", gpu: "RTX 4060", ram: "32 GB", storage: "512 GB", price: 24990000, oldPrice: 34490000, image: "" },
  { id: "6", name: "Laptop gaming MSI Katana", brand: "MSI", cpu: "i7-14650HX", gpu: "RTX 5050", ram: "32 GB", storage: "512 GB", price: 48890000, oldPrice: 52990000, image: "" },
];
const showroomLocations = [
  { name: "SELL-TEZZ Quang Trung", address: "27 Quang Trung, Go Vap, TP.HCM", hours: "08:00 - 21:30 moi ngay" },
  { name: "SELL-TEZZ Nguyen Van Cu", address: "189 Nguyen Van Cu, Quan 5, TP.HCM", hours: "08:30 - 21:00 moi ngay" },
  { name: "SELL-TEZZ Le Van Viet", address: "322 Le Van Viet, Thu Duc, TP.HCM", hours: "08:00 - 22:00 moi ngay" },
];

const adminTabs = ["Dashboard", "Products", "Brands", "Categories", "Orders", "Users", "Reviews", "AI / System"];
const priceTabs = ["Laptop Gaming Best Seller", "Laptop Gaming Duoi 25 Trieu", "Laptop Gaming Duoi 30 Trieu", "Laptop Gaming Tren 30 Trieu"];
const aiGoalOptions = [
  { value: "office", label: "Van phong" },
  { value: "coding", label: "Lap trinh" },
  { value: "design", label: "Thiet ke" },
  { value: "gaming", label: "Choi game" },
  { value: "video", label: "Dung video" },
];

const isLoggedIn = computed(() => Boolean(authState.user));
const isAdmin = computed(() => authState.user?.role === "admin");
const cartCount = computed(() => cartItems.value.reduce((sum, item) => sum + item.qty, 0));
const brands = computed(() => [...new Set(products.value.map((item) => item.brand).filter(Boolean))]);
const cartTotal = computed(() => cartItems.value.reduce((sum, item) => sum + item.qty * item.price, 0));
const accountLabel = computed(() => (isLoggedIn.value ? authState.user?.name || authState.user?.email : "Tai khoan"));
const headerActions = computed(() => [
  { key: "hotline", title: "Hotline", value: "1900.5301" },
  { key: "showroom", title: "He thong", value: "Showroom" },
  { key: "orders", title: "Tra cuu", value: "Don hang" },
  { key: "cart", title: "Gio hang", value: String(cartCount.value) },
]);
const normalizedOrders = computed(() =>
  myOrders.value.map((order) => ({
    id: order._id || order.id,
    code: `#${String(order._id || order.id || "").slice(-6).toUpperCase()}`,
    customer: order.shippingInfo?.fullName || authState.user?.name || "Khach hang",
    phone: order.shippingInfo?.phone || "Chua cap nhat",
    address: order.shippingInfo?.address || "Chua cap nhat dia chi",
    paymentMethod: order.paymentMethod || "COD",
    total: formatPrice(order.totalPrice || 0),
    date: new Date(order.createdAt || Date.now()).toLocaleString("vi-VN"),
    statusKey: order.orderStatus || "pending",
    statusLabel: formatOrderStatus(order.orderStatus),
    itemSummary: Array.isArray(order.items) ? `${order.items.length} san pham` : "0 san pham",
    canCancel: ["pending", "confirmed"].includes(order.orderStatus),
  }))
);
const filteredOrders = computed(() => {
  const keyword = orderSearch.value.trim().toLowerCase();

  return normalizedOrders.value.filter((order) => {
    const matchesStatus =
      orderStatusFilter.value === "all" || order.statusKey === orderStatusFilter.value;

    if (!matchesStatus) {
      return false;
    }

    if (!keyword) {
      return true;
    }

    return [order.code, order.customer, order.phone, order.address]
      .join(" ")
      .toLowerCase()
      .includes(keyword);
  });
});
const selectedAiProduct = computed(
  () => products.value.find((item) => item.id === selectedAiProductId.value) || null
);
const selectedGoalLabel = computed(
  () => aiGoalOptions.find((option) => option.value === aiForm.goal)?.label || "Chua chon"
);
const aiSummary = computed(() => {
  if (aiResult.value) {
    return {
      fit: aiResult.value.fit ?? 0,
      verdict: aiResult.value.verdict || "Da phan tich",
      answer: aiResult.value.answer || "AI da tra ve ket qua.",
      reasons: Array.isArray(aiResult.value.reasons) && aiResult.value.reasons.length ? aiResult.value.reasons : ["Da doi chieu cau hinh voi nhu cau su dung."],
      warnings: Array.isArray(aiResult.value.warnings) && aiResult.value.warnings.length ? aiResult.value.warnings : ["Nen xem them tan nhiet, pin va kha nang nang cap."],
    };
  }

  const budget = Number(String(aiForm.budget).replace(/[^\d]/g, "")) || 0;
  if (budget && budget < 18000000) {
    return {
      fit: 68,
      verdict: "Kha phu hop",
      answer: "Hop cho hoc tap, van phong va giai tri nhe. Neu choi game nang thi can can nhac them.",
      reasons: ["Muc gia nay on cho nhu cau co ban.", "Nen uu tien 16GB RAM va SSD 512GB."],
      warnings: ["Khong hop game AAA o setting cao.", "Can xem ky tan nhiet va do sang man hinh."],
    };
  }
  if (budget && budget < 30000000) {
    return {
      fit: 86,
      verdict: "Phu hop cao",
      answer: "Can bang tot giua gaming, code, hoc tap va su dung lau dai.",
      reasons: ["Day la tam gia de chon may co GPU roi rac tot.", "Phu hop nhieu nhu cau cua khach hang trong shop."],
      warnings: ["Nen doi chieu them man hinh, pin va trong luong may."],
    };
  }
  return {
    fit: 94,
    verdict: "Rat phu hop",
    answer: "Co the huong toi may manh cho gaming, design hoac cong viec can hieu nang cao.",
    reasons: ["Ngan sach cao de chon cau hinh manh va dau tu lau dai.", "Phu hop nhom khach can may da nhiem va ben."],
    warnings: ["Khong nen chi nhin GPU, hay so sanh them bao hanh va nhiet do van hanh."],
  };
});

const filteredProducts = computed(() => {
  let items = [...products.value];
  const keyword = search.value.trim().toLowerCase();

  if (selectedBrand.value !== "Tat ca hang") {
    items = items.filter((item) => item.brand === selectedBrand.value);
  }

  if (activePriceTab.value.includes("Duoi 25")) {
    items = items.filter((item) => item.price < 25000000);
  } else if (activePriceTab.value.includes("Duoi 30")) {
    items = items.filter((item) => item.price < 30000000);
  } else if (activePriceTab.value.includes("Tren 30")) {
    items = items.filter((item) => item.price >= 30000000);
  }

  if (keyword) {
    items = items.filter((item) =>
      [item.name, item.brand, item.cpu, item.gpu].join(" ").toLowerCase().includes(keyword)
    );
  }

  if (sortBy.value === "price-asc") items.sort((a, b) => a.price - b.price);
  if (sortBy.value === "price-desc") items.sort((a, b) => b.price - a.price);

  return items;
});

const sectionTitle = computed(() => activePriceTab.value.replace("Laptop Gaming ", ""));

const adminHeadline = computed(() => {
  if (activeAdminTab.value === "Dashboard") return "Tong quan he thong";
  if (activeAdminTab.value === "Products") return "Quan ly san pham";
  if (activeAdminTab.value === "Brands") return "Quan ly thuong hieu";
  if (activeAdminTab.value === "Categories") return "Quan ly danh muc";
  if (activeAdminTab.value === "Orders") return "Quan ly don hang";
  if (activeAdminTab.value === "Users") return "Quan ly nguoi dung";
  if (activeAdminTab.value === "Reviews") return "Quan ly review";
  return "Cau hinh AI va he thong";
});

const adminItems = computed(() => {
  if (activeAdminTab.value === "Dashboard") {
    return [
      "Theo doi doanh thu, san pham, don hang va nguoi dung",
      "Xem nhanh thong ke he thong",
      "Quan ly hoat dong cua website tu mot man hinh duy nhat",
    ];
  }
  if (activeAdminTab.value === "Products") {
    return products.value.slice(0, 6).map((item) => `${item.name} - ${item.brand} - ${formatPrice(item.price)}`);
  }
  if (activeAdminTab.value === "Brands") return brands.value;
  if (activeAdminTab.value === "Categories") return ["Gaming", "Van phong", "Mong nhe", "Do hoa", "Doanh nhan"];
  if (activeAdminTab.value === "Orders") return ["#OD-2041 - Dang xu ly", "#OD-2040 - Da giao", "#OD-2039 - Cho xac nhan"];
  if (activeAdminTab.value === "Users") return ["Nguyen Van A - user", "Tran Van B - admin", "Le Minh C - blocked"];
  if (activeAdminTab.value === "Reviews") return ["Nitro ProPanel - Review can duyet", "MSI Katana - Review bi bao cao"];
  return ["Hoi AI theo san pham", "Kiem tra AI key", "Fallback OpenAI", "Theo doi route / model"];
});

function formatPrice(value) {
  return new Intl.NumberFormat("vi-VN").format(Number(value || 0)) + "d";
}

function formatOrderStatus(status) {
  if (status === "confirmed") return "Da xac nhan";
  if (status === "shipping") return "Dang giao";
  if (status === "delivered") return "Da giao";
  if (status === "cancelled") return "Da huy";
  return "Cho xac nhan";
}

function isMongoId(value) {
  return /^[a-f\d]{24}$/i.test(String(value || ""));
}

function fillCheckoutForm() {
  checkoutForm.fullName = authState.user?.name || checkoutForm.fullName || "";
  checkoutForm.phone = authState.user?.phone || checkoutForm.phone || "";
  checkoutForm.address = authState.user?.address || checkoutForm.address || "";
}

function normalizeProduct(item, index) {
  const brandName =
    typeof item.brand === "string"
      ? item.brand
      : item.brand?.name || item.brand?.title || "Laptop";

  return {
    id: item._id || item.id || String(index),
    name: item.name || "Laptop",
    brand: brandName,
    cpu: item.cpu || "CPU dang cap nhat",
    gpu: item.gpu || "GPU dang cap nhat",
    ram: item.ram || "16 GB",
    storage: item.storage || "512 GB",
    price: Number(item.discountPrice || item.price || 0),
    oldPrice: Number(item.price || 0),
    image: item.thumbnail || item.images?.[0] || "",
  };
}

async function fetchProducts() {
  loading.value = true;
  error.value = "";
  try {
    const data = await getProductsApi();
    const normalized = Array.isArray(data) ? data.map(normalizeProduct) : [];
    products.value = normalized.length ? normalized : fallbackProducts;
  } catch (requestError) {
    products.value = fallbackProducts;
    error.value = "Khong ket noi duoc backend, dang hien du lieu demo.";
  } finally {
    loading.value = false;
  }
}

async function runAiCheck() {
  aiError.value = "";
  const validationMessage = validateAiChatForm(aiForm);
  if (validationMessage) {
    aiError.value = validationMessage;
    return;
  }

  aiLoading.value = true;
  try {
    const response = await askLaptopAI({
      laptop: selectedAiProduct.value
        ? {
            name: selectedAiProduct.value.name,
            brand: selectedAiProduct.value.brand,
            price: selectedAiProduct.value.price,
            cpu: selectedAiProduct.value.cpu,
            gpu: selectedAiProduct.value.gpu,
            ram: selectedAiProduct.value.ram,
            storage: selectedAiProduct.value.storage,
          }
        : null,
      goal: aiForm.goal,
      budget: aiForm.budget,
      extraNeeds: aiForm.extraNeeds,
      question: aiForm.question,
    });
    aiResult.value = response.data || null;
    toast.value = "AI da phan tich xong nhu cau khach hang";
  } catch (requestError) {
    aiError.value = requestError.message || "AI tam thoi khong phan hoi.";
    aiResult.value = {
      fit: aiSummary.value.fit,
      verdict: aiSummary.value.verdict,
      answer: `Dang hien ket qua fallback. ${aiSummary.value.answer}`,
      reasons: aiSummary.value.reasons,
      warnings: aiSummary.value.warnings,
    };
  } finally {
    aiLoading.value = false;
  }
}

async function loadMyOrders() {
  if (!authState.token || authState.user?.role !== "user") {
    myOrders.value = [];
    return;
  }

  orderError.value = "";
  orderLoading.value = true;
  try {
    const result = await getMyOrdersApi();
    myOrders.value = Array.isArray(result) ? result : [];
  } catch (requestError) {
    orderError.value = requestError.message || "Khong tai duoc danh sach don hang.";
  } finally {
    orderLoading.value = false;
  }
}

async function syncCartForCheckout() {
  try {
    await clearCartApi();
  } catch (requestError) {
    if (!String(requestError.message || "").toLowerCase().includes("gio hang")) {
      throw requestError;
    }
  }

  for (const item of cartItems.value) {
    if (!isMongoId(item.id)) {
      throw new Error("Gio hang dang co san pham demo, chua the tao don that voi du lieu nay.");
    }

    await addToCartApi({
      productId: item.id,
      quantity: item.qty,
    });
  }
}

async function submitOrder() {
  orderError.value = "";

  if (!isLoggedIn.value) {
    openLoginModal();
    return;
  }

  if (authState.user?.role !== "user") {
    orderError.value = "Tai khoan admin khong the dat hang o giao dien nay.";
    return;
  }

  if (!cartItems.value.length) {
    orderError.value = "Gio hang dang trong.";
    return;
  }

  if (!checkoutForm.fullName || !checkoutForm.phone || !checkoutForm.address) {
    orderError.value = "Vui long nhap day du thong tin giao hang.";
    return;
  }

  orderLoading.value = true;
  try {
    await syncCartForCheckout();
    await createOrderApi({
      shippingInfo: {
        fullName: checkoutForm.fullName,
        phone: checkoutForm.phone,
        address: checkoutForm.address,
        note: checkoutForm.note,
      },
      paymentMethod: checkoutForm.paymentMethod,
    });

    cartItems.value = [];
    toast.value = "Tao don hang thanh cong.";
    await loadMyOrders();
  } catch (requestError) {
    orderError.value = requestError.message || "Khong the tao don hang luc nay.";
  } finally {
    orderLoading.value = false;
  }
}

async function cancelOrder(orderId) {
  orderError.value = "";
  orderLoading.value = true;
  try {
    await cancelOrderApi(orderId);
    toast.value = "Da huy don hang.";
    await loadMyOrders();
  } catch (requestError) {
    orderError.value = requestError.message || "Khong the huy don hang.";
  } finally {
    orderLoading.value = false;
  }
}

function addToCart(product) {
  if (!isLoggedIn.value) {
    openLoginModal();
    toast.value = "Dang nhap bang user de them vao gio hang";
    return;
  }

  if (isAdmin.value) {
    toast.value = "Tai khoan admin khong mua hang o giao dien user";
    return;
  }

  const found = cartItems.value.find((item) => item.id === product.id);
  if (found) found.qty += 1;
  else cartItems.value.push({ id: product.id, name: product.name, price: product.price, qty: 1 });
  toast.value = `Da them ${product.name} vao gio hang`;
}

function changeCartQty(id, delta) {
  const item = cartItems.value.find((cartItem) => cartItem.id === id);
  if (!item) {
    return;
  }

  const nextQty = item.qty + delta;
  if (nextQty <= 0) {
    removeFromCart(id);
    return;
  }

  item.qty = nextQty;
}

function removeFromCart(id) {
  cartItems.value = cartItems.value.filter((item) => item.id !== id);
  toast.value = "Da xoa san pham khoi gio hang";
}

function toggleWishlist(id) {
  if (!isLoggedIn.value) {
    openLoginModal();
    toast.value = "Dang nhap bang user de su dung wishlist";
    return;
  }

  if (wishlistIds.value.includes(id)) {
    wishlistIds.value = wishlistIds.value.filter((item) => item !== id);
    toast.value = "Da bo san pham khoi wishlist";
  } else {
    wishlistIds.value.push(id);
    toast.value = "Da them san pham vao wishlist";
  }
}

async function handleLogin() {
  authState.error = "";
  try {
    await loginAction({
      email: loginForm.email,
      password: loginForm.password,
    });
    loginOpen.value = false;
    loginForm.password = "";
    toast.value =
      authState.user?.role === "admin"
        ? "Dang nhap admin thanh cong, da chuyen sang trang quan tri"
        : "Dang nhap user thanh cong";
    fillCheckoutForm();
    await loadMyOrders();
  } catch {
    // authState.error handled in store
  }
}

async function handleLogout() {
  await logoutAction();
  myOrders.value = [];
  checkoutForm.fullName = "";
  checkoutForm.phone = "";
  checkoutForm.address = "";
  checkoutForm.note = "";
  toast.value = "Da dang xuat";
}

function notifyCheckout() {
  if (!isLoggedIn.value) {
    openLoginModal();
    return;
  }
  orderSection.value?.scrollIntoView({ behavior: "smooth", block: "start" });
  toast.value = "Da chuyen den khu vuc dat hang.";
}

function openLoginModal() {
  loginOpen.value = true;
}

function handleHeaderAction(action) {
  if (action === "hotline") {
    toast.value = "Lien he hotline 1900.5301 de duoc tu van nhanh.";
    return;
  }

  if (action === "showroom") {
    showroomOpen.value = true;
    return;
  }

  if (action === "orders") {
    if (!isLoggedIn.value) {
      toast.value = "Dang nhap de tra cuu don hang chi tiet.";
      openLoginModal();
      return;
    }
    orderSection.value?.scrollIntoView({ behavior: "smooth", block: "start" });
    toast.value = "Da di chuyen den khu vuc don hang.";
    return;
  }

  if (action === "cart") {
    toast.value = cartItems.value.length
      ? `Gio hang hien co ${cartCount.value} san pham.`
      : "Gio hang hien chua co san pham nao.";
    return;
  }

  if (action === "account") {
    if (!isLoggedIn.value) {
      openLoginModal();
      return;
    }
    toast.value = `Dang dung tai khoan ${accountLabel.value}.`;
  }
}

function scrollToProducts() {
  productsSection.value?.scrollIntoView({ behavior: "smooth", block: "start" });
}

onMounted(() => {
  fetchProducts();
  fillCheckoutForm();
  loadMyOrders();
});
</script>

<style scoped>
:global(*) {
  box-sizing: border-box;
}

:global(body) {
  margin: 0;
  font-family: "Segoe UI", Tahoma, Geneva, Verdana, sans-serif;
  background: #050505;
  color: #fff;
}

:global(button),
:global(input),
:global(select) {
  font: inherit;
}

.app-shell {
  min-height: 100vh;
  background:
    radial-gradient(circle at top, rgba(255, 255, 255, 0.05), transparent 22%),
    linear-gradient(180deg, #020202, #071018 35%, #020202 100%);
  color: #fff;
}

.panel {
  border: 1px solid #212121;
  border-radius: 26px;
  background: rgba(8, 8, 8, 0.9);
  box-shadow: 0 18px 40px rgba(0, 0, 0, 0.25);
}

.soft {
  background: rgba(255, 255, 255, 0.04);
}

.eyebrow {
  margin: 0 0 6px;
  font-size: 12px;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: #9da3ae;
}

.muted,
.soft p,
.header-link,
.spec-box,
.empty-state {
  color: #b2b7c1;
}

.row,
.row-between,
.section-head,
.topbar,
.shop-header-main,
.header-links,
.checkout-row {
  display: flex;
  align-items: center;
  gap: 12px;
}

.row-between,
.section-head,
.topbar,
.shop-header-main,
.checkout-row {
  justify-content: space-between;
}

.wrap {
  flex-wrap: wrap;
}

.primary-btn,
.ghost-btn,
.catalog-btn,
.login-link,
.nav-btn,
.category-chip {
  border-radius: 16px;
  border: 1px solid #333;
  padding: 12px 16px;
  cursor: pointer;
  transition: 0.2s ease;
}

.primary-btn {
  background: #ea1d24;
  color: #fff;
  border-color: #ea1d24;
}

.ghost-btn,
.catalog-btn,
.login-link,
.nav-btn,
.category-chip {
  background: transparent;
  color: #fff;
}

.primary-btn:hover,
.ghost-btn:hover,
.catalog-btn:hover,
.login-link:hover,
.nav-btn:hover,
.category-chip:hover {
  transform: translateY(-1px);
}

.nav-btn.active,
.category-chip.active {
  background: #fff;
  color: #000;
  border-color: #fff;
}

.full {
  width: 100%;
}

.shop-header {
  position: sticky;
  top: 0;
  z-index: 30;
}

.shop-header-top {
  height: 54px;
  background: linear-gradient(90deg, #0477ff, #01a0ff);
}

.shop-header-main {
  padding: 12px 32px;
  background: #e10613;
  gap: 14px;
}

.brand-box {
  min-width: 180px;
}

.brand-mark {
  margin: 0;
  font-size: 30px;
  font-weight: 800;
  letter-spacing: 0.04em;
}

.brand-box small {
  opacity: 0.85;
}

.catalog-btn {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  background: rgba(255, 255, 255, 0.12);
  border-color: rgba(255, 255, 255, 0.16);
  white-space: nowrap;
}

.catalog-icon {
  font-size: 12px;
  letter-spacing: -1px;
}

.search-box {
  flex: 1;
  min-width: 260px;
}

.search-box input,
.filter-field,
.modal-field {
  width: 100%;
  border-radius: 16px;
  border: 1px solid #dadada;
  padding: 14px 16px;
  outline: none;
}

.header-links {
  display: flex;
  align-items: stretch;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 10px;
}

.header-link {
  font-size: 14px;
  line-height: 1.25;
  min-width: 88px;
}

.action-link,
.login-link {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: center;
  min-width: 96px;
  text-align: left;
  background: rgba(255, 255, 255, 0.12);
  border-color: rgba(255, 255, 255, 0.16);
}

.action-link span,
.login-link span {
  font-size: 13px;
  opacity: 0.92;
}

.action-link strong,
.login-link strong {
  font-size: 18px;
  line-height: 1.15;
  color: #fff;
}

.login-link {
  min-width: 150px;
}

.storefront {
  max-width: 1280px;
  margin: 0 auto;
  padding: 28px 20px 56px;
  display: grid;
  gap: 24px;
}

.hero-banner {
  display: grid;
  grid-template-columns: 1.1fr 0.9fr;
  gap: 24px;
  padding: 28px;
  background:
    radial-gradient(circle at center, rgba(73, 210, 255, 0.12), transparent 25%),
    linear-gradient(135deg, #050505, #09141d 48%, #050505);
}

.hero-copy h1 {
  margin: 0 0 14px;
  font-size: clamp(34px, 5vw, 64px);
  line-height: 1.02;
}

.hero-copy p {
  margin: 0 0 18px;
  color: #d7dce4;
  line-height: 1.7;
}

.hero-panel {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
  align-content: center;
}

.hero-chip {
  padding: 18px;
  border-radius: 20px;
  border: 1px solid #2a3d45;
  background: linear-gradient(180deg, rgba(53, 118, 153, 0.28), rgba(6, 18, 26, 0.7));
  text-align: center;
  font-weight: 700;
}

.category-bar {
  padding: 18px;
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  justify-content: center;
}

.ai-check-grid {
  display: grid;
  grid-template-columns: 1.05fr 0.95fr;
  gap: 24px;
}

.ai-intro,
.ai-form-panel,
.ai-result-panel {
  padding: 24px;
}

.ai-copy {
  margin: 0 0 18px;
  color: #d7dce4;
  line-height: 1.7;
}

.ai-summary-grid,
.ai-result-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}

.ai-result-grid {
  grid-template-columns: 1.1fr 1fr 1fr;
}

.order-shell {
  display: grid;
  grid-template-columns: 0.95fr 1.05fr;
  gap: 24px;
}

.order-form-panel,
.order-history-panel {
  padding: 24px;
}

.order-form-grid,
.order-meta-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}

.order-list {
  display: grid;
  gap: 14px;
}

.order-tools {
  display: grid;
  grid-template-columns: 1.2fr 0.8fr;
  gap: 14px;
  margin-bottom: 14px;
}

.order-item {
  display: grid;
  gap: 12px;
}

.order-status-chip {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 120px;
  padding: 8px 14px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  font-size: 13px;
  font-weight: 700;
  color: #fff;
}

.order-status-chip.pending,
.order-status-chip.confirmed {
  background: rgba(255, 196, 0, 0.14);
}

.order-status-chip.shipping {
  background: rgba(42, 148, 255, 0.2);
}

.order-status-chip.delivered {
  background: rgba(14, 170, 94, 0.22);
}

.order-status-chip.cancelled {
  background: rgba(234, 29, 36, 0.18);
}

.cart-actions {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.qty-control {
  display: inline-flex;
  align-items: center;
  gap: 10px;
}

.qty-btn {
  min-width: 42px;
  padding-inline: 0;
}

.showroom-modal {
  width: min(680px, 100%);
  padding: 24px;
}

.showroom-item {
  display: grid;
  gap: 6px;
}

.showroom-item span {
  color: #b2b7c1;
}

.text-field {
  width: 100%;
  border-radius: 16px;
  border: 1px solid #dadada;
  padding: 14px 16px;
  outline: none;
  resize: vertical;
  min-height: 96px;
}

.plain-list {
  margin: 0;
  padding-left: 18px;
  color: #d7dce4;
  display: grid;
  gap: 8px;
}

.plain-list li {
  line-height: 1.5;
}

.product-section {
  display: grid;
  gap: 18px;
}

.section-title {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  align-items: end;
}

.section-title h2,
.section-head h3,
.topbar h1,
.admin-sidebar h2 {
  margin: 0;
}

.section-controls {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.filter-field {
  min-width: 180px;
  background: #fff;
}

.product-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 18px;
}

.product-card {
  border-radius: 18px;
  background: #fff;
  color: #111;
  padding: 16px;
  display: grid;
  gap: 12px;
}

.product-thumb {
  aspect-ratio: 1 / 1;
  border-radius: 14px;
  background: #f2f2f2;
  overflow: hidden;
  display: grid;
  place-items: center;
}

.product-thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.thumb-fallback {
  color: #888;
  font-weight: 700;
}

.product-card h3 {
  margin: 0;
  font-size: 20px;
  line-height: 1.35;
}

.spec-box {
  display: grid;
  gap: 6px;
  padding: 12px;
  border-radius: 12px;
  background: #f3f3f3;
  font-size: 14px;
}

.price-box {
  display: grid;
  gap: 4px;
}

.old-price {
  text-decoration: line-through;
  color: #7a7a7a;
}

.price-box strong {
  color: #e10613;
  font-size: 28px;
}

.product-actions {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}

.user-grid {
  display: grid;
  grid-template-columns: 1fr 0.8fr;
  gap: 24px;
}

.cart-panel,
.admin-sidebar,
.topbar,
.modal-card {
  padding: 24px;
}

.stack {
  display: grid;
  gap: 12px;
}

.list-card {
  padding: 14px 16px;
  border-radius: 16px;
  border: 1px solid #272727;
}

.checkout-row {
  margin-top: 8px;
  padding-top: 12px;
  border-top: 1px solid #2c2c2c;
}

.checkout-row span {
  display: block;
  color: #abb1bb;
}

.checkout-row strong {
  font-size: 24px;
}

.admin-layout {
  min-height: 100vh;
  display: grid;
  grid-template-columns: 280px 1fr;
  gap: 24px;
  padding: 24px;
}

.admin-menu {
  display: grid;
  gap: 10px;
  margin: 20px 0;
}

.badge {
  display: inline-flex;
  align-items: center;
  padding: 6px 10px;
  border-radius: 999px;
  background: #fff;
  color: #000;
  font-size: 12px;
  font-weight: 700;
}

.admin-profile p {
  margin: 8px 0 14px;
}

.admin-main {
  display: grid;
  gap: 24px;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 18px;
}

.stat-card {
  padding: 22px;
}

.stat-card span {
  color: #abb1bb;
}

.stat-card strong {
  display: block;
  margin-top: 10px;
  font-size: 34px;
}

.admin-content-grid {
  display: grid;
  grid-template-columns: 1.15fr 0.85fr;
  gap: 24px;
}

.empty-state {
  padding: 20px;
  border-radius: 18px;
}

.error-state {
  color: #ffb0b0;
}

.toast {
  position: fixed;
  right: 24px;
  bottom: 24px;
  z-index: 60;
  background: #fff;
  color: #000;
  padding: 14px 18px;
  border-radius: 16px;
  box-shadow: 0 18px 38px rgba(0, 0, 0, 0.35);
  cursor: pointer;
}

.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.62);
  display: grid;
  place-items: center;
  padding: 20px;
  z-index: 70;
}

.modal-card {
  width: min(460px, 100%);
  border-radius: 22px;
  background: #fff;
  color: #111;
}

.modal-field {
  background: #fff;
}

.error-text {
  margin: 0;
  color: #d93025;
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
  .hero-banner,
  .ai-check-grid,
  .order-shell,
  .user-grid,
  .admin-layout,
  .admin-content-grid {
    grid-template-columns: 1fr;
  }

  .product-grid,
  .stats-grid,
  .ai-summary-grid,
  .ai-result-grid,
  .order-tools,
  .order-form-grid,
  .order-meta-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .shop-header-main,
  .section-title,
  .topbar {
    flex-direction: column;
    align-items: stretch;
  }

  .header-links {
    justify-content: flex-start;
  }
}

@media (max-width: 768px) {
  .storefront,
  .admin-layout {
    padding: 16px;
  }

  .shop-header-main {
    padding: 12px 16px;
  }

  .product-grid,
  .stats-grid,
  .ai-summary-grid,
  .ai-result-grid,
  .order-tools,
  .order-form-grid,
  .order-meta-grid {
    grid-template-columns: 1fr;
  }

  .hero-panel,
  .product-actions {
    grid-template-columns: 1fr;
  }

  .header-links {
    width: 100%;
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .header-link,
  .login-link,
  .catalog-btn {
    width: 100%;
  }

  .action-link,
  .login-link {
    min-width: 0;
  }
}
</style>



