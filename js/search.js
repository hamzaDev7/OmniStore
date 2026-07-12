/* =====================================================
   OmniStore — Live Search
   ===================================================== */

function initSearch() {
  const overlay = document.getElementById("search-overlay");
  const input = document.getElementById("search-input");
  const resultsBox = document.getElementById("search-results");
  const openBtns = document.querySelectorAll(".search-open-btn");
  const closeBtn = document.getElementById("search-close");

  if (!overlay || !input) return;

  function openSearch() {
    overlay.classList.add("active");
    setTimeout(() => input.focus(), 100);
    document.body.style.overflow = "hidden";
  }

  function closeSearch() {
    overlay.classList.remove("active");
    document.body.style.overflow = "";
  }

  openBtns.forEach((btn) => btn.addEventListener("click", openSearch));
  if (closeBtn) closeBtn.addEventListener("click", closeSearch);
  overlay.addEventListener("click", (e) => {
    if (e.target === overlay) closeSearch();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeSearch();
    if ((e.ctrlKey || e.metaKey) && e.key === "k") {
      e.preventDefault();
      openSearch();
    }
  });

  input.addEventListener("input", () => {
    const query = input.value.trim().toLowerCase();
    if (query.length === 0) {
      resultsBox.innerHTML = `<div class="search-empty">Start typing to search products by name or category...</div>`;
      return;
    }
    const matches = PRODUCTS.filter(
      (p) =>
        p.title.toLowerCase().includes(query) ||
        p.category.toLowerCase().includes(query) ||
        p.brand.toLowerCase().includes(query)
    ).slice(0, 8);

    if (matches.length === 0) {
      resultsBox.innerHTML = `<div class="search-empty">No products found for "${escapeHtml(input.value)}"</div>`;
      return;
    }

    resultsBox.innerHTML = matches
      .map(
        (p) => `
      <a href="product.html?id=${p.id}" class="search-result-item">
        <img src="${p.image}" alt="${p.title}">
        <div class="sri-info">
          <strong>${p.title}</strong>
          <span>${p.category} · ${formatPrice(p.price)}</span>
        </div>
      </a>`
      )
      .join("");
  });
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

document.addEventListener("DOMContentLoaded", initSearch);
