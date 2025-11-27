// ===== VARIABLES GLOBALES =====
let isScrolled = false;
const WHATSAPP_NUMBER = '524775800182'; // Número oficial de WhatsApp en formato internacional
const cartItems = new Map();

// ===== FUNCIONES DE UTILIDAD =====
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// ===== NAVEGACIÓN =====
function initNavigation() {
    const navbar = document.getElementById('mainNav');
    const navLinks = document.querySelectorAll('.nav-link');
    
    if (!navbar) return;
    
    // Cambiar estilo de navbar al hacer scroll
    window.addEventListener('scroll', debounce(() => {
        if (window.scrollY > 100) {
            navbar.classList.add('scrolled');
            isScrolled = true;
        } else {
            navbar.classList.remove('scrolled');
            isScrolled = false;
        }
    }, 10));
    
    // Navegación suave
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = link.getAttribute('href');
            const targetSection = document.querySelector(targetId);
            
            if (targetSection) {
                const offsetTop = targetSection.offsetTop - 80;
                window.scrollTo({
                    top: offsetTop,
                    behavior: 'smooth'
                });
            }
        });
    });
}

// ===== SCROLL TO SECTION =====
function scrollToSection(sectionId) {
    const section = document.querySelector(`#${sectionId}`);
    if (section) {
        const offsetTop = section.offsetTop - 80;
        window.scrollTo({
            top: offsetTop,
            behavior: 'smooth'
        });
    }
}

// ===== ANIMACIONES DE SCROLL =====
function initScrollAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, observerOptions);
    
    // Observar elementos para animaciones
    const animatedElements = document.querySelectorAll('.item-card, .section-title, .section-subtitle');
    animatedElements.forEach(el => {
        el.classList.add('fade-in');
        observer.observe(el);
    });
}

// ===== SEARCH FUNCTIONALITY =====
function initSearch() {
    const searchToggle = document.getElementById('searchToggle');
    const searchBarContainer = document.getElementById('searchBarContainer');
    const searchInput = document.getElementById('searchInput');
    
    if (!searchToggle || !searchBarContainer || !searchInput) return;
    
    // Toggle search bar
    searchToggle.addEventListener('click', function() {
        searchBarContainer.classList.toggle('active');
        if (searchBarContainer.classList.contains('active')) {
            setTimeout(() => searchInput.focus(), 100);
        } else {
            searchInput.value = '';
            filterMenu('');
        }
    });
    
    // Search functionality
    searchInput.addEventListener('input', function(e) {
        filterMenu(e.target.value.trim());
    });
    
    // Close search on escape key
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && searchBarContainer.classList.contains('active')) {
            searchBarContainer.classList.remove('active');
            searchInput.value = '';
            filterMenu('');
        }
    });
    
    // Close search when clicking outside
    document.addEventListener('click', function(e) {
        if (searchBarContainer.classList.contains('active')) {
            if (!searchBarContainer.contains(e.target) && !searchToggle.contains(e.target)) {
                searchBarContainer.classList.remove('active');
                searchInput.value = '';
                filterMenu('');
            }
        }
    });
}

function filterMenu(searchTerm) {
    const sections = document.querySelectorAll('.menu-section');
    const searchLower = searchTerm.toLowerCase();
    let hasResults = false;
    
    sections.forEach(section => {
        const items = section.querySelectorAll('.item-card');
        let sectionHasResults = false;
        
        items.forEach(item => {
            const itemName = item.querySelector('.item-name')?.textContent.toLowerCase() || '';
            const itemDescription = item.querySelector('.item-description')?.textContent.toLowerCase() || '';
            
            const matches = searchTerm === '' || 
                itemName.includes(searchLower) || 
                itemDescription.includes(searchLower);
            
            if (matches) {
                item.style.display = '';
                sectionHasResults = true;
                hasResults = true;
            } else {
                item.style.display = 'none';
            }
        });
        
        // Show/hide section based on results
        if (searchTerm === '') {
            section.classList.remove('hidden');
            section.style.display = '';
        } else {
            if (sectionHasResults) {
                section.classList.remove('hidden');
                section.style.display = '';
            } else {
                section.classList.add('hidden');
                section.style.display = 'none';
            }
        }
    });
    
    // Show message if no results
    const mainContent = document.querySelector('.main-content');
    let noResultsMsg = document.getElementById('noResultsMessage');
    
    if (!hasResults && searchTerm !== '') {
        if (!noResultsMsg) {
            noResultsMsg = document.createElement('div');
            noResultsMsg.id = 'noResultsMessage';
            noResultsMsg.className = 'text-center py-5';
            noResultsMsg.style.color = 'var(--text-light)';
            noResultsMsg.innerHTML = '<p>No se encontraron resultados para "' + searchTerm + '"</p>';
            mainContent.appendChild(noResultsMsg);
        }
    } else {
        if (noResultsMsg) {
            noResultsMsg.remove();
        }
    }
}

