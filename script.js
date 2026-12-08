
document.addEventListener("DOMContentLoaded", function () {
  const searchInput = document.querySelector(
    "#searchInput, #search, input[type='search'], input[placeholder*='Search' i]"
  );

  const categories = document.querySelectorAll(".category[data-category]");
  const products = document.querySelectorAll(".product");

  // PRODUCT SEARCH AND CATEGORY FILTERING
  function filterProducts(category = "", query = "") {
    products.forEach(function (product) {
      const text = product.textContent.toLowerCase();
      const name = (product.dataset.name || "").toLowerCase();
      const productCategory = (product.dataset.category || "").toLowerCase();

      const matchesCategory =
        !category || productCategory === category.toLowerCase();

      const matchesSearch =
        !query || text.includes(query) || name.includes(query) ||
        productCategory.includes(query);

      product.style.display =
        matchesCategory && matchesSearch ? "" : "none";
    });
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
      position: fixed;
      right: 16px;
      bottom: 18px;
      z-index: 9998;
      padding: 14px 20px;
      border: 0;
      border-radius: 30px;
      background: #123b78;
      color: white;
      font-weight: bold;
      cursor: pointer;
      box-shadow: 0 4px 14px #0003;
    }
    #geoCartPanel {
      display: none;
      position: fixed;
      z-index: 9999;
      inset: 0;
      background: #0008;
      align-items: center;
      justify-content: center;
      padding: 15px;
    }
    #geoCartContent {
      background: white;
      color: #172b49;
      width: 100%;
      max-width: 430px;
      max-height: 85vh;
      overflow-y: auto;
      padding: 22px;
      border-radius: 14px;
    }
    .geo-cart-item {
      padding: 12px 0;
      border-bottom: 1px solid #ddd;
    }
    .geo-cart-item button {
      padding: 5px 10px;
      margin: 5px;
      cursor: pointer;
    }
    .geo-cart-actions {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
      margin-top: 16px;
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

    const priceText =
      product.querySelector(".price").textContent;

    const price = Number(priceText.replace(/[^0-9.]/g, ""));

    if (!Number.isFinite(price) || price <= 0) {
      alert("Product price is not valid.");
      return;
    }

    const existing = cart.find(item => item.name === name);

    if (existing) {
      existing.quantity++;
    } else {
      cart.push({
        name: name,
        price: price,
        quantity: 1
      });
    }

    saveCart();
    alert(name + " added to your cart!");
  };

  // BUY NOW
  window.buyNow = function (button) {
    window.addToCart(button);
    openCart();
  };

  // CHECKOUT
  document.getElementById("geoCheckout").onclick = function () {
    if (cart.length === 0) {
      alert("Your shopping cart is empty.");
      return;
    }

    alert(
      "Your cart is ready! Customer details and Supabase order placement will be connected in the next step."
    );
  };

  renderCart();
});
