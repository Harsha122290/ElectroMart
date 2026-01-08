/* =========================================
   STATE MANAGEMENT
   ========================================= */
let cart = JSON.parse(localStorage.getItem('cart')) || [];
let wishlist = JSON.parse(localStorage.getItem('wishlist')) || [];
let total = cart.reduce((sum, item) => sum + item.price, 0);

// Apply saved theme immediately
try {
    if (localStorage.getItem('theme') === 'dark') {
        document.body.classList.add('dark');
    }
} catch (e) {
    console.warn('LocalStorage access denied via file:// protocol or disabled settings.');
}

// Icon Helper
const getThemeIcon = (isDark) => isDark ? '🌙' : '☀️';

/* =========================================
   UI CONTROLS & HELPERS
   ========================================= */

// Initialize buttons
const initControls = () => {
    // Theme Toggle
    const themeBtn = document.getElementById('themeBtn');
    if (themeBtn) {
        // Set initial icon
        const isDark = document.body.classList.contains('dark');
        themeBtn.innerText = getThemeIcon(isDark);

        themeBtn.onclick = () => {
            // 1. Animate Out
            themeBtn.classList.add('theme-animating');

            setTimeout(() => {
                // 2. Toggle State
                document.body.classList.toggle("dark");
                const currentIsDark = document.body.classList.contains('dark');

                // 3. Update Icon
                themeBtn.innerText = getThemeIcon(currentIsDark);

                try {
                    localStorage.setItem('theme', currentIsDark ? 'dark' : 'light');
                } catch (e) {
                    console.warn('Unable to save theme preference.');
                }

                // 4. Animate In
                themeBtn.classList.remove('theme-animating');
            }, 300); // Matches CSS transition duration
        };
    }

    // Cart Toggle
    const cartBtn = document.getElementById('cartBtn');
    if (cartBtn) {
        cartBtn.onclick = (e) => {
            e.stopPropagation();
            toggleCart();
        };
    }

    // Update cart badge initially
    updateCartUI();
    updateWishlistUI();
};


// Global Click Listener for Cart
document.addEventListener('click', (e) => {
    const panel = document.getElementById("cartPanel");
    // If panel is open (active) and click is NOT on panel (toggle btn handled by stopPropagation)
    if (panel && panel.classList.contains('active')) {
        if (!panel.contains(e.target)) {
            panel.classList.remove('active');
        }
    }
});

/* =========================================
   CART LOGIC
   ========================================= */
function toggleCart() {
    const panel = document.getElementById("cartPanel");
    if (panel) {
        panel.classList.toggle("active");
    }
}

function updateCartUI() {
    const cartCount = document.getElementById("cartCount");
    const cartTotal = document.getElementById("cartTotal");
    const cartItems = document.getElementById("cartItems");

    // Recalculate total safely
    total = cart.reduce((sum, item) => sum + item.price, 0);

    if (cartCount) cartCount.innerText = cart.length;
    if (cartTotal) cartTotal.innerText = total;

    // Update Navbar Badge
    const badge = document.querySelector('.cart-badge');
    if (badge) badge.innerText = cart.length;

    // Render items in cart
    if (cartItems) {
        if (cart.length === 0) {
            cartItems.innerHTML = '<p style="text-align:center; color:#94a3b8; font-style:italic;">Your cart is empty.</p>';
        } else {
            // Aggregate similar items
            const aggregatedCart = {};
            cart.forEach(item => {
                if (aggregatedCart[item.name]) {
                    aggregatedCart[item.name].quantity += 1;
                    aggregatedCart[item.name].totalPrice += item.price;
                } else {
                    aggregatedCart[item.name] = {
                        ...item,
                        quantity: 1,
                        totalPrice: item.price
                    };
                }
            });

            // Convert to array for rendering
            const itemsToRender = Object.values(aggregatedCart);

            cartItems.innerHTML = itemsToRender.map((item) => {
                let displayImg = item.img;

                // Fix for Django sub-pages (Profile/Checkout) where relative "images/" path fails 404
                if (displayImg && !displayImg.startsWith('/') && !displayImg.startsWith('http') && !displayImg.startsWith('data:')) {
                    // Check if we are effectively deep in the URL structure or if it's clearly a Django path
                    if (window.location.pathname.replace(/\/$/, "") !== "" && !window.location.pathname.endsWith('index.html')) {
                        // Safest bet for consistent images across the Django app: use the absolute static path
                        const filename = displayImg.split(/[/\\]/).pop();
                        displayImg = '/static/store/images/' + filename;
                    }
                }

                return `
                <div class="cart-item">
                    <div style="display:flex; align-items:center; gap:10px; flex:1;">
                        ${displayImg ? `<img src="${displayImg}" style="width:40px; height:40px; object-fit:cover; border-radius:4px;" onerror="this.src='/static/store/images/placeholder.jpg'">` : ''}
                        <div>
                            <strong>${item.name}</strong><br>
                            <small>₹${item.price} each</small>
                        </div>
                    </div>
                    
                    <div class="qty-controls" style="display: flex; align-items: center; gap: 8px; margin-right: 15px;">
                         <button onclick="changeQuantity(event, '${item.name}', -1)" style="width: 24px; height: 24px; border-radius: 50%; border: 1px solid #ccc; background: white; cursor: pointer;">-</button>
                         <span style="font-weight: 600; min-width: 20px; text-align: center;">${item.quantity}</span>
                         <button onclick="changeQuantity(event, '${item.name}', 1)" style="width: 24px; height: 24px; border-radius: 50%; border: 1px solid #ccc; background: white; cursor: pointer;">+</button>
                    </div>

                    <button onclick="removeProduct(event, '${item.name}')" style="color:red; background:none; border:none; cursor:pointer;" title="Remove All">✕</button>
                </div>
            `;
            }).join('');
        }
    }
}

