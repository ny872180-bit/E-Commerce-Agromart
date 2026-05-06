// ==========================================
// Agro Mart — Global Application Logic
// Version 3.0 | SEPM MVP — Full Feature Build
// ==========================================

// ==========================================
// Demo Credential Seeding (runs on every load)
// ==========================================
(function seedDemoAccounts() {
    const defaultUsers = [
        { email: 'buyer@agromart.com',  pass: 'buy123',   name: 'Louis Anderson', role: 'buyer'  },
        { email: 'farmer@agromart.com', pass: 'farm123',  name: 'Ravi Shankar',   role: 'farmer' },
        { email: 'admin@agromart.com',  pass: 'admin123', name: 'Admin Root',     role: 'admin'  }
    ];
    const existing = JSON.parse(localStorage.getItem('registered_users')) || [];
    defaultUsers.forEach(demo => {
        if (!existing.find(u => u.email === demo.email)) {
            existing.push(demo);
        }
    });
    localStorage.setItem('registered_users', JSON.stringify(existing));
})();

// ==========================================
// Authentication System
// ==========================================
function enforceAuth(requiredRole) {
    const activeRole = localStorage.getItem('userType');
    if (!activeRole) {
        window.location.replace('login.html');
        return;
    }
    // Role-mismatch guard (admin can access everything)
    if (requiredRole && requiredRole !== 'any' && activeRole !== requiredRole && activeRole !== 'admin') {
        if (activeRole === 'farmer') window.location.replace('farmer_dashboard.html');
        else if (activeRole === 'buyer') window.location.replace('index.html');
        else window.location.replace('login.html');
    }
}

function logout() {
    localStorage.removeItem('userType');
    localStorage.removeItem('userName');
    window.location.replace('login.html');
}

