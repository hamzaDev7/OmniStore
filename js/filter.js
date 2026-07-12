/* =====================================================
   OmniStore — Shop Page: Filter, Sort, Pagination
   ===================================================== */

const PAGE_SIZE = 8;
let shopState = {
  category: [],
  minPrice: 0,
  maxPrice: 1500,
  rating: 0,
  inStockOnly: false,
  sort: "newest",
  search: "",
  page: 1,
};

function initShopPage() {
  const grid = document.getElementById("shop-product-grid");
  if (!grid) return;

  // Pre-fill category from query string (?category=Electronics) or search (?q=)
  const catParam = getQueryParam("category");
  if (catParam) shopState.category = [catParam];
  const qParam = getQueryParam("q");
  if (qParam) shopState.search = qParam;

  buildCategoryFilters();
  bindShopControls();
  applyCategoryCheckboxes();
  renderShopGrid();
}

function buildCategoryFilters() {
  const box = document.getElementById("category-filter-list");
  if (!box) return;
  const categories = [...new Set(PRODUCTS.map((p) => p.category))].sort();
  box.innerHTML = categories
    .map(
      (cat) => `
    <label class="filter-option">
      <input type="checkbox" value="${cat}" class="cat-checkbox">
      ${cat}
    </label>`
    )
    .join("");
}

function applyCategoryCheckboxes() {
  document.querySelectorAll(".cat-checkbox").forEach((cb) => {
    cb.checked = shopState.category.includes(cb.value);
  });
}

function bindShopControls() {
  document.querySelectorAll(".cat-checkbox").forEach((cb) => {
    cb.addEventListener("change", () => {
      shopState.category = Array.from(document.querySelectorAll(".cat-checkbox:checked")).map((c) => c.value);
      shopState.page = 1;
      renderShopGrid();
    });
  });

  const minInput = document.getElementById("price-min-input");
  const maxInput = document.getElementById("price-max-input");
  const rangeSlider = document.getElementById("price-range-slider");
  if (rangeSlider) {
    rangeSlider.addEventListener("input", () => {
      shopState.maxPrice = Number(rangeSlider.value);
      if (maxInput) maxInput.value = shopState.maxPrice;
      shopState.page = 1;
      renderShopGrid();
    });
  }
  [minInput, maxInput].forEach((input) => {
    if (!input) return;
    input.addEventListener("change", () => {
      shopState.minPrice = Number(minInput.value) || 0;
      shopState.maxPrice = Number(maxInput.value) || 1500;
      shopState.page = 1;
      renderShopGrid();
    });
  });

  document.querySelectorAll(".rating-checkbox").forEach((cb) => {
    cb.addEventListener("change", () => {
      const checked = Array.from(document.querySelectorAll(".rating-checkbox:checked")).map((c) => Number(c.value));
      shopState.rating = checked.length ? Math.min(...checked) : 0;
      shopState.page = 1;
      renderShopGrid();
    });
  });

  const stockCb = document.getElementById("stock-checkbox");
  if (stockCb) {
    stockCb.addEventListener("change", () => {
      shopState.inStockOnly = stockCb.checked;
      shopState.page = 1;
      renderShopGrid();
    });
  }

  const sortSelect = document.getElementById("sort-select");
  if (sortSelect) {
    sortSelect.addEventListener("change", () => {
      shopState.sort = sortSelect.value;
      renderShopGrid();
    });
  }

  const shopSearchInput = document.getElementById("shop-search-input");
  if (shopSearchInput) {
    shopSearchInput.value = shopState.search;
    shopSearchInput.addEventListener("input", () => {
      shopState.search = shopSearchInput.value.trim().toLowerCase();
      shopState.page = 1;
      renderShopGrid();
    });
  }

  const clearBtn = document.getElementById("clear-filters-btn");
  if (clearBtn) {
    clearBtn.addEventListener("click", () => {
      shopState = { category: [], minPrice: 0, maxPrice: 1500, rating: 0, inStockOnly: false, sort: "newest", search: "", page: 1 };
      document.querySelectorAll(".cat-checkbox, .rating-checkbox").forEach((cb) => (cb.checked = false));
      if (stockCb) stockCb.checked = false;
      if (minInput) minInput.value = "";
      if (maxInput) maxInput.value = "";
      if (rangeSlider) rangeSlider.value = 1500;
      if (shopSearchInput) shopSearchInput.value = "";
      if (sortSelect) sortSelect.value = "newest";
      renderShopGrid();
    });
  }
}

function getFilteredProducts() {
  let result = PRODUCTS.filter((p) => {
    if (shopState.category.length && !shopState.category.includes(p.category)) return false;
    if (p.price < shopState.minPrice || p.price > shopState.maxPrice) return false;
    if (p.rating < shopState.rating) return false;
    if (shopState.inStockOnly && p.stock <= 0) return false;
    if (shopState.search && !p.title.toLowerCase().includes(shopState.search) && !p.category.toLowerCase().includes(shopState.search)) return false;
    return true;
  });

  switch (shopState.sort) {
    case "price-asc": result.sort((a, b) => a.price - b.price); break;
    case "price-desc": result.sort((a, b) => b.price - a.price); break;
    case "rating": result.sort((a, b) => b.rating - a.rating); break;
    case "bestselling": result.sort((a, b) => b.reviews - a.reviews); break;
    case "newest":
    default: result.sort((a, b) => (b.tags.includes("new") ? 1 : 0) - (a.tags.includes("new") ? 1 : 0) || b.id - a.id);
  }
  return result;
}

function renderShopGrid() {
  const grid = document.getElementById("shop-product-grid");
  const countEl = document.getElementById("result-count");
  const paginationEl = document.getElementById("pagination");
  if (!grid) return;

  const filtered = getFilteredProducts();
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  shopState.page = Math.min(shopState.page, totalPages);
  const start = (shopState.page - 1) * PAGE_SIZE;
  const pageItems = filtered.slice(start, start + PAGE_SIZE);

  if (countEl) countEl.textContent = `Showing ${filtered.length === 0 ? 0 : start + 1}–${Math.min(start + PAGE_SIZE, filtered.length)} of ${filtered.length} products`;

  if (pageItems.length === 0) {
    grid.innerHTML = `
      <div class="empty-state" style="grid-column: 1/-1;">
        <div class="emoji">🔍</div>
        <h3>No products found</h3>
        <p>Try adjusting your filters or search terms.</p>
        <button class="btn btn-primary" onclick="document.getElementById('clear-filters-btn').click()">Clear Filters</button>
      </div>`;
  } else {
    grid.innerHTML = pageItems.map((p) => buildProductCard(p)).join("");
  }
  initRevealAnimations();

  if (paginationEl) {
    let html = `<button ${shopState.page === 1 ? "disabled" : ""} onclick="goToShopPage(${shopState.page - 1})" aria-label="Previous page">‹</button>`;
    for (let i = 1; i <= totalPages; i++) {
      html += `<button class="${i === shopState.page ? "active" : ""}" onclick="goToShopPage(${i})">${i}</button>`;
    }
    html += `<button ${shopState.page === totalPages ? "disabled" : ""} onclick="goToShopPage(${shopState.page + 1})" aria-label="Next page">›</button>`;
    paginationEl.innerHTML = html;
  }
}

function goToShopPage(page) {
  shopState.page = page;
  renderShopGrid();
  document.getElementById("shop-product-grid")?.scrollIntoView({ behavior: "smooth", block: "start" });
}

document.addEventListener("DOMContentLoaded", initShopPage);