function addToCart(name, price, img) {
    cart.push({ name, price, img });
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartUI();

    // Auto open cart for feedback
    const panel = document.getElementById("cartPanel");
    if (panel && !panel.classList.contains('active')) {
        panel.classList.add('active');
    }
}

// Helper to handle quantity changes (+/-)
function changeQuantity(e, name, change) {
    if (e) e.stopPropagation();
    if (change === 1) {
        // Find one instance to get price
        const item = cart.find(i => i.name === name);
        if (item) {
            cart.push({ name: item.name, price: item.price, img: item.img });
        }
    } else if (change === -1) {
        // Find index of first matching item
        const index = cart.findIndex(i => i.name === name);
        if (index > -1) {
            cart.splice(index, 1);
        }
    }
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartUI();
}

// Completely remove a product type
function removeProduct(e, name) {
    if (e) e.stopPropagation();
    cart = cart.filter(item => item.name !== name);
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartUI();
}

/* =========================================
   WISHLIST LOGIC
   ========================================= */
function toggleWishlist(btn) {
    const card = btn.closest(".card");
    const name = card.querySelector("h3").innerText;
    const price = parseInt(card.getAttribute("data-price"));
    const img = card.querySelector("img").src;

    // Check if already in wishlist
    const index = wishlist.findIndex(item => item.name === name);

    if (index === -1) {
        // Add
        wishlist.push({ name, price, img });
        btn.classList.add("active");
        // Animation
        btn.innerText = "❤";
    } else {
        // Remove
        wishlist.splice(index, 1);
        btn.classList.remove("active");
    }

    localStorage.setItem('wishlist', JSON.stringify(wishlist)); // Save
    updateWishlistUI();

    // Open cart to show wishlist if added
    if (index === -1) {
        const panel = document.getElementById("cartPanel");
        if (panel && !panel.classList.contains('active')) {
            panel.classList.add('active');
        }
    }
}

