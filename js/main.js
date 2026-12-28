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
const PAGE_SIZE = 12;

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

const paginationBar = document.getElementById("paginationBar");
const prevPageBtn = document.getElementById("prevPageBtn");
const nextPageBtn = document.getElementById("nextPageBtn");
const loadMoreBtn = document.getElementById("loadMoreBtn");

let allProducts = [];
let pageProducts = [];
let knownCategories = new Set();
let allCatalogLoaded = false;
let catalogFetchPromise = null;
let visibleProducts = [];
let currentPage = 1;
let totalPages = 1;
let serverTotalItems = null;
let hasMoreOnServer = true;
let isLoadingProducts = false;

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

function extractTotalItems(data) {
  const total =
    data?.totalCount ??
    data?.total ??
    data?.data?.totalCount ??
    data?.result?.totalCount ??
    null;
  return typeof total === "number" && total > 0 ? total : null;
}

function extractTotalPages(data, currentCount) {
  const totalItems = extractTotalItems(data);
  if (totalItems !== null) {
    return Math.max(1, Math.ceil(totalItems / PAGE_SIZE));
  }
  return currentCount < PAGE_SIZE ? currentPage : currentPage + 1;
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function normalizeKey(value) {
  return String(value ?? "")
    .trim()
    .toLowerCase();
}

function getProductUniqueKey(product) {
  return String(product.id ?? product.productId ?? getProductName(product));
}

function mergeUniqueProducts(targetList, items) {
  const existingKeys = new Set(targetList.map(getProductUniqueKey));
  let added = 0;
  for (const p of items) {
    const key = getProductUniqueKey(p);
    if (!existingKeys.has(key)) {
      existingKeys.add(key);
      targetList.push(p);
      added += 1;
    }
  }
  return added;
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
  return product.categoryName || product.category?.name || product.badge || "";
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
  const category = getProductCategory(product) || "ზოგადი";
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

  const byNormalized = new Map();
  for (const cat of knownCategories) {
    const key = normalizeKey(cat);
    if (key && !byNormalized.has(key)) byNormalized.set(key, cat);
  }
  for (const p of products) {
    const cat = getProductCategory(p);
    const key = normalizeKey(cat);
    if (key && !byNormalized.has(key)) byNormalized.set(key, cat);
  }

  knownCategories = new Set(byNormalized.values());

  const categories = Array.from(byNormalized.values()).sort((a, b) =>
    a.localeCompare(b, "ka"),
  );

  categoryFilter.innerHTML =
    `<option value="all">ყველა კატეგორია</option>` +
    categories
      .map(
        (cat) =>
          `<option value="${escapeHtml(cat)}">${escapeHtml(cat)}</option>`,
      )
      .join("");

  const prevKey = normalizeKey(previous);
  const match = categories.find((c) => normalizeKey(c) === prevKey);
  if (match) {
    categoryFilter.value = match;
  }
}

function hasActiveFilters() {
  const query = (searchInput?.value || "").trim();
  const category = categoryFilter?.value || "all";
  const minRating = Number(ratingFilter?.value || 0);
  const minPrice =
    minPriceFilter?.value !== "" && minPriceFilter?.value !== undefined;
  const maxPrice =
    maxPriceFilter?.value !== "" && maxPriceFilter?.value !== undefined;
  const sort = sortFilter?.value || "default";

  return (
    query !== "" ||
    category !== "all" ||
    minRating > 0 ||
    minPrice ||
    maxPrice ||
    sort !== "default"
  );
}

async function ensureAllProductsLoaded() {
  if (allCatalogLoaded) return;
  if (catalogFetchPromise) return catalogFetchPromise;

  catalogFetchPromise = (async () => {
    try {
      if (loader) loader.hidden = false;

      const fullCatalog = [];
      let page = 1;
      const maxPages = 30;
      const batchSize = 100;
      let detectedTotal = null;

      while (page <= maxPages) {
        const res = await fetch(
          `${BASE_URL}/api/products?Take=${batchSize}&Page=${page}`,
          { headers: { "X-STEP-KEY": API_KEY } },
        );
        if (!res.ok) break;

        const data = await res.json();
        const items = extractProductsArray(data);
        if (!items.length) break;

        const totalFromRes = extractTotalItems(data);
        if (totalFromRes !== null) detectedTotal = totalFromRes;

        const addedCount = mergeUniqueProducts(fullCatalog, items);
        for (const p of items) {
          const cat = getProductCategory(p);
          if (cat && normalizeKey(cat)) {
            knownCategories.add(String(cat).trim());
          }
        }

        if (detectedTotal !== null) {
          if (fullCatalog.length >= detectedTotal || addedCount === 0) break;
        } else if (items.length < batchSize || addedCount === 0) {
          break;
        }

        page += 1;
      }

      if (fullCatalog.length > 0) {
        allProducts = fullCatalog;
        allCatalogLoaded = true;
        if (detectedTotal !== null) {
          serverTotalItems = detectedTotal;
          totalPages = Math.max(1, Math.ceil(detectedTotal / PAGE_SIZE));
        } else {
          totalPages = Math.max(
            totalPages,
            Math.ceil(allProducts.length / PAGE_SIZE),
          );
        }
        hasMoreOnServer = currentPage < totalPages;
        populateCategories(allProducts);
      }
    } catch (err) {
      console.warn("Catalog preload error:", err);
    } finally {
      if (loader) loader.hidden = true;
      catalogFetchPromise = null;
    }
  })();

  return catalogFetchPromise;
}

async function loadCategoriesFromApi() {
  try {
    const res = await fetch(`${BASE_URL}/api/categories`, {
      headers: { "X-STEP-KEY": API_KEY },
    });
    if (!res.ok) return;
    const data = await res.json();
    const list = Array.isArray(data)
      ? data
      : data?.categories || data?.items || data?.data || [];
    if (!Array.isArray(list)) return;

    for (const item of list) {
      const name =
        typeof item === "string"
          ? item
          : item?.name || item?.title || item?.categoryName;
      if (name && normalizeKey(name)) {
        knownCategories.add(String(name).trim());
      }
    }
    populateCategories(allProducts);
  } catch (err) {
    console.warn("Categories endpoint fallback:", err);
  }
}

function getSourceProductsForView() {
  if (hasActiveFilters()) return allProducts;
  if (pageProducts.length > 0) return pageProducts;
  return allProducts;
}

function getFilteredProducts() {
  const source = getSourceProductsForView();
  const query = (searchInput?.value || "").trim().toLowerCase();
  const category = categoryFilter?.value || "all";
  const categoryKey = normalizeKey(category);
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

  let list = source.filter((product) => {
    const name = getProductName(product).toLowerCase();
    const desc = getProductDescription(product).toLowerCase();
    const brand = getProductBrand(product).toLowerCase();
    const cat = getProductCategory(product);
    const catKey = normalizeKey(cat);
    const rating = getProductRating(product);
    const price = getProductPriceNumber(product);

    if (
      query &&
      !name.includes(query) &&
      !desc.includes(query) &&
      !brand.includes(query) &&
      !catKey.includes(query)
    ) {
      return false;
    }

    if (category !== "all" && catKey !== categoryKey) {
      return false;
    }
    if (minRating > 0 && rating < minRating) return false;
    if (minPrice !== null && Number.isFinite(minPrice) && price < minPrice)
      return false;
    if (maxPrice !== null && Number.isFinite(maxPrice) && price > maxPrice)
      return false;

    return true;
  });

  if (sort === "price-asc") {
    list = [...list].sort(
      (a, b) => getProductPriceNumber(a) - getProductPriceNumber(b),
    );
  } else if (sort === "price-desc") {
    list = [...list].sort(
      (a, b) => getProductPriceNumber(b) - getProductPriceNumber(a),
    );
  } else if (sort === "rating-asc") {
    list = [...list].sort((a, b) => getProductRating(a) - getProductRating(b));
  } else if (sort === "rating-desc") {
    list = [...list].sort((a, b) => getProductRating(b) - getProductRating(a));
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
  const category = getProductCategory(product) || "ზოგადი";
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

function renderPagination() {
  if (!paginationBar) return;

  const activeFilters = hasActiveFilters();
  if (visibleProducts.length === 0) {
    paginationBar.hidden = true;
    return;
  }

  paginationBar.hidden = false;

  const hasMoreForCurrentView = activeFilters
    ? false
    : currentPage < totalPages ||
      (hasMoreOnServer &&
        (serverTotalItems === null || pageProducts.length < serverTotalItems));

  if (prevPageBtn) {
    prevPageBtn.disabled =
      activeFilters || currentPage <= 1 || isLoadingProducts;
  }
  if (nextPageBtn) {
    nextPageBtn.disabled = !hasMoreForCurrentView || isLoadingProducts;
  }
  if (loadMoreBtn) {
    loadMoreBtn.hidden = !hasMoreForCurrentView;
    loadMoreBtn.disabled = !hasMoreForCurrentView || isLoadingProducts;
  }
}

function showLoadError(message, page = currentPage) {
  if (!productsContainer) return;
  productsContainer.innerHTML = `
    <div class="empty-state error-state">
      <p>${escapeHtml(message)}</p>
      <button type="button" class="btn" id="retryLoadBtn">თავიდან ცდა</button>
    </div>
  `;
  document.getElementById("retryLoadBtn")?.addEventListener("click", () => {
    loadProducts({ page, append: false });
  });
}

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
      const badge = getProductCategory(product) || "ზოგადი";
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

async function applyFilters() {
  if (hasActiveFilters() && !allCatalogLoaded) {
    await ensureAllProductsLoaded();
  }
  renderProducts(getFilteredProducts());
  renderPagination();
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
  el.addEventListener(eventName, () => {
    applyFilters();
  });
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

async function loadProducts({ page = 1, append = false } = {}) {
  if (!productsContainer || isLoadingProducts) return;

  isLoadingProducts = true;
  currentPage = page;
  if (loader) loader.hidden = false;
  renderPagination();

  const endpoints = [
    `${BASE_URL}/api/products?Take=${PAGE_SIZE}&Page=${page}`,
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
        lastError = new Error(`სერვერის შეცდომა (HTTP ${res.status})`);
        continue;
      }

      data = await res.json();
      console.log("API response from", url, data);
      const parsed = extractProductsArray(data);
      if (parsed.length > 0) {
        const totalItems = extractTotalItems(data);
        if (totalItems !== null) serverTotalItems = totalItems;

        totalPages = extractTotalPages(data, parsed.length);

        let addedCount = 0;
        if (append) {
          addedCount = mergeUniqueProducts(pageProducts, parsed);
        } else {
          pageProducts = [];
          addedCount = mergeUniqueProducts(pageProducts, parsed);
        }

        mergeUniqueProducts(allProducts, parsed);

        if (serverTotalItems !== null) {
          hasMoreOnServer =
            page < totalPages &&
            pageProducts.length < serverTotalItems &&
            addedCount > 0;
        } else {
          hasMoreOnServer =
            parsed.length >= PAGE_SIZE && addedCount > 0 && page < totalPages;
        }

        populateCategories(allProducts);
        await applyFilters();
        return;
      }
    }

    hasMoreOnServer = false;
    if (lastError) throw lastError;
    if (!append) {
      showLoadError("პროდუქტები ვერ ჩაიტვირთა, სცადე თავიდან.", page);
    }
  } catch (err) {
    console.error("loadProducts error:", err);
    if (!append) {
      showLoadError(err?.message || "კავშირის შეცდომა. სცადე თავიდან.", page);
    } else if (resultsCount) {
      resultsCount.textContent = "მეტი პროდუქტის ჩატვირთვა ვერ მოხერხდა.";
    }
  } finally {
    isLoadingProducts = false;
    if (loader) loader.hidden = true;
    renderPagination();
  }
}

prevPageBtn?.addEventListener("click", () => {
  if (!hasActiveFilters() && currentPage > 1) {
    loadProducts({ page: currentPage - 1, append: false });
  }
});

nextPageBtn?.addEventListener("click", () => {
  if (!hasActiveFilters() && (currentPage < totalPages || hasMoreOnServer)) {
    loadProducts({ page: currentPage + 1, append: false });
  }
});

loadMoreBtn?.addEventListener("click", () => {
  if (!hasActiveFilters() && (currentPage < totalPages || hasMoreOnServer)) {
    loadProducts({ page: currentPage + 1, append: true });
  } else {
    renderPagination();
  }
});

populateCategories([]);
loadCategoriesFromApi();
loadProducts({ page: 1, append: false });


function applyAuthLinksToNav(navEl, isLoggedIn) {
  if (!navEl) return;

  const loginLink = navEl.querySelector('a[href*="login.html"]');
  let profileLink = navEl.querySelector('a[href*="profile.html"]');

  if (!profileLink && loginLink) {
    profileLink = document.createElement("a");
    profileLink.href = "profile.html";
    profileLink.textContent = "პროფილი";
    loginLink.before(profileLink);
  }

  if (isLoggedIn) {
    if (loginLink) {
      loginLink.hidden = true;
      loginLink.style.display = "none";
    }
    if (profileLink) {
      profileLink.hidden = false;
      profileLink.style.display = "";
    }
  } else {
    if (loginLink) {
      loginLink.hidden = false;
      loginLink.style.display = "";
    }
    if (profileLink) {
      profileLink.hidden = true;
      profileLink.style.display = "none";
    }
  }
}

function syncHeaderAuthState() {
  const token = localStorage.getItem("accessToken");
  const isLoggedIn = Boolean(token && token.trim());

  const headerNav = document.querySelector(".header .nav") || nav;
  const footerNav = document.querySelector(".footer-nav");

  applyAuthLinksToNav(headerNav, isLoggedIn);
  applyAuthLinksToNav(footerNav, isLoggedIn);
}

function syncActiveNavLink() {
  const navEl = document.querySelector(".header .nav") || nav;
  if (!navEl) return;

  const currentFile =
    window.location.pathname.split("/").pop().toLowerCase() || "index.html";

  navEl.querySelectorAll("a[href]").forEach((link) => {
    const href = (link.getAttribute("href") || "").split("?")[0].split("#")[0];
    const targetFile = href.split("/").pop().toLowerCase() || "index.html";
    const isCurrent = targetFile === currentFile && !link.hidden;

    link.classList.toggle("active", isCurrent);
    if (isCurrent) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  });
}

function wrapHeaderAuthSync() {
  syncHeaderAuthState();
  syncActiveNavLink();
}

async function addProductToCart(productId, btn) {
  const token = localStorage.getItem("accessToken");
  if (!token) {
    window.location.href = "login.html";
    return;
  }

  const originalText = btn ? btn.textContent : "";
  if (btn) {
    btn.disabled = true;
    btn.textContent = "ემატება...";
  }

  try {
    const res = await fetch(`${BASE_URL}/api/cart/add-to-cart`, {
      method: "POST",
      headers: {
        "X-STEP-KEY": API_KEY,
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        productId: Number(productId) || productId,
        quantity: 1,
      }),
    });

    if (res.status === 401) {
      localStorage.removeItem("accessToken");
      wrapHeaderAuthSync();
      window.location.href = "login.html";
      return;
    }

    const data = await res.json().catch(() => ({}));
    if (!res.ok || data?.isSuccess === false) {
      throw new Error(data?.error?.message || data?.message || "ვერ დაემატა");
    }

    if (btn) btn.textContent = "დაემატა ✓";
  } catch (err) {
    console.error("addProductToCart error:", err);
    if (btn) btn.textContent = "შეცდომა";
  } finally {
    setTimeout(() => {
      if (btn) {
        btn.disabled = false;
        btn.textContent = originalText || "კალათაში";
      }
    }, 1500);
  }
}

productsContainer?.addEventListener("click", (e) => {
  const btn = e.target.closest(".card-btn");
  if (!btn) return;
  addProductToCart(btn.dataset.id, btn);
});

modalContent?.addEventListener("click", (e) => {
  const btn = e.target.closest(".modal-actions .btn");
  if (!btn) return;
  addProductToCart(btn.dataset.id, btn);
});

wrapHeaderAuthSync();
document.addEventListener("DOMContentLoaded", wrapHeaderAuthSync);
window.addEventListener("storage", wrapHeaderAuthSync);
