<script setup>
import { computed, nextTick, onMounted, reactive, ref, watch } from "vue";
import { askLaptopAI, checkAiKey } from "./services/aiApi.js";
import {
  addToCartApi,
  clearCartApi,
  getCartApi,
  removeCartItemApi,
  updateCartItemApi,
} from "./services/cartApi.js";
import { createOrderApi, getMyOrdersApi } from "./services/orderApi.js";
import { getProductsApi } from "./services/productApi.js";
import {
  getWishlistApi,
  removeFromWishlistApi,
  toggleWishlistApi,
} from "./services/wishlistApi.js";
import { AI_GOAL_OPTIONS } from "./utils/constants.js";
import { validateAiChatForm } from "./utils/validators.js";
import LoginPage from "./pages/user/LoginPage.vue";
import RegisterPage from "./pages/user/RegisterPage.vue";
import ForgotPasswordPage from "./pages/user/ForgotPasswordPage.vue";
import ChangePasswordCard from "./pages/user/ChangePasswordCard.vue";
import {
  authState,
  changePasswordAction,
  forgotPasswordAction,
  loginAction,
  logoutAction,
  resetPasswordAction,
  registerAction,
} from "./stores/authStore.js";

const categoryOptions = ["Gaming", "Văn phòng", "Mỏng nhẹ", "Đồ họa", "Sinh viên", "Doanh nhân"];
const brandOptions = ["ASUS", "Dell", "Lenovo", "Acer", "HP", "MSI", "Apple"];

const serviceCards = [
  { title: "Giao hàng toàn quốc", desc: "Nhận máy nhanh, được kiểm tra trước khi thanh toán." },
  { title: "Bảo hành chính hãng", desc: "Hỗ trợ theo chính sách từng dòng máy và nhà sản xuất." },
  { title: "Cam kết chính hãng", desc: "Thông tin rõ ràng, tem và serial minh bạch." },
  { title: "Tư vấn AI thông minh", desc: "Gợi ý laptop theo nhu cầu sử dụng và mức ngân sách." },
];

const adminFeatures = [
  "Quản lý người dùng, khóa mở khóa và cập nhật quyền.",
  "Quản lý sản phẩm, thương hiệu, danh mục và tồn kho.",
  "Quản lý đơn hàng, trạng thái giao hàng và thanh toán.",
  "Theo dõi cấu hình AI, kiểm tra key và tuyến fallback.",
  "Kiểm soát bảo mật, validate input và middleware hệ thống.",
];

const systemFeatures = [
  "JWT authentication và phân quyền user/admin.",
  "Validate body, query, params và ObjectId ở backend.",
  "Seeder thương hiệu, danh mục và sản phẩm để demo dữ liệu.",
  "Xử lý lỗi tập trung, route not found và kết nối MongoDB.",
];

const userMenu = ["Sản phẩm", "Thương hiệu", "AI tư vấn", "Wishlist", "Giỏ hàng", "Tài khoản"];
const adminMenu = ["Dashboard", "Người dùng", "Sản phẩm", "Thương hiệu", "Đơn hàng", "AI", "Cấu hình"];

const products = ref([]);
const selectedProductId = ref("");
const loading = ref(false);
const error = ref("");
const authMode = ref("login");
const authOpen = ref(!authState.user);
const searchTerm = ref("");
const activeSort = ref("best");
const activeUserSection = ref("products");
const cartLoading = ref(false);
const cartError = ref("");
const wishlistLoading = ref(false);
const wishlistError = ref("");
const checkoutMessage = ref("");
const activeAdminTab = ref("Dashboard");

const productsSection = ref(null);
const brandsSection = ref(null);
const wishlistSection = ref(null);
const aiSection = ref(null);
const cartSection = ref(null);
const adminSection = ref(null);

const aiForm = reactive({
  goal: "office",
  budget: "25000000",
  extraNeeds: "Pin lâu, máy gọn, chạy ổn định",
  question: "",
});

const aiState = reactive({ loading: false, error: "", result: null });
const aiHealth = reactive({ loading: false, error: "", activeProvider: "", statuses: [] });
const authFeedback = reactive({ success: "" });

const loginForm = reactive({ email: "", password: "" });
const registerForm = reactive({ name: "", email: "", password: "" });
const forgotForm = reactive({ email: "" });
const resetPasswordForm = reactive({ token: "", password: "" });
const changePasswordForm = reactive({ currentPassword: "", newPassword: "" });

const chatMessages = ref([
  {
    id: 1,
    role: "assistant",
    text: "Chào bạn, mình là AI tư vấn của SELL-TEZZ. Bạn có thể hỏi tự do hoặc chọn một laptop để mình phân tích cụ thể hơn.",
  },
]);

const cartItems = ref([]);
const wishlistItems = ref([]);

const recentOrders = ref([
  { id: "#OD-2041", customer: "Nguyễn Văn A", total: "32.990.000đ", status: "Đang xử lý" },
  { id: "#OD-2040", customer: "Phạm Thị B", total: "27.990.000đ", status: "Đã giao" },
  { id: "#OD-2039", customer: "Trần Đức C", total: "23.990.000đ", status: "Chờ xác nhận" },
  { id: "#OD-2038", customer: "Lê Minh D", total: "38.490.000đ", status: "Đã hủy" },
]);

const currency = new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND", maximumFractionDigits: 0 });
const sectionRefs = {
  products: productsSection,
  brands: brandsSection,
  ai: aiSection,
  wishlist: wishlistSection,
  cart: cartSection,
};

const currentRole = computed(() => {
  if (authState.user?.role === "admin") return "admin";
  if (authState.user?.role === "user") return "user";
  return "user";
});

