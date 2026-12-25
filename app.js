const STORAGE_KEY = "minimal_dark_store_cart";
const SIZES = ["S", "M", "L", "XL"];

const products = [
  { id: 1, name: "Compression Tee", category: "tops", price: 35, tag: "Core" },
  { id: 2, name: "Long Sleeve Fit", category: "tops", price: 42, tag: "New" },
  { id: 3, name: "Training Shorts", category: "bottoms", price: 38, tag: "Core" },
  { id: 4, name: "Heavyweight Hoodie", category: "tops", price: 65, tag: "Limited" },
  { id: 5, name: "Tech Joggers", category: "bottoms", price: 54, tag: "Core" },
  { id: 6, name: "Sleeveless Tank", category: "tops", price: 28, tag: "New" }
];

function loadCart() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveCart() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
  } catch {
    // Ignore storage quota or privacy mode errors
  }
}

let cart = loadCart();
let activeFilter = "all";
const selectedSizes = {};

products.forEach((p) => {
  selectedSizes[p.id] = "M";
});

const productGrid = document.getElementById("product-grid");
const cartCount = document.getElementById("cart-count");
const cartItems = document.getElementById("cart-items");
const cartTotal = document.getElementById("cart-total");
const cartDrawer = document.getElementById("cart-drawer");
const cartOverlay = document.getElementById("cart-overlay");
const toast = document.getElementById("toast");

function showToast(message) {
  toast.textContent = message;
  toast.classList.remove("hidden");
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => {
    toast.classList.add("hidden");
  }, 2000);
}

function renderProducts() {
  const list = activeFilter === "all"
    ? products
    : products.filter((p) => p.category === activeFilter);

  productGrid.innerHTML = list.map((product) => {
    const currentSize = selectedSizes[product.id] || "M";
    const sizeButtons = SIZES.map((size) => {
      const isActive = size === currentSize;
      const cls = isActive
        ? "size-btn rounded border border-white bg-white px-2.5 py-1 text-xs font-medium text-neutral-950 transition"
        : "size-btn rounded border border-neutral-800 px-2.5 py-1 text-xs font-medium text-neutral-400 hover:border-neutral-600 hover:text-white transition";
      return `<button type="button" data-size="${size}" data-product="${product.id}" class="${cls}">${size}</button>`;
    }).join("");

    return `
      <article class="rounded-lg border border-neutral-800 bg-neutral-900 p-4 transition hover:border-neutral-600">
        <div class="relative aspect-square w-full rounded-md bg-neutral-800">
          <span class="absolute left-3 top-3 rounded bg-neutral-950/80 px-2 py-0.5 text-[11px] uppercase tracking-wider text-neutral-300">
            ${product.tag}
          </span>
        </div>
        <div class="mt-4 flex items-center justify-between">
          <h3 class="font-medium">${product.name}</h3>
          <span class="text-neutral-400">$${product.price}</span>
        </div>
        <div class="mt-3 flex items-center gap-1.5" aria-label="Select size">
          ${sizeButtons}
        </div>
        <button
          type="button"
          data-add="${product.id}"
          class="mt-4 w-full rounded-md border border-neutral-700 py-2 text-sm hover:bg-white hover:text-neutral-950 transition"
        >
          Add to Cart
        </button>
      </article>
    `;
  }).join("");
}

function renderCart() {
  const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  cartCount.textContent = totalQty;
  cartTotal.textContent = `$${subtotal}`;

  if (cart.length === 0) {
    cartItems.innerHTML = '<p class="text-sm text-neutral-500">Your cart is empty.</p>';
    return;
  }

  cartItems.innerHTML = cart.map((item) => `
    <div class="flex items-center justify-between rounded-md border border-neutral-800 bg-neutral-900 p-3">
      <div>
        <p class="text-sm font-medium">${item.name}</p>
        <p class="text-xs text-neutral-400">Size ${item.size} &middot; $${item.price} each</p>
      </div>
      <div class="flex items-center gap-2">
        <button type="button" data-dec="${item.id}" data-size="${item.size}" class="h-6 w-6 rounded border border-neutral-700 text-xs hover:border-white">-</button>
        <span class="w-4 text-center text-xs">${item.qty}</span>
        <button type="button" data-inc="${item.id}" data-size="${item.size}" class="h-6 w-6 rounded border border-neutral-700 text-xs hover:border-white">+</button>
      </div>
    </div>
  `).join("");
}

function addToCart(id) {
  const product = products.find((p) => p.id === id);
  if (!product) return;

  const size = selectedSizes[id] || "M";
  const existing = cart.find((item) => item.id === id && item.size === size);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ ...product, size, qty: 1 });
  }

  saveCart();
  renderCart();
  showToast(`Added ${product.name} (${size}) to cart`);
}

function updateQty(id, size, delta) {
  const item = cart.find((i) => i.id === id && i.size === size);
  if (!item) return;

  item.qty += delta;
  if (item.qty <= 0) {
    cart = cart.filter((i) => !(i.id === id && i.size === size));
  }

  saveCart();
  renderCart();
}

function openCart() {
  cartOverlay.classList.remove("hidden");
  cartDrawer.classList.remove("translate-x-full");
}

function closeCart() {
  cartOverlay.classList.add("hidden");
  cartDrawer.classList.add("translate-x-full");
}

productGrid.addEventListener("click", (e) => {
  const sizeBtn = e.target.closest("[data-size]");
  if (sizeBtn) {
    const productId = Number(sizeBtn.dataset.product);
    selectedSizes[productId] = sizeBtn.dataset.size;
    renderProducts();
    return;
  }

  const addBtn = e.target.closest("[data-add]");
  if (!addBtn) return;
  addToCart(Number(addBtn.dataset.add));
});

cartItems.addEventListener("click", (e) => {
  const inc = e.target.closest("[data-inc]");
  const dec = e.target.closest("[data-dec]");
  if (inc) updateQty(Number(inc.dataset.inc), inc.dataset.size, 1);
  if (dec) updateQty(Number(dec.dataset.dec), dec.dataset.size, -1);
});

document.getElementById("filters").addEventListener("click", (e) => {
  const btn = e.target.closest("[data-filter]");
  if (!btn) return;

  activeFilter = btn.dataset.filter;
  document.querySelectorAll(".filter-btn").forEach((el) => {
    const active = el.dataset.filter === activeFilter;
    el.className = active
      ? "filter-btn rounded-md bg-white px-3 py-1.5 text-xs font-medium text-neutral-950 transition"
      : "filter-btn rounded-md border border-neutral-800 px-3 py-1.5 text-xs font-medium text-neutral-400 hover:border-neutral-600 hover:text-white transition";
  });

  renderProducts();
});

document.getElementById("cart-toggle").addEventListener("click", openCart);
document.getElementById("cart-close").addEventListener("click", closeCart);
cartOverlay.addEventListener("click", closeCart);

document.getElementById("checkout-btn").addEventListener("click", () => {
  if (cart.length === 0) {
    showToast("Cart is empty");
    return;
  }
  cart = [];
  saveCart();
  renderCart();
  closeCart();
  showToast("Demo order placed");
});

renderProducts();
renderCart();