// ==========================================
// Global Product Database (localStorage-backed)
// ==========================================
let products = JSON.parse(localStorage.getItem('agro_products')) || [
    { id: 1,  name: "Fresh Tomatoes",   category: "vegetables", price: 35.0,  harvestDate: "2026-04-18", image: "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=400&q=80",   seller: "Ravi Shankar",    reviews: "4.8 (120 reviews)", perishable: true  },
    { id: 2,  name: "Red Grapes",       category: "fruits",     price: 85.0,  harvestDate: "2026-04-17", image: "https://images.unsplash.com/photo-1537640538956-76520ba6b4e0?w=400&q=80",   seller: "Suresh Kumar",    reviews: "4.5 (80 reviews)",  perishable: true  },
    { id: 3,  name: "Fresh Watermelon", category: "fruits",     price: 40.0,  harvestDate: "2026-04-19", image: "https://images.unsplash.com/photo-1589984662646-e7b2e4962f18?w=400&q=80",   seller: "Anita Singh",     reviews: "4.9 (210 reviews)", perishable: true  },
    { id: 4,  name: "Sweet Oranges",    category: "fruits",     price: 50.0,  harvestDate: "2026-04-16", image: "https://images.unsplash.com/photo-1611080626919-7cf5a9dbab5b?w=400&q=80",   seller: "Ravi Shankar",    reviews: "4.7 (150 reviews)", perishable: true  },
    { id: 5,  name: "Pineapple",        category: "fruits",     price: 65.0,  harvestDate: "2026-04-15", image: "https://images.unsplash.com/photo-1550258987-190a2d41a8ba?w=400&q=80",   seller: "Mohan Lal",       reviews: "4.6 (95 reviews)",  perishable: true  },
    { id: 6,  name: "Organic Lemons",   category: "fruits",     price: 58.0,  harvestDate: "2026-04-14", image: "https://images.unsplash.com/photo-1590005354167-6da97ce2b4dc?w=400&q=80",   seller: "Priya Devi",      reviews: "4.6 (189 reviews)", perishable: true  },
    { id: 7,  name: "Fresh Spinach",    category: "vegetables", price: 30.0,  harvestDate: "2026-04-20", image: "https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=400&q=80",   seller: "Ravi Shankar",    reviews: "4.2 (60 reviews)",  perishable: true  },
    { id: 8,  name: "Brown Rice (5kg)", category: "grains",     price: 220.0, harvestDate: "2026-03-10", image: "https://images.unsplash.com/photo-1536304993881-ff6e9eefa2a6?w=400&q=80",   seller: "Suresh Kumar",    reviews: "4.8 (340 reviews)", perishable: false },
    { id: 9,  name: "Free-range Eggs (12)", category: "dairy",  price: 95.0,  harvestDate: "2026-04-21", image: "https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?w=400&q=80",   seller: "Anita Singh",     reviews: "4.9 (512 reviews)", perishable: true  },
    { id: 10, name: "Fresh Mushrooms",  category: "mushroom",   price: 120.0, harvestDate: "2026-04-20", image: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400&q=80",   seller: "Mohan Lal",       reviews: "4.4 (78 reviews)",  perishable: true  }
];

function syncDatabase() {
    localStorage.setItem('agro_products', JSON.stringify(products));
}

// ==========================================
// Cart State Management
// ==========================================
let cart = JSON.parse(localStorage.getItem('agro_cart')) || [];

function saveCart() {
    localStorage.setItem('agro_cart', JSON.stringify(cart));
    updateCartBadges();
}

function addToCart(productId, qty = 1, event = null) {
    if (event) event.stopPropagation();
    const existing = cart.find(c => c.productId == productId);
    if (existing) {
        existing.qty += qty;
    } else {
        cart.push({ productId: parseInt(productId), qty: qty });
    }
    saveCart();
    if (event && event.target) {
        let btn = event.target.closest('button');
        if (btn) {
            let originalHTML = btn.innerHTML;
            btn.innerHTML = '<i class="fa-solid fa-check"></i>';
            btn.style.backgroundColor = 'var(--success)';
            setTimeout(() => { btn.innerHTML = originalHTML; btn.style.backgroundColor = ''; }, 1000);
        }
    }
}

function removeFromCart(productId) {
    cart = cart.filter(c => c.productId != productId);
    saveCart();
    if (window.location.pathname.includes('cart.html')) renderCartPage();
}

function updateCartQty(productId, change) {
    const item = cart.find(c => c.productId == productId);
    if (item) {
        item.qty += change;
        if (item.qty <= 0) { removeFromCart(productId); }
        else { saveCart(); if (window.location.pathname.includes('cart.html')) renderCartPage(); }
    }
}

function updateCartBadges() {
    const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
    document.querySelectorAll('.cart-badge').forEach(badge => {
        badge.innerText = totalItems;
        badge.style.display = totalItems > 0 ? 'flex' : 'none';
        badge.style.transform = 'scale(1.2)';
        setTimeout(() => badge.style.transform = 'scale(1)', 200);
    });
}

document.addEventListener('DOMContentLoaded', updateCartBadges);

// ==========================================
// View Renderers — Buyer Pages
// ==========================================
function renderHomeProducts(filter = '') {
    const grid = document.getElementById('homeProductGrid');
    if (!grid) return;
    grid.innerHTML = '';
    let filtered = filter
        ? products.filter(p => p.name.toLowerCase().includes(filter.toLowerCase()) || p.category.toLowerCase().includes(filter.toLowerCase()))
        : products.slice(0, 6);

    if (filtered.length === 0) {
        grid.innerHTML = '<p style="grid-column:1/-1;text-align:center;color:var(--text-muted);padding:2rem;">No products found for "' + filter + '"</p>';
        return;
    }
    filtered.forEach(p => {
        grid.innerHTML += `
            <div class="product-card" onclick="window.location.href='product_detail.html?id=${p.id}'" style="cursor:pointer;">
                <button class="product-fav-btn" onclick="event.stopPropagation();this.style.color='var(--danger)'"><i class="fa-solid fa-heart"></i></button>
                <div class="product-image-container">
                    <img src="${p.image}" alt="${p.name}" loading="lazy">
                </div>
                <h4 class="product-title">${p.name}</h4>
                <div class="product-subtitle" style="color:var(--text-muted);">By ${p.seller || 'Local Farm'}</div>
                <div class="product-price-row">
                    <div class="product-price text-primary">₹${p.price}</div>
                    <button class="add-to-cart-sm" onclick="addToCart(${p.id},1,event)"><i class="fa-solid fa-plus"></i></button>
                </div>
            </div>`;
    });
}

function renderCategoryProducts(category) {
    const container = document.getElementById('productListContainer');
    const titleEl = document.getElementById('pageTitle');
    if (!container) return;
    container.innerHTML = '';
    if (titleEl && category) titleEl.innerText = category.charAt(0).toUpperCase() + category.slice(1);
    let filtered = (category && category !== 'all') ? products.filter(p => p.category.toLowerCase() === category.toLowerCase()) : products;
    if (filtered.length === 0) {
        container.innerHTML = '<p style="text-align:center;padding:2rem;color:var(--text-muted);">No products found.</p>';
        return;
    }
    filtered.forEach((p, idx) => {
        container.innerHTML += `
            <div class="product-list-item fade-in" style="animation-delay:${idx*0.05}s" onclick="window.location.href='product_detail.html?id=${p.id}'">
                <div class="product-list-image">
                    <div class="fav-badge"><i class="fa-solid fa-heart"></i></div>
                    <img src="${p.image}" alt="${p.name}" loading="lazy">
                </div>
                <div class="product-list-details">
                    <div>
                        <div class="pr-title">${p.name}</div>
                        <div class="pr-price-row"><span class="pr-price">₹${p.price}</span><span class="pr-unit"> / kg</span></div>
                        <div class="pr-reviews"><i class="fa-solid fa-star" style="color:var(--warning);"></i> ${p.reviews}</div>
                    </div>
                </div>
                <button class="pr-add-btn" onclick="addToCart(${p.id},1,event)"><i class="fa-solid fa-cart-plus"></i></button>
            </div>`;
    });
}

function renderCartPage() {
    const list = document.getElementById('cartList');
    const subtotalEl = document.getElementById('cartSubtotal');
    const totalEl = document.getElementById('cartTotal');
    if (!list) return;
    list.innerHTML = '';
    let subtotal = 0;
    if (cart.length === 0) {
        list.innerHTML = '<p style="text-align:center;padding:3rem 1rem;color:var(--text-muted);">Your cart is empty.</p>';
        if (subtotalEl) subtotalEl.innerText = '₹0.00';
        if (totalEl) totalEl.innerText = '₹0.00';
        return;
    }
    cart.forEach(c => {
        const p = products.find(prod => prod.id === c.productId);
        if (!p) return;
        let itemTotal = p.price * c.qty;
        subtotal += itemTotal;
        let oldPrice = (p.price * 1.2).toFixed(1);
        list.innerHTML += `
            <div class="cart-item">
                <div class="cart-item-img"><img src="${p.image}" alt="${p.name}"></div>
                <div class="cart-item-details">
                    <div class="cart-title">${p.name}</div>
                    <div class="cart-subtitle">${p.category}</div>
                    <div class="cart-price-controls">
                        <div><span class="cart-price">₹${p.price.toFixed(1)}</span><span class="cart-old-price">₹${oldPrice}</span></div>
                        <div class="qty-selector">
                            <button class="qty-btn" onclick="updateCartQty(${p.id},-1)"><i class="fa-solid fa-minus"></i></button>
                            <span class="qty-val">${c.qty}</span>
                            <button class="qty-btn" style="color:var(--primary);" onclick="updateCartQty(${p.id},1)"><i class="fa-solid fa-plus"></i></button>
                        </div>
                    </div>
                </div>
            </div>`;
    });
    if (subtotalEl) subtotalEl.innerText = '₹' + subtotal.toFixed(2);
    if (totalEl) totalEl.innerText = '₹' + subtotal.toFixed(2);
}

function loadProductDetail(productId) {
    const p = products.find(prod => prod.id == productId);
    if (!p) return;
    const img = document.getElementById('detailImage');
    const cat = document.getElementById('detailCat');
    const name = document.getElementById('detailName');
    const price = document.getElementById('detailPrice');
    const oldPrice = document.getElementById('detailOldPrice');
    if (img) img.src = p.image;
    if (cat) cat.innerText = p.category.toUpperCase();
    if (name) name.innerText = p.name;
    if (price) price.innerText = p.price.toFixed(1);
    if (oldPrice) oldPrice.innerText = '₹' + (p.price * 1.2).toFixed(1);
    // Show harvest date if present
    const harvestEl = document.getElementById('detailHarvest');
    if (harvestEl && p.harvestDate) harvestEl.innerText = '🌾 Harvested: ' + p.harvestDate;
    // Show seller
    const sellerEl = document.getElementById('detailSeller');
    if (sellerEl && p.seller) sellerEl.innerText = '👨‍🌾 By: ' + p.seller;
    window.currentDetailId = p.id;
    renderReviews(p.id);
    renderAggregateRating(p.id);
}

// ==========================================
// Rate & Review System
// ==========================================
function getReviews(productId) {
    return JSON.parse(localStorage.getItem('reviews_' + productId)) || [];
}

function saveReview(productId, review) {
    const reviews = getReviews(productId);
    reviews.unshift(review); // newest first
    localStorage.setItem('reviews_' + productId, JSON.stringify(reviews));
}

function renderAggregateRating(productId) {
    const reviews = getReviews(productId);
    const ratingEl = document.getElementById('aggregateRating');
    const countEl = document.getElementById('reviewCount');
    if (!ratingEl) return;
    if (reviews.length === 0) {
        ratingEl.innerText = '4.8';
        if (countEl) countEl.innerText = '(189 reviews)';
        return;
    }
    const avg = (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1);
    ratingEl.innerText = avg;
    if (countEl) countEl.innerText = `(${reviews.length + 189} reviews)`;
}

function renderReviews(productId) {
    const container = document.getElementById('reviewList');
    if (!container) return;
    const reviews = getReviews(productId);
    if (reviews.length === 0) {
        container.innerHTML = '<p style="color:var(--text-muted);font-size:0.9rem;text-align:center;padding:1rem 0;">Be the first to review this product!</p>';
        return;
    }
    container.innerHTML = reviews.map(r => `
        <div style="padding:1rem 0;border-bottom:1px solid var(--border-color);">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.4rem;">
                <div style="font-weight:600;font-size:0.9rem;">${r.name}</div>
                <div style="font-size:0.75rem;color:var(--text-muted);">${r.date}</div>
            </div>
            <div style="margin-bottom:0.4rem;">${'⭐'.repeat(r.rating)}${'☆'.repeat(5 - r.rating)}</div>
            <p style="font-size:0.88rem;color:var(--text-muted);line-height:1.5;">${r.comment}</p>
        </div>`).join('');
}

function submitReview(productId) {
    const ratingInput = document.querySelector('.star-rating-input .star-active-count');
    const commentInput = document.getElementById('reviewComment');
    const nameInput = document.getElementById('reviewerName');
    const rating = parseInt(ratingInput ? ratingInput.dataset.rating : 0);
    if (!rating) { showToast('Please select a star rating!', 'warning'); return; }
    if (!commentInput.value.trim()) { showToast('Please write a comment!', 'warning'); return; }
    const review = {
        rating: rating,
        name: nameInput.value.trim() || localStorage.getItem('userName') || 'Anonymous Buyer',
        comment: commentInput.value.trim(),
        date: new Date().toLocaleDateString('en-IN', { day:'2-digit', month:'short', year:'numeric' })
    };
    saveReview(productId, review);
    commentInput.value = '';
    // Reset stars
    document.querySelectorAll('.star-btn').forEach(s => s.classList.remove('selected'));
    ratingInput.dataset.rating = 0;
    renderReviews(productId);
    renderAggregateRating(productId);
    showToast('Review submitted! Thank you 🌟', 'success');
}

// ==========================================
// Admin — Seller Verification System
// ==========================================
(function seedPendingSellers() {
    if (!localStorage.getItem('pending_sellers')) {
        const sellers = [
            { id: 'S001', name: 'Ramesh Patel',  location: 'Rajkot, Gujarat',    phone: '+91 98200 11234', regDate: '2026-04-20', status: 'pending' },
            { id: 'S002', name: 'Kavitha M.',     location: 'Coimbatore, TN',     phone: '+91 94440 55678', regDate: '2026-04-19', status: 'pending' },
            { id: 'S003', name: 'Gurpreet Singh', location: 'Amritsar, Punjab',   phone: '+91 98150 33412', regDate: '2026-04-18', status: 'approved'},
            { id: 'S004', name: 'Meena Bai',      location: 'Jaipur, Rajasthan',  phone: '+91 97100 22345', regDate: '2026-04-21', status: 'pending' },
            { id: 'S005', name: 'Arun Krishnan',  location: 'Thrissur, Kerala',   phone: '+91 94960 44567', regDate: '2026-04-17', status: 'rejected'}
        ];
        localStorage.setItem('pending_sellers', JSON.stringify(sellers));
    }
})();

function getPendingSellers() {
    return JSON.parse(localStorage.getItem('pending_sellers')) || [];
}

function updateSellerStatus(sellerId, status) {
    const sellers = getPendingSellers();
    const seller = sellers.find(s => s.id === sellerId);
    if (seller) {
        seller.status = status;
        localStorage.setItem('pending_sellers', JSON.stringify(sellers));
        renderSellerVerificationTable();
        showToast(`Seller ${sellerId} has been ${status}!`, status === 'approved' ? 'success' : 'danger');
    }
}

function renderSellerVerificationTable() {
    const tbody = document.getElementById('sellerTableBody');
    if (!tbody) return;
    const sellers = getPendingSellers();
    tbody.innerHTML = sellers.map(s => {
        const statusColor = s.status === 'approved' ? '#10b981' : s.status === 'rejected' ? '#ef4444' : '#f59e0b';
        const statusBg = s.status === 'approved' ? 'rgba(16,185,129,0.1)' : s.status === 'rejected' ? 'rgba(239,68,68,0.1)' : 'rgba(245,158,11,0.1)';
        return `
        <tr style="border-bottom:1px solid rgba(255,255,255,0.05);">
            <td style="padding:1rem;font-weight:600;">${s.name}</td>
            <td style="padding:1rem;color:rgba(255,255,255,0.6);">${s.location}</td>
            <td style="padding:1rem;color:rgba(255,255,255,0.6);">${s.regDate}</td>
            <td style="padding:1rem;color:rgba(255,255,255,0.6);">${s.phone}</td>
            <td style="padding:1rem;">
                <span style="background:${statusBg};color:${statusColor};padding:4px 10px;border-radius:20px;font-size:0.8rem;font-weight:600;text-transform:capitalize;">${s.status}</span>
            </td>
            <td style="padding:1rem;">
                ${s.status === 'pending' ? `
                    <button onclick="updateSellerStatus('${s.id}','approved')" style="background:#10b981;color:white;border:none;padding:6px 14px;border-radius:8px;cursor:pointer;font-weight:600;margin-right:6px;font-size:0.8rem;">✓ Approve</button>
                    <button onclick="updateSellerStatus('${s.id}','rejected')" style="background:#ef4444;color:white;border:none;padding:6px 14px;border-radius:8px;cursor:pointer;font-weight:600;font-size:0.8rem;">✗ Reject</button>
                ` : `<span style="color:rgba(255,255,255,0.3);font-size:0.85rem;">Action taken</span>`}
            </td>
        </tr>`;
    }).join('');
}

// ==========================================
// Farmer — Earnings Dashboard
// ==========================================
function getEarnings() {
    // Simulated weekly earnings based on sample orders
    return JSON.parse(localStorage.getItem('farmer_earnings')) || {
        totalEarnings: 24850,
        ordersReceived: 47,
        avgRating: 4.7,
        weekly: [3200, 4100, 2800, 5200, 3900, 4100, 1550]
    };
}

function addProductFromFarmer(prod) {
    products.push(prod);
    syncDatabase();
    renderInventory();
    showToast('Crop listed successfully to the buyer marketplace! 🚀', 'success');
    // Update earnings simulation
    const earnings = getEarnings();
    earnings.ordersReceived += 1;
    localStorage.setItem('farmer_earnings', JSON.stringify(earnings));
}

function renderInventory() {
    const list = document.getElementById('inventoryList');
    const metric = document.getElementById('listingCount');
    if (!list) return;
    list.innerHTML = '';
    if (metric) metric.innerText = products.length;
    const reversed = [...products].reverse();
    reversed.forEach((p, index) => {
        const isPerishable = ['fruits','vegetables','dairy','fish','chicken','mushroom'].includes(p.category);
        list.innerHTML += `
            <li class="fade-in" style="animation-delay:${index*0.05}s;display:flex;justify-content:space-between;align-items:center;padding:1rem;border-bottom:1px solid rgba(0,0,0,0.05);background:white;border-radius:8px;margin-bottom:8px;box-shadow:0 2px 4px rgba(0,0,0,0.05);">
                <div style="display:flex;align-items:center;gap:1rem;">
                    <img src="${p.image}" style="width:50px;height:50px;border-radius:8px;object-fit:cover;">
                    <div>
                        <h4 style="font-size:1rem;margin-bottom:2px;color:var(--text-main);font-weight:600;">${p.name}</h4>
                        <div style="display:flex;gap:8px;align-items:center;">
                            <span style="color:${isPerishable?'#ef4444':'#10b981'};font-size:0.75rem;background:${isPerishable?'rgba(239,68,68,0.1)':'rgba(16,185,129,0.1)'};padding:2px 6px;border-radius:4px;">${isPerishable?'Priority Perishable':'Stable Goods'}</span>
                            ${p.harvestDate ? `<span style="color:#6b7280;font-size:0.75rem;">🌾 ${p.harvestDate}</span>` : ''}
                        </div>
                    </div>
                </div>
                <h4 style="font-size:1.1rem;color:var(--text-main);font-weight:700;">₹${p.price.toFixed(1)}<span style="font-size:0.85rem;color:var(--text-muted);font-weight:400;">/kg</span></h4>
            </li>`;
    });
}

// ==========================================
// Weather API Widget
// ==========================================
async function fetchLiveWeather() {
    try {
        const res = await fetch('https://api.open-meteo.com/v1/forecast?latitude=28.6139&longitude=77.2090&current_weather=true');
        const data = await res.json();
        if (document.getElementById('weatherTemp')) {
            document.getElementById('weatherTemp').innerText = `${data.current_weather.temperature}°C`;
            document.getElementById('weatherDesc').innerText = `Wind: ${data.current_weather.windspeed} km/h — Live API`;
            document.getElementById('weatherLocation').innerText = '📍 Local Farm / District';
        }
    } catch {
        if (document.getElementById('weatherTemp')) {
            document.getElementById('weatherTemp').innerText = '32°C';
            document.getElementById('weatherDesc').innerText = 'Offline fallback — cached data';
            document.getElementById('weatherLocation').innerText = '📍 Local Farm (Cached)';
        }
    }
}

// ==========================================
// Order Management System
// ==========================================
function getOrders() {
    return JSON.parse(localStorage.getItem('agro_orders')) || [];
}

function saveOrders(orders) {
    localStorage.setItem('agro_orders', JSON.stringify(orders));
}

function placeOrder(paymentMethod) {
    if (cart.length === 0) return null;
    const subtotal = cart.reduce((sum, c) => {
        const p = products.find(pr => pr.id === c.productId);
        return sum + (p ? p.price * c.qty : 0);
    }, 0);
    const order = {
        id: 'ORD' + Date.now(),
        items: cart.map(c => {
            const p = products.find(pr => pr.id === c.productId);
            return { productId: c.productId, name: p ? p.name : 'Unknown', price: p ? p.price : 0, qty: c.qty, image: p ? p.image : '' };
        }),
        total: subtotal,
        paymentMethod: paymentMethod,
        status: 'placed',
        date: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
        buyer: localStorage.getItem('userName') || 'Buyer'
    };
    const orders = getOrders();
    orders.unshift(order);
    saveOrders(orders);
    // Clear cart after order
    cart = [];
    saveCart();
    return order;
}

// ==========================================
// Toast Notification System
// ==========================================

function showToast(message, type = 'success') {
    const existing = document.getElementById('globalToast');
    if (existing) existing.remove();
    const colors = { success: '#10b981', danger: '#ef4444', warning: '#f59e0b', info: '#3b82f6' };
    const icons  = { success: 'fa-circle-check', danger: 'fa-circle-xmark', warning: 'fa-triangle-exclamation', info: 'fa-circle-info' };
    const toast = document.createElement('div');
    toast.id = 'globalToast';
    toast.style.cssText = `position:fixed;bottom:90px;left:50%;transform:translateX(-50%);background:${colors[type]};color:white;padding:0.875rem 1.5rem;border-radius:12px;font-weight:600;font-size:0.9rem;box-shadow:0 8px 25px rgba(0,0,0,0.2);z-index:9999;display:flex;align-items:center;gap:8px;max-width:340px;text-align:center;animation:slideUp 0.3s ease;white-space:nowrap;`;
    toast.innerHTML = `<i class="fa-solid ${icons[type]}"></i> ${message}`;
    document.body.appendChild(toast);
    setTimeout(() => { toast.style.opacity = '0'; toast.style.transition = 'opacity 0.3s'; setTimeout(() => toast.remove(), 300); }, 3000);
}

// ==========================================
// Auto-run on DOMContentLoaded
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
    updateCartBadges();
    if (document.getElementById('inventoryList')) renderInventory();
    if (document.getElementById('sellerTableBody')) renderSellerVerificationTable();
    if (document.getElementById('homeProductGrid')) renderHomeProducts();
    if (document.getElementById('orderHistoryList')) renderOrderHistory();
});

