// Check if we are actually on the Contact Us page before running code
const contactForm = document.getElementById('contact-form');

if (contactForm) {
    // Listen for the moment the user clicks the "Send Message" button
    contactForm.addEventListener('submit', function(event) {
        // 1. Stop the page from refreshing automatically
        event.preventDefault(); 
        
        
        const nameInput = document.getElementById('user-name');
        const emailInput = document.getElementById('user-email');
        const messageInput = document.getElementById('user-message');

        const nameError = document.getElementById('name-error');
        const emailError = document.getElementById('email-error');
        const messageError = document.getElementById('message-error');

                let isFormValid = true;

        // 1. Name Field Check (.trim() removes accidental blank spaces)
        if (nameInput.value.trim() === "") {
            nameError.style.display = "block"; // Show the red error message
            nameInput.style.borderColor = "#ff7675"; // Turn input border red
            isFormValid = false;
        } else {
            nameError.style.display = "none"; // Hide error if it's fixed
            nameInput.style.borderColor = "rgba(255, 255, 255, 0.2)"; // Reset border
        }

        // 2. Email Field Check (Using a regular expression to find an '@' and a '.')
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailPattern.test(emailInput.value.trim())) {
            emailError.style.display = "block";
            emailInput.style.borderColor = "#ff7675";
            isFormValid = false;
        } else {
            emailError.style.display = "none";
            emailInput.style.borderColor = "rgba(255, 255, 255, 0.2)";
        }

        // 3. Message Field Check
        if (messageInput.value.trim() === "") {
            messageError.style.display = "block";
            messageInput.style.borderColor = "#ff7675";
            isFormValid = false;
        } else {
            messageError.style.display = "none";
            messageInput.style.borderColor = "rgba(255, 255, 255, 0.2)";
        }

        // 4. Final Submission Success Action
        if (isFormValid) {
            alert("Success! Your message has been sent to Camping Land.");
            contactForm.reset(); 
        }
        
    });
}
// --- SHOPPING CART STATE MANAGEMENT ENGINE ---

// 1. Load existing items from browser memory, or start completely empty
let globalCart = JSON.parse(localStorage.getItem('camping_cart')) || [];


function updateNavbarBadge() {
    const badge = document.getElementById('cart-count');
    if (badge) {
        
        const totalItems = globalCart.reduce((sum, item) => sum + item.quantity, 0);
        badge.innerText = totalItems;
    }
}
updateNavbarBadge(); // Run immediately on page load

// 3. Listen for clicks on "Add to Cart" buttons (Runs on products.html or index.html)
const productGrid = document.querySelector('.product-grid');

if (productGrid) {
    productGrid.addEventListener('click', function(event) {
        // Check if the clicked element is actually a buy button
        if (event.target.classList.contains('buy-btn')) {
            const button = event.target;
            const card = button.closest('.product-card');
            
            // Extract the item specifics directly from the HTML element card structure
            const name = card.querySelector('h3').innerText;
            const priceText = card.querySelector('.price').innerText;
            const price = parseFloat(priceText.replace('$', ''));
            const imgSrc = card.querySelector('img').getAttribute('src');

            // Add item or increase quantity if it's already in array list
            const existingItem = globalCart.find(item => item.name === name);
            
            if (existingItem) {
                existingItem.quantity += 1;
            } else {
                globalCart.push({ name, price, imgSrc, quantity: 1 });
            }

            // Save our updated array list directly into browser storage memory
            localStorage.setItem('camping_cart', JSON.stringify(globalCart));
            updateNavbarBadge();

            // Provide visual click feedback on the button
            const originalText = button.innerText;
            button.innerText = "Added! ✓";
            button.style.background = "#55efc4"; // Temporary success green
            button.style.color = "#1a0b2e";
            
            setTimeout(() => {
                button.innerText = originalText;
                button.style.background = "";
                button.style.color = "";
            }, 1000);
        }
    });
}
// --- SHOPPING CART RENDERING & MANAGEMENT MECHANICS ---

// Check if the current visible page contains our cart layout view wrapper
const cartItemsContainer = document.getElementById('cart-items-container');

