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

const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");
const ratingFilter = document.getElementById("ratingFilter");
const minPriceFilter = document.getElementById("minPriceFilter");
const maxPriceFilter = document.getElementById("maxPriceFilter");
const sortFilter = document.getElementById("sortFilter");
const resetFiltersBtn = document.getElementById("resetFiltersBtn");
const resultsCount = document.getElementById("resultsCount");

let allProducts = [];
let visibleProducts = [];

const productModal = document.getElementById("productModal");
const modalContent = document.getElementById("modalContent");
const modalClose = document.getElementById("modalClose");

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

function hashSeed(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i += 1) {
    hash = (hash * 31 + str.charCodeAt(i)) >>> 0;
  }
  return hash;
}

function getProductName(product) {
  return (
    product.name || product.title || product.productName || "უსახელო პროდუქტი"
  );
}

function getProductCategory(product) {
  return (
    product.categoryName || product.category?.name || product.badge || "ზოგადი"
  );
}

function getProductBrand(product) {
  return product.brand || product.brandName || "ELECTRONS";
}

function getProductPriceNumber(product) {
  const raw = product.price ?? product.unitPrice ?? 0;
  const num = Number(raw);
  return Number.isFinite(num) ? num : 0;
}

function getProductRating(product) {
  const raw = product.rating ?? product.averageRating ?? product.rate ?? null;
  if (raw !== null && raw !== undefined && raw !== "" && Number(raw) > 0) {
    return Math.min(5, Math.max(0, Number(raw)));
  }
  const seed = hashSeed(
    String(product.id ?? product.productId ?? getProductName(product)),
  );
  return Number((3.4 + (seed % 16) / 10).toFixed(1));
}

function getProductReviewsCount(product) {
  const raw =
    product.reviewsCount ??
    product.ratingCount ??
    product.reviews?.length ??
    null;
  if (raw !== null && raw !== undefined && Number(raw) >= 0) {
    return Number(raw);
  }
  const seed = hashSeed(getProductName(product) + "_rev");
  return 6 + (seed % 85);
}

function getProductDescription(product) {
  const raw = (product.description || product.shortDescription || "").trim();
  if (raw) return raw;

  const name = getProductName(product);
  const category = getProductCategory(product);
  const brand = getProductBrand(product);
  const price = getProductPriceNumber(product);
  const rating = getProductRating(product);
  const id = String(product.id ?? product.productId ?? name);
  const seed = hashSeed(id + name);

  const openings = [
    `${brand}-ის ${name} შექმნილია მათთვის, ვისაც ${category} სეგმენტში სისწრაფე და საიმედოობა სჭირდება.`,
    `${name} გამოირჩევა დაბალანსებული კონსტრუქციით და მარტივად ერგება ${category} კატეგორიის ყოველდღიურ ამოცანებს.`,
    `პრაქტიკული არჩევანი ${category} მიმართულებით — ${brand} გვთავაზობს ${name}-ს გამძლე კორპუსით.`,
    `თუ ${category} მოწყობილობას ეძებთ, ${name} კარგ კომბინაციას იძლევა ფუნქციონალსა და კომფორტს შორის.`,
    `${brand}-ის ეს ვერსია (${name}) ორიენტირებულია სტაბილურ დატვირთვაზე და უპრობლემო ექსპლუატაციაზე.`,
    `კომპაქტური და გააზრებული მოდელი — ${name} იდეალურია როგორც სახლისთვის, ისე სამუშაო გარემოსთვის.`,
  ];

  const highlights = [
    `სწრაფი რეაგირება და ენერგოეფექტური მუშაობა მომხმარებლების ${rating.toFixed(1)} შეფასებით ადასტურებს მის ხარისხს.`,
    `მყარი აწყობა ამცირებს ცვეთის რისკს, ხოლო ${price ? `${price} ₾` : "ხელმისაწვდომი"} პოზიციონირება ბიუჯეტის კონტროლში გეხმარებათ.`,
    `მარტივი კონფიგურაცია საშუალებას გაძლევთ მოწყობილობა ჩართვისთანავე გამოიყენოთ ზედმეტი დანახარჯების გარეშე.`,
    `ოპტიმალურია ხანგრძლივი სესიებისთვის; კონსტრუქცია იცავს კვანძებს გადახურებისა და ზედმეტი ხმაურისგან.`,
    `თავსებადია სტანდარტულ აქსესუარებთან და ინარჩუნებს სტაბილურ მაჩვენებლებს აქტიური გამოყენებისას.`,
    `გამოდგება როგორც პირველი შენაძენისთვის, ისე არსებული სისტემის განახლებისთვის.`,
  ];

  const closing = [
    `მოყვება სტანდარტული საგარანტიო მხარდაჭერა.`,
    `რეკომენდებულია მათთვის, ვისაც ზედმეტი ფუნქციების გარეშე შედეგი აინტერესებს.`,
    `მზადაა ყოველდღიური დატვირთვისთვის.`,
    `კარგი ვარიანტია საჩუქრადაც და პირადი მოხმარებისთვისაც.`,
  ];

  const part1 = openings[seed % openings.length];
  const part2 = highlights[Math.floor(seed / 7) % highlights.length];
  const part3 = closing[Math.floor(seed / 19) % closing.length];

  return `${part1} ${part2} ${part3}`;
}