function renderOrderHistory() {
    const container = document.getElementById('orderHistoryList');
    if (!container) return;
    const orders = getOrders();
    if (orders.length === 0) {
        container.innerHTML = '<div style="text-align:center;padding:3rem 1rem;color:var(--text-muted);"><i class="fa-solid fa-box-open" style="font-size:3rem;opacity:0.3;"></i><p style="margin-top:1rem;">No orders yet. Start shopping!</p><a href="index.html" class="btn btn-primary" style="margin-top:1rem;display:inline-flex;max-width:200px;">Shop Now</a></div>';
        return;
    }
    container.innerHTML = orders.map(o => {
        const statusColors = { placed: '#f59e0b', picked: '#3b82f6', transit: '#8b5cf6', outfordelivery: '#f97316', delivered: '#10b981' };
        const statusLabels = { placed: 'Order Placed', picked: 'Picked Up', transit: 'In Transit', outfordelivery: 'Out for Delivery', delivered: 'Delivered' };
        const color = statusColors[o.status] || '#f59e0b';
        const label = statusLabels[o.status] || 'Processing';
        return `
        <div style="background:white;border:1px solid var(--border-color);border-radius:16px;padding:1.25rem;margin-bottom:1rem;">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.75rem;">
                <div style="font-weight:700;font-size:0.9rem;">${o.id}</div>
                <span style="background:${color}20;color:${color};padding:3px 10px;border-radius:20px;font-size:0.75rem;font-weight:700;">${label}</span>
            </div>
            <div style="font-size:0.82rem;color:var(--text-muted);margin-bottom:0.5rem;">${o.date} • ${o.items.length} item(s) • <b style="color:var(--primary);">₹${o.total.toFixed(2)}</b></div>
            <div style="font-size:0.82rem;color:var(--text-muted);margin-bottom:0.75rem;">Payment: ${o.paymentMethod}</div>
            <div style="display:flex;gap:0.5rem;flex-wrap:wrap;">
                ${o.items.slice(0,3).map(i => `<img src="${i.image}" style="width:40px;height:40px;border-radius:8px;object-fit:cover;border:1px solid var(--border-color);">`).join('')}
            </div>
            <a href="tracking.html?orderId=${o.id}" style="display:inline-flex;align-items:center;gap:6px;margin-top:0.75rem;color:var(--primary);font-size:0.85rem;font-weight:600;text-decoration:none;"><i class="fa-solid fa-location-dot"></i> Track Order</a>
        </div>`;
    }).join('');
}