if (cartItemsContainer) {
    // Main execution function to draw the list or show empty alerts
    function renderCartPage() {
        const emptyMessage = document.getElementById('empty-cart-message');
        const populatedView = document.getElementById('populated-cart-view');
        
        // Fetch fresh storage data logs
        let cartData = JSON.parse(localStorage.getItem('camping_cart')) || [];

        // STATE A: Handle Empty Cart display rules (Assignment Test Case 3.2)
        if (cartData.length === 0) {
            emptyMessage.style.display = "block";
            populatedView.style.display = "none";
            return; // Stop running further code
        }

        // STATE B: Handle Populated Cart rendering (Assignment Test Cases 3.4 & 3.5)
        emptyMessage.style.display = "none";
        populatedView.style.display = "flex";

        // Clear any old HTML before printing current state entries
        cartItemsContainer.innerHTML = "";
        let calculatedSubtotal = 0;

        cartData.forEach((item, index) => {
            // Calculate accumulating pricing structures
            const itemTotalCost = item.price * item.quantity;
            calculatedSubtotal += itemTotalCost;

            // Generate clean entry cards using Template Literals
            const itemRowHTML = `
                <div class="cart-item" data-index="${index}">
                    <img src="${item.imgSrc}" alt="${item.name}">
                    <div class="item-details">
                        <h4>${item.name}</h4>
                        <p class="item-price">$${item.price.toFixed(2)}</p>
                    </div>
                    <div class="item-quantity-controls">
                        <input type="number" class="qty-change-input" value="${item.quantity}" min="1">
                        <button class="remove-item-btn">Remove</button>
                    </div>
                </div>
            `;
            cartItemsContainer.innerHTML += itemRowHTML;
        });

        // Push calculated balance outputs directly to DOM view sheets
        document.getElementById('cart-subtotal').innerText = `$${calculatedSubtotal.toFixed(2)}`;
        document.getElementById('cart-total').innerText = `$${calculatedSubtotal.toFixed(2)}`;
    }

    // Capture user alterations inside quantity selectors or remove click elements
    cartItemsContainer.addEventListener('input', function(event) {
        if (event.target.classList.contains('qty-change-input')) {
            let cartData = JSON.parse(localStorage.getItem('camping_cart')) || [];
            const targetRow = event.target.closest('.cart-item');
            const targetIndex = targetRow.getAttribute('data-index');
            const updatedValue = parseInt(event.target.value);

            // Verify the user entered a real number larger than 0 (Test Case 3.4)
            if (updatedValue >= 1) {
                cartData[targetIndex].quantity = updatedValue;
                localStorage.setItem('camping_cart', JSON.stringify(cartData));
                renderCartPage(); // Redraw prices immediately
                updateNavbarBadge(); // Update top icon number badge logs
            }
        }
    });

    // Handle Item Deletion Events (Assignment Test Case 3.5)
    cartItemsContainer.addEventListener('click', function(event) {
        if (event.target.classList.contains('remove-item-btn')) {
            let cartData = JSON.parse(localStorage.getItem('camping_cart')) || [];
            const targetRow = event.target.closest('.cart-item');
            const targetIndex = targetRow.getAttribute('data-index');

            // Splice the array index completely out of the dataset logs
            cartData.splice(targetIndex, 1);
            
            // Push changes back to data records and refresh screens
            localStorage.setItem('camping_cart', JSON.stringify(cartData));
            renderCartPage();
            updateNavbarBadge();
        }
    });

    // Run the main compiler render execution script immediately on page open
    renderCartPage();
}

// Add simple alert listener feedback triggers to Checkout Button paths
const checkoutButton = document.getElementById('checkout-btn');
if (checkoutButton) {
    checkoutButton.addEventListener('click', () => {
        alert("Thank you for choosing Camping Land! Proceeding to payment clearance routing simulation...");
        localStorage.removeItem('camping_cart'); // Flush memory datasets on completed orders
        window.location.href = "index.html"; // Route back to central home pages
    });
}
// --- LIVE PRODUCT SEARCH FILTER ENGINE (Assignment Test Case 1.9) ---

const searchInput = document.getElementById('global-search');

if (searchInput) {
    
    searchInput.addEventListener('input', function(event) {
        const queryText = event.target.value.toLowerCase().trim();
        const allProductCards = document.querySelectorAll('.product-card');

        allProductCards.forEach(card => {
            
            const productTitle = card.querySelector('h3').innerText.toLowerCase();
            const dataNameTag = card.getAttribute('data-name') || "";

           
            if (productTitle.includes(queryText) || dataNameTag.toLowerCase().includes(queryText)) {
                card.style.display = ""; 
            } else {
                card.style.display = "none"; 
            }
        });
    });
}
// --- MOBILE HAMBURGER MENU DROPDOWN MECHANICS (Test Case 4.1) ---

const menuBtn = document.getElementById('mobile-menu-btn');
const navMenu = document.getElementById('nav-menu-list');

if (menuBtn && navMenu) {
    menuBtn.addEventListener('click', () => {
        // Toggle our responsive utility layout styling class on or off
        navMenu.classList.toggle('mobile-open');
        
        // Dynamically change the icon layout graphics between bars (≡) and close (X)
        const icon = menuBtn.querySelector('i');
        if (navMenu.classList.contains('mobile-open')) {
            icon.className = "fa-solid fa-xmark";
        } else {
            icon.className = "fa-solid fa-bars";
        }
    });

    // Close the menu automatically if the user clicks a navigation link
    navMenu.addEventListener('click', (e) => {
        if (e.target.tagName === 'A') {
            navMenu.classList.remove('mobile-open');
            menuBtn.querySelector('i').className = "fa-solid fa-bars";
        }
    });
}