// ==================== PRODUCT DATABASE ====================
const productsDatabase = [
    { id: 1, name: "Wool Overcoat", price: 189, emoji: "🧥", category: "men", description: "Premium wool blend overcoat perfect for winter.", sizes: ["S", "M", "L", "XL"], colors: ["Black", "Navy", "Gray"], stock: 15, rating: 4.5, reviews: [], isNew: true, discount: 0 },
    { id: 2, name: "Retro Runners", price: 99, emoji: "👟", category: "shoes", description: "Vintage-inspired running shoes with modern comfort.", sizes: ["7", "8", "9", "10", "11"], colors: ["White", "Black", "Red"], stock: 25, rating: 4.8, reviews: [], isNew: false, discount: 10 },
    { id: 3, name: "Leather Tote", price: 129, emoji: "👜", category: "accessories", description: "Genuine leather tote bag. Spacious and elegant.", sizes: ["One Size"], colors: ["Brown", "Black", "Tan"], stock: 8, rating: 4.3, reviews: [], isNew: true, discount: 0 },
    { id: 4, name: "Minimalist Watch", price: 79, emoji: "⌚", category: "accessories", description: "Elegant minimalist watch with Japanese quartz movement.", sizes: ["One Size"], colors: ["Silver", "Gold", "Rose Gold"], stock: 3, rating: 4.6, reviews: [], isNew: false, discount: 15 },
    { id: 5, name: "Cashmere Sweater", price: 149, emoji: "🧣", category: "women", description: "Luxurious cashmere sweater. Soft and warm.", sizes: ["XS", "S", "M", "L"], colors: ["Cream", "Navy", "Burgundy"], stock: 12, rating: 4.9, reviews: [], isNew: true, discount: 0 },
    { id: 6, name: "Denim Jacket", price: 119, emoji: "🧥", category: "men", description: "Classic denim jacket. Timeless style.", sizes: ["S", "M", "L", "XL"], colors: ["Blue", "Black"], stock: 20, rating: 4.4, reviews: [], isNew: false, discount: 20 }
];

// Initialize reviews
productsDatabase.forEach(product => {
    if (product.reviews.length === 0) {
        product.reviews = [
            { id: Date.now(), userName: "John D.", rating: 5, text: "Excellent product!", date: new Date().toISOString() },
            { id: Date.now() + 1, userName: "Sarah M.", rating: 4, text: "Great quality!", date: new Date().toISOString() }
        ];
    }
});

// ==================== CART SYSTEM ====================
let cart = [];

function loadCart() {
    const saved = localStorage.getItem('urbanStyleCart');
    if (saved) cart = JSON.parse(saved);
    updateCartDisplay();
}

function saveCart() {
    localStorage.setItem('urbanStyleCart', JSON.stringify(cart));
    updateCartDisplay();
}

function addToCart(productId, quantity) {
    const existing = cart.find(item => item.id === productId);
    const product = productsDatabase.find(p => p.id === productId);
    if (!product) return;

    if (existing) {
        existing.quantity += quantity;
    } else {
        cart.push({ id: productId, name: product.name, price: product.price, emoji: product.emoji, quantity: quantity });
    }
    saveCart();
    showNotification(`Added ${quantity} × ${product.name} to cart!`);
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    saveCart();
    showNotification('Item removed from cart');
}

function calculateTotalQuantity() {
    return cart.reduce((sum, item) => sum + item.quantity, 0);
}

function calculateTotalAmount() {
    return cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
}

function changeCartQuantity(productId, delta) {
    const item = cart.find(i => i.id === productId);
    if (item) {
        const newQty = item.quantity + delta;
        if (newQty <= 0) removeFromCart(productId);
        else { item.quantity = newQty; saveCart(); }
    }
}

function showNotification(msg, type = 'success') {
    const div = document.createElement('div');
    div.textContent = msg;
    div.style.cssText = `position:fixed; bottom:20px; right:20px; background:${type === 'error' ? '#dc3545' : '#1f2b3c'}; color:white; padding:12px 20px; border-radius:8px; z-index:1000; animation:slideIn 0.3s ease;`;
    document.body.appendChild(div);
    setTimeout(() => { div.style.animation = 'slideOut 0.3s ease'; setTimeout(() => div.remove(), 300); }, 2000);
}

// ==================== COMPLETE WORKING USER ACCOUNT SYSTEM ====================

let userAccount = null;

class UserAccount {
    constructor() {
        this.currentUser = null;
        this.users = this.loadUsers();
        this.loadCurrentUser();
    }

    loadUsers() {
        const saved = localStorage.getItem('urbanStyle_users');
        return saved ? JSON.parse(saved) : [];
    }

    saveUsers() {
        localStorage.setItem('urbanStyle_users', JSON.stringify(this.users));
    }

