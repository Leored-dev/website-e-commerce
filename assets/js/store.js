/* =========================================================
   STORE JS — FINAL VERSION (Navbar, Cart, Modal, Search, Carousel)
   ========================================================= */

// ===== 1. NAVBAR MOBILE & SIDE DRAWER =====
(function () {
    const menu = document.getElementById("navbar-menu");
    const burger = document.querySelector(".hamburger");
    const searchForm = document.querySelector(".search-form");
    const searchBtn = document.querySelector(".search-toggle");
    const overlay = document.getElementById("menu-overlay");

    function setMenu(open) {
        if (!menu) return;
        menu.classList.toggle("active", open);
        
        // Kunci / Buka scroll layar
        if (open) {
            document.body.style.overflow = "hidden";
            document.documentElement.style.overflow = "hidden";
        } else {
            document.body.style.overflow = "";
            document.documentElement.style.overflow = "";
        }

        // Nyalain / Matiin overlay gelap
        if (overlay) overlay.classList.toggle("active", open);
        if (burger) burger.setAttribute("aria-expanded", String(open));
    }

    function setSearch(open) {
        if (!searchForm) return;
        searchForm.classList.toggle("active", open);
        if (searchBtn) searchBtn.setAttribute("aria-expanded", String(open));
        if (open) {
            const input = searchForm.querySelector("input");
            if (input) input.focus();
        }
    }

    window.toggleMenu = function () {
        const isOpen = menu.classList.contains("active");
        setSearch(false); 
        setMenu(!isOpen);
    };

    window.toggleSearch = function () {
        const isOpen = searchForm.classList.contains("active");
        setMenu(false); 
        setSearch(!isOpen);
    };

    // ===== FIX MUTLAK: PINDAH SECTION =====
    if (menu) {
        menu.querySelectorAll("a").forEach(function (a) {
            a.addEventListener("click", function (e) { 
                const href = this.getAttribute("href");
                
                setMenu(false); 

                if (href && href.startsWith("#")) {
                    e.preventDefault(); 
                    
                    document.body.style.overflow = "";
                    document.documentElement.style.overflow = "";

                    setTimeout(() => {
                        const targetElement = document.querySelector(href);
                        if (targetElement) {
                            const yOffset = -100; 
                            const y = targetElement.getBoundingClientRect().top + window.pageYOffset + yOffset;
                            window.scrollTo({top: y, behavior: 'smooth'});
                        }
                    }, 150); 
                }
            });
        });
    }

    document.addEventListener("click", e => {
        if (!e.target.closest(".navbar") && !e.target.closest(".navbar-menu")) { 
            setMenu(false); 
            setSearch(false); 
        }
    });
    
    document.addEventListener("keydown", e => {
        if (e.key === "Escape") { setMenu(false); setSearch(false); }
    });
    
    window.addEventListener("resize", () => {
        if (window.innerWidth > 1180) { setMenu(false); setSearch(false); }
    });
})();

