/* =====================================================
   OmniStore — Wishlist Logic (LocalStorage-backed)
   ===================================================== */

const WISHLIST_KEY = "omnistore_wishlist";

function getWishlist() {
  try {
    return JSON.parse(localStorage.getItem(WISHLIST_KEY)) || [];
  } catch (e) {
    return [];
  }
}

function saveWishlist(list) {
  localStorage.setItem(WISHLIST_KEY, JSON.stringify(list));
  updateWishlistBadge();
}

function isInWishlist(id) {
  return getWishlist().includes(Number(id));
}

function toggleWishlist(id) {
  id = Number(id);
  let list = getWishlist();
  const product = getProductById(id);
  if (list.includes(id)) {
    list = list.filter((x) => x !== id);
    if (product) showToast("Removed from wishlist", product.title, "info");
  } else {
    list.push(id);
    if (product) showToast("Added to wishlist", product.title, "success");
  }
  saveWishlist(list);
  document.querySelectorAll(`[data-wishlist-id="${id}"]`).forEach((btn) => {
    btn.classList.toggle("active", list.includes(id));
  });
  if (typeof renderWishlistPage === "function") renderWishlistPage();
}

function updateWishlistBadge() {
  document.querySelectorAll(".wishlist-badge").forEach((el) => {
    const count = getWishlist().length;
    el.textContent = count;
    el.style.display = count > 0 ? "flex" : "none";
  });
}

document.addEventListener("DOMContentLoaded", updateWishlistBadge);

/* =====================================================
   Wishlist Page Rendering
   ===================================================== */
function renderWishlistPage() {
  const grid = document.getElementById("wishlist-grid");
  const emptyState = document.getElementById("wishlist-empty-state");
  if (!grid) return;

  const list = getWishlist();
  const countEl = document.getElementById("wishlist-count");
  if (countEl) countEl.textContent = list.length;

  if (list.length === 0) {
    grid.innerHTML = "";
    if (emptyState) emptyState.classList.remove("hidden");
    return;
  }
  if (emptyState) emptyState.classList.add("hidden");

  grid.innerHTML = list
    .map((id) => getProductById(id))
    .filter(Boolean)
    .map((p) => buildProductCard(p))
    .join("");
}

function moveWishlistItemToCart(id) {
  addToCart(id, 1);
  toggleWishlist(id);
}