// ===== CATEGORY PILLS SCROLL =====
function initCategoryPills() {
    const categoryPills = document.querySelectorAll('.cat-pill');
    
    categoryPills.forEach(pill => {
        pill.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            const targetElement = document.querySelector(targetId);
            
            if (targetElement) {
                const offset = 180; // Offset for sticky navbar and categories
                const elementPosition = targetElement.getBoundingClientRect().top + window.pageYOffset;
                const offsetPosition = elementPosition - offset;
                
                window.scrollTo({
                    top: offsetPosition,
                    behavior: 'smooth'
                });
                
                // Update active pill
                categoryPills.forEach(p => p.classList.remove('active'));
                this.classList.add('active');
            }
        });
    });
    
    // Scrollspy for active category
    let scrollTimeout;
    window.addEventListener('scroll', function() {
        clearTimeout(scrollTimeout);
        scrollTimeout = setTimeout(updateActiveCategory, 100);
    });
    
    function updateActiveCategory() {
        const sections = document.querySelectorAll('.menu-section');
        const scrollPosition = window.scrollY + 200; // Offset for sticky elements
        
        let currentSection = null;
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.offsetHeight;
            
            if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
                currentSection = section;
            }
        });
        
        if (currentSection) {
            const sectionId = currentSection.getAttribute('id');
            categoryPills.forEach(pill => {
                pill.classList.remove('active');
                if (pill.getAttribute('href') === `#${sectionId}`) {
                    pill.classList.add('active');
                }
            });
        }
    }
}


// ===== TOASTS =====
function showToast(message, type = 'success') {
    // Crear contenedor si no existe
    let toastContainer = document.getElementById('toastContainer');
    if (!toastContainer) {
        toastContainer = document.createElement('div');
        toastContainer.id = 'toastContainer';
        toastContainer.className = 'toast-container position-fixed bottom-0 end-0 p-3';
        document.body.appendChild(toastContainer);
    }
    
    const toastId = 'toast-' + Date.now();
    const icon = type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle';
    
    const toastHTML = `
        <div id="${toastId}" class="toast custom-toast" role="alert" aria-live="assertive" aria-atomic="true">
            <div class="toast-header">
                <i class="fas ${icon} me-2"></i>
                <strong class="me-auto">Lonchería Chano</strong>
                <button type="button" class="btn-close" data-bs-dismiss="toast" aria-label="Cerrar"></button>
            </div>
            <div class="toast-body">
                ${message}
            </div>
        </div>
    `;
    
    toastContainer.insertAdjacentHTML('beforeend', toastHTML);
    
    const toastElement = document.getElementById(toastId);
    const toast = new bootstrap.Toast(toastElement, {
        autohide: true,
        delay: 3000
    });
    
    toast.show();
    
    // Remover elemento después de que se oculte
    toastElement.addEventListener('hidden.bs.toast', () => {
        toastElement.remove();
    });
}

// ===== EFECTOS INTERACTIVOS =====
function initInteractiveEffects() {
    // Efecto parallax suave en hero section
    window.addEventListener('scroll', debounce(() => {
        const scrolled = window.pageYOffset;
        const heroSection = document.querySelector('.hero-section');
        
        if (heroSection && scrolled < window.innerHeight) {
            heroSection.style.transform = `translateY(${scrolled * 0.3}px)`;
        }
    }, 10));
}

// ===== PEDIDOS POR WHATSAPP =====
function initOrderButtons() {
    const orderButtons = document.querySelectorAll('.item-card .item-plus');

    orderButtons.forEach(button => {
        button.setAttribute('aria-label', 'Agregar al pedido');
        button.addEventListener('click', (event) => {
            event.preventDefault();

            const card = button.closest('.item-card');
            if (!card) return;

            const sectionTitle = card.closest('.menu-section')?.querySelector('h2')?.textContent.trim();
            const itemName = card.querySelector('.item-name')?.textContent.trim() || 'Platillo';
            const itemPriceLabel = card.querySelector('.item-price')?.textContent.trim();
            const itemDescription = card.querySelector('.item-description')?.textContent.trim();
            const itemPriceValue = parsePrice(itemPriceLabel);

            addItemToCart({
                name: itemName,
                section: sectionTitle,
                priceLabel: itemPriceLabel,
                priceValue: itemPriceValue,
                description: itemDescription
            });
        });
    });

    initCartButton();
}

function parsePrice(priceLabel) {
    if (!priceLabel) return 0;
    const numeric = parseFloat(priceLabel.replace(/[^0-9.,]/g, '').replace(',', '.'));
    return Number.isNaN(numeric) ? 0 : numeric;
}

function addItemToCart({ name, section, priceLabel, priceValue, description }) {
    const key = name.toLowerCase();
    const entry = cartItems.get(key) || {
        name,
        section,
        priceLabel,
        priceValue,
        description,
        quantity: 0
    };

    entry.quantity += 1;
    cartItems.set(key, entry);

    showToast(`${name} agregado al pedido`, 'success');
    updateCartUI();
}