const isRoleLocked = computed(() => Boolean(authState.user));
const isAuthenticated = computed(() => Boolean(authState.user));
const selectedProduct = computed(() => products.value.find((product) => product._id === selectedProductId.value) || null);
const filteredProducts = computed(() => {
  const keyword = searchTerm.value.trim().toLowerCase();
  let items = [...products.value];

  if (keyword) {
    items = items.filter((product) =>
      [
        product.name,
        product.brand,
        product.cpu,
        product.gpu,
        product.category,
      ]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(keyword))
    );
  }

  if (activeSort.value === "new") {
    items.sort(
      (first, second) =>
        new Date(second.createdAt || 0).getTime() -
        new Date(first.createdAt || 0).getTime()
    );
  } else {
    items.sort((first, second) => Number(second.sold || 0) - Number(first.sold || 0));
  }

  return items;
});
const storefrontProducts = computed(() => filteredProducts.value.slice(0, 6));
const cartCount = computed(() => cartItems.value.reduce((sum, item) => sum + item.quantity, 0));
const wishlistCount = computed(() => wishlistItems.value.length);
const wishlistIds = computed(
  () => new Set(wishlistItems.value.map((product) => String(product._id || product.id || "")))
);
const subtotal = computed(() => cartItems.value.reduce((sum, item) => sum + item.price * item.quantity, 0));
const discount = computed(() => (subtotal.value > 0 ? 2000000 : 0));
const finalTotal = computed(() => Math.max(subtotal.value - discount.value, 0));

const authPanelTitle = computed(() => {
  if (authState.user) return `Xin chào, ${authState.user.name || authState.user.email}`;
  if (authMode.value === "forgot") return "Quên mật khẩu";
  return authMode.value === "login" ? "Đăng nhập" : "Đăng ký";
});

const adminStats = computed(() => [
  { title: "Người dùng", value: authState.user?.role === "admin" ? "12.480" : "Live" },
  { title: "Sản phẩm", value: String(products.value.length || 0) },
  { title: "Đơn hàng", value: "8.042" },
  { title: "Doanh thu", value: "4,8 tỷ" },
]);

const aiBudgetReview = computed(() => {
  const budget = Number(aiForm.budget) || 0;
  if (budget <= 18000000) {
    return {
      score: 70,
      level: "Khá phù hợp",
      summary: "Phù hợp học tập, văn phòng và giải trí nhẹ.",
      reason: "Ưu tiên laptop có 16GB RAM và SSD 512GB để dùng ổn định lâu dài.",
      warning: "Nếu bạn chơi game nặng hoặc dựng video, nên nâng ngân sách lên trên 22 triệu.",
    };
  }
  if (budget <= 30000000) {
    return {
      score: 87,
      level: "Phù hợp cao",
      summary: "Cân bằng tốt giữa hiệu năng, thiết kế và độ bền.",
      reason: "Nhóm giá này đáp ứng tốt nhu cầu code, gaming phổ thông và edit ảnh/video tầm trung.",
      warning: "Nên kiểm tra thêm tản nhiệt, chất lượng màn hình và số cổng kết nối.",
    };
  }
  return {
    score: 95,
    level: "Rất phù hợp",
    summary: "Đủ ngân sách để chọn máy mạnh và đầu tư lâu dài.",
    reason: "Bạn có thể hướng tới máy có RTX 4060 trở lên hoặc ultrabook cao cấp màn đẹp, pin tốt.",
    warning: "Không nên chọn chỉ theo cấu hình, hãy so sánh luôn bảo hành và trải nghiệm thực tế.",
  };
});

async function fetchProducts() {
  loading.value = true;
  error.value = "";
  try {
    const data = await getProductsApi();
    products.value = Array.isArray(data) ? data : [];
    if (!selectedProductId.value && products.value.length > 0) selectedProductId.value = products.value[0]._id;
  } catch (fetchError) {
    error.value = fetchError.message;
  } finally {
    loading.value = false;
  }
}

function normalizeCartItems(cart) {
  return Array.isArray(cart?.items)
    ? cart.items.map((item) => ({
        id: item.product?._id || item.product,
        productId: item.product?._id || item.product,
        name: item.product?.name || item.name || "Sản phẩm",
        specs:
          [item.product?.cpu, item.product?.gpu, item.product?.ram, item.product?.storage]
            .filter(Boolean)
            .join(" • ") || "Thông tin cấu hình đang cập nhật",
        price: Number(item.price || item.product?.discountPrice || item.product?.price || 0),
        quantity: Number(item.quantity || 1),
      }))
    : [];
}

function normalizeWishlistItems(wishlist) {
  return Array.isArray(wishlist?.products) ? wishlist.products : [];
}

async function loadCart() {
  if (!authState.token) {
    cartItems.value = [];
    return;
  }

  cartLoading.value = true;
  cartError.value = "";

  try {
    const cart = await getCartApi();
    cartItems.value = normalizeCartItems(cart);
  } catch (requestError) {
    cartError.value = requestError.message;
  } finally {
    cartLoading.value = false;
  }
}

async function loadWishlist() {
  if (!authState.token) {
    wishlistItems.value = [];
    return;
  }

  wishlistLoading.value = true;
  wishlistError.value = "";

  try {
    const wishlist = await getWishlistApi();
    wishlistItems.value = normalizeWishlistItems(wishlist);
  } catch (requestError) {
    wishlistError.value = requestError.message;
  } finally {
    wishlistLoading.value = false;
  }
}