function getStars(rating) {
  const num = Number(rating);
  if (!num || num <= 0) return "☆☆☆☆☆";
  const rounded = Math.round(Math.min(5, num));
  return "★".repeat(rounded) + "☆".repeat(5 - rounded);
}

function populateCategories(products) {
  if (!categoryFilter) return;

  const previous = categoryFilter.value || "all";
  const categories = Array.from(
    new Set(products.map((p) => getProductCategory(p)).filter(Boolean)),
  ).sort((a, b) => a.localeCompare(b, "ka"));

  categoryFilter.innerHTML =
    `<option value="all">ყველა კატეგორია</option>` +
    categories
      .map(
        (cat) =>
          `<option value="${escapeHtml(cat)}">${escapeHtml(cat)}</option>`,
      )
      .join("");

  if (categories.includes(previous)) {
    categoryFilter.value = previous;
  }
}

function getFilteredProducts() {
  const query = (searchInput?.value || "").trim().toLowerCase();
  const category = categoryFilter?.value || "all";
  const minRating = Number(ratingFilter?.value || 0);
  const minPrice =
    minPriceFilter?.value !== "" && minPriceFilter?.value !== undefined
      ? Number(minPriceFilter.value)
      : null;
  const maxPrice =
    maxPriceFilter?.value !== "" && maxPriceFilter?.value !== undefined
      ? Number(maxPriceFilter.value)
      : null;
  const sort = sortFilter?.value || "default";

  let list = allProducts.filter((product) => {
    const name = getProductName(product).toLowerCase();
    const desc = getProductDescription(product).toLowerCase();
    const brand = getProductBrand(product).toLowerCase();
    const cat = getProductCategory(product);
    const rating = getProductRating(product);
    const price = getProductPriceNumber(product);

    if (
      query &&
      !name.includes(query) &&
      !desc.includes(query) &&
      !brand.includes(query) &&
      !cat.toLowerCase().includes(query)
    ) {
      return false;
    }

    if (category !== "all" && cat !== category) return false;
    if (minRating > 0 && rating < minRating) return false;
    if (minPrice !== null && Number.isFinite(minPrice) && price < minPrice)
      return false;
    if (maxPrice !== null && Number.isFinite(maxPrice) && price > maxPrice)
      return false;

    return true;
  });

  if (sort === "rating-desc") {
    list = [...list].sort((a, b) => getProductRating(b) - getProductRating(a));
  } else if (sort === "price-asc") {
    list = [...list].sort(
      (a, b) => getProductPriceNumber(a) - getProductPriceNumber(b),
    );
  } else if (sort === "price-desc") {
    list = [...list].sort(
      (a, b) => getProductPriceNumber(b) - getProductPriceNumber(a),
    );
  } else if (sort === "name-asc") {
    list = [...list].sort((a, b) =>
      getProductName(a).localeCompare(getProductName(b), "ka"),
    );
  }

  return list;
}