function updateWishlistUI() {
    const listContainer = document.getElementById("wishlistItems");
    const section = document.getElementById("wishlistSection");

    if (!listContainer || !section) return;

    if (wishlist.length === 0) {
        section.style.display = "none";
        listContainer.innerHTML = "";
        return;
    }

    section.style.display = "block";
    listContainer.innerHTML = wishlist.map((item, index) => {
        let displayImg = item.img;
        if (displayImg && !displayImg.startsWith('/') && !displayImg.startsWith('http') && !displayImg.startsWith('data:')) {
            if (window.location.pathname.replace(/\/$/, "") !== "" && !window.location.pathname.endsWith('index.html')) {
                const filename = displayImg.split(/[/\\]/).pop();
                displayImg = '/static/store/images/' + filename;
            }
        }

        return `
        <div class="wishlist-item" style="display: flex; align-items: center; gap: 10px; margin-bottom: 10px;">
            ${displayImg ? `<img src="${displayImg}" style="width: 40px; height: 40px; object-fit: cover; border-radius: 4px;" onerror="this.src='/static/store/images/placeholder.jpg'">` : ''}
            <div style="flex: 1;">
                <h4 style="margin: 0; font-size: 0.9rem;">${item.name}</h4>
                <small style="color: var(--text-light);">₹${item.price}</small>
            </div>
            <div class="wishlist-actions">
                <button class="btn-move-cart" onclick="moveToCartFromWishlist(${index})" style="font-size: 0.8rem; padding: 4px 8px;">Add</button>
                <button class="btn-remove-wish" onclick="removeWishlistItem(${index})" style="color:red;">✕</button>
            </div>
        </div>
    `;
    }).join('');

    // Sync buttons on grid
    document.querySelectorAll('.card').forEach(card => {
        const name = card.querySelector('h3').innerText;
        const btn = card.querySelector('.wishlist-btn');
        if (btn) {
            const inWishlist = wishlist.some(i => i.name === name);
            if (inWishlist) btn.classList.add('active');
            else btn.classList.remove('active');
        }
    });
}

function moveToCartFromWishlist(index) {
    const item = wishlist[index];
    addToCart(item.name, item.price, item.img);
}

function removeWishlistItem(index) {
    wishlist.splice(index, 1);
    localStorage.setItem('wishlist', JSON.stringify(wishlist)); // Save
    updateWishlistUI();
}

/* =========================================
   EVENT LISTENERS
   ========================================= */