function updateCartUI() {
    const cartButton = document.getElementById('cartButton');
    const cartCount = document.getElementById('cartCount');
    if (!cartButton || !cartCount) return;

    let totalItems = 0;
    cartItems.forEach(item => {
        totalItems += item.quantity;
    });

    if (totalItems > 0) {
        cartButton.classList.remove('d-none');
        cartCount.textContent = totalItems;
    } else {
        cartButton.classList.add('d-none');
        cartCount.textContent = '0';
    }
}

function initCartButton() {
    const cartButton = document.getElementById('cartButton');
    if (!cartButton) return;

    cartButton.addEventListener('click', () => {
        if (cartItems.size === 0) {
            showToast('Tu pedido está vacío', 'error');
            return;
        }
        sendCartToWhatsApp();
    });
}

function sendCartToWhatsApp() {
    if (!WHATSAPP_NUMBER || cartItems.size === 0) return;

    const lines = ['Hola, me gustaría realizar el siguiente pedido:'];
    let total = 0;

    cartItems.forEach(item => {
        const parts = [`- ${item.quantity} x ${item.name}`];
        if (item.priceValue > 0 && item.priceLabel) parts[0] += ` (${item.priceLabel})`;
        if (item.section) parts[0] += ` [${item.section}]`;
        lines.push(parts.join(''));
        if (item.description) lines.push(`  · ${item.description}`);
        total += item.priceValue * item.quantity;
    });

    if (total > 0) {
        lines.push('', `Total estimado: $${total.toFixed(2)}`);
    }

    lines.push('', 'Gracias.');

    const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;
    window.open(whatsappUrl, '_blank', 'noopener');
    showToast('Abriendo WhatsApp con tu pedido', 'success');

    cartItems.clear();
    updateCartUI();
}

// ===== VALIDACIÓN DE FORMULARIO =====
function initFormValidation() {
    const contactForm = document.getElementById('contactForm');
    
    if (!contactForm) return;
    
    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        if (validateForm()) {
            submitForm();
        }
    });
    
    // Validación en tiempo real
    const inputs = contactForm.querySelectorAll('input, textarea');
    inputs.forEach(input => {
        input.addEventListener('blur', () => {
            validateField(input);
        });
        
        input.addEventListener('input', () => {
            clearFieldError(input);
        });
    });
}

function validateForm() {
    const form = document.getElementById('contactForm');
    if (!form) return false;
    
    const inputs = form.querySelectorAll('input[required], textarea[required]');
    let isValid = true;
    
    inputs.forEach(input => {
        if (!validateField(input)) {
            isValid = false;
        }
    });
    
    return isValid;
}

function validateField(field) {
    const value = field.value.trim();
    let isValid = true;
    let errorMessage = '';
    
    // Limpiar errores previos
    clearFieldError(field);
    
    // Validaciones específicas
    switch (field.type) {
        case 'email':
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(value)) {
                isValid = false;
                errorMessage = 'Por favor ingresa un email válido';
            }
            break;
            
        case 'tel':
            const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
            if (value && !phoneRegex.test(value.replace(/\s/g, ''))) {
                isValid = false;
                errorMessage = 'Por favor ingresa un teléfono válido';
            }
            break;
            
        default:
            if (field.hasAttribute('required') && !value) {
                isValid = false;
                errorMessage = 'Este campo es obligatorio';
            }
    }
    
    if (!isValid) {
        showFieldError(field, errorMessage);
    }
    
    return isValid;
}

function showFieldError(field, message) {
    field.classList.add('is-invalid');
    
    const errorDiv = document.createElement('div');
    errorDiv.className = 'invalid-feedback';
    errorDiv.textContent = message;
    
    field.parentNode.appendChild(errorDiv);
}

function clearFieldError(field) {
    field.classList.remove('is-invalid');
    
    const errorDiv = field.parentNode.querySelector('.invalid-feedback');
    if (errorDiv) {
        errorDiv.remove();
    }
}

function submitForm() {
    const form = document.getElementById('contactForm');
    if (!form) return;
    
    const formData = new FormData(form);
    
    // Simular envío del formulario
    const submitButton = form.querySelector('button[type="submit"]');
    const originalText = submitButton.innerHTML;
    
    submitButton.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Enviando...';
    submitButton.disabled = true;
    
    // Simular delay de envío
    setTimeout(() => {
        showToast('¡Mensaje enviado exitosamente! Te contactaremos pronto.', 'success');
        form.reset();
        submitButton.innerHTML = originalText;
        submitButton.disabled = false;
    }, 2000);
}

// ===== INICIALIZACIÓN =====
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 Lonchería Chano - Sitio web cargado exitosamente');
    
    // Inicializar todas las funcionalidades
    initNavigation();
    initSearch();
    initCategoryPills();
    initScrollAnimations();
    initInteractiveEffects();
    initFormValidation();
    initOrderButtons();
});

// ===== EVENT LISTENERS GLOBALES =====
window.addEventListener('resize', debounce(() => {
    // Recalcular posiciones si es necesario
    initScrollAnimations();
}, 250));

// ===== EXPORTAR FUNCIONES PARA USO GLOBAL =====
window.LoncheriaChano = {
    scrollToSection,
    showToast
};
