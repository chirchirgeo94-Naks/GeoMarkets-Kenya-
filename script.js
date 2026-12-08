

document.addEventListener("DOMContentLoaded", function () {
  const searchInput = document.querySelector("#searchInput, #search, input[type='search']");
  const products = document.querySelectorAll(".product");

  if (!searchInput) {
    console.log("Search box not found");
    return;
  }

  searchInput.addEventListener("input", function () {
    const query = searchInput.value.toLowerCase().trim();

    products.forEach(function (product) {
      const name = product.dataset.name || product.textContent;
      const category = product.dataset.category || "";

      const matches =
        name.toLowerCase().includes(query) ||
        category.toLowerCase().includes(query);

      product.style.display = matches ? "" : "none";
    });
  });
});