// ===== 2. TOAST NOTIFICATION =====
function showToast(message, type = "success") {
    let container = document.querySelector(".toast-container");
    if (!container) {
        container = document.createElement("div");
        container.className = "toast-container";
        document.body.appendChild(container);
    }

    const toast = document.createElement("div");
    toast.className = `toast ${type}`;
    toast.innerHTML = `<i class="fa-solid fa-circle-check"></i> ${message}`;
    container.appendChild(toast);

    setTimeout(() => {
        toast.classList.add("hide");
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// ===== 3. HERO CAROUSEL =====
let currentSlide = 0;
let autoPlayInterval;
const track = document.getElementById("carousel-track");
const dots = document.querySelectorAll(".dot");
const totalSlides = 3;

window.goToSlide = function(index) {
    if (!track) return;
    currentSlide = index;
    track.style.transform = `translateX(-${currentSlide * 33.333}%)`;
    
    dots.forEach((dot, i) => {
        dot.classList.toggle("active", i === currentSlide);
    });
}

function startAutoPlay() {
    if (!track) return;
    autoPlayInterval = setInterval(() => {
        currentSlide = (currentSlide + 1) % totalSlides;
        goToSlide(currentSlide);
    }, 4000);
}

function stopAutoPlay() {
    clearInterval(autoPlayInterval);
}

if (track) {
    startAutoPlay();
    const heroSection = document.getElementById("hero-carousel");
    heroSection.addEventListener("mouseenter", stopAutoPlay);
    heroSection.addEventListener("mouseleave", startAutoPlay);
}

// ===== 4. CART & MODAL =====
let cart = JSON.parse(localStorage.getItem("nb_cart")) || [];

function saveCart() {
    localStorage.setItem("nb_cart", JSON.stringify(cart));
    updateCartCount();
}

function updateCartCount() {
    const totalItem = cart.reduce((sum, item) => sum + item.qty, 0);
    document.querySelectorAll(".cart-count").forEach(el => {
        el.textContent = totalItem;
    });
}

function addToCart(nama, harga) {
    const hargaAngka = typeof harga === 'string' ? parseInt(harga.replace(/\./g, "")) : harga;
    const existingItem = cart.find(item => item.nama === nama);

    if (existingItem) {
        existingItem.qty++;
    } else {
        cart.push({ nama, harga: hargaAngka, qty: 1 });
    }

    saveCart();
    showToast(`${nama} ditambahkan ke keranjang!`);
}

function renderCart() {
    const cartList = document.getElementById("cart-items");
    if (!cartList) return;
    cartList.innerHTML = "";

    if (cart.length === 0) {
        cartList.innerHTML = `
            <div class="cart-empty">
                <i class="fa-solid fa-cart-shopping"></i>
                <p>Keranjang masih kosong</p>
                <a href="#all-products" class="btn btn-primary" style="margin-top:12px;" onclick="closeCart()">Belanja Sekarang</a>
            </div>
        `;
        const totalEl = document.getElementById("cart-total");
        if (totalEl) totalEl.textContent = "0";
        return;
    }

    let total = 0;
    cart.forEach((item, index) => {
        total += item.harga * item.qty;
        const div = document.createElement("div");
        div.className = "cart-item";
        div.innerHTML = `
            <div class="cart-item-info">
                <p>${item.nama}</p>
                <p>Rp ${item.harga.toLocaleString("id-ID")}</p>
            </div>
            <div class="cart-item-qty">
                <button onclick="changeQty(${index}, -1)">-</button>
                <span>${item.qty}</span>
                <button onclick="changeQty(${index}, 1)">+</button>
            </div>
        `;
        cartList.appendChild(div);
    });

    const totalEl = document.getElementById("cart-total");
    if (totalEl) totalEl.textContent = total.toLocaleString("id-ID");
}

function changeQty(index, amount) {
    cart[index].qty += amount;
    if (cart[index].qty <= 0) cart.splice(index, 1);
    saveCart();
    renderCart();
}

function openCart() {
    renderCart();
    document.getElementById("cart-drawer").classList.add("active");
    document.getElementById("cart-overlay").classList.add("active");
    document.body.style.overflow = "hidden";
}

function closeCart() {
    document.getElementById("cart-drawer").classList.remove("active");
    document.getElementById("cart-overlay").classList.remove("active");
    document.body.style.overflow = "";
}

function openModal(id) {
    document.getElementById("modal-" + id).classList.add("active");
}
function closeModal(id) {
    document.getElementById("modal-" + id).classList.remove("active");
}

// ===== 5. SCROLL SPY =====
document.addEventListener("DOMContentLoaded", () => {
    const sections = document.querySelectorAll("section[id]");
    const navLinks = document.querySelectorAll(".nav-content a");

    if (sections.length > 0 && navLinks.length > 0) {
        const observerOptions = { root: null, rootMargin: "-20% 0px -60% 0px", threshold: 0 };
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const id = entry.target.getAttribute("id");
                    navLinks.forEach(link => {
                        link.classList.remove("active");
                        const href = link.getAttribute("href");
                        if (href === `#${id}` || (id === "home" && href === "index.html")) {
                            link.classList.add("active");
                        }
                    });
                }
            });
        }, observerOptions);
        sections.forEach(section => observer.observe(section));
    }
});

// ===== 6. RENDER PRODUK =====
const productImageByName = {
    'New Balance 327': 'assets/images/New%20Balance%20327.png',
    'New Balance 1300': 'assets/images/Baskets%20New%20Balance%201300.png',
    'New Balance 2002R': 'assets/images/New%20Balance%202002R.png',
    'New Balance 57/40': 'assets/images/NB%2057_40.png',
    'New Balance 990': 'assets/images/New-balance%20990v5.png',
    'New Balance 530': 'assets/images/New-balance-530.png',
    'New Balance 574': 'assets/images/New%20Balance%20574.png',
    'New Balance 550': 'assets/images/New%20Balance%20550.png',
    'New Balance 9060': 'assets/images/Elegant%202024%209060.png',
    'New Balance 1906R': 'assets/images/New-balance-1960r.png'
};

