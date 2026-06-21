const products = [
  {
    id: 'p1',
    name: 'Smart TV 55" 4K',
    category: 'Electrónica',
    price: 19999,
    salePrice: 17999,
    rating: 4.8,
    image: 'https://via.placeholder.com/560x380?text=Smart+TV',
    description: 'Televisor 4K Ultra HD con Smart TV, HDR y múltiples puertos HDMI.',
    featured: true,
  },
  {
    id: 'p2',
    name: 'Audífonos Bluetooth',
    category: 'Audio',
    price: 2599,
    salePrice: 2199,
    rating: 4.6,
    image: 'https://via.placeholder.com/560x380?text=Aud%C3%ADfonos',
    description: 'Audífonos inalámbricos con cancelación de ruido y batería de larga duración.',
    featured: true,
  },
  {
    id: 'p3',
    name: 'Smartphone 128GB',
    category: 'Celulares',
    price: 14999,
    salePrice: 0,
    rating: 4.7,
    image: 'https://via.placeholder.com/560x380?text=Smartphone',
    description: 'Celular con cámara triple, pantalla AMOLED y carga rápida.',
    featured: false,
  },
  {
    id: 'p4',
    name: 'Laptop portátil',
    category: 'Computación',
    price: 28999,
    salePrice: 25999,
    rating: 4.9,
    image: 'https://via.placeholder.com/560x380?text=Laptop',
    description: 'Notebook ligera con procesador de alto rendimiento y batería eficiente.',
    featured: false,
  },
];

const state = {
  cart: JSON.parse(localStorage.getItem('tp_cart') || '[]'),
  coupon: null,
};

const showToast = (message) => {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('show');
  window.setTimeout(() => toast.classList.remove('show'), 2300);
};

const saveCart = () => {
  localStorage.setItem('tp_cart', JSON.stringify(state.cart));
};

const getCartCount = () => state.cart.reduce((total, item) => total + item.quantity, 0);

const updateCartCount = () => {
  const cartCount = document.getElementById('cartCount');
  if (cartCount) cartCount.textContent = getCartCount();
};

const addToCart = (productId) => {
  const product = products.find((item) => item.id === productId);
  if (!product) return;
  const existing = state.cart.find((item) => item.id === productId);
  if (existing) {
    existing.quantity += 1;
  } else {
    state.cart.push({ id: product.id, quantity: 1 });
  }
  saveCart();
  updateCartCount();
  showToast('Producto agregado al carrito');
};

const removeFromCart = (productId) => {
  state.cart = state.cart.filter((item) => item.id !== productId);
  saveCart();
  renderCartItems();
  updateCartCount();
  showToast('Producto eliminado del carrito');
};

const changeQuantity = (productId, value) => {
  const item = state.cart.find((cartItem) => cartItem.id === productId);
  if (!item) return;
  item.quantity = Math.max(1, item.quantity + value);
  saveCart();
  renderCartItems();
  updateCartCount();
};

const computeCartTotals = () => {
  const subtotal = state.cart.reduce((sum, cartItem) => {
    const product = products.find((item) => item.id === cartItem.id);
    const price = product.salePrice || product.price;
    return sum + price * cartItem.quantity;
  }, 0);
  const tax = Math.round(subtotal * 0.12);
  const shipping = parseInt(document.getElementById('shippingZone')?.value || '0', 10);
  const discount = state.coupon === 'DESC10' ? Math.round(subtotal * 0.1) : 0;
  const total = subtotal + tax + shipping - discount;
  return { subtotal, tax, shipping, discount, total };
};

const renderCartItems = () => {
  const cartItemsContainer = document.getElementById('cartItems');
  if (!cartItemsContainer) return;
  cartItemsContainer.innerHTML = '';
  if (state.cart.length === 0) {
    cartItemsContainer.innerHTML = '<p class="empty-state">Tu carrito está vacío.</p>';
    updateSummary();
    return;
  }
  state.cart.forEach((cartItem) => {
    const product = products.find((item) => item.id === cartItem.id);
    if (!product) return;
    const itemEl = document.createElement('article');
    itemEl.className = 'cart-item';
    itemEl.innerHTML = `
      <img src="${product.image}" alt="${product.name}" />
      <div class="cart-item-details">
        <h3>${product.name}</h3>
        <p>${product.description}</p>
        <div class="quantity-control">
          <button type="button" onclick="changeQuantity('${product.id}', -1)">-</button>
          <span>${cartItem.quantity}</span>
          <button type="button" onclick="changeQuantity('${product.id}', 1)">+</button>
        </div>
        <div class="price-row">
          <span>RD$${(product.salePrice || product.price).toLocaleString()}</span>
          <button type="button" class="button button-secondary" onclick="removeFromCart('${product.id}')">Eliminar</button>
        </div>
      </div>
    `;
    cartItemsContainer.appendChild(itemEl);
  });
  updateSummary();
};