    loadCurrentUser() {
        const savedUser = localStorage.getItem('urbanStyle_currentUser');
        if (savedUser) {
            this.currentUser = JSON.parse(savedUser);
            this.updateDashboardUI();
            this.updateUIForLoggedInUser();
        }
    }

    saveCurrentUser() {
        if (this.currentUser) {
            localStorage.setItem('urbanStyle_currentUser', JSON.stringify(this.currentUser));
        } else {
            localStorage.removeItem('urbanStyle_currentUser');
        }
    }

    register(fullName, email, password) {
        if (this.users.find(u => u.email === email)) {
            throw new Error('User already exists with this email');
        }
        if (password.length < 6) {
            throw new Error('Password must be at least 6 characters');
        }

        const newUser = {
            id: Date.now(),
            fullName: fullName,
            email: email,
            password: btoa(password),
            memberSince: new Date().toISOString(),
            addresses: [],
            orders: [],
            wishlist: []
        };

        this.users.push(newUser);
        this.saveUsers();
        this.currentUser = newUser;
        this.saveCurrentUser();
        this.updateDashboardUI();
        this.updateUIForLoggedInUser();
        this.showNotification('Account created successfully!', 'success');
        return newUser;
    }

    login(email, password) {
        const user = this.users.find(u => u.email === email);
        if (!user || btoa(password) !== user.password) {
            throw new Error('Invalid email or password');
        }
        this.currentUser = user;
        this.saveCurrentUser();
        this.updateDashboardUI();
        this.updateUIForLoggedInUser();
        this.showNotification(`Welcome back, ${user.fullName}!`, 'success');
        return user;
    }

    logout() {
        this.currentUser = null;
        this.saveCurrentUser();
        this.updateDashboardUI();
        this.updateUIForLoggedOutUser();
        this.showNotification('Logged out successfully', 'info');
    }

    updateProfile(fullName, email) {
        if (this.currentUser) {
            this.currentUser.fullName = fullName;
            this.currentUser.email = email;
            const index = this.users.findIndex(u => u.id === this.currentUser.id);
            if (index !== -1) {
                this.users[index] = this.currentUser;
                this.saveUsers();
                this.saveCurrentUser();
            }
            this.updateDashboardUI();
            this.updateUIForLoggedInUser();
            this.showNotification('Profile updated!', 'success');
            return true;
        }
        return false;
    }

    addAddress(address) {
        if (this.currentUser) {
            const newAddress = {
                id: Date.now(),
                fullName: address.fullName || this.currentUser.fullName,
                address: address.address,
                city: address.city,
                state: address.state,
                zipCode: address.zipCode,
                country: address.country || 'US',
                phone: address.phone,
                email: address.email || this.currentUser.email
            };
            this.currentUser.addresses.push(newAddress);
            this.updateUserInStorage();
            this.updateDashboardUI();
            this.showNotification('Address saved!', 'success');
            return true;
        }
        return false;
    }

    deleteAddress(addressId) {
        if (this.currentUser) {
            this.currentUser.addresses = this.currentUser.addresses.filter(a => a.id !== addressId);
            this.updateUserInStorage();
            this.updateDashboardUI();
            this.showNotification('Address deleted', 'info');
            return true;
        }
        return false;
    }

    addToWishlist(productId) {
        if (!this.currentUser) {
            this.showNotification('Please login first', 'error');
            return false;
        }
        if (!this.currentUser.wishlist.includes(productId)) {
            this.currentUser.wishlist.push(productId);
            this.updateUserInStorage();
            this.updateDashboardUI();
            this.showNotification('Added to wishlist!', 'success');
            return true;
        }
        return false;
    }

    removeFromWishlist(productId) {
        if (this.currentUser) {
            this.currentUser.wishlist = this.currentUser.wishlist.filter(id => id !== productId);
            this.updateUserInStorage();
            this.updateDashboardUI();
            this.showNotification('Removed from wishlist', 'info');
            return true;
        }
        return false;
    }

    addOrder(order) {
        if (this.currentUser) {
            const newOrder = {
                id: order.id || 'ORD-' + Date.now(),
                date: order.date || new Date().toISOString(),
                total: order.total || 0,
                items: order.items || 0,
                status: order.status || 'Completed'
            };
            this.currentUser.orders.unshift(newOrder);
            this.updateUserInStorage();
            this.updateDashboardUI();
            return true;
        }
        return false;
    }

    updateUserInStorage() {
        const index = this.users.findIndex(u => u.id === this.currentUser.id);
        if (index !== -1) {
            this.users[index] = this.currentUser;
            this.saveUsers();
            this.saveCurrentUser();
        }
    }

