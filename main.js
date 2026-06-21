import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.0/firebase-app.js";
import {
  getAuth,
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/10.7.0/firebase-auth.js";
import {
  getFirestore,
  collection,
  getDocs,
  query,
  orderBy,
  limit
} from "https://www.gstatic.com/firebasejs/10.7.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyBgKmc9XeRvQBqEVOZLXxOvSGHEbOMIrRQ",
  authDomain: "equipamax-22221.firebaseapp.com",
  projectId: "equipamax-22221",
  storageBucket: "equipamax-22221.firebasestorage.app",
  messagingSenderId: "1028407643446",
  appId: "1:1028407643446:web:7cd65ca02eabd6ca76b797",
  measurementId: "G-8W660DKFMY"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// ========== TEMA OSCURO/CLARO ==========
const themeToggle = document.getElementById("themeToggle");
const htmlElement = document.documentElement;

// Cargar tema guardado
const savedTheme = localStorage.getItem("theme") || "light";
if (savedTheme === "dark") {
  document.body.classList.add("dark-mode");
  themeToggle.textContent = "☀️";
} else {
  themeToggle.textContent = "🌙";
}

themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("dark-mode");
  const isDarkMode = document.body.classList.contains("dark-mode");
  localStorage.setItem("theme", isDarkMode ? "dark" : "light");
  themeToggle.textContent = isDarkMode ? "☀️" : "🌙";
});

// ========== AUTENTICACIÓN ==========
onAuthStateChanged(auth, (user) => {
  const loginLink = document.getElementById("loginLink");
  const userBtn = document.getElementById("userBtn");
  const logoutBtn = document.getElementById("logoutBtn");
  const dropdownMenu = document.getElementById("dropdownMenu");

  if (user) {
    // Usuario autenticado
    loginLink.style.display = "none";
    userBtn.style.display = "block";
    logoutBtn.style.display = "block";
    
    userBtn.addEventListener("click", () => {
      dropdownMenu.style.display = dropdownMenu.style.display === "none" ? "block" : "none";
    });

    logoutBtn.addEventListener("click", async () => {
      await signOut(auth);
      window.location.href = "index.html";
    });

    // Cerrar dropdown al hacer click afuera
    document.addEventListener("click", (e) => {
      if (!e.target.closest(".user-menu")) {
        dropdownMenu.style.display = "none";
      }
    });
  } else {
    // Usuario no autenticado
    loginLink.style.display = "block";
    userBtn.style.display = "none";
    logoutBtn.style.display = "none";
  }
});

// ========== CARGAR PRODUCTOS DESDE FIREBASE ==========
async function loadFeaturedProducts() {
  const featuredProducts = document.getElementById("featuredProducts");
  
  try {
    const q = query(
      collection(db, "products"),
      orderBy("createdAt", "desc"),
      limit(6)
    );
    
    const snapshot = await getDocs(q);
    
    if (snapshot.empty) {
      featuredProducts.innerHTML = `
        <div style="grid-column: 1/-1; text-align: center; padding: 60px 20px; color: #999;">
          <p style="font-size: 18px; margin: 0;">📦 No hay productos disponibles aún</p>
          <p style="font-size: 14px; margin-top: 8px;">Visita nuevamente pronto para ver nuestras ofertas</p>
        </div>
      `;
      return;
    }

    featuredProducts.innerHTML = "";

    snapshot.forEach((docSnap) => {
      const product = docSnap.data();
      
      const discountPercent = product.offer 
        ? Math.round(((product.price - product.offer) / product.price) * 100)
        : 0;

      const card = document.createElement("div");
      card.className = "product-card";
      card.innerHTML = `
        <div class="product-card-image">
          <img src="${product.imageUrl || 'https://via.placeholder.com/280x200'}" alt="${product.name}" />
          ${product.offer ? `<div class="product-badge sale-badge">-${discountPercent}%</div>` : ""}
          ${product.stock === 0 ? `<div class="product-badge out-of-stock">Sin stock</div>` : ""}
        </div>
        <div class="product-card-body">
          <h3>${product.name}</h3>
          <p class="product-category">${product.category}</p>
          <p class="product-description">${product.description.substring(0, 70)}${product.description.length > 70 ? '...' : ''}</p>
          
          <div class="price-section">
            ${product.offer ? `<span class="price-original">RD$ ${product.price.toFixed(2)}</span>` : ""}
            <span class="price-current">RD$ ${product.offer ? product.offer.toFixed(2) : product.price.toFixed(2)}</span>
          </div>

          <div class="stock-info">
            <small>${product.stock} unidades disponibles</small>
          </div>

          <button class="btn-add-cart" onclick="addToCart('${docSnap.id}', '${product.name}', ${product.offer || product.price}, '${product.imageUrl || ''}')">
            🛒 Agregar al carrito
          </button>
        </div>
      `;
      
      featuredProducts.appendChild(card);
    });
  } catch (err) {
    console.error("Error cargando productos:", err);
    featuredProducts.innerHTML = `
      <div style="grid-column: 1/-1; text-align: center; padding: 40px; color: red;">
        <p>❌ Error al cargar los productos</p>
      </div>
    `;
  }
}

// ========== CARRITO ==========
window.addToCart = function(productId, productName, price, image) {
  let cart = JSON.parse(localStorage.getItem("cart")) || [];
  
  const existingItem = cart.find(item => item.id === productId);
  
  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({
      id: productId,
      name: productName,
      price: price,
      image: image,
      quantity: 1
    });
  }
  
  localStorage.setItem("cart", JSON.stringify(cart));
  updateCartCount();
  showToast(`✅ ${productName} agregado al carrito`);
};

function updateCartCount() {
  const cart = JSON.parse(localStorage.getItem("cart")) || [];
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  document.getElementById("cartCount").textContent = count;
}

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.style.display = "block";
  setTimeout(() => {
    toast.style.display = "none";
  }, 3000);
}

// ========== INICIALIZACIÓN ==========
document.addEventListener("DOMContentLoaded", () => {
  updateCartCount();
  loadFeaturedProducts();
});