document.addEventListener("DOMContentLoaded", () => {
    initControls();

    // Attempt to hide Spline branding via Shadow DOM injection
    const splines = document.querySelectorAll('spline-viewer');
    splines.forEach(viewer => {
        // Wait for the shadow root to be populated
        const interval = setInterval(() => {
            if (viewer.shadowRoot) {
                const logo = viewer.shadowRoot.querySelector('#logo');
                if (logo) {
                    logo.style.display = 'none';
                    clearInterval(interval);
                }

                // Fallback: Inject style tag
                const style = document.createElement('style');
                style.textContent = '#logo { display: none !important; }';
                viewer.shadowRoot.appendChild(style);
            }
        }, 100);

        // Clear interval after 5 seconds to prevent memory leaks
        setTimeout(() => clearInterval(interval), 5000);
    });

    // feather.replace(); // Removed as library is not used
    // Add To Cart Buttons
    document.querySelectorAll(".btn-add").forEach(btn => {
        btn.addEventListener("click", (e) => {
            const card = e.target.closest(".card");
            if (card) {
                const name = card.querySelector("h3").innerText;
                const price = parseInt(card.getAttribute("data-price"));
                const img = card.querySelector("img") ? card.querySelector("img").getAttribute('src') : ""; // Get Relative Image Path

                // Button feedback
                const originalText = btn.innerText;
                btn.innerText = "Added!";
                btn.style.background = "#10b981";

                setTimeout(() => {
                    btn.innerText = originalText;
                    btn.style.background = "";
                }, 1000);

                addToCart(name, price, img);
            } else if (btn.innerText.includes("Checkout")) {
                if (cart.length === 0) {
                    alert("Your cart is empty!");
                } else {
                    // Check Authentication via frontend presence of profile button
                    const isUserLoggedIn = document.querySelector('.profile-btn') !== null;
                    if (isUserLoggedIn) {
                        e.preventDefault(); // Prevent any default form submission
                        window.location.href = window.location.protocol === 'file:' ? 'checkout.html' : '/checkout/';
                    } else {
                        e.preventDefault();
                        alert("Please login to proceed to checkout.");
                        // Handle environments:
                        // 1. Django Server (usually port 8000) -> /login/
                        // 2. Static/Live Server (port 5500, file://) -> login.html
                        const isDjango = window.location.port === '8000';

                        if (isDjango) {
                            window.location.href = "/login/?next=/checkout/";
                        } else {
                            window.location.href = "login.html";
                        }
                    }
                }
            }
        });
    });

    // Form handling
    /*
    // MOCK HANDLERS DISABLED FOR BACKEND INTEGRATION
    const authForm = document.getElementById('authForm');
    if (authForm) {
        authForm.onsubmit = (e) => {
            e.preventDefault();
            alert("Login success! Redirecting...");
            window.location.href = "index.html";
        };
    }

    const signupForm = document.getElementById('signupForm');
    if (signupForm) {
        signupForm.onsubmit = (e) => {
            e.preventDefault();
            alert("Account created successfully! Please login.");
            showLogin(e);
        };
    }

    const forgotForm = document.getElementById('forgotForm');
    if (forgotForm) {
        forgotForm.onsubmit = (e) => {
            e.preventDefault();
            alert("Password reset link sent to your email!");
            showLogin(e);
        };
    }
    */

    /* =========================================
       SEARCH FUNCTIONALITY
       ========================================= */
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            const query = e.target.value.toLowerCase();
            const cards = document.querySelectorAll('.product-grid .card');

            cards.forEach(card => {
                const title = card.querySelector('h3').innerText.toLowerCase();
                const desc = card.querySelector('p').innerText.toLowerCase();

                if (title.includes(query) || desc.includes(query)) {
                    card.style.display = 'block';
                    // Re-trigger animation if hidden
                    if (card.classList.contains('animate-hidden')) {
                        card.classList.add('animate-visible');
                    }
                } else {
                    card.style.display = 'none';
                }
            });
        });

        // Check for 'q' parameter in URL to scroll to product (without filtering)
        const urlParams = new URLSearchParams(window.location.search);
        const q = urlParams.get('q');
        if (q) {
            const query = q.toLowerCase();
            const cards = document.querySelectorAll('.product-grid .card');

            for (const card of cards) {
                const title = card.querySelector('h3').innerText.toLowerCase();
                if (title.includes(query)) {
                    // Slight delay to ensure layout is ready
                    setTimeout(() => {
                        card.scrollIntoView({ behavior: 'smooth', block: 'center' });
                        card.classList.add('highlight');
                    }, 500);
                    break; // Stop after first match called
                }
            }
        }
    }

    /* =========================================
       SCROLL ANIMATIONS
       ========================================= */
    const observerOptions = {
        threshold: 0.1,
        rootMargin: "0px 0px -50px 0px"
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate-visible');
                observer.unobserve(entry.target); // Only animate once
            }
        });
    }, observerOptions);

    // Elements to animate
    const animatedElements = document.querySelectorAll('.hero h1, .hero p, .card, .container h2');

    animatedElements.forEach((el, index) => {
        el.classList.add('animate-hidden');
        // Add staggering effect to cards
        if (el.classList.contains('card')) {
            const staggerDelay = (index % 4) + 1; // 1 to 4
            el.classList.add(`stagger-${staggerDelay}`);
            el.style.cursor = 'pointer';
        }
        observer.observe(el);
    });

    // Check for theme persistence
    if (localStorage.getItem('theme') === 'dark') {
        document.body.classList.add('dark');
    }

    // GLOBAL DELEGATION FOR LIGHTBOX MODAL
    // This catches ANY click on a card, no matter when it loaded
    document.body.addEventListener('click', (e) => {
        // Prevent if clicking a button (Add to Cart / Wishlist)
        if (e.target.closest('button')) return;

        // Find closest card
        const card = e.target.closest('.card');
        if (card) {
            openZoomModal(card);
        }
    });

    // Listen for theme changes in other tabs
    window.addEventListener('storage', (e) => {
        if (e.key === 'theme') {
            if (e.newValue === 'dark') document.body.classList.add('dark');
            else document.body.classList.remove('dark');
        }
    });
});

/* =========================================
   TRACKING LOGIC
   ========================================= */
