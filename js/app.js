/* =====================================================
   OmniStore — Core App Logic
   Shared across all pages: header, loading, toasts,
   animations, product card builder, modals, forms.
   ===================================================== */

/* ---------- Loading Screen ---------- */
window.addEventListener("load", () => {
  const loader = document.getElementById("loading-screen");
  if (loader) {
    setTimeout(() => loader.classList.add("hidden"), 400);
  }
});

/* ---------- Mobile Menu ---------- */
document.addEventListener("DOMContentLoaded", () => {
  const mobileToggle = document.querySelector(".mobile-toggle");
  const mobileMenu = document.querySelector(".mobile-menu");
  const menuClose = document.querySelector(".mobile-menu-close");
  const backdrop = document.querySelector(".overlay-backdrop");

  function openMenu() {
    mobileMenu?.classList.add("active");
    backdrop?.classList.add("active");
  }
  function closeMenu() {
    mobileMenu?.classList.remove("active");
    backdrop?.classList.remove("active");
  }
  mobileToggle?.addEventListener("click", openMenu);
  menuClose?.addEventListener("click", closeMenu);
  backdrop?.addEventListener("click", closeMenu);
});

/* ---------- Scroll To Top ---------- */
document.addEventListener("DOMContentLoaded", () => {
  const scrollBtn = document.getElementById("scroll-top");
  if (!scrollBtn) return;
  window.addEventListener("scroll", () => {
    scrollBtn.classList.toggle("visible", window.scrollY > 400);
  });
  scrollBtn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
});

/* ---------- Toast Notifications ---------- */
function showToast(title, message, type = "success") {
  let container = document.getElementById("toast-container");
  if (!container) {
    container = document.createElement("div");
    container.id = "toast-container";
    document.body.appendChild(container);
  }
  const icons = { success: "✓", error: "✕", info: "ℹ" };
  const toast = document.createElement("div");
  toast.className = `toast ${type}`;
  toast.innerHTML = `
    <span class="toast-icon">${icons[type] || icons.success}</span>
    <div>
      <strong>${title}</strong>
      ${message ? `<span>${message}</span>` : ""}
    </div>`;
  container.appendChild(toast);
  setTimeout(() => {
    toast.classList.add("out");
    setTimeout(() => toast.remove(), 300);
  }, 3200);
}

/* ---------- Button Ripple Effect ---------- */
document.addEventListener("click", (e) => {
  const btn = e.target.closest(".btn, .add-cart-btn, .qa-btn, .pagination button");
  if (!btn) return;
  const rect = btn.getBoundingClientRect();
  const ripple = document.createElement("span");
  const size = Math.max(rect.width, rect.height);
  ripple.className = "ripple";
  ripple.style.width = ripple.style.height = size + "px";
  ripple.style.left = e.clientX - rect.left - size / 2 + "px";
  ripple.style.top = e.clientY - rect.top - size / 2 + "px";
  btn.style.position = btn.style.position || "relative";
  btn.style.overflow = "hidden";
  btn.appendChild(ripple);
  setTimeout(() => ripple.remove(), 600);
});

/* ---------- Reveal on Scroll ---------- */
function initRevealAnimations() {
  const items = document.querySelectorAll(".reveal");
  if (!items.length) return;
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry, i) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );
  items.forEach((item, i) => {
    item.style.animationDelay = (i % 4) * 0.08 + "s";
    observer.observe(item);
  });
}
document.addEventListener("DOMContentLoaded", initRevealAnimations);

/* ---------- Animated Counters ---------- */
function initCounters() {
  const counters = document.querySelectorAll(".counter");
  if (!counters.length) return;
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = parseFloat(el.dataset.target);
        const suffix = el.dataset.suffix || "";
        let current = 0;
        const step = Math.max(target / 60, 1);
        const tick = () => {
          current += step;
          if (current >= target) {
            el.textContent = target.toLocaleString() + suffix;
          } else {
            el.textContent = Math.floor(current).toLocaleString() + suffix;
            requestAnimationFrame(tick);
          }
        };
        tick();
        observer.unobserve(el);
      });
    },
    { threshold: 0.4 }
  );
  counters.forEach((c) => observer.observe(c));
}
document.addEventListener("DOMContentLoaded", initCounters);

/* ---------- Star Rating Renderer ---------- */
function renderStars(rating) {
  const full = Math.floor(rating);
  const half = rating - full >= 0.5;
  let stars = "★".repeat(full);
  if (half) stars += "⯨";
  stars += "☆".repeat(5 - full - (half ? 1 : 0));
  return stars;
}

