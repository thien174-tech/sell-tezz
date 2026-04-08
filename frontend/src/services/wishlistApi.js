import { del, get, post } from "./axiosClient.js";

export function getWishlistApi() {
  return get("/wishlist");
}

export function toggleWishlistApi(productId) {
  return post(`/wishlist/${productId}`, {});
}

export function removeFromWishlistApi(productId) {
  return del(`/wishlist/${productId}`);
}