async function loadMyOrders() {
  if (!authState.token || authState.user?.role !== "user") {
    return;
  }

  try {
    const orders = await getMyOrdersApi();
    recentOrders.value = Array.isArray(orders)
      ? orders.slice(0, 4).map((order) => ({
          id: `#${String(order._id || "").slice(-6).toUpperCase()}`,
          customer: order.shippingInfo?.fullName || authState.user?.name || "Khách hàng",
          total: currency.format(order.totalPrice || 0),
          status: order.orderStatus || "pending",
        }))
      : recentOrders.value;
  } catch {
    // Keep current demo orders if the backend request fails.
  }
}

async function scrollToSection(sectionRef) {
  await nextTick();
  sectionRef.value?.scrollIntoView({ behavior: "smooth", block: "start" });
}

async function navigateToSection(sectionKey) {
  activeUserSection.value = sectionKey;

  if (sectionKey === "profile") {
    openAuthPanel(authState.user ? "profile" : "login");
    return;
  }

  const target = sectionRefs[sectionKey];
  if (!target) {
    return;
  }

  await scrollToSection(target);
}

function filterByKeyword(value) {
  searchTerm.value = value;
  navigateToSection("products");
}

function openWishlistShortcut() {
  if (!authState.token) {
    openAuthPanel("login");
    return;
  }

  navigateToSection("wishlist");
}

function openAuthPanel(mode = "login") {
  authMode.value = mode;
  authOpen.value = true;
}

function closeAuthPanel() {
  if (!authState.user) {
    return;
  }

  authOpen.value = false;
}

function selectProduct(productId) {
  selectedProductId.value = productId;
  aiState.error = "";
  aiState.result = null;
}

function isWishlisted(productId) {
  return wishlistIds.value.has(String(productId));
}

function getProductImage(product) {
  return product?.thumbnail || product?.images?.[0] || "";
}

function getProductBadgeText(product) {
  return product?.brand || product?.category || "Laptop";
}

async function toggleWishlist(product) {
  if (!authState.token) {
    openAuthPanel("login");
    return;
  }

  wishlistLoading.value = true;
  wishlistError.value = "";

  try {
    const result = await toggleWishlistApi(product._id);
    wishlistItems.value = normalizeWishlistItems(result.wishlist);
  } catch (requestError) {
    wishlistError.value = requestError.message;
  } finally {
    wishlistLoading.value = false;
  }
}

async function removeWishlistItem(productId) {
  wishlistLoading.value = true;
  wishlistError.value = "";

  try {
    const result = await removeFromWishlistApi(productId);
    wishlistItems.value = normalizeWishlistItems(result.wishlist);
  } catch (requestError) {
    wishlistError.value = requestError.message;
  } finally {
    wishlistLoading.value = false;
  }
}

async function moveWishlistItemToCart(product) {
  await handleAddToCart(product);

  if (cartError.value) {
    return;
  }

  await removeWishlistItem(product._id);
  activeUserSection.value = "cart";
  scrollToSection(cartSection);
}

async function handleAddToCart(product) {
  if (!authState.token) {
    openAuthPanel("login");
    return;
  }

  cartLoading.value = true;
  cartError.value = "";

  try {
    const result = await addToCartApi({
      productId: product._id,
      quantity: 1,
    });
    cartItems.value = normalizeCartItems(result.cart);
    activeUserSection.value = "cart";
    scrollToSection(cartSection);
  } catch (requestError) {
    cartError.value = requestError.message;
  } finally {
    cartLoading.value = false;
  }
}

async function handleBuyNow(product) {
  await handleAddToCart(product);
  if (!cartError.value) {
    scrollToSection(cartSection);
  }
}

async function updateCartQuantity(item, nextQuantity) {
  if (nextQuantity <= 0) {
    await removeCartItem(item);
    return;
  }

  cartLoading.value = true;
  cartError.value = "";

  try {
    const result = await updateCartItemApi(item.productId, {
      quantity: nextQuantity,
    });
    cartItems.value = normalizeCartItems(result.cart);
  } catch (requestError) {
    cartError.value = requestError.message;
  } finally {
    cartLoading.value = false;
  }
}

async function removeCartItem(item) {
  cartLoading.value = true;
  cartError.value = "";

  try {
    const result = await removeCartItemApi(item.productId);
    cartItems.value = normalizeCartItems(result.cart);
  } catch (requestError) {
    cartError.value = requestError.message;
  } finally {
    cartLoading.value = false;
  }
}

async function handleCheckout() {
  checkoutMessage.value = "";

  if (!authState.token) {
    openAuthPanel("login");
    return;
  }

  if (!cartItems.value.length) {
    checkoutMessage.value = "Giỏ hàng đang trống.";
    return;
  }

  try {
    const result = await createOrderApi({
      shippingInfo: {
        fullName: authState.user?.name || "Khách hàng SELL-TEZZ",
        phone: authState.user?.phone || "0900000000",
        address: authState.user?.address || "Địa chỉ demo SELL-TEZZ",
      },
      paymentMethod: "COD",
    });

    checkoutMessage.value = result.message || "Đặt hàng thành công.";
    await loadCart();
    await loadMyOrders();
  } catch (requestError) {
    checkoutMessage.value = requestError.message;
  }
}

async function handleClearCart() {
  cartLoading.value = true;
  cartError.value = "";

  try {
    await clearCartApi();
    await loadCart();
  } catch (requestError) {
    cartError.value = requestError.message;
  } finally {
    cartLoading.value = false;
  }
}