document.addEventListener("DOMContentLoaded", () => {
    const productGrid = document.getElementById("all-products-grid");
    if (!productGrid) return; 

    let products = JSON.parse(localStorage.getItem('nb_products'));
    if (!products || products.length === 0) {
        products = [
            { name: 'New Balance 327', price: 1500000, image: productImageByName['New Balance 327'] },
            { name: 'New Balance 1300', price: 2500000, image: productImageByName['New Balance 1300'] },
            { name: 'New Balance 2002R', price: 2500000, image: productImageByName['New Balance 2002R'] },
            { name: 'New Balance 57/40', price: 1800000, image: productImageByName['New Balance 57/40'] },
            { name: 'New Balance 990', price: 3000000, image: productImageByName['New Balance 990'] },
            { name: 'New Balance 530', price: 1400000, image: productImageByName['New Balance 530'] },
            { name: 'New Balance 574', price: 1300000, image: productImageByName['New Balance 574'] },
            { name: 'New Balance 550', price: 1700000, image: productImageByName['New Balance 550'] },
            { name: 'New Balance 9060', price: 2500000, image: productImageByName['New Balance 9060'] },
            { name: 'New Balance 1906R', price: 2300000, image: productImageByName['New Balance 1906R'] }
        ];
    }

    products = products.map(prod => ({
        ...prod,
        image: productImageByName[prod.name] || prod.image
    }));
    localStorage.setItem('nb_products', JSON.stringify(products));

    let html = '';
    products.forEach(prod => {
        html += `
          <article class="product-card">
            <div class="product-image">
              <img src="${prod.image}" alt="${prod.name}" />
            </div>
            <div class="product-info">
              <div class="info-top"><h3>${prod.name}</h3><p>Sneakers</p></div>
              <div class="info-bottom">
                <p class="price">Rp ${prod.price.toLocaleString('id-ID')}</p>
                <button class="btn-add" onclick="addToCart('${prod.name}', '${prod.price}')"><i class="fas fa-shopping-bag"></i></button>
            </div>
          </div>
          </article>
        `;
    });
    productGrid.innerHTML = html;
});

// ===== 7. CHECKOUT =====
function processCheckout() {
    if (cart.length === 0) {
        showToast('Keranjang masih kosong!', 'warning');
        return;
    }

    const session = JSON.parse(localStorage.getItem('nb_session'));
    if (!session) {
        showToast('Silakan login dulu untuk melakukan checkout!', 'error');
        setTimeout(() => { window.location.href = 'login-customer.html'; }, 1500);
        return; 
    }

    const total = cart.reduce((sum, item) => sum + (item.harga * item.qty), 0);
    const orderId = 'ORD-' + Math.floor(1000 + Math.random() * 9000);
    const today = new Date().toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' });
    const itemsText = cart.map(item => `${item.nama} (${item.qty}x)`).join(', ');

    const newOrder = { id: orderId, customer: session.name, date: today, items: itemsText, total: total, status: 'Pending' };

    let orders = JSON.parse(localStorage.getItem('nb_orders')) || [];
    orders.unshift(newOrder);
    localStorage.setItem('nb_orders', JSON.stringify(orders));

    cart = [];
    saveCart();
    renderCart();
    closeCart();
    
    showToast('Pesanan Berhasil Dibuat!', 'success');
}

// ===== 8. SEARCH MOBILE =====
window.openMobileSearch = function() {
    const overlay = document.getElementById("mobile-search-overlay");
    if (overlay) {
        overlay.classList.add("active");
        document.body.style.overflow = "hidden"; 
        setTimeout(() => {
            const input = document.getElementById("mobile-search-input");
            if(input) input.focus();
        }, 300);
    }
}

window.closeMobileSearch = function() {
    const overlay = document.getElementById("mobile-search-overlay");
    if (overlay) {
        overlay.classList.remove("active");
        document.body.style.overflow = ""; 
    }
}

document.addEventListener("DOMContentLoaded", () => {
    updateCartCount();
});