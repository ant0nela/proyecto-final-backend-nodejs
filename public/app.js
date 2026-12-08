const API_BASE_URL = (window.APP_CONFIG?.apiBaseUrl || window.location.origin).replace(/\/+$/, "");
const PRODUCTS_URL = `${API_BASE_URL}/api/products`;

const productsContainer = document.querySelector("#products");
const statusMessage = document.querySelector("#status");
const catalogTitle = document.querySelector("#catalog-title");
const categoryForm = document.querySelector("#category-form");
const categoryInput = document.querySelector("#category-input");
const idForm = document.querySelector("#id-form");
const idInput = document.querySelector("#id-input");
const allProductsButton = document.querySelector("#all-products");

const getProductValue = (product, keys) => {
    for (const key of keys) {
        if (product[key] !== undefined && product[key] !== null && product[key] !== "") {
            return product[key];
        }
    }
    return null;
};

const formatPrice = (price) => {
    if (typeof price !== "number") return String(price ?? "Precio no disponible");
    return new Intl.NumberFormat("es-AR", {
        style: "currency",
        currency: "ARS",
        maximumFractionDigits: 2,
    }).format(price);
};

const makeText = (tagName, className, value) => {
    const element = document.createElement(tagName);
    element.className = className;
    element.textContent = value;
    return element;
};

const renderProduct = (product) => {
    const card = document.createElement("article");
    card.className = "product-card";

    const category = getProductValue(product, ["categoria", "categoría", "category"]);
    const name = getProductValue(product, ["nombre", "name"]);
    const id = getProductValue(product, ["id", "_id"]);
    const price = getProductValue(product, ["precio", "price"]);
    const stock = getProductValue(product, ["stock"]);

    if (category !== null) {
        card.append(makeText("span", "product-category", String(category)));
    }
    card.append(makeText("h3", "product-name", String(name ?? "Producto sin nombre")));
    if (id !== null) {
        card.append(makeText("p", "product-id", `ID: ${id}`));
    }

    const meta = document.createElement("div");
    meta.className = "product-meta";
    meta.append(makeText("span", "product-price", formatPrice(price)));
    if (stock !== null) {
        meta.append(makeText("span", "product-stock", `Stock: ${stock}`));
    }
    card.append(meta);

    return card;
};

const readApiData = async (response) => {
    let payload;
    try {
        payload = await response.json();
    } catch {
        throw new Error("La API devolvió una respuesta que no es JSON.");
    }

    if (!response.ok) {
        throw new Error(payload?.message || `Error de la API (${response.status}).`);
    }

    return payload?.data ?? payload;
};

const showProducts = (products) => {
    productsContainer.replaceChildren();

    if (products.length === 0) {
        productsContainer.append(makeText("p", "empty-state", "No se encontraron productos."));
        statusMessage.textContent = "0 productos";
        return;
    }

    const fragment = document.createDocumentFragment();
    for (const product of products) {
        fragment.append(renderProduct(product));
    }
    productsContainer.append(fragment);
    statusMessage.textContent = `${products.length} ${products.length === 1 ? "producto" : "productos"}`;
};

const showError = (error) => {
    console.error("No se pudieron cargar los productos:", error);
    productsContainer.replaceChildren();
    productsContainer.append(makeText("p", "empty-state", error.message));
    statusMessage.textContent = "No se pudo completar la consulta.";
};

const loadProducts = async (url, title) => {
    catalogTitle.textContent = title;
    statusMessage.textContent = "Cargando...";
    productsContainer.replaceChildren();

    try {
        const response = await fetch(url, { headers: { Accept: "application/json" } });
        const data = await readApiData(response);

        if (!Array.isArray(data)) {
            throw new Error("La API no devolvió una lista de productos.");
        }
        showProducts(data);
    } catch (error) {
        showError(error);
    }
};

categoryForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const category = categoryInput.value.trim();

    if (!category) {
        loadProducts(PRODUCTS_URL, "Todos los productos");
        return;
    }

    const query = new URLSearchParams({ category });
    loadProducts(`${PRODUCTS_URL}?${query}`, `Categoría: ${category}`);
});

idForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const id = idInput.value.trim();
    if (!id) return;

    catalogTitle.textContent = `Producto ${id}`;
    statusMessage.textContent = "Buscando...";
    productsContainer.replaceChildren();

    try {
        const response = await fetch(`${PRODUCTS_URL}/${encodeURIComponent(id)}`, {
            headers: { Accept: "application/json" },
        });
        const product = await readApiData(response);

        if (!product || Array.isArray(product) || typeof product !== "object") {
            throw new Error("La API no devolvió un producto válido.");
        }
        showProducts([product]);
    } catch (error) {
        showError(error);
    }
});

allProductsButton.addEventListener("click", () => {
    categoryInput.value = "";
    idInput.value = "";
    loadProducts(PRODUCTS_URL, "Todos los productos");
});

loadProducts(PRODUCTS_URL, "Todos los productos");