const updateSummary = () => {
  const { subtotal, tax, shipping, discount, total } = computeCartTotals();
  const subTotalEl = document.getElementById('subTotal');
  const taxEl = document.getElementById('taxAmount');
  const shippingEl = document.getElementById('shippingAmount');
  const grandTotalEl = document.getElementById('grandTotal');
  if (subTotalEl) subTotalEl.textContent = `RD$${subtotal.toLocaleString()}`;
  if (taxEl) taxEl.textContent = `RD$${tax.toLocaleString()}`;
  if (shippingEl) shippingEl.textContent = `RD$${shipping.toLocaleString()}`;
  if (grandTotalEl) grandTotalEl.textContent = `RD$${total.toLocaleString()}`;
};

const renderFeaturedProducts = () => {
  const featuredContainer = document.getElementById('featuredProducts');
  if (!featuredContainer) return;
  featuredContainer.innerHTML = products
    .filter((product) => product.featured)
    .map((product) => `
      <article class="product-card">
        <img src="${product.image}" alt="${product.name}" />
        <div class="product-card-body">
          <h3>${product.name}</h3>
          <p>${product.description}</p>
          <div class="price-group">
            <span class="price">RD$${(product.salePrice || product.price).toLocaleString()}</span>
            ${product.salePrice ? `<span class="price price-original">RD$${product.price.toLocaleString()}</span>` : ''}
          </div>
          <button class="button" onclick="addToCart('${product.id}')">Agregar al carrito</button>
        </div>
      </article>
    `)
    .join('');
};

const renderProductCatalog = () => {
  const grid = document.getElementById('productGrid');
  if (!grid) return;
  const categoryFilter = document.getElementById('categoryFilter');
  const searchInput = document.getElementById('searchInput');
  const sortFilter = document.getElementById('sortFilter');

  const selectedCategory = categoryFilter?.value || 'all';
  const searchTerm = searchInput?.value.toLowerCase() || '';
  const sortOption = sortFilter?.value || 'default';

  const filteredProducts = products.filter((product) => {
    const matchesCategory = selectedCategory === 'all' || product.category === selectedCategory;
    const matchesSearch = product.name.toLowerCase().includes(searchTerm) || product.description.toLowerCase().includes(searchTerm);
    return matchesCategory && matchesSearch;
  });

  const sortedProducts = [...filteredProducts];
  if (sortOption === 'priceAsc') sortedProducts.sort((a, b) => (a.salePrice || a.price) - (b.salePrice || b.price));
  if (sortOption === 'priceDesc') sortedProducts.sort((a, b) => (b.salePrice || b.price) - (a.salePrice || a.price));
  if (sortOption === 'bestSelling') sortedProducts.sort((a, b) => b.rating - a.rating);

  grid.innerHTML = sortedProducts
    .map((product) => `
      <article class="product-item">
        <img src="${product.image}" alt="${product.name}" />
        <div class="product-info">
          <h3>${product.name}</h3>
          <p>${product.description}</p>
          <div class="price-row">
            <span class="price">RD$${(product.salePrice || product.price).toLocaleString()}</span>
            <button class="button" onclick="addToCart('${product.id}')">Agregar</button>
          </div>
        </div>
      </article>
    `)
    .join('');
};

const initCategoryFilter = () => {
  const categoryFilter = document.getElementById('categoryFilter');
  if (!categoryFilter) return;
  const categories = [...new Set(products.map((product) => product.category))];
  categoryFilter.innerHTML = `
    <option value="all">Todas las categorías</option>
    ${categories.map((category) => `<option value="${category}">${category}</option>`).join('')}
  `;
};

const initCheckoutSummary = () => {
  const summary = document.getElementById('checkoutSummary');
  if (!summary) return;
  if (state.cart.length === 0) {
    summary.innerHTML = '<p>Tu carrito está vacío. Agrega productos antes de continuar.</p>';
    return;
  }
  const lines = state.cart.map((cartItem) => {
    const product = products.find((item) => item.id === cartItem.id);
    const price = product.salePrice || product.price;
    return `<div class="summary-row"><span>${product.name} x${cartItem.quantity}</span><span>RD$${(price * cartItem.quantity).toLocaleString()}</span></div>`;
  });
  const { subtotal, tax, shipping, discount, total } = computeCartTotals();
  summary.innerHTML = `
    ${lines.join('')}
    <hr />
    <div class="summary-row"><span>Subtotal</span><span>RD$${subtotal.toLocaleString()}</span></div>
    <div class="summary-row"><span>Impuestos</span><span>RD$${tax.toLocaleString()}</span></div>
    <div class="summary-row"><span>Envío</span><span>RD$${shipping.toLocaleString()}</span></div>
    ${discount > 0 ? `<div class="summary-row"><span>Descuento</span><span>-RD$${discount.toLocaleString()}</span></div>` : ''}
    <div class="summary-row total-row"><strong>Total</strong><strong>RD$${total.toLocaleString()}</strong></div>
  `;
};