async function runAiReview() {
  const validationMessage = validateAiChatForm(aiForm);
  if (validationMessage) {
    aiState.error = validationMessage;
    return;
  }
  aiState.loading = true;
  aiState.error = "";
  aiState.result = null;
  chatMessages.value.push({ id: Date.now(), role: "user", text: aiForm.question });
  try {
    const response = await askLaptopAI({
      laptop: selectedProduct.value
        ? {
            name: selectedProduct.value.name,
            brand: selectedProduct.value.brand,
            price: selectedProduct.value.discountPrice || selectedProduct.value.price,
            cpu: selectedProduct.value.cpu,
            gpu: selectedProduct.value.gpu,
            ram: selectedProduct.value.ram,
            storage: selectedProduct.value.storage,
            display: selectedProduct.value.screen,
            summary: selectedProduct.value.description,
          }
        : null,
      goal: aiForm.goal,
      budget: aiForm.budget,
      extraNeeds: aiForm.extraNeeds,
      question: aiForm.question,
    });
    aiState.result = response.data;
    chatMessages.value.push({ id: Date.now() + 1, role: "assistant", text: `${response.provider ? `[${response.provider}] ` : ""}${response.data.answer}` });
    aiForm.question = "";
  } catch (requestError) {
    aiState.error = requestError.message;
    chatMessages.value.push({ id: Date.now() + 1, role: "assistant", text: `Không thể trả lời lúc này: ${requestError.message}` });
  } finally {
    aiState.loading = false;
  }
}

async function runKeyCheck() {
  aiHealth.loading = true;
  aiHealth.error = "";
  try {
    const result = await checkAiKey();
    aiHealth.activeProvider = result.activeProvider || "";
    aiHealth.statuses = Array.isArray(result.statuses) ? result.statuses : [];
  } catch (healthError) {
    aiHealth.error = healthError.message || "Route kiểm tra key hiện cần đăng nhập admin ở backend.";
  } finally {
    aiHealth.loading = false;
  }
}

async function submitLogin() {
  authFeedback.success = "";
  if (!loginForm.email || !loginForm.password) {
    authState.error = "Nhập email và mật khẩu trước khi đăng nhập.";
    return;
  }
  await loginAction({ email: loginForm.email, password: loginForm.password });
  loginForm.password = "";
  authOpen.value = false;
  await loadCart();
  await loadWishlist();
  await loadMyOrders();
}

async function submitRegister() {
  authFeedback.success = "";
  if (!registerForm.name || !registerForm.email || !registerForm.password) {
    authState.error = "Nhập đầy đủ họ tên, email và mật khẩu.";
    return;
  }
  if (registerForm.password.length < 6) {
    authState.error = "Mật khẩu cần ít nhất 6 ký tự.";
    return;
  }
  await registerAction({ name: registerForm.name, email: registerForm.email, password: registerForm.password });
  registerForm.password = "";
  authOpen.value = false;
  await loadCart();
  await loadWishlist();
}

async function submitForgotPassword() {
  authFeedback.success = "";
  if (!forgotForm.email) {
    authState.error = "Nhập email trước khi gửi yêu cầu quên mật khẩu.";
    return;
  }
  const result = await forgotPasswordAction({ email: forgotForm.email });
  authFeedback.success = result.message || "Yêu cầu quên mật khẩu đã được gửi.";
}

async function submitResetPassword() {
  authFeedback.success = "";
  if (!resetPasswordForm.token || !resetPasswordForm.password) {
    authState.error = "Nhập reset token và mật khẩu mới.";
    return;
  }
  if (resetPasswordForm.password.length < 6) {
    authState.error = "Mật khẩu mới cần ít nhất 6 ký tự.";
    return;
  }
  const result = await resetPasswordAction({ token: resetPasswordForm.token, password: resetPasswordForm.password });
  authFeedback.success = result.message || "Đặt lại mật khẩu thành công.";
  resetPasswordForm.token = "";
  resetPasswordForm.password = "";
  authMode.value = "login";
}

async function submitChangePassword() {
  authFeedback.success = "";
  if (!changePasswordForm.currentPassword || !changePasswordForm.newPassword) {
    authState.error = "Nhập mật khẩu hiện tại và mật khẩu mới.";
    return;
  }
  if (changePasswordForm.newPassword.length < 6) {
    authState.error = "Mật khẩu mới cần ít nhất 6 ký tự.";
    return;
  }
  const result = await changePasswordAction({ currentPassword: changePasswordForm.currentPassword, newPassword: changePasswordForm.newPassword });
  authFeedback.success = result.message || "Đổi mật khẩu thành công.";
  changePasswordForm.currentPassword = "";
  changePasswordForm.newPassword = "";
}

onMounted(fetchProducts);

onMounted(() => {
  if (!authState.user) {
    authMode.value = "login";
    authOpen.value = true;
  }
});

watch(
  () => authState.token,
  async (token) => {
    if (!token) {
      cartItems.value = [];
      wishlistItems.value = [];
      authMode.value = "login";
      authOpen.value = true;
      return;
    }

    authOpen.value = false;
    await loadCart();
    await loadWishlist();
    await loadMyOrders();
  },
  { immediate: true }
);
</script>

