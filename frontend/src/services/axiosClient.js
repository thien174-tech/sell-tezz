import { authState } from "../stores/authStore.js";

const DEFAULT_API_BASE_URL = "http://localhost:5000/api";

function normalizeBaseUrl(baseUrl) {
  return String(baseUrl || DEFAULT_API_BASE_URL).replace(/\/+$/, "");
}

function buildUrl(path = "") {
  const baseUrl = normalizeBaseUrl(import.meta.env.VITE_API_URL);
  const normalizedPath = String(path || "");

  if (!normalizedPath) {
    return baseUrl;
  }

  return normalizedPath.startsWith("/")
    ? `${baseUrl}${normalizedPath}`
    : `${baseUrl}/${normalizedPath}`;
}

async function parseResponse(response) {
  const contentType = response.headers.get("content-type") || "";
  const isJson = contentType.includes("application/json");
  const data = isJson ? await response.json() : await response.text();

  if (!response.ok) {
    const message =
      (isJson && data && typeof data === "object" && data.message) ||
      response.statusText ||
      "Request failed";

    throw new Error(message);
  }

  return data;
}

export async function apiRequest(path, options = {}) {
  const headers = new Headers(options.headers || {});
  const hasBody = options.body !== undefined && options.body !== null;
  const isFormData = typeof FormData !== "undefined" && options.body instanceof FormData;

  if (hasBody && !isFormData && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  if (authState.token && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${authState.token}`);
  }

  const response = await fetch(buildUrl(path), {
    ...options,
    headers,
  });

  return parseResponse(response);
}

export function get(path, options = {}) {
  return apiRequest(path, {
    ...options,
    method: "GET",
  });
}

export function post(path, body, options = {}) {
  return apiRequest(path, {
    ...options,
    method: "POST",
    body: body instanceof FormData ? body : JSON.stringify(body ?? {}),
  });
}

export function put(path, body, options = {}) {
  return apiRequest(path, {
    ...options,
    method: "PUT",
    body: body instanceof FormData ? body : JSON.stringify(body ?? {}),
  });
}

export function del(path, options = {}) {
  return apiRequest(path, {
    ...options,
    method: "DELETE",
  });
}