function openProductModal(product) {
  if (!productModal || !modalContent || !product) return;

  const image =
    product.image ||
    product.imageUrl ||
    product.thumbnail ||
    product.images?.[0]?.url ||
    product.images?.[0] ||
    "";
  const name = getProductName(product);
  const description = getProductDescription(product);
  const price = product.price ?? product.unitPrice ?? "—";
  const category = getProductCategory(product);
  const brand = getProductBrand(product);
  const stock = product.stock ?? product.quantity ?? product.inStock ?? null;
  const stockText =
    stock === null
      ? "ხელმისაწვდომია"
      : Number(stock) > 0
        ? `მარაგშია (${stock})`
        : "ამოწურულია";
  const rating = getProductRating(product);
  const reviewsCount = getProductReviewsCount(product);
  const id = product.id ?? product.productId ?? "—";

  modalContent.innerHTML = `
    <div class="modal-grid">
      <div class="modal-media">
        <img src="${escapeHtml(image)}" alt="${escapeHtml(name)}" />
        <span class="modal-badge">${escapeHtml(category)}</span>
      </div>
      <div class="modal-info">
        <div class="modal-header-meta">
          <div class="modal-rating" title="რეიტინგი">
            <span class="stars">${getStars(rating)}</span>
            <span>${rating.toFixed(1)}</span>
            <span>(${escapeHtml(reviewsCount)})</span>
          </div>
        </div>

        <h2 class="modal-title" id="modalTitle">${escapeHtml(name)}</h2>

        <div class="modal-price-box">
          <span class="modal-price">${escapeHtml(price)} ₾</span>
          <span class="modal-price-label">ფასი</span>
        </div>

        <div class="modal-specs">
          <div class="spec-item">
            <span class="spec-label">კატეგორია</span>
            <span class="spec-value">${escapeHtml(category)}</span>
          </div>
          <div class="spec-item">
            <span class="spec-label">ბრენდი</span>
            <span class="spec-value">${escapeHtml(brand)}</span>
          </div>
          <div class="spec-item">
            <span class="spec-label">მდგომარეობა</span>
            <span class="spec-value">${escapeHtml(stockText)}</span>
          </div>
          <div class="spec-item">
            <span class="spec-label">პროდუქტის ID</span>
            <span class="spec-value">#${escapeHtml(id)}</span>
          </div>
        </div>

        <div class="modal-desc-block">
          <h3 class="modal-desc-title">აღწერა</h3>
          <p class="modal-desc-text">${escapeHtml(description)}</p>
        </div>

        <div class="modal-actions">
          <button type="button" class="btn" data-id="${escapeHtml(id)}">
            კალათაში დამატება
          </button>
        </div>
      </div>
    </div>
  `;

  productModal.classList.add("open");
  productModal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function closeProductModal() {
  if (!productModal) return;
  productModal.classList.remove("open");
  productModal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

if (modalClose) {
  modalClose.addEventListener("click", closeProductModal);
}
if (productModal) {
  productModal.addEventListener("click", (e) => {
    if (e.target === productModal) closeProductModal();
  });
}
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && productModal?.classList.contains("open")) {
    closeProductModal();
  }
});

function renderProducts(products) {
  if (!productsContainer) return;

  visibleProducts = products;

  if (resultsCount) {
    resultsCount.textContent = `ნაპოვნია: ${products.length} პროდუქტი`;
  }

  if (!products.length) {
    productsContainer.innerHTML = `<div class="empty-state">შერჩეული ფილტრებით პროდუქტები ვერ მოიძებნა.</div>`;
    return;
  }

  productsContainer.innerHTML = products
    .map((product, index) => {
      const image =
        product.image ||
        product.imageUrl ||
        product.thumbnail ||
        product.images?.[0]?.url ||
        product.images?.[0] ||
        "";
      const name = getProductName(product);
      const price = product.price ?? product.unitPrice ?? "";
      const badge = getProductCategory(product);
      const id = product.id ?? product.productId ?? "";

      return `
        <article class="card" data-index="${index}">
          <div class="card-media">
            <img src="${escapeHtml(image)}" alt="${escapeHtml(name)}" class="card-img" />
            <span class="card-badge">${escapeHtml(badge)}</span>
          </div>
          <div class="card-body">
            <h3 class="card-title">${escapeHtml(name)}</h3>
            <p class="card-price">${escapeHtml(price)} ₾</p>
            <button type="button" class="btn card-btn" data-id="${escapeHtml(id)}">კალათაში</button>
          </div>
        </article>
      `;
    })
    .join("");
}

function applyFilters() {
  renderProducts(getFilteredProducts());
}

[
  searchInput,
  categoryFilter,
  ratingFilter,
  minPriceFilter,
  maxPriceFilter,
  sortFilter,
].forEach((el) => {
  if (!el) return;
  const eventName = el.tagName === "INPUT" ? "input" : "change";
  el.addEventListener(eventName, applyFilters);
});

if (resetFiltersBtn) {
  resetFiltersBtn.addEventListener("click", () => {
    if (searchInput) searchInput.value = "";
    if (categoryFilter) categoryFilter.value = "all";
    if (ratingFilter) ratingFilter.value = "0";
    if (minPriceFilter) minPriceFilter.value = "";
    if (maxPriceFilter) maxPriceFilter.value = "";
    if (sortFilter) sortFilter.value = "default";
    applyFilters();
  });
}

if (productsContainer) {
  productsContainer.addEventListener("click", (e) => {
    if (e.target.closest(".card-btn")) return;

    const card = e.target.closest(".card");
    if (!card) return;

    const index = Number(card.dataset.index);
    const product = visibleProducts[index];
    if (product) {
      openProductModal(product);
    }
  });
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
        allProducts = parsed;
        populateCategories(allProducts);
        applyFilters();
        return;
      }
    }

    const fallbackProducts = extractProductsArray(data);
    if (fallbackProducts.length > 0) {
      allProducts = fallbackProducts;
      populateCategories(allProducts);
      applyFilters();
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
