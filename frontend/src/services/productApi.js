import { get } from "./axiosClient.js";

function buildQueryString(filters = {}) {
  const params = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "") {
      return;
    }

    params.set(key, value);
  });

  const queryString = params.toString();
  return queryString ? `?${queryString}` : "";
}

export function getProductsApi(filters = {}) {
  return get(`/products${buildQueryString(filters)}`);
}

export function getProductByIdApi(productId) {
  return get(`/products/${productId}`);
}

export function getFeaturedProductsApi() {
  return get("/products/featured");
}

export function getNewProductsApi() {
  return get("/products/new");
}

export function getBestSellerProductsApi() {
  return get("/products/best-seller");
}
