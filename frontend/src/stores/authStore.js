import { reactive } from "vue";
import {
  changePasswordUser,
  forgotPasswordUser,
  loginUser,
  logoutUser,
  registerUser,
  resetPasswordUser,
} from "../services/authApi.js";

const STORAGE_KEY = "sell-tezz-auth";

function readPersistedAuth() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

const persisted = typeof window !== "undefined" ? readPersistedAuth() : null;

export const authState = reactive({
  user: persisted?.user || null,
  token: persisted?.token || "",
  loading: false,
  error: "",
});

function persistAuth() {
  if (typeof window === "undefined") {
    return;
  }

  if (!authState.token || !authState.user) {
    localStorage.removeItem(STORAGE_KEY);
    return;
  }

  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({
      user: authState.user,
      token: authState.token,
    })
  );
}

export async function loginAction(payload) {
  authState.loading = true;
  authState.error = "";

  try {
    const result = await loginUser(payload);
    authState.user = result.user || null;
    authState.token = result.token || "";
    persistAuth();
    return result;
  } catch (error) {
    authState.error = error.message;
    throw error;
  } finally {
    authState.loading = false;
  }
}

export async function registerAction(payload) {
  authState.loading = true;
  authState.error = "";

  try {
    const result = await registerUser(payload);
    authState.user = result.user || null;
    authState.token = result.token || "";
    persistAuth();
    return result;
  } catch (error) {
    authState.error = error.message;
    throw error;
  } finally {
    authState.loading = false;
  }
}

export async function logoutAction() {
  authState.loading = true;
  authState.error = "";

  try {
    await logoutUser();
  } catch (error) {
    authState.error = error.message;
  } finally {
    authState.user = null;
    authState.token = "";
    persistAuth();
    authState.loading = false;
  }
}

export async function forgotPasswordAction(payload) {
  authState.loading = true;
  authState.error = "";

  try {
    return await forgotPasswordUser(payload);
  } catch (error) {
    authState.error = error.message;
    throw error;
  } finally {
    authState.loading = false;
  }
}

export async function resetPasswordAction(payload) {
  authState.loading = true;
  authState.error = "";

  try {
    return await resetPasswordUser(payload);
  } catch (error) {
    authState.error = error.message;
    throw error;
  } finally {
    authState.loading = false;
  }
}

export async function changePasswordAction(payload) {
  authState.loading = true;
  authState.error = "";

  try {
    if (!authState.token) {
      throw new Error("Ban can dang nhap truoc khi doi mat khau.");
    }

    return await changePasswordUser(payload, authState.token);
  } catch (error) {
    authState.error = error.message;
    throw error;
  } finally {
    authState.loading = false;
  }
}
