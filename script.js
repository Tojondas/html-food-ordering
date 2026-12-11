function showToast(message) {
  const toast = document.createElement("div");
  toast.textContent = message;

  Object.assign(toast.style, {
    position: "fixed",
    bottom: "20px",
    right: "20px",
    backgroundColor: "#111827",
    color: "#fff",
    padding: "12px 18px",
    borderRadius: "8px",
    fontSize: "14px",
    fontWeight: "500",
    boxShadow: "0 6px 20px rgba(0, 0, 0, 0.18)",
    zIndex: "1000",
    transition: "opacity 0.3s ease"
  });

  document.body.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = "0";
    setTimeout(() => toast.remove(), 300);
  }, 2600);
}

window.addEventListener("DOMContentLoaded", () => {
  // Show the welcome message once per session
  if (!sessionStorage.getItem("welcomed")) {
    sessionStorage.setItem("welcomed", "true");
    showToast("Welcome to Little Cloud Kitchen! 🍕");
  }

  // Category filtering
  const filterBtns = document.querySelectorAll(".filter-btn");
  const dishCards = document.querySelectorAll(".dish-card");

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");

      const filter = btn.dataset.filter;
      dishCards.forEach((card) => {
        const match = filter === "all" || card.dataset.category === filter;
        card.style.display = match ? "flex" : "none";
      });
    });
  });

  // Cart state
  const ORDER_PAGES = {
    pizza: "pizza.html",
    burger: "burger.html",
    fries: "French Fry.html",
    chicken: "Fry Chicken Leg.html"
  };

  let cart = [];
  try {
    cart = JSON.parse(localStorage.getItem("lck_cart")) || [];
  } catch {
    cart = [];
  }

  const cartOpenBtn = document.getElementById("cart-open-btn");
  const cartCloseBtn = document.getElementById("cart-close-btn");
  const cartDrawer = document.getElementById("cart-drawer");
  const cartBackdrop = document.getElementById("cart-backdrop");
  const cartCountEl = document.getElementById("cart-count");
  const cartItemsEl = document.getElementById("cart-items");
  const cartTotalEl = document.getElementById("cart-total-price");
  const checkoutBtn = document.getElementById("checkout-btn");

  const saveCart = () => {
    localStorage.setItem("lck_cart", JSON.stringify(cart));
  };

  const renderCart = () => {
    const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
    const totalPrice = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

    cartCountEl.textContent = totalQty;
    cartTotalEl.textContent = `₹${totalPrice}`;
    checkoutBtn.disabled = cart.length === 0;

    if (cart.length === 0) {
      cartItemsEl.innerHTML = '<p class="cart-empty">Your cart is empty. Add something delicious!</p>';
      return;
    }

    cartItemsEl.innerHTML = cart
      .map(
        (item) => `
        <div class="cart-item">
          <div class="cart-item-info">
            <h4>${item.name}</h4>
            <span>₹${item.price} &times; ${item.qty} = ₹${item.price * item.qty}</span>
          </div>
          <div class="qty-controls">
            <button class="qty-btn" type="button" data-action="dec" data-id="${item.id}" aria-label="Decrease quantity">-</button>
            <span>${item.qty}</span>
            <button class="qty-btn" type="button" data-action="inc" data-id="${item.id}" aria-label="Increase quantity">+</button>
          </div>
        </div>
      `
      )
      .join("");
  };

  const openCart = () => {
    cartDrawer.classList.add("open");
    cartBackdrop.classList.add("open");
  };

  const closeCart = () => {
    cartDrawer.classList.remove("open");
    cartBackdrop.classList.remove("open");
  };

  cartOpenBtn?.addEventListener("click", openCart);
  cartCloseBtn?.addEventListener("click", closeCart);
  cartBackdrop?.addEventListener("click", closeCart);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeCart();
  });

  // Add to cart buttons
  document.querySelectorAll(".add-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const { id, name, price } = btn.dataset;
      const existing = cart.find((item) => item.id === id);
      if (existing) {
        existing.qty += 1;
      } else {
        cart.push({ id, name, price: Number(price), qty: 1 });
      }
      saveCart();
      renderCart();
      showToast(`${name} added to cart!`);
    });
  });

  // Quantity controls inside cart
  cartItemsEl?.addEventListener("click", (e) => {
    const btn = e.target.closest(".qty-btn");
    if (!btn) return;
    const { action, id } = btn.dataset;
    const item = cart.find((i) => i.id === id);
    if (!item) return;

    if (action === "inc") {
      item.qty += 1;
    } else if (action === "dec") {
      item.qty -= 1;
      if (item.qty <= 0) {
        cart = cart.filter((i) => i.id !== id);
      }
    }
    saveCart();
    renderCart();
  });

  // Checkout
  checkoutBtn?.addEventListener("click", () => {
    if (cart.length === 0) return;
    const firstId = cart[0].id;
    cart = [];
    saveCart();
    renderCart();
    closeCart();
    window.location.href = ORDER_PAGES[firstId] || "pizza.html";
  });

  renderCart();
});
