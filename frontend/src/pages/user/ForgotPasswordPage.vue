<script setup>
defineProps({
  forgotForm: {
    type: Object,
    required: true,
  },
  resetForm: {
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
  success: {
    type: String,
    default: "",
  },
});

const emit = defineEmits(["forgot", "reset", "switch"]);
</script>

<template>
  <section class="auth-card">
    <div class="auth-card-head">
      <p class="section-tag">Quên mật khẩu</p>
      <h3>Khôi phục tài khoản</h3>
      <p class="auth-copy">
        Gửi yêu cầu tạo reset token, sau đó nhập token và mật khẩu mới để đặt lại.
      </p>
    </div>

    <form class="auth-form" @submit.prevent="emit('forgot')">
      <label>
        Email
        <input
          v-model="forgotForm.email"
          type="email"
          autocomplete="email"
          placeholder="ban@example.com"
        />
      </label>

      <button class="ghost-button auth-ghost" type="submit" :disabled="loading">
        {{ loading ? "Đang gửi..." : "Gửi yêu cầu quên mật khẩu" }}
      </button>
    </form>

    <form class="auth-form auth-subsection" @submit.prevent="emit('reset')">
      <label>
        Reset token
        <input
          v-model="resetForm.token"
          type="text"
          placeholder="Nhập token reset"
        />
      </label>

      <label>
        Mật khẩu mới
        <input
          v-model="resetForm.password"
          type="password"
          autocomplete="new-password"
          placeholder="Tối thiểu 6 ký tự"
        />
      </label>

      <p v-if="success" class="state-text success">{{ success }}</p>
      <p v-if="error" class="state-text error">{{ error }}</p>

      <button class="primary-button dark" type="submit" :disabled="loading">
        {{ loading ? "Đang đặt lại..." : "Đặt lại mật khẩu" }}
      </button>
    </form>

    <div class="auth-footer">
      <span>Muốn quay lại khu đăng nhập?</span>
      <button class="auth-link" type="button" @click="emit('switch')">
        Đăng nhập
      </button>
    </div>
  </section>
</template>
