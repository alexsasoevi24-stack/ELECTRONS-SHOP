const cartContainer = document.getElementById("cartItems");

const CART_BASE_URL =
  typeof SHOP_BASE_URL !== "undefined"
    ? SHOP_BASE_URL
    : "https://shopapi.stepacademy.ge";
const CART_API_KEY =
  typeof SHOP_API_KEY !== "undefined"
    ? SHOP_API_KEY
    : "ad376716-e97a-4af2-b5df-f2c887cd5dc4";

async function cartApi(path, { method = "GET", body } = {}) {
  if (typeof shopRequest === "function") {
    return shopRequest(path, { method, body });
  }

  const token = localStorage.getItem("accessToken");
  const headers = {
    "X-STEP-KEY": CART_API_KEY,
  };
  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${CART_BASE_URL}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (res.status === 401) {
    localStorage.removeItem("accessToken");
    window.location.href = "login.html";
    throw new Error("ავტორიზაციის ვადა ამოიწურა (401)");
  }

  const rawText = await res.text();
  let data = {};
  try {
    data = rawText ? JSON.parse(rawText) : {};
  } catch {
    data = { message: rawText };
  }

  if (!res.ok || data?.isSuccess === false) {
    const err = new Error(
      data?.error?.message ||
        data?.message ||
        data?.detail ||
        `HTTP ${res.status}`,
    );
    err.status = res.status;
    throw err;
  }

  return data;
}

function escapeCartHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function extractCartItems(data) {
  const candidates = [
    data?.data?.items,
    data?.items,
    data?.data?.cartItems,
    data?.cartItems,
    Array.isArray(data?.data) ? data.data : null,
  ];
  for (const c of candidates) {
    if (Array.isArray(c)) return c;
  }
  return [];
}

function renderEmptyCart(
  messageTitle = "კალათა ცარიელია",
  messageBody = "ჯერ არცერთი პროდუქტი არ დაგიმატებია.",
  titleKey = "cart.emptyTitle",
  bodyKey = "cart.emptyText",
) {
  if (!cartContainer) return;
  const tTitle = window.LANG?.t ? window.LANG.t(titleKey) : messageTitle;
  const tBody = window.LANG?.t ? window.LANG.t(bodyKey) : messageBody;
  const tBtn = window.LANG?.t ? window.LANG.t("cart.viewProducts") : "პროდუქტების ნახვა";
  cartContainer.innerHTML = `
    <div class="empty-panel">
      <div class="empty-icon" aria-hidden="true">🛒</div>
      <h2 data-i18n-key="${escapeCartHtml(titleKey)}">${escapeCartHtml(tTitle)}</h2>
      <p data-i18n-key="${escapeCartHtml(bodyKey)}">${escapeCartHtml(tBody)}</p>
      <a href="index.html" class="btn">${escapeCartHtml(tBtn)}</a>
    </div>
  `;
}

async function loadCart() {
  if (!cartContainer) return;

  if (!localStorage.getItem("accessToken")) {
    window.location.href = "login.html";
    return;
  }

  try {
    const data = await cartApi("/api/cart");
    const items = extractCartItems(data);
    renderCart(items);
  } catch (err) {
    console.error("loadCart error:", err);
    renderEmptyCart(
      "კალათა ვერ ჩაიტვირთა",
      err?.message || "სცადე თავიდან.",
      "cart.loadErrorTitle",
      "cart.tryAgain",
    );
  }
}