async function trackOrder() {
    const input = document.getElementById('trackingInput');
    const result = document.getElementById('trackingResult');

    if (!input || !result) return;

    const rawId = input.value.trim();
    const id = rawId.replace(/\D/g, ''); // Strip non-digits

    if (!id) {
        result.innerHTML = '<span style="color:red;">Please enter a valid numeric Order ID.</span>';
        return;
    }

    result.innerHTML = '<span style="color:var(--text-light);">Searching...</span>';

    try {
        const response = await fetch(`/track-order/?id=${id}`);
        const data = await response.json();

        if (data.status === 'success') {
            let color = "#3b82f6"; // Default Blue
            if (data.order_status === 'Processing') color = "#eab308";
            else if (data.order_status === 'Shipped') color = "#8b5cf6";
            else if (data.order_status === 'Delivered') color = "#10b981";
            else if (data.order_status === 'Cancelled') color = "#ef4444";

            let detailsHtml = `<small style="color:var(--text-light);">Expected by: ${data.expected_date}</small>`;

            if (data.order_status === 'Cancelled') {
                detailsHtml = `<small style="color:#ef4444;">This order has been cancelled.</small>`;
            }

            result.innerHTML = `
                <strong>Status:</strong> 
                <span style="color:${color}; font-weight:bold;">${data.order_status}</span>
                <br>
                ${detailsHtml}
            `;
        } else {
            result.innerHTML = `<span style="color:red;">${data.message}</span>`;
        }
    } catch (e) {
        console.error(e);
        result.innerHTML = '<span style="color:red;">Error connecting to server. Ensure you are running on localhost:8000.</span>';
    }
}

/* =========================================
   GLOBAL AUTH HELPERS
   ========================================= */
function showSignup(e) {
    if (e) e.preventDefault();
    document.getElementById('loginSection').style.display = 'none';
    document.getElementById('signupSection').style.display = 'block';
    document.getElementById('forgotSection').style.display = 'none';
}

function showLogin(e) {
    if (e) e.preventDefault();
    document.getElementById('loginSection').style.display = 'block';
    document.getElementById('signupSection').style.display = 'none';
    document.getElementById('forgotSection').style.display = 'none';
}

function showForgot(e) {
    if (e) e.preventDefault();
    document.getElementById('loginSection').style.display = 'none';
    document.getElementById('signupSection').style.display = 'none';
    document.getElementById('forgotSection').style.display = 'block';
}

/* =========================================
   ZOOM MODAL LOGIC (ROBUST)
   ========================================= */
const zoomModal = document.getElementById('zoomModal');

function openZoomModal(card) {
    if (!card) return;

    // Safety Elements Check
    const mTitle = document.getElementById('zoomTitle');
    const mPrice = document.getElementById('zoomPrice');
    const mImg = document.getElementById('zoomImg');
    const mDesc = document.getElementById('zoomDesc');
    const mSpecs = document.getElementById('zoomSpecs');
    const modalEl = document.getElementById('zoomModal');

    if (!modalEl) {
        console.error("Zoom Modal not found");
        return;
    }

    try {
        // Safe Data Extraction
        const titleEl = card.querySelector('h3');
        const imgEl = card.querySelector('img');
        const priceEl = card.querySelector('p strong');

        const title = titleEl ? titleEl.innerText : "Product";
        const imgStr = imgEl ? imgEl.src : "";
        const priceStr = priceEl ? priceEl.innerText : "₹0"; // Fallback handled

        // Desc extraction (exclusion method)
        let desc = "Detailed specifications unavailable.";
        const ps = card.querySelectorAll('p');
        for (let p of ps) {
            if (p !== priceEl && !p.innerHTML.includes('strong') && !p.innerText.includes('₹')) {
                desc = p.innerText;
                break;
            }
        }

        // Apply Data
        if (mTitle) mTitle.innerText = title;
        if (mPrice) mPrice.innerText = priceStr;
        if (mImg) mImg.src = imgStr;
        if (mDesc) mDesc.innerText = `${desc}. This premium component is verified for quality and performance.`;
        if (mSpecs) mSpecs.innerHTML = generateSpecs(title);

        // Show
        modalEl.classList.add('active');
        document.body.style.overflow = 'hidden';

    } catch (err) {
        console.error("Zoom Modal Error:", err);
        document.body.style.overflow = 'auto';
    }
}

function closeZoomModal() {
    const modal = document.getElementById('zoomModal');
    if (modal) {
        modal.classList.remove('active');
        document.body.style.overflow = 'auto';
    }
}

function addToCartFromZoom() {
    const titleEl = document.getElementById('zoomTitle');
    const priceEl = document.getElementById('zoomPrice');
    const imgEl = document.getElementById('zoomImg');

    if (titleEl && priceEl) {
        const title = titleEl.innerText;
        const price = parseInt(priceEl.innerText.replace(/[^0-9]/g, ''));
        const img = imgEl ? imgEl.getAttribute('src') : "";

        addToCart(title, price, img);
        closeZoomModal();

        setTimeout(() => {
            const panel = document.getElementById("cartPanel");
            if (panel) panel.classList.add("active");
        }, 300);
    }
}

