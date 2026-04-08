import { del, get, post, put } from "./axiosClient.js";

export function getCartApi() {
  return get("/cart");
}

export function addToCartApi(payload) {
  return post("/cart/add", payload);
}

export function updateCartItemApi(productId, payload) {
  return put(`/cart/update/${productId}`, payload);
}

export function removeCartItemApi(productId) {
  return del(`/cart/remove/${productId}`);
}

export function clearCartApi() {
  return del("/cart/clear");
}
