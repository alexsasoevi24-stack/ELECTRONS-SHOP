const SHOP_BASE_URL = "https://shopapi.stepacademy.ge";
const SHOP_API_KEY = "ad376716-e97a-4af2-b5df-f2c887cd5dc4";

function getShopHeaders(includeJson = true) {
  const headers = {
    "X-STEP-KEY": SHOP_API_KEY,
  };
  if (includeJson) {
    headers["Content-Type"] = "application/json";
  }
  const token = localStorage.getItem("accessToken");
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

async function handleShopResponse(res) {
  const rawText = await res.text();
  let data = {};
  try {
    data = rawText ? JSON.parse(rawText) : {};
  } catch {
    data = { message: rawText };
  }

  if (res.status === 401) {
    localStorage.removeItem("accessToken");
    if (!window.location.pathname.endsWith("login.html")) {
      window.location.href = "login.html";
    }
    const err = new Error("ავტორიზაციის ვადა ამოიწურა (401)");
    err.status = 401;
    err.data = data;
    throw err;
  }

  if (!res.ok || data?.isSuccess === false) {
    const message =
      data?.error?.message ||
      data?.message ||
      data?.detail ||
      data?.title ||
      (typeof data?.errors === "object" ? JSON.stringify(data.errors) : "") ||
      `HTTP ${res.status}`;
    const err = new Error(message);
    err.status = res.status;
    err.data = data;
    throw err;
  }

  return data;
}

async function shopRequest(path, { method = "GET", body } = {}) {
  const res = await fetch(`${SHOP_BASE_URL}${path}`, {
    method,
    headers: getShopHeaders(body !== undefined),
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  return handleShopResponse(res);
}