    updateDashboardUI() {
        if (!this.currentUser) {
            const profileName = document.getElementById('profileName');
            const profileEmail = document.getElementById('profileEmail');
            const profileMemberSince = document.getElementById('profileMemberSince');
            if (profileName) profileName.textContent = 'Not logged in';
            if (profileEmail) profileEmail.textContent = '';
            if (profileMemberSince) profileMemberSince.textContent = '';

            const addrList = document.getElementById('addressesList');
            if (addrList) addrList.innerHTML = '<p style="text-align: center; color: #6c7a89;">Login to view addresses</p>';
            const wishlistContainer = document.getElementById('wishlistItems');
            if (wishlistContainer) wishlistContainer.innerHTML = '<p style="text-align: center; color: #6c7a89;">Login to view wishlist</p>';
            const ordersContainer = document.getElementById('ordersList');
            if (ordersContainer) ordersContainer.innerHTML = '<p style="text-align: center; color: #6c7a89;">Login to view orders</p>';
            return;
        }

        const profileName = document.getElementById('profileName');
        const profileEmail = document.getElementById('profileEmail');
        const profileMemberSince = document.getElementById('profileMemberSince');

        if (profileName) profileName.textContent = this.currentUser.fullName;
        if (profileEmail) profileEmail.textContent = this.currentUser.email;
        if (profileMemberSince) {
            const date = new Date(this.currentUser.memberSince);
            profileMemberSince.textContent = `Member since: ${date.toLocaleDateString()}`;
        }

        this.renderAddresses();
        this.renderWishlist();
        this.renderOrders();
    }

    renderAddresses() {
        const container = document.getElementById('addressesList');
        if (!container) return;

        if (!this.currentUser || this.currentUser.addresses.length === 0) {
            container.innerHTML = '<p style="text-align: center; color: #6c7a89;">No addresses saved</p>';
            return;
        }

        container.innerHTML = this.currentUser.addresses.map(addr => `
            <div class="address-item" style="background: #f8f9fa; padding: 1rem; border-radius: 8px; margin-bottom: 1rem; display: flex; justify-content: space-between; align-items: flex-start;">
                <div>
                    <strong>${addr.fullName || ''}</strong><br>
                    ${addr.address || ''}<br>
                    ${addr.city || ''}, ${addr.state || ''} ${addr.zipCode || ''}<br>
                    ${addr.country || ''}<br>
                    📞 ${addr.phone || ''}
                </div>
                <button onclick="deleteAddress(${addr.id})" style="background: #dc3545; color: white; border: none; padding: 0.3rem 0.8rem; border-radius: 6px; cursor: pointer;">Delete</button>
            </div>
        `).join('');
    }

    renderWishlist() {
        const container = document.getElementById('wishlistItems');
        if (!container) return;

        if (!this.currentUser || this.currentUser.wishlist.length === 0) {
            container.innerHTML = '<p style="text-align: center; color: #6c7a89;">Your wishlist is empty</p>';
            return;
        }

        const products = this.currentUser.wishlist.map(id => productsDatabase.find(p => p.id === id)).filter(p => p);

        if (products.length === 0) {
            container.innerHTML = '<p style="text-align: center; color: #6c7a89;">Products not found</p>';
            return;
        }

        container.innerHTML = products.map(product => `
            <div class="wishlist-item" style="background: #f8f9fa; padding: 1rem; border-radius: 8px; margin-bottom: 1rem;">
                <div style="display: flex; gap: 1rem; align-items: center;">
                    <span style="font-size: 2rem;">${product.emoji}</span>
                    <div style="flex: 1;">
                        <strong>${product.name}</strong><br>
                        <span style="color: #e67e22;">$${product.price}</span>
                    </div>
                    <button onclick="removeFromWishlist(${product.id})" style="background: #dc3545; color: white; border: none; padding: 0.3rem 0.8rem; border-radius: 6px; cursor: pointer;">Remove</button>
                </div>
            </div>
        `).join('');
    }

    renderOrders() {
        const container = document.getElementById('ordersList');
        if (!container) return;

        if (!this.currentUser || this.currentUser.orders.length === 0) {
            container.innerHTML = '<p style="text-align: center; color: #6c7a89;">No orders yet</p>';
            return;
        }

        container.innerHTML = this.currentUser.orders.map(order => `
            <div class="order-item" style="background: #f8f9fa; padding: 1rem; border-radius: 8px; margin-bottom: 1rem;">
                <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
                    <strong>Order #${order.id}</strong>
                    <span style="color: #e67e22; font-weight: 600;">$${order.total.toFixed(2)}</span>
                </div>
                <div style="color: #6c7a89; font-size: 0.85rem; margin-bottom: 0.5rem;">
                    ${new Date(order.date).toLocaleDateString()}
                </div>
                <div>Items: ${order.items} product(s)</div>
                <div>Status: <span style="color: #28a745;">${order.status}</span></div>
            </div>
        `).join('');
    }

    updateUIForLoggedInUser() {
        const userBtn = document.getElementById('userIconBtn');
        if (userBtn) {
            userBtn.innerHTML = '<span class="user-icon">👤</span>';
            userBtn.title = this.currentUser.fullName;
        }
    }

