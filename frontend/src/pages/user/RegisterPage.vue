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

const emit = defineEmits(["submit", "switch"]);
</script>

<template>
  <section class="auth-card">
    <div class="auth-card-head">
      <p class="section-tag">Đăng ký</p>
      <h3>Tạo tài khoản mới</h3>
      <p class="auth-copy">
        Đăng ký để lưu giỏ hàng, wishlist và quản lý lịch sử mua hàng của bạn.
      </p>
    </div>

    <form class="auth-form" @submit.prevent="emit('submit')">
      <label>
        Họ tên
        <input
          v-model="form.name"
          type="text"
          autocomplete="name"
          placeholder="Nguyễn Văn A"
        />
      </label>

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
          autocomplete="new-password"
          placeholder="Tối thiểu 6 ký tự"
        />
      </label>

      <p v-if="error" class="state-text error">{{ error }}</p>

      <button class="primary-button dark" type="submit" :disabled="loading">
        {{ loading ? "Đang tạo tài khoản..." : "Đăng ký" }}
      </button>
    </form>

    <div class="auth-footer">
      <span>Đã có tài khoản?</span>
      <button class="auth-link" type="button" @click="emit('switch')">
        Đăng nhập
      </button>
    </div>
  </section>
</template>