/* ---------- Product Card Builder (shared) ---------- */
function buildProductCard(p) {
  const inWishlist = typeof isInWishlist === "function" && isInWishlist(p.id);
  const isNew = p.tags?.includes("new");
  return `
  <div class="product-card reveal zoom" data-id="${p.id}" data-category="${p.category}" data-price="${p.price}" data-rating="${p.rating}" data-stock="${p.stock}">
    <div class="product-thumb">
      <a href="product.html?id=${p.id}">
        <img src="${p.image}" alt="${p.title}" loading="lazy">
      </a>
      ${p.discount ? `<span class="badge badge-discount">-${p.discount}%</span>` : ""}
      ${isNew ? `<span class="badge badge-new">New</span>` : ""}
      <div class="product-quick-actions">
        <button class="qa-btn" title="Quick View" onclick="openQuickView(${p.id})">
          <svg viewBox="0 0 24 24" fill="none" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
        </button>
        <button class="qa-btn ${inWishlist ? "active" : ""}" title="Add to Wishlist" data-wishlist-id="${p.id}" onclick="toggleWishlist(${p.id})">
          <svg viewBox="0 0 24 24" fill="none" stroke-width="2"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8z"/></svg>
        </button>
      </div>
    </div>
    <div class="product-info">
      <span class="product-cat">${p.category}</span>
      <a href="product.html?id=${p.id}"><h4 class="product-title">${p.title}</h4></a>
      <div class="product-rating"><span class="stars">${renderStars(p.rating)}</span> (${p.reviews})</div>
      <div class="product-price-row">
        <span class="price-current">${formatPrice(p.price)}</span>
        ${p.oldPrice ? `<span class="price-old">${formatPrice(p.oldPrice)}</span>` : ""}
      </div>
      <button class="add-cart-btn" onclick="addToCart(${p.id}, 1)">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>
        Add to Cart
      </button>
    </div>
  </div>`;
}

/* ---------- Quick View Modal ---------- */
function openQuickView(id) {
  const p = getProductById(id);
  if (!p) return;
  let modal = document.getElementById("quick-view-modal");
  if (!modal) {
    modal = document.createElement("div");
    modal.id = "quick-view-modal";
    modal.className = "modal-overlay";
    document.body.appendChild(modal);
  }
  modal.innerHTML = `
    <div class="modal-box">
      <button class="modal-close" onclick="closeQuickView()">✕</button>
      <div class="qv-grid">
        <img src="${p.image}" alt="${p.title}">
        <div>
          <span class="product-cat">${p.category}</span>
          <h3 class="pd-title">${p.title}</h3>
          <div class="product-rating"><span class="stars">${renderStars(p.rating)}</span> (${p.reviews} reviews)</div>
          <div class="pd-price-block">
            <span class="price-current">${formatPrice(p.price)}</span>
            ${p.oldPrice ? `<span class="price-old">${formatPrice(p.oldPrice)}</span>` : ""}
            ${p.discount ? `<span class="badge badge-discount">-${p.discount}%</span>` : ""}
          </div>
          <p class="pd-desc">${p.description}</p>
          <div class="pd-actions-row">
            <button class="btn btn-primary" onclick="addToCart(${p.id},1); closeQuickView();">Add to Cart</button>
            <a href="product.html?id=${p.id}" class="btn btn-outline">View Full Details</a>
          </div>
        </div>
      </div>
    </div>`;
  requestAnimationFrame(() => modal.classList.add("active"));
  document.body.style.overflow = "hidden";
}
function closeQuickView() {
  const modal = document.getElementById("quick-view-modal");
  if (modal) modal.classList.remove("active");
  document.body.style.overflow = "";
}
document.addEventListener("click", (e) => {
  if (e.target.id === "quick-view-modal") closeQuickView();
});

/* ---------- Newsletter Validation ---------- */
function initNewsletterForm() {
  const form = document.getElementById("newsletter-form");
  if (!form) return;
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const input = form.querySelector("input[type='email']");
    const msg = document.getElementById("newsletter-msg");
    const email = input.value.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email)) {
      msg.textContent = "Please enter a valid email address.";
      msg.className = "form-msg error";
      return;
    }
    msg.textContent = "You're subscribed! Check your inbox for a welcome offer.";
    msg.className = "form-msg success";
    input.value = "";
    showToast("Subscribed", "Welcome to the OmniStore newsletter", "success");
  });
}
document.addEventListener("DOMContentLoaded", initNewsletterForm);

/* ---------- Contact Form Validation ---------- */
function initContactForm() {
  const form = document.getElementById("contact-form");
  if (!form) return;
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    let valid = true;
    const fields = [
      { id: "contact-name", test: (v) => v.trim().length >= 2, error: "Please enter your full name." },
      { id: "contact-email", test: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), error: "Please enter a valid email." },
      { id: "contact-subject", test: (v) => v.trim().length >= 3, error: "Please enter a subject." },
      { id: "contact-message", test: (v) => v.trim().length >= 10, error: "Message must be at least 10 characters." },
    ];
    fields.forEach(({ id, test, error }) => {
      const input = document.getElementById(id);
      const field = input.closest(".form-field");
      const errorEl = field.querySelector(".error-msg");
      if (!test(input.value)) {
        field.classList.add("invalid");
        errorEl.textContent = error;
        valid = false;
      } else {
        field.classList.remove("invalid");
        errorEl.textContent = "";
      }
    });
    if (valid) {
      form.reset();
      showToast("Message sent", "We'll get back to you within 24 hours.", "success");
    }
  });
}
document.addEventListener("DOMContentLoaded", initContactForm);

/* ---------- FAQ Accordion ---------- */
document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll(".faq-question").forEach((q) => {
    q.addEventListener("click", () => {
      q.closest(".faq-item").classList.toggle("open");
    });
  });
});

/* ---------- Active Nav Link Highlight ---------- */
document.addEventListener("DOMContentLoaded", () => {
  const page = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".main-nav a, .mobile-menu a").forEach((link) => {
    const href = link.getAttribute("href");
    if (href === page || (page === "" && href === "index.html")) {
      link.classList.add("active");
    }
  });
});

/* ---------- Query String Helper ---------- */
function getQueryParam(name) {
  return new URLSearchParams(window.location.search).get(name);
}