function renderCart(items) {
  if (!cartContainer) return;

  if (!items.length) {
    renderEmptyCart();
    return;
  }

  let total = 0;

  const rowsHtml = items
    .map((entry) => {
      const product = entry.product || entry;
      const itemId = entry.id ?? entry.cartItemId ?? "";
      const productId = product.id ?? entry.productId ?? "";
      const name = product.name || product.title || "პროდუქტი";
      const price = Number(product.price ?? product.unitPrice ?? 0);
      const qty = Number(entry.quantity ?? 1);
      const image =
        product.image ||
        product.imageUrl ||
        product.thumbnail ||
        product.images?.[0]?.url ||
        product.images?.[0] ||
        "";

      total += price * qty;

      return `
        <article class="cart-item" data-item-id="${escapeCartHtml(itemId)}" data-product-id="${escapeCartHtml(productId)}">
          <img src="${escapeCartHtml(image)}" alt="${escapeCartHtml(name)}" class="cart-item-img" />
          <div class="cart-item-info">
            <h3>${escapeCartHtml(name)}</h3>
            <p>${escapeCartHtml(price)} ₾</p>
          </div>
          <div class="cart-qty">
            <button type="button" class="btn qty-minus" ${qty <= 1 ? "disabled" : ""}>-</button>
            <span class="qty-val">${escapeCartHtml(qty)}</span>
            <button type="button" class="btn qty-plus">+</button>
          </div>
          <button type="button" class="btn cart-remove">✕</button>
        </article>
      `;
    })
    .join("");

  const totalLabel = window.LANG?.t ? window.LANG.t("cart.total") : "ჯამი:";
  const checkoutLabel = window.LANG?.t ? window.LANG.t("cart.checkout") : "შეკვეთის გაფორმება";

  cartContainer.innerHTML = `
    ${rowsHtml}
    <div class="cart-footer">
      <p class="cart-total">${escapeCartHtml(totalLabel)} <strong>${total.toFixed(2)} ₾</strong></p>
      <button type="button" class="btn" id="checkoutBtn">${escapeCartHtml(checkoutLabel)}</button>
      <p class="cart-msg" id="cartMsg"></p>
    </div>
  `;
}

cartContainer?.addEventListener("click", async (e) => {
  const itemEl = e.target.closest(".cart-item");
  const msgEl = document.getElementById("cartMsg");

  if (e.target.id === "checkoutBtn") {
    const btn = e.target;
    btn.disabled = true;
    try {
      try {
        await cartApi("/api/cart/checkout", { method: "POST" });
      } catch (err) {
        if (err?.status === 404 || err?.status === 405) {
          await cartApi("/api/users/checkout", { method: "POST" });
        } else {
          throw err;
        }
      }
      renderEmptyCart(
        "შეკვეთა მიღებულია!",
        "მადლობა შენაძენისთვის.",
        "cart.orderDoneTitle",
        "cart.orderDoneText",
      );
    } catch (err) {
      console.error("checkout error:", err);
      if (msgEl) {
        msgEl.textContent =
          (window.LANG?.t ? window.LANG.t("cart.orderError") : null) ||
          err?.message ||
          "შეკვეთა ვერ გაფორმდა.";
      }
      btn.disabled = false;
    }
    return;
  }

  if (!itemEl) return;
  const itemId = itemEl.dataset.itemId;
  const productId = itemEl.dataset.productId;
  const currentQty = Number(itemEl.querySelector(".qty-val")?.textContent || 1);

  try {
    if (e.target.classList.contains("qty-plus")) {
      const targetId = itemId || productId;
      await cartApi("/api/cart/edit-quantity", {
        method: "PUT",
        body: { itemId: Number(targetId) || targetId, quantity: currentQty + 1 },
      });
      await loadCart();
    } else if (e.target.classList.contains("qty-minus") && currentQty > 1) {
      const targetId = itemId || productId;
      await cartApi("/api/cart/edit-quantity", {
        method: "PUT",
        body: { itemId: Number(targetId) || targetId, quantity: currentQty - 1 },
      });
      await loadCart();
    } else if (e.target.classList.contains("cart-remove")) {
      const primaryId = itemId || productId;
      try {
        await cartApi(`/api/cart/remove-from-cart/${primaryId}`, {
          method: "DELETE",
        });
      } catch (err) {
        if (productId && primaryId !== productId) {
          await cartApi(`/api/cart/remove-from-cart/${productId}`, {
            method: "DELETE",
          });
        } else {
          throw err;
        }
      }
      await loadCart();
    }
  } catch (err) {
    console.error("cart action error:", err);
    if (msgEl) {
      msgEl.textContent =
        (window.LANG?.t ? window.LANG.t("cart.actionError") : null) ||
        err?.message ||
        "ოპერაცია ვერ შესრულდა.";
    }
  }
});

loadCart();