
document.addEventListener("DOMContentLoaded", function () {
  const searchInput = document.querySelector(
    "#searchInput, #search, input[type='search'], input[placeholder*='Search' i]"
  );

  const products = document.querySelectorAll(".product");

  if (!searchInput) {
    console.log("GeoMarket: Search box not found");
    return;
  }

  searchInput.addEventListener("input", function () {
    const query = searchInput.value.toLowerCase().trim();

    document.querySelectorAll(".product").forEach(function (product) {
      const text = product.textContent.toLowerCase();
      const name = (product.dataset.name || "").toLowerCase();
      const category = (product.dataset.category || "").toLowerCase();

      const matches =
        text.includes(query) ||
        name.includes(query) ||
        category.includes(query);

      product.style.display = matches ? "" : "none";
    });
  });
});
        