const initAuthForm = () => {
  const showLoginBtn = document.getElementById('showLogin');
  const showRegisterBtn = document.getElementById('showRegister');
  const nameField = document.getElementById('nameField');
  const formTitle = document.getElementById('formTitle');
  const authHint = document.getElementById('authHint');
  const authForm = document.getElementById('authForm');
  let isRegisterMode = false;

  if (!showLoginBtn || !showRegisterBtn || !nameField || !formTitle || !authHint || !authForm) return;

  const toggleMode = (register) => {
    isRegisterMode = register;
    nameField.classList.toggle('hidden', !register);
    formTitle.textContent = register ? 'Crear cuenta' : 'Iniciar sesión';
    authHint.textContent = register ? '¿Ya tienes cuenta? Inicia sesión.' : '¿No tienes cuenta? Regístrate.';
  };

  showLoginBtn.addEventListener('click', () => toggleMode(false));
  showRegisterBtn.addEventListener('click', () => toggleMode(true));

  authForm.addEventListener('submit', (event) => {
    event.preventDefault();
    showToast(isRegisterMode ? 'Cuenta creada correctamente.' : 'Has iniciado sesión correctamente.');
  });
};

const initThemeToggle = () => {
  const toggle = document.getElementById('themeToggle');
  if (!toggle) return;
  const currentTheme = localStorage.getItem('tp_theme') || 'light';
  document.documentElement.setAttribute('data-theme', currentTheme);
  toggle.textContent = currentTheme === 'dark' ? '☀️' : '🌙';
  toggle.addEventListener('click', () => {
    const nextTheme = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', nextTheme);
    localStorage.setItem('tp_theme', nextTheme);
    toggle.textContent = nextTheme === 'dark' ? '☀️' : '🌙';
  });
};

const initCatalogFilters = () => {
  const searchInput = document.getElementById('searchInput');
  const categoryFilter = document.getElementById('categoryFilter');
  const sortFilter = document.getElementById('sortFilter');
  if (searchInput) searchInput.addEventListener('input', renderProductCatalog);
  if (categoryFilter) categoryFilter.addEventListener('change', renderProductCatalog);
  if (sortFilter) sortFilter.addEventListener('change', renderProductCatalog);
};

const initCoupon = () => {
  const couponButton = document.getElementById('applyCoupon');
  if (!couponButton) return;
  couponButton.addEventListener('click', () => {
    const couponCode = document.getElementById('couponCode')?.value.trim().toUpperCase();
    if (couponCode === 'DESC10') {
      state.coupon = couponCode;
      saveCart();
      updateSummary();
      showToast('Cupón aplicado: 10% de descuento');
    } else {
      state.coupon = null;
      showToast('Cupón inválido');
    }
  });
};

const initShippingZone = () => {
  const shippingZone = document.getElementById('shippingZone');
  if (!shippingZone) return;
  shippingZone.addEventListener('change', () => {
    updateSummary();
    initCheckoutSummary();
  });
};

const initCheckoutForm = () => {
  const checkoutForm = document.getElementById('checkoutForm');
  if (!checkoutForm) return;
  checkoutForm.addEventListener('submit', (event) => {
    event.preventDefault();
    if (state.cart.length === 0) {
      showToast('No hay productos en el carrito.');
      return;
    }
    state.cart = [];
    saveCart();
    updateCartCount();
    showToast('Pedido confirmado. Gracias por comprar con nosotros.');
    window.location.href = 'index.html';
  });
};

const initPage = () => {
  updateCartCount();
  initThemeToggle();
  renderFeaturedProducts();
  renderProductCatalog();
  initCategoryFilter();
  initCatalogFilters();
  renderCartItems();
  initCoupon();
  initShippingZone();
  initCheckoutSummary();
  initCheckoutForm();
  initAuthForm();
};

window.addEventListener('load', initPage);
window.addToCart = addToCart;
window.removeFromCart = removeFromCart;
window.changeQuantity = changeQuantity;
