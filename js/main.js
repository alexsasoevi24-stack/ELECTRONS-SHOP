const burger = document.querySelector(".burger");
const nav = document.querySelector(".nav");
const navClose = document.querySelector(".nav-close");
const overlay = document.querySelector(".overlay");

function toggleMenu(forceState) {
  if (!nav || !overlay) return;
  const isOpen =
    typeof forceState === "boolean"
      ? forceState
      : !nav.classList.contains("open");

  nav.classList.toggle("open", isOpen);
  overlay.classList.toggle("show", isOpen);
  if (burger) {
    burger.setAttribute("aria-expanded", String(isOpen));
  }
}

if (burger) {
  burger.addEventListener("click", () => toggleMenu());
}
if (navClose) {
  navClose.addEventListener("click", () => toggleMenu(false));
}
if (overlay) {
  overlay.addEventListener("click", () => toggleMenu(false));
}

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && nav && nav.classList.contains("open")) {
    toggleMenu(false);
  }
});

document.querySelectorAll(".nav a").forEach((link) => {
  link.addEventListener("click", () => toggleMenu(false));
});

const BASE_URL = "https://shopapi.stepacademy.ge";
const API_KEY = "ad376716-e97a-4af2-b5df-f2c887cd5dc4";

const productsContainer = document.getElementById("products");
const loader = document.getElementById("loader");

function extractProductsArray(data) {
  if (Array.isArray(data)) return data;
  if (!data || typeof data !== "object") return [];

  const candidates = [
    data.products,
    data.items,
    data.result,
    data.data,
    data.data?.products,
    data.data?.items,
    data.result?.products,
    data.result?.items,
  ];

  for (const candidate of candidates) {
    if (Array.isArray(candidate)) return candidate;
  }
  return [];
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function renderProducts(products) {
  if (!productsContainer) return;

  if (!products.length) {
    productsContainer.textContent = "პროდუქტები ვერ მოიძებნა.";
    return;
  }

  productsContainer.innerHTML = products
    .map((product) => {
      const image =
        product.image ||
        product.imageUrl ||
        product.thumbnail ||
        product.images?.[0]?.url ||
        product.images?.[0] ||
        "";
      const name =
        product.name ||
        product.title ||
        product.productName ||
        "უსახელო პროდუქტი";
      const description = product.description || product.shortDescription || "";
      const price = product.price ?? product.unitPrice ?? "";
      const badge =
        product.categoryName ||
        product.category?.name ||
        product.badge ||
        "ახალი";
      const id = product.id ?? product.productId ?? "";

      return `
        <article class="card">
          <div class="card-media">
            <img src="${escapeHtml(image)}" alt="${escapeHtml(name)}" class="card-img" />
            <span class="card-badge">${escapeHtml(badge)}</span>
          </div>
          <div class="card-body">
            <h3 class="card-title">${escapeHtml(name)}</h3>
            <p class="card-desc">${escapeHtml(description)}</p>
            <p class="card-price">${escapeHtml(price)} ₾</p>
            <button type="button" class="btn card-btn" data-id="${escapeHtml(id)}">კალათაში</button>
          </div>
        </article>
      `;
    })
    .join("");
}

async function loadProducts() {
  if (!productsContainer) return;

  if (loader) loader.hidden = false;

  const endpoints = [
    `${BASE_URL}/api/products?Take=12&Page=1`,
    `${BASE_URL}/api/products`,
  ];

  try {
    let data = null;
    let lastError = null;

    for (const url of endpoints) {
      const res = await fetch(url, {
        headers: {
          "X-STEP-KEY": API_KEY,
        },
      });

      if (!res.ok) {
        lastError = new Error(`HTTP ${res.status}`);
        continue;
      }

      data = await res.json();
      console.log("API response from", url, data);
      const parsed = extractProductsArray(data);
      if (parsed.length > 0) {
        renderProducts(parsed);
        return;
      }
    }

    const fallbackProducts = extractProductsArray(data);
    if (fallbackProducts.length > 0) {
      renderProducts(fallbackProducts);
      return;
    }

    if (lastError) {
      throw lastError;
    }

    productsContainer.textContent = "ვერ ჩაიტვირთა, სცადე თავიდან";
  } finally {
    if (loader) loader.hidden = true;
  }
}

loadProducts();