    updateUIForLoggedOutUser() {
        const userBtn = document.getElementById('userIconBtn');
        if (userBtn) {
            userBtn.innerHTML = '<span class="user-icon">👤</span>';
            userBtn.title = 'Login / Register';
        }
    }

    showNotification(message, type) {
        const notification = document.createElement('div');
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            bottom: 20px;
            right: 20px;
            background: ${type === 'success' ? '#28a745' : type === 'error' ? '#dc3545' : '#17a2b8'};
            color: white;
            padding: 12px 20px;
            border-radius: 8px;
            z-index: 1000;
            animation: slideIn 0.3s ease;
        `;
        document.body.appendChild(notification);
        setTimeout(() => notification.remove(), 3000);
    }
}

// ==================== PRODUCT FILTER ====================
let productFilter;
let currentProductIdForReview = null;

class ProductFilter {
    constructor(products) {
        this.products = products;
        this.filteredProducts = [...products];
        this.filters = { search: '', category: 'all', minPrice: 0, maxPrice: 1000, sortBy: 'default' };
    }
    applyFilters() {
        let result = [...this.products];
        if (this.filters.search) {
            const term = this.filters.search.toLowerCase();
            result = result.filter(p => p.name.toLowerCase().includes(term) || p.description.toLowerCase().includes(term));
        }
        if (this.filters.category !== 'all') result = result.filter(p => p.category === this.filters.category);
        result = result.filter(p => p.price >= this.filters.minPrice && p.price <= this.filters.maxPrice);
        const sorts = { 'price-asc': (a, b) => a.price - b.price, 'price-desc': (a, b) => b.price - a.price, 'rating': (a, b) => b.rating - a.rating, 'newest': (a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0) };
        if (sorts[this.filters.sortBy]) result.sort(sorts[this.filters.sortBy]);
        this.filteredProducts = result;
        return result;
    }
    updateFilter(key, value) { this.filters[key] = value; return this.applyFilters(); }
    resetFilters() { this.filters = { search: '', category: 'all', minPrice: 0, maxPrice: 1000, sortBy: 'default' }; return this.applyFilters(); }
}

// ==================== UI RENDERING ====================
function renderProducts() {
    const grid = document.getElementById('productsGrid');
    if (!grid) return;
    if (!productFilter) productFilter = new ProductFilter(productsDatabase);
    const products = productFilter.filteredProducts;
    if (!products.length) { grid.innerHTML = '<div style="text-align:center; padding:3rem;"><p>No products found</p><button onclick="resetAllFilters()">Clear Filters</button></div>'; return; }
    grid.innerHTML = products.map(p => {
        const price = p.discount ? p.price * (1 - p.discount / 100) : p.price;
        return `<div class="product-card">
            ${p.isNew ? '<div class="product-badge badge-new">NEW</div>' : ''}
            ${p.discount ? `<div class="product-badge badge-sale">${p.discount}% OFF</div>` : ''}
            <div class="product-img" onclick="showProductDetails(${p.id})">${p.emoji}</div>
            <div class="product-title" onclick="showProductDetails(${p.id})">${p.name}</div>
            <div class="product-price">${p.discount ? `<span style="text-decoration:line-through;">$${p.price}</span> ` : ''}$${price.toFixed(2)}</div>
            <div class="product-rating">⭐ ${p.rating} (${p.reviews.length})</div>
            <div class="quantity-selector"><button class="qty-decrease" data-id="${p.id}">-</button><span id="qty-${p.id}">1</span><button class="qty-increase" data-id="${p.id}">+</button></div>
            <button class="add-to-cart-btn" data-id="${p.id}">Add to Cart</button>
            <button class="wishlist-btn" data-id="${p.id}">❤️ Wishlist</button>
        </div>`;
    }).join('');

    document.querySelectorAll('.qty-decrease').forEach(btn => btn.addEventListener('click', () => { let id = parseInt(btn.dataset.id), span = document.getElementById(`qty-${id}`), qty = parseInt(span.textContent); if (qty > 1) span.textContent = qty - 1; }));
    document.querySelectorAll('.qty-increase').forEach(btn => btn.addEventListener('click', () => { let id = parseInt(btn.dataset.id), span = document.getElementById(`qty-${id}`), qty = parseInt(span.textContent); span.textContent = qty + 1; }));
    document.querySelectorAll('.add-to-cart-btn').forEach(btn => btn.addEventListener('click', () => { let id = parseInt(btn.dataset.id), qty = parseInt(document.getElementById(`qty-${id}`).textContent); addToCart(id, qty); document.getElementById(`qty-${id}`).textContent = 1; }));
    document.querySelectorAll('.wishlist-btn').forEach(btn => btn.addEventListener('click', () => { let id = parseInt(btn.dataset.id); if (userAccount && userAccount.currentUser) userAccount.addToWishlist(id); else { showNotification('Please login first', 'error'); openAuthModal(); } }));
}

function renderCartItems() {
    const container = document.getElementById('cartItemsContainer');
    if (!container) return;
    if (!cart.length) { container.innerHTML = '<div style="text-align:center; padding:3rem;"><div style="font-size:4rem;">🛒</div><p>Cart is empty</p></div>'; return; }
    container.innerHTML = cart.map(item => `<div class="cart-item"><div class="cart-item-image">${item.emoji}</div><div class="cart-item-details"><div class="cart-item-title">${item.name}</div><div class="cart-item-price">$${item.price}</div><div class="cart-item-quantity"><button onclick="changeCartQuantity(${item.id}, -1)">-</button><span>${item.quantity}</span><button onclick="changeCartQuantity(${item.id}, 1)">+</button></div></div><div class="cart-item-subtotal">$${(item.price * item.quantity).toFixed(2)}</div><button onclick="removeFromCart(${item.id})">🗑️</button></div>`).join('');
}

function updateCartDisplay() {
    const total = calculateTotalQuantity();
    const badge = document.getElementById('cartBadge');
    if (badge) { badge.textContent = total; badge.style.display = total ? 'flex' : 'none'; }
    renderCartItems();
    const totalQty = document.getElementById('totalQuantity');
    const totalAmt = document.getElementById('totalAmount');
    if (totalQty) totalQty.textContent = total;
    if (totalAmt) totalAmt.textContent = `$${calculateTotalAmount().toFixed(2)}`;
}

// ==================== CHECKOUT FUNCTIONS ====================
let checkoutData = { orderData: {}, shippingCost: 5.99, taxRate: 0.10 };

function renderCheckoutCart() {
    const container = document.getElementById('checkoutCartItems');
    if (!container) return;
    if (!cart.length) { container.innerHTML = '<p style="text-align:center;">Your cart is empty</p>'; return; }
    container.innerHTML = cart.map(item => `
        <div class="checkout-cart-item" style="display: flex; gap: 1rem; padding: 1rem; background: #f8f9fa; border-radius: 8px; margin-bottom: 0.5rem; align-items: center;">
            <div style="font-size: 2rem;">${item.emoji}</div>
            <div style="flex:1;"><strong>${item.name}</strong><br>Quantity: ${item.quantity}<br>$${item.price} each</div>
            <div style="font-weight:600;">$${(item.price * item.quantity).toFixed(2)}</div>
        </div>
    `).join('');
    calculateCheckoutTotals();
}

function calculateCheckoutTotals() {
    const subtotal = calculateTotalAmount();
    const tax = subtotal * checkoutData.taxRate;
    const total = subtotal + checkoutData.shippingCost + tax;
    const subtotalElem = document.getElementById('checkoutSubtotal');
    const shippingElem = document.getElementById('checkoutShipping');
    const taxElem = document.getElementById('checkoutTax');
    const totalElem = document.getElementById('checkoutTotal');
    if (subtotalElem) subtotalElem.textContent = `$${subtotal.toFixed(2)}`;
    if (shippingElem) shippingElem.textContent = `$${checkoutData.shippingCost.toFixed(2)}`;
    if (taxElem) taxElem.textContent = `$${tax.toFixed(2)}`;
    if (totalElem) totalElem.textContent = `$${total.toFixed(2)}`;
}

function loadSavedAddress() {
    const saved = localStorage.getItem('saved_shipping_address');
    if (saved) {
        const addr = JSON.parse(saved);
        const fields = { shipFullName: addr.fullName, shipEmail: addr.email, shipAddress: addr.address, shipCity: addr.city, shipState: addr.state, shipZip: addr.zip, shipPhone: addr.phone, shipCountry: addr.country };
        Object.entries(fields).forEach(([id, val]) => { const el = document.getElementById(id); if (el && val) el.value = val; });
    }
}

function validateShippingForm() {
    const required = ['shipFullName', 'shipEmail', 'shipAddress', 'shipCity', 'shipState', 'shipZip', 'shipPhone'];
    for (let field of required) {
        const el = document.getElementById(field);
        if (!el?.value.trim()) { showNotification('Please fill all shipping information', 'error'); return false; }
    }
    const email = document.getElementById('shipEmail').value;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { showNotification('Enter valid email', 'error'); return false; }
    return true;
}

function saveShippingInfo() {
    const shippingInfo = {
        fullName: document.getElementById('shipFullName')?.value || '',
        email: document.getElementById('shipEmail')?.value || '',
        address: document.getElementById('shipAddress')?.value || '',
        city: document.getElementById('shipCity')?.value || '',
        state: document.getElementById('shipState')?.value || '',
        zip: document.getElementById('shipZip')?.value || '',
        country: document.getElementById('shipCountry')?.value || 'US',
        phone: document.getElementById('shipPhone')?.value || ''
    };
    localStorage.setItem('saved_shipping_address', JSON.stringify(shippingInfo));
    return shippingInfo;
}

function openCheckout() {
    if (!cart.length) { showNotification('Cart is empty', 'error'); return; }
    renderCheckoutCart();
    loadSavedAddress();
    document.getElementById('checkoutModal').classList.add('active');
    document.body.style.overflow = 'hidden';
    goToCheckoutStep(1);
}

function closeCheckout() {
    document.getElementById('checkoutModal').classList.remove('active');
    document.body.style.overflow = '';
}

function goToCheckoutStep(step) {
    for (let i = 1; i <= 4; i++) {
        const stepDiv = document.getElementById(`checkoutStep${i}`);
        const stepIndicator = document.querySelector(`.step[data-step="${i}"]`);
        if (stepDiv) stepDiv.classList.toggle('active', i === step);
        if (stepIndicator) {
            stepIndicator.classList.toggle('active', i === step);
            stepIndicator.classList.toggle('completed', i < step);
        }
    }
    if (step === 1) renderCheckoutCart();
}

function processToPayment() {
    if (!validateShippingForm()) return;
    saveShippingInfo();
    closeCheckout();

    const subtotal = calculateTotalAmount();
    const tax = subtotal * 0.10;
    const shipping = 5.99;
    const total = subtotal + shipping + tax;
    const orderId = 'ORD-' + Date.now();

    // Save order to user account
    if (userAccount && userAccount.currentUser) {
        userAccount.addOrder({ id: orderId, items: cart.reduce((sum, item) => sum + item.quantity, 0), total: total, status: 'Completed' });
    }

    // Save order to localStorage
    const order = { id: orderId, date: new Date().toISOString(), items: [...cart], subtotal: subtotal, shipping: shipping, tax: tax, total: total, status: 'completed' };
    const orders = JSON.parse(localStorage.getItem('urbanStyle_orders') || '[]');
    orders.unshift(order);
    localStorage.setItem('urbanStyle_orders', JSON.stringify(orders.slice(0, 50)));

    // Clear cart
    cart = [];
    saveCart();
    updateCartDisplay();

    // Update confirmation
    const orderNumberSpan = document.getElementById('orderNumber');
    if (orderNumberSpan) orderNumberSpan.textContent = orderId;
    const deliveryDate = new Date();
    deliveryDate.setDate(deliveryDate.getDate() + 7);
    const deliverySpan = document.getElementById('estimatedDelivery');
    if (deliverySpan) deliverySpan.textContent = deliveryDate.toLocaleDateString();

    goToCheckoutStep(4);
    showNotification('Order placed successfully! Cart cleared.', 'success');

    setTimeout(() => {
        closeCheckout();
        updateCartDisplay();
        const shippingForm = document.getElementById('shippingForm');
        if (shippingForm) shippingForm.reset();
    }, 5000);
}

// ==================== MODAL FUNCTIONS ====================
function openCart() { document.getElementById('cartOverlay').classList.add('active'); document.body.style.overflow = 'hidden'; }
function closeCart() { document.getElementById('cartOverlay').classList.remove('active'); document.body.style.overflow = ''; }
function openMenu() { document.getElementById('mobileOverlay').classList.add('active'); document.body.style.overflow = 'hidden'; }
function closeMenu() { document.getElementById('mobileOverlay').classList.remove('active'); document.body.style.overflow = ''; }
function openAuthModal() { document.getElementById('authModal').classList.add('active'); document.body.style.overflow = 'hidden'; }
function closeAuthModal() { document.getElementById('authModal').classList.remove('active'); document.body.style.overflow = ''; }
function openDashboard() { if (!userAccount || !userAccount.currentUser) openAuthModal(); else { userAccount.updateDashboardUI(); document.getElementById('dashboardModal').classList.add('active'); document.body.style.overflow = 'hidden'; } }
function closeDashboard() { document.getElementById('dashboardModal').classList.remove('active'); document.body.style.overflow = ''; }
function openEditProfileModal() { if (!userAccount || !userAccount.currentUser) return; document.getElementById('editFullName').value = userAccount.currentUser.fullName; document.getElementById('editEmail').value = userAccount.currentUser.email; document.getElementById('editProfileModal').classList.add('active'); }
function closeEditProfileModal() { document.getElementById('editProfileModal').classList.remove('active'); }
function saveProfileEdit() { const fullName = document.getElementById('editFullName').value; const email = document.getElementById('editEmail').value; if (fullName && email) { userAccount.updateProfile(fullName, email); closeEditProfileModal(); } }
function openAddAddressModal() { document.getElementById('addAddressModal').classList.add('active'); }
function closeAddAddressModal() { document.getElementById('addAddressModal').classList.remove('active'); }
function saveNewAddress() {
    const address = {
        fullName: document.getElementById('addrFullName').value,
        email: document.getElementById('addrEmail').value,
        address: document.getElementById('addrAddress').value,
        city: document.getElementById('addrCity').value,
        state: document.getElementById('addrState').value,
        zipCode: document.getElementById('addrZip').value,
        country: document.getElementById('addrCountry').value,
        phone: document.getElementById('addrPhone').value
    };
    if (address.address && address.city) {
        userAccount.addAddress(address);
        closeAddAddressModal();
        document.getElementById('addrFullName').value = '';
        document.getElementById('addrEmail').value = '';
        document.getElementById('addrAddress').value = '';
        document.getElementById('addrCity').value = '';
        document.getElementById('addrState').value = '';
        document.getElementById('addrZip').value = '';
        document.getElementById('addrPhone').value = '';
    } else { showNotification('Please fill required fields', 'error'); }
}
function deleteAddress(id) { if (confirm('Delete address?')) userAccount.deleteAddress(id); }
function removeFromWishlist(id) { if (confirm('Remove from wishlist?')) userAccount.removeFromWishlist(id); }
function showProductDetails(productId) {
    const product = productsDatabase.find(p => p.id === productId);
    if (!product) return;
    const modal = document.getElementById('productModal');
    const modalBody = document.getElementById('productModalBody');
    const discountedPrice = product.discount ? product.price * (1 - product.discount / 100) : product.price;
    modalBody.innerHTML = `<div style="display:grid; grid-template-columns:1fr 1fr; gap:2rem; padding:2rem;"><div style="text-align:center;"><div style="font-size:8rem;">${product.emoji}</div></div><div><h2>${product.name}</h2><div class="product-price" style="font-size:2rem;">$${discountedPrice}</div><p>${product.description}</p><div><strong>Sizes:</strong> ${product.sizes.join(', ')}</div><div><strong>Colors:</strong> ${product.colors.join(', ')}</div><button class="add-to-cart-btn" onclick="addToCart(${product.id}, 1); closeProductModal();">Add to Cart</button></div></div>`;
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
}
function closeProductModal() { document.getElementById('productModal').classList.remove('active'); document.body.style.overflow = ''; }
function showReviews(productId) { showNotification('Reviews feature coming soon'); }
function closeReviewsModal() { document.getElementById('reviewsModal')?.classList.remove('active'); }
function resetAllFilters() { if (productFilter) { productFilter.resetFilters(); renderProducts(); } }
function updateSearch() { if (productFilter) { productFilter.updateFilter('search', document.getElementById('searchInput')?.value || ''); renderProducts(); } }
function updateCategory() { if (productFilter) { productFilter.updateFilter('category', document.getElementById('categoryFilter')?.value || 'all'); renderProducts(); } }
function updateSort() { if (productFilter) { productFilter.updateFilter('sortBy', document.getElementById('sortFilter')?.value || 'default'); renderProducts(); } }
function updatePriceRange() { if (productFilter) { productFilter.updateFilter('minPrice', parseInt(document.getElementById('minPrice')?.value) || 0); productFilter.updateFilter('maxPrice', parseInt(document.getElementById('maxPrice')?.value) || 1000); renderProducts(); } }

// ==================== INITIALIZATION ====================
function init() {
    userAccount = new UserAccount();
    renderProducts();
    loadCart();

    // Button listeners
    document.getElementById('cartIconBtn')?.addEventListener('click', openCart);
    document.getElementById('closeCartBtn')?.addEventListener('click', closeCart);
    document.getElementById('checkoutBtn')?.addEventListener('click', openCheckout);
    document.getElementById('userIconBtn')?.addEventListener('click', () => userAccount && userAccount.currentUser ? openDashboard() : openAuthModal());
    document.getElementById('hamburgerBtn')?.addEventListener('click', openMenu);
    document.getElementById('closeDrawerBtn')?.addEventListener('click', closeMenu);
    document.getElementById('closeAuthBtn')?.addEventListener('click', closeAuthModal);
    document.getElementById('closeDashboardBtn')?.addEventListener('click', closeDashboard);
    document.getElementById('closeCheckoutBtn')?.addEventListener('click', closeCheckout);
    document.getElementById('clearFiltersBtn')?.addEventListener('click', resetAllFilters);
    document.getElementById('logoutBtn')?.addEventListener('click', () => userAccount?.logout());
    document.getElementById('editProfileBtn')?.addEventListener('click', openEditProfileModal);
    document.getElementById('addAddressBtn')?.addEventListener('click', openAddAddressModal);
    document.getElementById('closeEditProfileBtn')?.addEventListener('click', closeEditProfileModal);
    document.getElementById('saveProfileBtn')?.addEventListener('click', saveProfileEdit);
    document.getElementById('cancelEditBtn')?.addEventListener('click', closeEditProfileModal);
    document.getElementById('closeAddressModalBtn')?.addEventListener('click', closeAddAddressModal);
    document.getElementById('cancelAddressBtn')?.addEventListener('click', closeAddAddressModal);
    document.getElementById('saveAddressBtn')?.addEventListener('click', saveNewAddress);

    // Search/filter listeners
    document.getElementById('searchInput')?.addEventListener('input', updateSearch);
    document.getElementById('categoryFilter')?.addEventListener('change', updateCategory);
    document.getElementById('sortFilter')?.addEventListener('change', updateSort);
    document.getElementById('minPrice')?.addEventListener('input', updatePriceRange);
    document.getElementById('maxPrice')?.addEventListener('input', updatePriceRange);

    // Auth forms
    document.getElementById('loginForm')?.addEventListener('submit', e => { e.preventDefault(); try { userAccount.login(document.getElementById('loginEmail').value, document.getElementById('loginPassword').value); closeAuthModal(); } catch (err) { showNotification(err.message, 'error'); } });
    document.getElementById('registerForm')?.addEventListener('submit', e => { e.preventDefault(); if (document.getElementById('regPassword').value !== document.getElementById('regConfirmPassword').value) { showNotification('Passwords do not match', 'error'); return; } try { userAccount.register(document.getElementById('regFullName').value, document.getElementById('regEmail').value, document.getElementById('regPassword').value); closeAuthModal(); } catch (err) { showNotification(err.message, 'error'); } });

    // Auth tabs
    document.querySelectorAll('.auth-tab').forEach(tab => {
        tab.addEventListener('click', () => {
            const tabName = tab.dataset.tab;
            document.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'));
            document.querySelectorAll('.auth-form').forEach(f => f.classList.remove('active'));
            tab.classList.add('active');
            document.getElementById(`${tabName}Form`).classList.add('active');
        });
    });

    // Dashboard tabs
    document.querySelectorAll('.dashboard-tab').forEach(tab => {
        tab.addEventListener('click', () => {
            const tabName = tab.dataset.dashboardTab;
            document.querySelectorAll('.dashboard-tab').forEach(t => t.classList.remove('active'));
            document.querySelectorAll('.dashboard-tab-content').forEach(c => c.classList.remove('active'));
            tab.classList.add('active');
            document.getElementById(`${tabName}Tab`).classList.add('active');
        });
    });

    // Shipping form submission
    const shippingForm = document.getElementById('shippingForm');
    if (shippingForm) {
        shippingForm.addEventListener('submit', (e) => { e.preventDefault(); if (validateShippingForm()) { saveShippingInfo(); goToCheckoutStep(3); } });
    }

    // Continue to payment button
    const continueBtn = document.getElementById('continueToPaymentBtn');
    if (continueBtn) {
        continueBtn.addEventListener('click', () => processToPayment());
    }

    // Step 1 Continue button
    const step1Continue = document.querySelector('#checkoutStep1 .checkout-next-btn');
    if (step1Continue) {
        step1Continue.addEventListener('click', () => { if (cart.length > 0) goToCheckoutStep(2); else showNotification('Cart is empty', 'error'); });
    }

    // Step 2 Back button
    const step2Back = document.querySelector('#checkoutStep2 .checkout-back-btn');
    if (step2Back) step2Back.addEventListener('click', () => goToCheckoutStep(1));

    // Step 3 Back button
    const step3Back = document.querySelector('#checkoutStep3 .checkout-back-btn');
    if (step3Back) step3Back.addEventListener('click', () => goToCheckoutStep(2));

    // Close modals on escape
    document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeCart(); closeMenu(); closeAuthModal(); closeDashboard(); closeCheckout(); closeProductModal(); } });

    console.log('Application initialized successfully!');
}

// Make functions global
window.changeCartQuantity = changeCartQuantity;
window.removeFromCart = removeFromCart;
window.openCheckout = openCheckout;
window.goToCheckoutStep = goToCheckoutStep;
window.closeCheckoutAndReset = () => { closeCheckout(); updateCartDisplay(); };
window.deleteAddress = deleteAddress;
window.removeFromWishlist = removeFromWishlist;
window.resetAllFilters = resetAllFilters;
window.updateSearch = updateSearch;
window.updateCategory = updateCategory;
window.updateSort = updateSort;
window.updatePriceRange = updatePriceRange;
window.showProductDetails = showProductDetails;
window.closeProductModal = closeProductModal;
window.showReviews = showReviews;
window.closeReviewsModal = closeReviewsModal;
window.addToCart = addToCart;
window.openCart = openCart;
window.closeCart = closeCart;
window.openMenu = openMenu;
window.closeMenu = closeMenu;
window.openAuthModal = openAuthModal;
window.closeAuthModal = closeAuthModal;
window.openDashboard = openDashboard;
window.closeDashboard = closeDashboard;
window.openEditProfileModal = openEditProfileModal;
window.closeEditProfileModal = closeEditProfileModal;
window.saveProfileEdit = saveProfileEdit;
window.openAddAddressModal = openAddAddressModal;
window.closeAddAddressModal = closeAddAddressModal;
window.saveNewAddress = saveNewAddress;

// Start app
init();