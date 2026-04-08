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
  success: {
    type: String,
    default: "",
  },
});

const emit = defineEmits(["submit"]);
</script>

<template>
  <section class="auth-card auth-card-plain">
    <div class="auth-card-head">
      <p class="section-tag">Đổi mật khẩu</p>
      <h3>Cập nhật thông tin bảo mật</h3>
      <p class="auth-copy">
        Dùng mật khẩu hiện tại để đổi sang mật khẩu mới cho tài khoản này.
      </p>
    </div>

    <form class="auth-form" @submit.prevent="emit('submit')">
      <label>
        Mật khẩu hiện tại
        <input
          v-model="form.currentPassword"
          type="password"
          autocomplete="current-password"
          placeholder="Nhập mật khẩu hiện tại"
        />
      </label>

      <label>
        Mật khẩu mới
        <input
          v-model="form.newPassword"
          type="password"
          autocomplete="new-password"
          placeholder="Tối thiểu 6 ký tự"
        />
      </label>

      <p v-if="success" class="state-text success">{{ success }}</p>
      <p v-if="error" class="state-text error">{{ error }}</p>

      <button class="primary-button dark" type="submit" :disabled="loading">
        {{ loading ? "Đang cập nhật..." : "Đổi mật khẩu" }}
      </button>
    </form>
  </section>
</template>
