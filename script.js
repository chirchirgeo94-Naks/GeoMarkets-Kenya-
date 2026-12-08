
document.addEventListener("DOMContentLoaded", function () {
  const searchInput = document.querySelector(
    "#searchInput, #search, input[type='search'], input[placeholder*='Search' i]"
  );

  const categories = document.querySelectorAll(".category[data-category]");
  
  function filterProducts(category = "", query = "") {
    const products = document.querySelectorAll(".product");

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
      const category = button.dataset.category;
      filterProducts(category, searchInput ? searchInput.value.toLowerCase().trim() : "");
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
});
