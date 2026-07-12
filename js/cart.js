/* =====================================================
   OmniStore — Cart Logic (LocalStorage-backed)
   ===================================================== */

const CART_KEY = "omnistore_cart";
const COUPONS = { "OMNI10": 0.10, "SAVE20": 0.20, "WELCOME15": 0.15 };
const SHIPPING_FLAT = 6.99;
const FREE_SHIPPING_THRESHOLD = 100;
const TAX_RATE = 0.05;

function getCart() {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY)) || [];
  } catch (e) {
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartBadge();
}

function addToCart(id, qty = 1) {
  const cart = getCart();
  const existing = cart.find((item) => item.id === Number(id));
  if (existing) {
    existing.qty += qty;
  } else {
    cart.push({ id: Number(id), qty });
  }
  saveCart(cart);
  const product = getProductById(id);
  if (product) showToast("Added to cart", product.title, "success");
}

function removeFromCart(id) {
  let cart = getCart();
  cart = cart.filter((item) => item.id !== Number(id));
  saveCart(cart);
  if (typeof renderCartPage === "function") renderCartPage();
}

function updateCartQty(id, qty) {
  const cart = getCart();
  const item = cart.find((i) => i.id === Number(id));
  if (item) {
    item.qty = Math.max(1, qty);
    saveCart(cart);
  }
  if (typeof renderCartPage === "function") renderCartPage();
}

function getCartCount() {
  return getCart().reduce((sum, item) => sum + item.qty, 0);
}

function getCartSubtotal() {
  return getCart().reduce((sum, item) => {
    const product = getProductById(item.id);
    return product ? sum + product.price * item.qty : sum;
  }, 0);
}

function getAppliedCoupon() {
  try {
    return JSON.parse(sessionStorage.getItem("omnistore_coupon")) || null;
  } catch (e) {
    return null;
  }
}

function setAppliedCoupon(code, rate) {
  sessionStorage.setItem("omnistore_coupon", JSON.stringify({ code, rate }));
}

function clearAppliedCoupon() {
  sessionStorage.removeItem("omnistore_coupon");
}

function getCartTotals() {
  const subtotal = getCartSubtotal();
  const coupon = getAppliedCoupon();
  const discount = coupon ? subtotal * coupon.rate : 0;
  const afterDiscount = subtotal - discount;
  const shipping = subtotal === 0 ? 0 : subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FLAT;
  const tax = afterDiscount * TAX_RATE;
  const total = afterDiscount + shipping + tax;
  return { subtotal, discount, shipping, tax, total, coupon };
}

function updateCartBadge() {
  document.querySelectorAll(".cart-badge").forEach((el) => {
    const count = getCartCount();
    el.textContent = count;
    el.style.display = count > 0 ? "flex" : "none";
  });
}

document.addEventListener("DOMContentLoaded", updateCartBadge);

/* =====================================================
   Cart Page Rendering
   ===================================================== */
function renderCartPage() {
  const container = document.getElementById("cart-items-container");
  const emptyState = document.getElementById("cart-empty-state");
  const cartContent = document.getElementById("cart-content");
  if (!container) return;

  const cart = getCart();

  if (cart.length === 0) {
    if (emptyState) emptyState.classList.remove("hidden");
    if (cartContent) cartContent.classList.add("hidden");
    return;
  }

  if (emptyState) emptyState.classList.add("hidden");
  if (cartContent) cartContent.classList.remove("hidden");

  container.innerHTML = cart
    .map((item) => {
      const p = getProductById(item.id);
      if (!p) return "";
      return `
      <tr class="cart-row" data-id="${p.id}">
        <td>
          <div class="cart-product">
            <img src="${p.image}" alt="${p.title}" loading="lazy">
            <div>
              <strong>${p.title}</strong>
              <span>${p.brand} · ${p.category}</span>
              <a href="#" class="cart-remove" onclick="removeFromCart(${p.id}); return false;">Remove</a>
            </div>
          </div>
        </td>
        <td>${formatPrice(p.price)}</td>
        <td>
          <div class="qty-selector">
            <button onclick="updateCartQty(${p.id}, ${item.qty - 1})" aria-label="Decrease quantity">−</button>
            <input type="text" readonly value="${item.qty}" aria-label="Quantity">
            <button onclick="updateCartQty(${p.id}, ${item.qty + 1})" aria-label="Increase quantity">+</button>
          </div>
        </td>
        <td><strong>${formatPrice(p.price * item.qty)}</strong></td>
      </tr>`;
    })
    .join("");

  renderCartSummary();
}

function renderCartSummary() {
  const totals = getCartTotals();
  const el = (id) => document.getElementById(id);
  if (el("summary-subtotal")) el("summary-subtotal").textContent = formatPrice(totals.subtotal);
  if (el("summary-discount")) el("summary-discount").textContent = "-" + formatPrice(totals.discount);
  if (el("summary-discount-row")) el("summary-discount-row").style.display = totals.discount > 0 ? "flex" : "none";
  if (el("summary-shipping")) el("summary-shipping").textContent = totals.shipping === 0 ? "FREE" : formatPrice(totals.shipping);
  if (el("summary-tax")) el("summary-tax").textContent = formatPrice(totals.tax);
  if (el("summary-total")) el("summary-total").textContent = formatPrice(totals.total);
}

function applyCoupon() {
  const input = document.getElementById("coupon-input");
  const msg = document.getElementById("coupon-msg");
  if (!input) return;
  const code = input.value.trim().toUpperCase();
  if (!code) {
    msg.textContent = "Please enter a coupon code.";
    msg.className = "coupon-msg error";
    return;
  }
  if (COUPONS[code]) {
    setAppliedCoupon(code, COUPONS[code]);
    msg.textContent = `Coupon applied! ${COUPONS[code] * 100}% off your order.`;
    msg.className = "coupon-msg success";
    renderCartSummary();
    showToast("Coupon applied", `${COUPONS[code] * 100}% discount added`, "success");
  } else {
    msg.textContent = "Invalid coupon code. Try OMNI10, SAVE20, or WELCOME15.";
    msg.className = "coupon-msg error";
  }
}
