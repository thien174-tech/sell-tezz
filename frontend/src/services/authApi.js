import { get, post, put } from "./axiosClient.js";

function sendAuthRequest(path, payload) {
  return post(`/auth${path}`, payload);
}

export function loginUser(payload) {
  return sendAuthRequest("/login", payload);
}

export function registerUser(payload) {
  return sendAuthRequest("/register", payload);
}

export function logoutUser() {
  return sendAuthRequest("/logout", {});
}

export function forgotPasswordUser(payload) {
  return sendAuthRequest("/forgot-password", payload);
}

export function resetPasswordUser(payload) {
  return sendAuthRequest("/reset-password", payload);
}

export function changePasswordUser(payload, token) {
  return put("/users/change-password", payload, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
}

export function getMeUser() {
  return get("/auth/me");
}
