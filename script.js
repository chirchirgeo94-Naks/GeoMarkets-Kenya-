
document.addEventListener("DOMContentLoaded", async function () {

  // SUPABASE CONNECTION
  const { createClient } = await import(
    "https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm"
  );

  const supabase = createClient(
    "https://mudphotazcvjwumgbway.supabase.co",
    "sb_publishable_c-lHSBdFLg7EhiTRBBXh6A_rf1mJtff"
  );

  const productGrid = document.getElementById("productGrid");
  const searchInput = document.querySelector(
    "#searchInput, #search, input[type='search']"
  );
  const categories = document.querySelectorAll(
    ".category[data-category]"
  );
  const searchStatus = document.getElementById("searchStatus");
  const emptyState = document.getElementById("emptyState");
  const clearFilter = document.getElementById("clearFilter");

  // LOAD REAL SELLER PRODUCTS
  async function loadProducts() {
    productGrid.innerHTML = "<p>Loading marketplace products...</p>";

    const { data, error } = await supabase
      .from("products")
      .select("id, title, description, price_ksh, category, location, image_url, status")
      .eq("status", "active")
      .order("created_at", { ascending: false });

    if (error) {
      productGrid.textContent =
        "Could not load products: " + error.message;
      return;
    }

    productGrid.innerHTML = "";

    if (!data || data.length === 0) {
      productGrid.textContent =
        "No products available yet. Be the first to sell!";
      if (searchStatus) {
        searchStatus.textContent =
          "No active seller products are available yet.";
      }
      return;
    }

    data.forEach(function (product) {
      const card = document.createElement("article");
      card.className = "product";
      card.dataset.name = product.title || "";
      card.dataset.category = product.category || "";

      const picture = document.createElement("div");
      picture.className = "product-image image-blue";

      if (product.image_url) {
        const img = document.createElement("img");
        img.src = product.image_url;
        img.alt = product.title || "Product image";
        img.loading = "lazy";
        img.style.width = "100%";
        img.style.height = "100%";
        img.style.objectFit = "cover";
        picture.appendChild(img);
      } else {
        picture.textContent = "🛍️";
      }

      const info = document.createElement("div");
      info.className = "product-info";

      const category = document.createElement("span");
      category.className = "product-category";
      category.textContent = product.category || "General";

      const name = document.createElement("h3");
      name.textContent = product.title || "Unnamed product";

      const description = document.createElement("p");
      description.textContent = product.description || "";

      const price = document.createElement("p");
      price.className = "price";
      price.textContent =
        "KSh " + Number(product.price_ksh).toLocaleString("en-KE");

      const location = document.createElement("span");
      location.className = "location";
      location.textContent =
        "📍 " + (product.location || "Kenya");

      const actions = document.createElement("div");
      actions.className = "product-actions";

      const addButton = document.createElement("button");
      addButton.className = "btn btn-outline";
      addButton.textContent = "Add to Cart";
      addButton.type = "button";
      addButton.onclick = function () {
        window.addToCart(addButton);
      };

      const buyButton = document.createElement("button");
      buyButton.className = "btn btn-primary";
      buyButton.textContent = "Buy Now";
      buyButton.type = "button";
      buyButton.onclick = function () {
        window.buyNow(buyButton);
      };

      actions.append(addButton, buyButton);
      info.append(category, name, description, price, location, actions);
      card.append(picture, info);
      productGrid.appendChild(card);
    });

    if (searchStatus) {
      searchStatus.textContent =
        data.length + " products available from GeoMarket Kenya sellers.";
    }

    filterProducts();
  }

  // SEARCH AND CATEGORY FILTERS
  function filterProducts(category = "", query = "") {
    const products = document.querySelectorAll(
      "#productGrid .product"
    );

    let visible = 0;

    products.forEach(function (product) {
      const text = product.textContent.toLowerCase();
      const name = (product.dataset.name || "").toLowerCase();
      const productCategory =
        (product.dataset.category || "").toLowerCase();

      const matchesCategory =
        !category ||
        productCategory === category.toLowerCase();

      const matchesSearch =
        !query ||
        text.includes(query) ||
        name.includes(query) ||
        productCategory.includes(query);

      const show = matchesCategory && matchesSearch;
      product.style.display = show ? "" : "none";

      if (show) visible++;
    });

    if (emptyState) {
      emptyState.hidden = visible !== 0;
    }

    if (clearFilter) {
      clearFilter.hidden = !category && !query;
    }
  }

  categories.forEach(function (button) {
    button.addEventListener("click", function () {
      filterProducts(
        button.dataset.category,
        searchInput ? searchInput.value.toLowerCase().trim() : ""
      );

      categories.forEach(btn => btn.classList.remove("active"));
      button.classList.add("active");
    });
  });

  if (searchInput) {
    searchInput.addEventListener("input", function () {
      categories.forEach(btn => btn.classList.remove("active"));
      filterProducts("", searchInput.value.toLowerCase().trim());
    });
  }

  if (clearFilter) {
    clearFilter.addEventListener("click", function () {
      if (searchInput) searchInput.value = "";
      categories.forEach(btn => btn.classList.remove("active"));
      filterProducts();
    });
  }

  // SHOPPING CART
  let cart = [];

  try {
    cart = JSON.parse(localStorage.getItem("geomarketCart")) || [];
  } catch (error) {
    cart = [];
  }

  const style = document.createElement("style");
  style.textContent = `
    #geoCartButton {
      position:fixed; right:16px; bottom:18px;
      z-index:9998; padding:14px 20px;
      border:0; border-radius:30px;
      background:#123b78; color:white;
      font-weight:bold; cursor:pointer;
      box-shadow:0 4px 14px #0003;
    }
    #geoCartPanel {
      display:none; position:fixed; z-index:9999;
      inset:0; background:#0008;
      align-items:center; justify-content:center;
      padding:15px;
    }
    #geoCartContent {
      background:white; color:#172b49;
      width:100%; max-width:430px;
      max-height:85vh; overflow-y:auto;
      padding:22px; border-radius:14px;
    }
    .geo-cart-item {
      padding:12px 0; border-bottom:1px solid #ddd;
    }
    .geo-cart-item button {
      padding:5px 10px; margin:5px; cursor:pointer;
    }
    .geo-cart-actions {
      display:flex; gap:8px; flex-wrap:wrap;
      margin-top:16px;
    }
  `;
  document.head.appendChild(style);

  const cartButton = document.createElement("button");
  cartButton.id = "geoCartButton";
  cartButton.type = "button";
  document.body.appendChild(cartButton);

  const cartPanel = document.createElement("div");
  cartPanel.id = "geoCartPanel";
  cartPanel.innerHTML = `
    <div id="geoCartContent" role="dialog"
      aria-modal="true" aria-label="Shopping cart">
      <h2>🛒 My Shopping Cart</h2>
      <div id="geoCartItems"></div>
      <h3 id="geoCartTotal">Total: KSh 0</h3>
      <div class="geo-cart-actions">
        <button type="button" id="geoCheckout">Proceed to Checkout</button>
        <button type="button" id="geoCloseCart">Continue Shopping</button>
      </div>
    </div>
  `;
  document.body.appendChild(cartPanel);

  function saveCart() {
    localStorage.setItem("geomarketCart", JSON.stringify(cart));
    renderCart();
  }

  function renderCart() {
    const itemsContainer = document.getElementById("geoCartItems");
    const totalElement = document.getElementById("geoCartTotal");

    itemsContainer.innerHTML = "";
    let total = 0;
    let count = 0;

    cart.forEach(function (item, index) {
      total += item.price * item.quantity;
      count += item.quantity;

      const row = document.createElement("div");
      row.className = "geo-cart-item";

      const name = document.createElement("strong");
      name.textContent = item.name;

      const details = document.createElement("p");
      details.textContent =
        "KSh " + item.price.toLocaleString() +
        " × " + item.quantity;

      const minus = document.createElement("button");
      minus.textContent = "−";
      minus.type = "button";
      minus.onclick = function () {
        if (cart[index].quantity > 1) {
          cart[index].quantity--;
        } else {
          cart.splice(index, 1);
        }
        saveCart();
      };

      const plus = document.createElement("button");
      plus.textContent = "+";
      plus.type = "button";
      plus.onclick = function () {
        cart[index].quantity++;
        saveCart();
      };

      const remove = document.createElement("button");
      remove.textContent = "Remove";
      remove.type = "button";
      remove.onclick = function () {
        cart.splice(index, 1);
        saveCart();
      };

      row.append(name, details, minus, plus, remove);
      itemsContainer.appendChild(row);
    });

    if (cart.length === 0) {
      itemsContainer.textContent = "Your cart is empty.";
    }

    totalElement.textContent =
      "Total: KSh " + total.toLocaleString();

    cartButton.textContent = "🛒 Cart (" + count + ")";
  }

  function openCart() {
    cartPanel.style.display = "flex";
  }

  document.getElementById("geoCloseCart").onclick = function () {
    cartPanel.style.display = "none";
  };

  cartPanel.addEventListener("click", function (event) {
    if (event.target === cartPanel) {
      cartPanel.style.display = "none";
    }
  });

  cartButton.onclick = openCart;

  // ADD PRODUCT TO CART
  window.addToCart = function (button) {
    const product = button.closest(".product");
    if (!product) return;

    const name =
      product.dataset.name ||
      product.querySelector("h3").textContent.trim();

    const priceText = product.querySelector(".price").textContent;
    const price = Number(priceText.replace(/[^0-9.]/g, ""));

    if (!Number.isFinite(price) || price <= 0) {
      alert("Product price is not valid.");
      return;
    }

    const existing = cart.find(item => item.name === name);

    if (existing) {
      existing.quantity++;
    } else {
      cart.push({ name, price, quantity: 1 });
    }

    saveCart();
    alert(name + " added to your cart!");
  };

  window.buyNow = function (button) {
    window.addToCart(button);
    openCart();
  };

  // CHECKOUT PLACEHOLDER
  document.getElementById("geoCheckout").onclick = function () {
    if (cart.length === 0) {
      alert("Your shopping cart is empty.");
      return;
    }

    alert(
      "Your cart is ready! Secure customer details and order placement will be connected in the next step."
    );
  };

  renderCart();

  // START MARKETPLACE
  await loadProducts();

});
