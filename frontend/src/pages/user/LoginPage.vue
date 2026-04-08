<script setup>
defineProps({
  form: {
    type: Object,
    required: true,
  },
  loading: {
    type: Boolean,
    default: false,
  },
  error: {
    type: String,
    default: "",
  },
});

const emit = defineEmits(["submit", "switch", "forgot"]);
</script>

<template>
  <section class="auth-card">
    <div class="auth-card-head">
      <p class="section-tag">Đăng nhập</p>
      <h3>Quay lai he thong SELL-TEZZ</h3>
      <p class="auth-copy">
        Đăng nhập để theo dõi đơn hàng, wishlist và sử dụng khu vực tài khoản.
      </p>
    </div>

    <form class="auth-form" @submit.prevent="emit('submit')">
      <label>
        Email
        <input
          v-model="form.email"
          type="email"
          autocomplete="email"
          placeholder="ban@example.com"
        />
      </label>

      <label>
        Mật khẩu
        <input
          v-model="form.password"
          type="password"
          autocomplete="current-password"
          placeholder="Nhập mật khẩu"
        />
      </label>

      <p v-if="error" class="state-text error">{{ error }}</p>

      <button class="primary-button dark" type="submit" :disabled="loading">
        {{ loading ? "Đang đăng nhập..." : "Đăng nhập" }}
      </button>
    </form>

    <div class="auth-footer">
      <button class="auth-link" type="button" @click="emit('forgot')">
        Quên mật khẩu?
      </button>
      <button class="auth-link" type="button" @click="emit('switch')">
        Đăng ký ngay
      </button>
    </div>
  </section>
</template>