<template>
  <div class="ecom-shell">
    <div class="page-glow page-glow-left"></div>
    <div class="page-glow page-glow-right"></div>

    <div class="app-wrap">
      <div v-if="isAuthenticated" class="top-switch">
        <div>
          <p class="small-label">SELL-TEZZ</p>
          <h1>{{ currentRole === "admin" ? "Admin Dashboard" : "User Storefront" }}</h1>
        </div>
        <div class="switch-actions">
          <button class="switch-pill active" disabled>
            {{ currentRole === "admin" ? "Tài khoản Admin" : "Tài khoản User" }}
          </button>
        </div>
      </div>

      <template v-if="isAuthenticated && currentRole === 'user'">
        <header class="store-header">
          <div class="brand-mark">
            <img class="brand-mark-logo" src="/sell-tezz-logo.svg" alt="Logo SELL-TEZZ" />
            <div>
              <p class="brand-name">SELL-TEZZ</p>
              <p class="brand-sub">Premium Laptop Store</p>
            </div>
          </div>
          <label class="header-search">
            <input v-model="searchTerm" type="text" placeholder="Tìm laptop theo tên, CPU, GPU, hãng..." />
          </label>
          <div class="header-actions">
            <button class="nav-chip" :class="{ active: activeUserSection === 'products' }" @click="navigateToSection('products')">Sản phẩm</button>
            <button class="nav-chip" :class="{ active: activeUserSection === 'brands' }" @click="navigateToSection('brands')">Thương hiệu</button>
            <button class="nav-chip" :class="{ active: activeUserSection === 'ai' }" @click="navigateToSection('ai')">AI tư vấn</button>
            <button class="icon-chip wishlist-chip" :class="{ active: activeUserSection === 'wishlist' }" type="button" @click="openWishlistShortcut">♥<span v-if="wishlistCount">{{ wishlistCount }}</span></button>
            <button class="icon-chip cart-chip" :class="{ active: activeUserSection === 'cart' }" type="button" @click="navigateToSection('cart')">🛒<span>{{ cartCount }}</span></button>
            <button class="icon-chip" :class="{ active: activeUserSection === 'profile' }" type="button" @click="navigateToSection('profile')">
              {{ authState.user ? authState.user.name?.charAt(0)?.toUpperCase() || "U" : "👤" }}
            </button>
          </div>
        </header>

        <section class="hero-grid" :class="{ 'active-section': activeUserSection === 'products' }" ref="productsSection">
          <article class="hero-card hero-main">
            <span class="hero-badge">Laptop chính hãng • Giá tốt • AI tư vấn</span>
            <h2>Chọn đúng laptop cho đúng nhu cầu.</h2>
            <p>SELL-TEZZ mang đến giao diện bán hàng hiện đại với tìm kiếm mạnh, lọc sâu theo cấu hình, wishlist, giỏ hàng, đặt hàng và AI phân tích nhu cầu mua laptop như một chuyên viên tư vấn thực thụ.</p>
            <div class="hero-buttons">
              <button class="primary-cta" @click="scrollToSection(productsSection)">Mua ngay</button>
              <button class="secondary-cta" @click="scrollToSection(productsSection)">Khám phá sản phẩm</button>
            </div>
            <div class="hero-stats">
              <div class="mini-stat"><strong>{{ products.length || '1.200+' }}</strong><span>Sản phẩm chính hãng</span></div>
              <div class="mini-stat"><strong>{{ brandOptions.length }}</strong><span>Thương hiệu lớn</span></div>
              <div class="mini-stat"><strong>24/7</strong><span>AI hỗ trợ tư vấn</span></div>
            </div>
          </article>

          <article class="hero-card hero-ai">
            <div class="section-headline"><div><p class="small-label">AI Laptop Advisor</p><h3>Tư vấn theo ngân sách và nhu cầu</h3></div></div>
            <div class="dark-box">
              <p class="muted-text">Ngân sách hiện tại</p>
              <strong class="money-large">{{ Number(aiForm.budget || 0).toLocaleString('vi-VN') }}đ</strong>
              <input v-model="aiForm.budget" type="range" min="12000000" max="45000000" step="1000000" class="budget-slider" />
            </div>
            <div class="dark-box">
              <div class="row-between"><span class="muted-text">Mức độ phù hợp</span><span class="state-badge">{{ aiBudgetReview.level }}</span></div>
              <div class="progress-track"><span class="progress-fill" :style="{ width: `${aiBudgetReview.score}%` }"></span></div>
              <p class="score-big">{{ aiBudgetReview.score }}%</p>
              <p class="body-copy">{{ aiBudgetReview.summary }}</p>
              <div class="inner-note">
                <p><strong>Lý do chính:</strong> {{ aiBudgetReview.reason }}</p>
                <p><strong>Cảnh báo:</strong> {{ aiBudgetReview.warning }}</p>
              </div>
            </div>
            <button class="primary-cta wide" @click="scrollToSection(aiSection)">Bắt đầu tư vấn AI</button>
          </article>
        </section>

        <section class="service-grid">
          <article v-for="item in serviceCards" :key="item.title" class="service-card">
            <div class="service-icon">{{ item.title.charAt(0) }}</div>
            <h3>{{ item.title }}</h3>
            <p>{{ item.desc }}</p>
          </article>
        </section>

        <section class="catalog-grid" :class="{ 'active-section': activeUserSection === 'brands' }" ref="brandsSection">
          <aside class="side-filter">
            <div class="section-headline"><div><p class="small-label">Bộ lọc</p><h3>Sản phẩm</h3></div></div>
            <div class="filter-block"><p class="filter-title">Danh mục</p><div class="tag-wrap"><button v-for="item in categoryOptions" :key="item" type="button" class="tag-pill" @click="filterByKeyword(item)">{{ item }}</button></div></div>
            <div class="filter-block"><p class="filter-title">Thương hiệu</p><div class="filter-list"><button v-for="item in brandOptions" :key="item" type="button" class="filter-row" @click="filterByKeyword(item)"><span>{{ item }}</span><span>›</span></button></div></div>
            <div class="filter-block"><p class="filter-title">Cấu hình nhanh</p><div class="filter-list simple"><button type="button" class="filter-row" @click="filterByKeyword('16GB')">RAM 8GB / 16GB / 32GB</button><button type="button" class="filter-row" @click="filterByKeyword('Intel')">CPU Intel / AMD / Apple</button><button type="button" class="filter-row" @click="filterByKeyword('RTX')">GPU RTX 4050 / 4060 / 4070</button><button type="button" class="filter-row" @click="filterByKeyword('Gaming')">Giá dưới 20 triệu / 20-30 triệu / trên 30 triệu</button></div></div>
            <button class="primary-cta wide" @click="scrollToSection(productsSection)">Áp dụng bộ lọc</button>
          </aside>

          <div class="catalog-main">
            <div class="catalog-head"><div><h2>Sản phẩm nổi bật</h2><p>Những mẫu laptop đang được quan tâm nhiều nhất.</p></div><div class="sort-actions"><button class="secondary-cta small" :class="{ active: activeSort === 'new' }" @click="activeSort = 'new'">Mới nhất</button><button class="primary-cta small" @click="activeSort = 'best'">Bán chạy</button></div></div>
            <p v-if="loading" class="state-line">Đang tải sản phẩm...</p>
            <p v-else-if="error" class="state-line error-text">{{ error }}</p>
            <p v-else-if="storefrontProducts.length === 0" class="state-line">Chưa có dữ liệu sản phẩm để hiển thị.</p>
            <div v-else class="product-grid">
              <article v-for="product in storefrontProducts" :key="product._id" class="product-card" :class="{ active: selectedProductId === product._id }" @click="selectProduct(product._id)">
                <div class="product-media">
                  <span class="product-badge">{{ product.featured ? 'Best Seller' : 'Nổi bật' }}</span>
                  <template v-if="getProductImage(product)">
                    <img
                      class="product-media-image"
                      :src="getProductImage(product)"
                      :alt="product.name"
                    />
                  </template>
                  <template v-else>
                    <div class="product-media-fallback">
                      <span class="product-media-brand">{{ getProductBadgeText(product) }}</span>
                      <strong>{{ product.name }}</strong>
                      <p>{{ product.cpu || "CPU đang cập nhật" }}</p>
                      <small>{{ product.gpu || product.ram || product.category || "Cấu hình đang cập nhật" }}</small>
                    </div>
                  </template>
                  <button
                    class="wishlist-toggle"
                    :class="{ active: isWishlisted(product._id) }"
                    type="button"
                    @click.stop="toggleWishlist(product)"
                  >
                    {{ isWishlisted(product._id) ? "♥" : "♡" }}
                  </button>
                </div>
                <div class="product-top"><span>{{ product.category || product.brand || 'Laptop' }}</span><span>★ 4.8</span></div>
                <h3>{{ product.name }}</h3>
                <p>{{ product.cpu || 'Thông tin CPU đang cập nhật' }}</p>
                <div class="price-line"><strong>{{ currency.format(product.discountPrice || product.price || 0) }}</strong><span class="old-price" v-if="product.discountPrice && product.price">{{ currency.format(product.price) }}</span></div>
                <div class="card-actions"><button class="primary-cta small" @click.stop="handleBuyNow(product)">Mua ngay</button><button class="secondary-cta small" @click.stop="handleAddToCart(product)">Thêm giỏ</button></div>
              </article>
            </div>
          </div>
        </section>

        <section class="bottom-grid bottom-grid-top" :class="{ 'active-section': activeUserSection === 'wishlist' }" ref="wishlistSection">
          <article class="cart-panel">
            <div class="section-headline"><div><p class="small-label">Wishlist</p><h3>Sản phẩm yêu thích</h3></div></div>
            <p v-if="wishlistError" class="state-line error-text">{{ wishlistError }}</p>
            <p v-else-if="wishlistLoading" class="state-line">Đang đồng bộ wishlist...</p>
            <div class="cart-list">
              <div v-if="!wishlistItems.length" class="empty-card">Chưa có sản phẩm nào trong wishlist.</div>
              <div v-for="product in wishlistItems" :key="product._id" class="cart-row wishlist-row">
                <div class="cart-thumb"></div>
                <div class="cart-content"><strong>{{ product.name }}</strong><p>{{ [product.cpu, product.gpu, product.ram, product.storage].filter(Boolean).join(' • ') || 'Thông tin cấu hình đang cập nhật' }}</p><span>{{ currency.format(product.discountPrice || product.price || 0) }}</span></div>
                <div class="wishlist-actions">
                  <button class="secondary-cta small" @click="selectProduct(product._id); scrollToSection(productsSection)">Xem nhanh</button>
                  <button class="primary-cta small" @click="moveWishlistItemToCart(product)">Thêm giỏ</button>
                </div>
                <button class="trash-button" @click="removeWishlistItem(product._id)">🗑</button>
              </div>
            </div>
          </article>

          <article class="checkout-panel">
            <div class="section-headline"><div><p class="small-label">Shortcut</p><h3>Nút Header</h3></div></div>
            <div class="checkout-lines">
              <div class="row-between"><span>Sản phẩm</span><strong>Cuộn tới danh sách laptop</strong></div>
              <div class="row-between"><span>Thương hiệu</span><strong>Cuộn tới bộ lọc hãng</strong></div>
              <div class="row-between"><span>AI tư vấn</span><strong>Mở khu vực chat tư vấn</strong></div>
              <div class="row-between"><span>Yêu thích</span><strong>Mở wishlist của tài khoản</strong></div>
              <div class="row-between"><span>Giỏ hàng</span><strong>Mở khu vực giỏ hiện tại</strong></div>
              <div class="row-between"><span>Tài khoản</span><strong>Mở đăng nhập hoặc hồ sơ</strong></div>
            </div>
            <button class="secondary-cta wide light" @click="scrollToSection(productsSection)">Quay lại sản phẩm</button>
          </article>
        </section>

        <section class="bottom-grid" :class="{ 'active-section': activeUserSection === 'cart' }" ref="cartSection">
          <article class="cart-panel">
            <div class="section-headline"><div><p class="small-label">Giỏ hàng</p><h3>Giỏ hàng của bạn</h3></div></div>
            <p v-if="cartError" class="state-line error-text">{{ cartError }}</p>
            <p v-else-if="cartLoading" class="state-line">Đang đồng bộ giỏ hàng...</p>
            <div class="cart-list">
              <div v-if="!cartItems.length" class="empty-card">Chưa có sản phẩm trong giỏ hàng.</div>
              <div v-for="item in cartItems" :key="item.id" class="cart-row">
                <div class="cart-thumb"></div>
                <div class="cart-content"><strong>{{ item.name }}</strong><p>{{ item.specs }}</p><span>{{ currency.format(item.price) }}</span></div>
                <div class="cart-qty"><button @click="updateCartQuantity(item, item.quantity - 1)">-</button><span>{{ item.quantity }}</span><button @click="updateCartQuantity(item, item.quantity + 1)">+</button></div>
                <button class="trash-button" @click="removeCartItem(item)">🗑</button>
              </div>
            </div>
          </article>

          <article class="checkout-panel">
            <div class="section-headline"><div><p class="small-label">Checkout</p><h3>Tổng thanh toán</h3></div></div>
            <div class="checkout-lines">
              <div class="row-between"><span>Tạm tính</span><strong>{{ currency.format(subtotal) }}</strong></div>
              <div class="row-between"><span>Giảm giá</span><strong>-{{ currency.format(discount) }}</strong></div>
              <div class="row-between"><span>Phí vận chuyển</span><strong>Miễn phí</strong></div>
            </div>
            <div class="total-line row-between"><span>Tổng cộng</span><strong>{{ currency.format(finalTotal) }}</strong></div>
            <p v-if="checkoutMessage" class="state-line" :class="{ 'error-text': checkoutMessage.includes('trống') || checkoutMessage.includes('cần') }">{{ checkoutMessage }}</p>
            <button class="checkout-button" @click="handleCheckout">Tiến hành đặt hàng</button>
            <button class="secondary-cta wide light" @click="scrollToSection(productsSection)">Tiếp tục mua sắm</button>
            <button v-if="cartItems.length" class="secondary-cta wide light" @click="handleClearCart">Xóa toàn bộ giỏ</button>
          </article>
        </section>
      </template>

      <template v-else-if="isAuthenticated">
        <section class="admin-grid" ref="adminSection">
          <aside class="admin-sidebar">
            <div class="brand-mark admin-brand">
              <img class="brand-mark-logo" src="/sell-tezz-logo.svg" alt="Logo SELL-TEZZ" />
              <div><p class="brand-name">SELL-TEZZ</p><p class="brand-sub">Admin Control Center</p></div>
            </div>
            <div class="admin-nav"><button v-for="item in adminMenu" :key="item" class="admin-nav-item" :class="{ active: activeAdminTab === item }" @click="activeAdminTab = item"><span>{{ item }}</span><span>›</span></button></div>
            <div class="ai-route-card">
              <p class="small-label">AI Routing</p>
              <h3>OpenRouter + OpenAI</h3>
              <div class="route-meta"><div class="row-between"><span>Status</span><strong>Active</strong></div><div class="row-between"><span>Fallback</span><strong>Ready</strong></div><div class="row-between"><span>Prompt ver.</span><strong>v2.1</strong></div></div>
            </div>
          </aside>

          <main class="admin-main">
            <section class="admin-hero">
              <div><p class="small-label">Admin Control Center</p><h2>Bảng điều khiển quản trị</h2><p>Theo dõi toàn bộ hệ thống bán hàng, quản lý người dùng, sản phẩm, đơn hàng và khu vực train AI trong cùng một dashboard thống nhất.</p></div>
              <div class="hero-buttons"><button class="primary-cta small" @click="activeAdminTab = 'Sản phẩm'">Tạo sản phẩm</button><button class="secondary-cta small" @click="runKeyCheck">{{ aiHealth.loading ? 'Đang kiểm tra...' : 'Kiểm tra AI key' }}</button></div>
            </section>
            <section class="admin-stats"><article v-for="item in adminStats" :key="item.title" class="stat-card"><span>{{ item.title }}</span><strong>{{ item.value }}</strong></article></section>
            <section class="admin-content-grid">
              <article class="order-table-panel">
                <div class="section-headline"><div><p class="small-label">Đơn hàng</p><h3>Đơn hàng gần đây</h3></div></div>
                <div class="order-table"><div class="order-head"><span>Mã đơn</span><span>Khách hàng</span><span>Tổng</span><span>Trạng thái</span></div><div v-for="item in recentOrders" :key="item.id" class="order-row"><span>{{ item.id }}</span><span>{{ item.customer }}</span><span>{{ item.total }}</span><span><em>{{ item.status }}</em></span></div></div>
              </article>
              <article class="tabs-panel">
                <div class="section-headline"><div><p class="small-label">AI Trainer & System</p><h3>Khối dùng chung cho AI và hệ thống</h3></div></div>
                <div class="feature-stack">
                  <div class="feature-box" v-for="item in adminFeatures" :key="item"><strong>Admin</strong><p>{{ item }}</p></div>
                  <div class="feature-box" v-for="item in systemFeatures" :key="item"><strong>System</strong><p>{{ item }}</p></div>
                  <div class="feature-box" v-if="aiHealth.error"><strong>AI Key</strong><p>{{ aiHealth.error }}</p></div>
                  <div class="feature-box" v-for="status in aiHealth.statuses" :key="`${status.provider}-${status.model}`"><strong>{{ status.provider }}</strong><p>{{ status.message }}</p></div>
                </div>
              </article>
            </section>
          </main>
        </section>
      </template>

      <section v-if="isAuthenticated && currentRole === 'user'" class="ai-panel" :class="{ 'active-section': activeUserSection === 'ai' }" ref="aiSection">
        <article>
          <div class="section-headline"><div><p class="small-label">AI Chat</p><h3>Trò chuyện và phân tích laptop</h3></div></div>
          <div class="chat-box"><div v-for="message in chatMessages" :key="message.id" class="chat-item" :class="message.role"><span>{{ message.role === 'user' ? 'Bạn' : 'AI' }}</span><p>{{ message.text }}</p></div></div>
          <p class="chat-note">{{ selectedProduct ? `Đang phân tích sản phẩm: ${selectedProduct.name}` : 'Bạn có thể hỏi tự do ngay cả khi chưa chọn sản phẩm.' }}</p>
          <form class="ai-form" @submit.prevent="runAiReview">
            <div class="two-column">
              <label>Mục tiêu sử dụng<select v-model="aiForm.goal"><option v-for="option in AI_GOAL_OPTIONS" :key="option.value" :value="option.value">{{ option.label }}</option></select></label>
              <label>Ngân sách<input v-model="aiForm.budget" type="text" placeholder="Ví dụ: 20-25 triệu" /></label>
            </div>
            <label>Nhu cầu bổ sung<textarea v-model="aiForm.extraNeeds" rows="3" placeholder="Pin lâu, máy gọn, tản nhiệt tốt..." /></label>
            <label>Câu hỏi của bạn<textarea v-model="aiForm.question" rows="4" placeholder="Máy này có phù hợp để code và chơi game không?" /></label>
            <button class="primary-cta wide" :disabled="aiState.loading">{{ aiState.loading ? 'Đang trả lời...' : 'Gửi tin nhắn AI' }}</button>
          </form>
          <p v-if="aiState.error" class="state-line error-text">{{ aiState.error }}</p>
          <div v-if="aiState.result" class="ai-result-card"><div class="row-between"><strong>{{ aiState.result.verdict }}</strong><span v-if="aiState.result.fit !== null">{{ aiState.result.fit }}%</span></div><p>{{ aiState.result.answer }}</p><div class="result-grid"><div><h4>Lý do</h4><ul><li v-for="reason in aiState.result.reasons" :key="reason">{{ reason }}</li></ul></div><div><h4>Cảnh báo</h4><ul><li v-for="warning in aiState.result.warnings" :key="warning">{{ warning }}</li></ul></div></div></div>
        </article>
      </section>

      <div v-if="authOpen" class="auth-modal-backdrop" @click.self="authState.user ? closeAuthPanel() : null">
        <section class="auth-modal">
          <div class="section-headline">
            <div>
              <p class="small-label">Tài khoản</p>
              <h3>{{ authPanelTitle }}</h3>
              <p v-if="!authState.user" class="auth-gate-copy">Đăng nhập để vào hệ thống. Tài khoản `admin` sẽ vào giao diện quản trị, tài khoản `user` sẽ vào giao diện mua hàng.</p>
            </div>
            <button v-if="authState.user" class="secondary-cta small" type="button" @click="closeAuthPanel">Đóng</button>
          </div>

          <template v-if="authState.user">
            <div class="auth-user-summary">
              <div class="auth-user-row"><span>Tên</span><strong>{{ authState.user.name }}</strong></div>
              <div class="auth-user-row"><span>Email</span><strong>{{ authState.user.email }}</strong></div>
              <div class="auth-user-row"><span>Vai trò</span><strong>{{ authState.user.role }}</strong></div>
            </div>
            <div class="auth-actions">
              <button class="secondary-cta small" type="button" @click="logoutAction">Đăng xuất</button>
            </div>
            <ChangePasswordCard :form="changePasswordForm" :loading="authState.loading" :error="authState.error" :success="authFeedback.success" @submit="submitChangePassword" />
          </template>

          <template v-else>
            <div class="auth-tabs">
              <button class="auth-tab" :class="{ active: authMode === 'login' }" @click="authMode = 'login'">Đăng nhập</button>
              <button class="auth-tab" :class="{ active: authMode === 'register' }" @click="authMode = 'register'">Đăng ký</button>
              <button class="auth-tab" :class="{ active: authMode === 'forgot' }" @click="authMode = 'forgot'">Quên mật khẩu</button>
            </div>
            <LoginPage v-if="authMode === 'login'" :form="loginForm" :loading="authState.loading" :error="authState.error" @submit="submitLogin" @switch="authMode = 'register'" @forgot="authMode = 'forgot'" />
            <RegisterPage v-else-if="authMode === 'register'" :form="registerForm" :loading="authState.loading" :error="authState.error" @submit="submitRegister" @switch="authMode = 'login'" />
            <ForgotPasswordPage v-else :forgot-form="forgotForm" :reset-form="resetPasswordForm" :loading="authState.loading" :error="authState.error" :success="authFeedback.success" @forgot="submitForgotPassword" @reset="submitResetPassword" @switch="authMode = 'login'" />
          </template>
        </section>
      </div>
    </div>
  </div>
</template>