window.onclick = (e) => {
    const modal = document.getElementById('zoomModal');
    // Click outside (on the overlay) closes it
    if (modal && e.target === modal) {
        closeZoomModal();
    }
};

function generateSpecs(title) {
    if (!title) return "";
    let specs = [];
    title = title.toLowerCase();

    if (title.includes('arduino') || title.includes('esp') || title.includes('stm') || title.includes('nano')) {
        specs = ["Microcontroller: 8-bit/32-bit", "Input Voltage: 5V - 12V", "Flash Memory: 32KB - 4MB", "Connectivity: USB / Wi-Fi"];
    } else if (title.includes('sensor') || title.includes('dht') || title.includes('module')) {
        specs = ["Type: Digital/Analog", "Voltage: 3.3V - 5V", "Response: < 500ms", "Pins: VCC, GND, OUT"];
    } else if (title.includes('display') || title.includes('lcd') || title.includes('oled')) {
        specs = ["Resolution: High", "Interface: I2C / SPI", "Backlight: LED", "Voltage: 3.3V / 5V"];
    } else {
        specs = ["Quality: Industrial Grade", "Warranty: 6 Months", "Packaging: Anti-Static", "Origin: Imported"];
    }

    return specs.map(s => `<li>${s}</li>`).join('');
}


/* =========================================
   SPLINE SCENE MANIPULATION (HIDE TEXT)
   ========================================= */
const splineElement = document.getElementById('heroSpline');
if (splineElement) {
    splineElement.addEventListener('load-complete', (e) => {
        const spline = e.detail.spline;

        // Function to recursively find and hide objects containing text keywords
        function hideObjectsByKeywords() {
            const keywords = ['Get In Touch', 'Contact', 'Message', 'Button', 'Text', 'Shape'];

            // Try specific known combinations
            keywords.forEach(key => {
                const obj = spline.findObjectByName(key);
                if (obj) {
                    obj.visible = false;
                    console.log(`Hidden object by exact match: ${key}`);
                }
            });

            // If Spline exposes a scene graph traversal (dependent on version), we would iterate here.
            // Since public API varies, we rely on best-effort naming guesses which usually catches labeled UI elements.

            // Attempt numbered variations often used in duplicates
            for (let i = 1; i <= 5; i++) {
                keywords.forEach(key => {
                    const name = `${key} ${i}`;
                    const obj = spline.findObjectByName(name);
                    if (obj) {
                        obj.visible = false;
                        console.log(`Hidden object by numbered match: ${name}`);
                    }
                });
            }
        }

        hideObjectsByKeywords();
    });
}

// Newsletter Subscription Logic
document.addEventListener('DOMContentLoaded', () => {
    const newsletterForm = document.querySelector('.newsletter-form');
    if (newsletterForm) {
        newsletterForm.addEventListener('submit', async function (e) {
            e.preventDefault();
            const input = this.querySelector('input[type="email"]');
            const email = input.value;
            const btn = this.querySelector('button');

            // Show loading state
            const originalText = btn.innerText;
            btn.innerText = 'Subscribing...';
            btn.disabled = true;

            try {
                const response = await fetch('http://127.0.0.1:8000/subscribe/', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({ email: email })
                });

                const data = await response.json();

                if (response.ok) {
                    // Show Thank You Modal
                    const modal = document.getElementById('thankYouModal');
                    if (modal) {
                        modal.style.display = 'flex';
                        // Trigger reflow
                        modal.offsetHeight;
                        modal.classList.add('active');
                    }
                    input.value = ''; // Clear input
                } else {
                    alert(data.message || 'Something went wrong. Please try again.');
                }
            } catch (error) {
                console.error('Error:', error);
                if (email) {
                    alert('Could not connect to server. Please ensure Django server is running on port 8000.');
                }
            } finally {
                btn.innerText = originalText;
                btn.disabled = false;
            }
        });
    }
});

function closeThankYouModal() {
    const modal = document.getElementById('thankYouModal');
    if (modal) {
        modal.classList.remove('active');
        setTimeout(() => {
            modal.style.display = 'none';
        }, 300);
    }
}
