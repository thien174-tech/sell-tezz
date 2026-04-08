import { get, post, put } from "./axiosClient.js";

export function createOrderApi(payload) {
  return post("/orders", payload);
}

export function getMyOrdersApi() {
  return get("/orders/my-orders");
}

export function getOrderByIdApi(orderId) {
  return get(`/orders/${orderId}`);
}

export function cancelOrderApi(orderId) {
  return put(`/orders/${orderId}/cancel`);
}
