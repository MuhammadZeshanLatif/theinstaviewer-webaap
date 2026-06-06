// ===== MAIN JAVASCRIPT FILE =====

// ===== LINK PROTECTION FROM HIJACKING =====
// Protect all links from being hijacked by malicious scripts
(function() {
    // Store original hrefs on page load
    function protectLinks() {
        document.querySelectorAll('a[href]').forEach(link => {
            const href = link.getAttribute('href');
            if (href && !href.startsWith('#') && !href.startsWith('javascript:') && !href.includes('sportshard.com')) {
                // Store original href if not already stored
                if (!link.getAttribute('data-original-href')) {
                    link.setAttribute('data-original-href', href);
                }
            }
        });
    }
    
    // Protect links from being hijacked
    document.addEventListener('click', function(e) {
        const link = e.target.closest('a');
        if (link && link.href) {
            const href = link.getAttribute('href');
            const originalHref = link.getAttribute('data-original-href');
            
            // Skip protection for links inside latest articles carousel or blog cards
            const isLatestArticleLink = link.closest('#latest-article') || link.closest('.blog-card') || link.closest('.trending-swiper');
            if (isLatestArticleLink) {
                // Allow these links to work normally, just check for sportshard.com
                if (href && (href.includes('sportshard.com') || link.href.includes('sportshard.com'))) {
                    e.preventDefault();
                    e.stopPropagation();
                    return false;
                }
                // Allow normal navigation for blog/article links
                return true;
            }
            
            // Check if link is being redirected to sportshard.com
            if (href && (href.includes('sportshard.com') || link.href.includes('sportshard.com'))) {
                e.preventDefault();
                e.stopPropagation();
                e.stopImmediatePropagation();
                
                // Restore original href if available
                if (originalHref && !originalHref.includes('sportshard.com')) {
                    window.location.href = originalHref;
                } else {
                    // Try to get href from data attribute
                    const dataHref = link.getAttribute('data-href');
                    if (dataHref && !dataHref.includes('sportshard.com')) {
                        window.location.href = dataHref;
                    }
                }
                return false;
            }
            
            // Store original href if not stored
            if (href && !href.startsWith('#') && !href.startsWith('javascript:') && !originalHref) {
                link.setAttribute('data-original-href', href);
            }
        }
    }, true); // Use capture phase to intercept early
    
    // Initialize link protection
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', protectLinks);
    } else {
        protectLinks();
    }
    
    // Re-protect links after dynamic content loads
    const observer = new MutationObserver(function(mutations) {
        protectLinks();
    });
    
    observer.observe(document.body, {
        childList: true,
        subtree: true
    });
})();

// Initialize when DOM is loaded
function bootDomFeatures() {
    // Video play/pause functionality
    const video = document.getElementById("instaVideo");
    const playBtn = document.querySelector(".use-intagram-content .play-btn");
    if (video && playBtn && !playBtn.dataset.bound) {
        playBtn.dataset.bound = "true";
        const icon = playBtn.querySelector("i");
        playBtn.addEventListener("click", function () {
            if (video.paused) {
                video.play();
                icon.classList.remove("fa-play");
                icon.classList.add("fa-pause");
            } else {
                video.pause();
                icon.classList.remove("fa-pause");
                icon.classList.add("fa-play");
            }
        });

        video.addEventListener("ended", function () {
            icon.classList.remove("fa-pause");
            icon.classList.add("fa-play");
        });
    }

    initHeroMobileCarousel();
    initMobileShowcase();
    initCelebrityChips();
    initMobileActionButtons();
    initHeroActionButtons();
}

window.bootDomFeatures = bootDomFeatures;

document.addEventListener('DOMContentLoaded', function () {
    if (document.getElementById('usernameInput') || document.getElementById('themeToggle')) {
        bootLegacyApp();
    }
});

function bootLegacyApp() {
    initializeApp();
    bootDomFeatures();
}

window.bootLegacyApp = bootLegacyApp;

// ===== APP INITIALIZATION =====
function initializeApp() {
    if (window.__tivAppInitialized) {
        startDateTimeClock();
        return;
    }
    window.__tivAppInitialized = true;

    initializeTheme();
    initializeAnimations();
    initializeSwiper();
    initializeEventListeners();
    initializeTooltips();
    initializeLazyLoading();
    // Simple in-memory cache per username
    window.__cache = { stories: new Map(), posts: new Map(), reels: new Map(), highlights: new Map() };
    ensureTabs();
    window.__locale = detectLocale();
    localizeStaticImageAlts();
    startDateTimeClock();

    console.log('TheInstaViewer app initialized successfully');
}

window.initializeApp = initializeApp;

// ===== THEME MANAGEMENT =====
function initializeTheme() {
    const themeToggle = document.getElementById('themeToggle');
    const currentTheme = localStorage.getItem('theme') || 'light';

    // Set initial theme
    document.documentElement.setAttribute('data-theme', currentTheme);
    updateThemeIcon(currentTheme);

    // Theme toggle event listener
    if (themeToggle) {
        themeToggle.addEventListener('click', toggleTheme);
    }
}

function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';

    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    updateThemeIcon(newTheme);

    // Animate theme transition
    document.body.style.transition = 'background-color 0.3s ease, color 0.3s ease';
    setTimeout(() => {
        document.body.style.transition = '';
    }, 300);
}

function updateThemeIcon(theme) {
    const themeToggle = document.getElementById('themeToggle');
    if (themeToggle) {
        const icon = themeToggle.querySelector('i');
        if (icon) {
            icon.className = theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
        }
    }
}

// ===== ANIMATIONS =====
function initializeAnimations() {

    // Add scroll animations for elements without AOS
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate-fade-in-up');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    // Observe elements for animation
    document.querySelectorAll('.feature-card, .step-card, .value-card').forEach(el => {
        observer.observe(el);
    });
}

// Skeleton shimmer animation (CSS-in-JS)
(() => {
    const styleId = 'skeleton-shimmer-style';
    if (!document.getElementById(styleId)) {
        const styleTag = document.createElement('style');
        styleTag.id = styleId;
        styleTag.textContent = `@keyframes skeleton-shimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }`;
        document.head.appendChild(styleTag);
    }
})();

// ===== RATING WIDGET =====
function ensureRatingWidget() {
    const container = document.getElementById('resultsSection');
    if (!container) return;
    let existing = document.getElementById('ratingWidget');
    if (existing) return;
    const messages = getRatingMessages();
    const wrapper = document.createElement('div');
    wrapper.id = 'ratingWidget';
    wrapper.className = 'my-3';
    wrapper.innerHTML = `
        <div class="card p-3" style="border-radius:12px;">
            <div class="d-flex align-items-center justify-content-between flex-wrap gap-2">
                <div class="fw-semibold">${messages.title}</div>
                <div class="rating-stars" aria-label="${messages.aria}">
                    ${[1, 2, 3, 4, 5].map(n => `<button type="button" class="btn btn-link p-0 mx-1 rating-star" data-value="${n}" aria-label="${messages.star} ${n}"><i class="far fa-star fa-lg"></i></button>`).join('')}
                </div>
            </div>
            <div class="small text-muted mt-2">${messages.subtitle}</div>
        </div>
    `;
    container.parentElement?.insertBefore(wrapper, container.nextSibling);
    wrapper.style.display = 'none';

    wrapper.querySelectorAll('.rating-star').forEach(btn => {
        btn.addEventListener('click', () => {
            const value = parseInt(btn.getAttribute('data-value')) || 0;
            setRating(value);
        });
    });
}

function setRating(value) {
    const stars = document.querySelectorAll('#ratingWidget .rating-star i');
    stars.forEach((icon, idx) => {
        icon.classList.toggle('fas', idx < value);
        icon.classList.toggle('far', idx >= value);
    });
    try {
        const key = 'tiv_user_rating';
        localStorage.setItem(key, String(value));
    } catch (_) { }
}

function tryTriggerRatingPrompt() {
    // ensureRatingWidget();
    const widget = document.getElementById('ratingWidget');
    if (widget) {
        widget.style.display = 'block';
        widget.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
}

function getRatingMessages() {
    const locale = window.__locale || 'en';
    const dict = {
        en: { title: 'How was your viewing experience?', subtitle: 'Tap a star to rate', aria: 'Rate your experience', star: 'Star' },
        es: { title: '¿Cómo fue tu experiencia?', subtitle: 'Toca una estrella para calificar', aria: 'Califica tu experiencia', star: 'Estrella' },
        fr: { title: 'Comment était votre expérience ?', subtitle: 'Touchez une étoile pour noter', aria: 'Notez votre expérience', star: 'Étoile' },
        de: { title: 'Wie war Ihre Erfahrung?', subtitle: 'Tippen Sie auf einen Stern, um zu bewerten', aria: 'Bewerten Sie Ihre Erfahrung', star: 'Stern' },
        it: { title: 'Com’è stata la tua esperienza?', subtitle: 'Tocca una stella per votare', aria: 'Valuta la tua esperienza', star: 'Stella' },
        tr: { title: 'Deneyiminiz nasıldı?', subtitle: 'Puanlamak için bir yıldıza dokunun', aria: 'Deneyiminizi puanlayın', star: 'Yıldız' },
        vi: { title: 'Trải nghiệm của bạn thế nào?', subtitle: 'Chạm vào sao để đánh giá', aria: 'Đánh giá trải nghiệm của bạn', star: 'Sao' },
        ar: { title: 'كيف كانت تجربتك؟', subtitle: 'اضغط على نجمة للتقييم', aria: 'قيّم تجربتك', star: 'نجمة' },
    };
    return dict[locale] || dict.en;
}

// ===== SWIPER INITIALIZATION =====
function initializeSwiper() {
    if (typeof Swiper !== 'undefined') {
        const trendingSwiper = new Swiper('.trending-swiper', {
            slidesPerView: 1,
            spaceBetween: 20,
            loop: true,
            autoplay: {
                delay: 3000,
                disableOnInteraction: false,
            },
            pagination: {
                el: '.swiper-pagination',
                clickable: true,
            },
            breakpoints: {
                576: {
                    slidesPerView: 2,
                },
                768: {
                    slidesPerView: 3,
                },
                992: {
                    slidesPerView: 4,
                }
            }
        });
    }
}

// ===== EVENT LISTENERS =====
function initializeEventListeners() {
    // Search form submission
    const searchBtn = document.getElementById('searchBtn');
    const usernameInput = document.getElementById('usernameInput');

    if (searchBtn && usernameInput) {
        searchBtn.addEventListener('click', handleSearch);
        usernameInput.addEventListener('keypress', function (e) {
            if (e.key === 'Enter') {
                handleSearch();
            }
        });
    }

    // Smooth scrolling for anchor links (skip dropdown toggles and bare # links)
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        const href = anchor.getAttribute('href');
        if (!href || href === '#' || anchor.hasAttribute('data-bs-toggle')) {
            return;
        }
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

    // Newsletter subscription
    const newsletterForms = document.querySelectorAll('form');
    newsletterForms.forEach(form => {
        const emailInput = form.querySelector('input[type="email"]');
        const submitBtn = form.querySelector('button[type="button"]');

        if (emailInput && submitBtn && submitBtn.textContent.includes('Subscribe')) {
            submitBtn.addEventListener('click', handleNewsletterSubscription);
        }
    });

    // Back to top functionality
    const backToTopBtn = createBackToTopButton();
    window.addEventListener('scroll', () => {
        if (window.pageYOffset > 300) {
            backToTopBtn.style.display = 'block';
        } else {
            backToTopBtn.style.display = 'none';
        }
    });

    // Navbar scroll effect
    window.addEventListener('scroll', handleNavbarScroll);

    // Handle window resize
    window.addEventListener('resize', debounce(handleWindowResize, 250));

    // Tabs: Stories vs Posts
    const storiesTab = document.getElementById('storiesTab');
    const postsTab = document.getElementById('postsTab');
    const storiesGrid = document.getElementById('storiesGrid');
    const reelsGrid = document.getElementById('reelsGrid');

    if (storiesTab && postsTab && storiesGrid && reelsGrid) {
        storiesTab.addEventListener('click', () => setActiveTab('stories'));
        postsTab.addEventListener('click', () => setActiveTab('posts'));
    }
}

// ===== TAB TOGGLING =====
function ensureTabs() {
    const storiesSection = document.querySelector('.stories-section');
    const storiesGrid = document.getElementById('storiesGrid');
    if (!storiesSection || !storiesGrid) return;

    const existingStoriesTab = document.getElementById('storiesTab');
    const existingPostsTab = document.getElementById('postsTab');
    if (existingStoriesTab && existingPostsTab) return; // already present

    const heading = storiesSection.querySelector('h3');
    if (heading) heading.remove();

    const tabsWrapper = document.createElement('div');
    tabsWrapper.className = 'd-flex align-items-center mb-3 gap-2';
    tabsWrapper.innerHTML = `
        <button type="button" id="storiesTab" class="btn btn-outline-primary active">
            <i class="fas fa-circle-play me-2"></i>Stories
        </button>
        <button type="button" id="postsTab" class="btn btn-outline-primary">
            <i class="fas fa-images me-2"></i>Posts
        </button>
    `;
    storiesSection.insertBefore(tabsWrapper, storiesGrid);

    const storiesTab = tabsWrapper.querySelector('#storiesTab');
    const postsTab = tabsWrapper.querySelector('#postsTab');
    const reelsGrid = document.getElementById('reelsGrid');
    if (storiesTab && postsTab && reelsGrid) {
        storiesTab.addEventListener('click', () => setActiveTab('stories'));
        postsTab.addEventListener('click', () => setActiveTab('posts'));
    }
}

async function setActiveTab(tab) {
    window.__activeTab = tab;

    const storiesTab = document.getElementById('storiesTab');
    const postsTab = document.getElementById('postsTab');
    const storiesGrid = document.getElementById('storiesGrid');
    const reelsGrid = document.getElementById('reelsGrid');

    if (!storiesTab || !postsTab || !storiesGrid || !reelsGrid) return;

    // --- UI updates ---
    storiesTab.classList.toggle('active', tab === 'stories');
    postsTab.classList.toggle('active', tab === 'posts');
    storiesGrid.style.display = tab === 'stories' ? 'grid' : 'none';
    reelsGrid.style.display = tab === 'posts' ? 'grid' : 'none';

    const username = document.getElementById('usernameInput')?.value?.trim();
    if (!username) return;

    const cache = window.__cache;
    if (!cache) return;

    const key = username.toLowerCase();
    const existing =
        tab === 'stories'
            ? cache.stories?.get(key)
            : cache.posts?.get(key);

    // --- Only fetch if not already cached ---
    if (!existing || existing.length === 0) {
        showGridSkeleton(tab);
        try {
            await ensureTabData(tab, username);
        } catch (e) {
            console.warn('Fetch failed for tab:', tab, e);
        }
    }

    // --- Always display whatever we have now ---
    const posts = getActiveTabData(tab, username);
    displayPosts(posts);
}

async function ensureTabData(tab, username) {
    const cache = window.__cache;
    if (!cache) return;

    const key = username.toLowerCase();
    if (tab === 'stories') {
        if (!cache.stories.has(key)) {
            try {
                const data = await fetchStories(username);
                cache.stories.set(key, data?.stories || data?.posts || []);
            } catch (e) {
                cache.stories.set(key, []);
            }
        }
    } else if (tab === 'posts') {
        if (!cache.posts.has(key)) {
            try {
                const data = await fetchPosts(username);
                cache.posts.set(key, data?.posts || []);
            } catch (e) {
                cache.posts.set(key, []);
            }
        }
    }
}

function getActiveTabData(tab, username) {
    const cache = window.__cache;
    const key = username.toLowerCase();
    if (tab === 'stories') return (cache.stories.get(key) || []);
    if (tab === 'posts') return (cache.posts.get(key) || []);
    return [];
}

// ===== SEARCH FUNCTIONALITY =====

function getCleanInstagramUsername(rawUsername) {
    return rawUsername.replace(/^@+/, '').trim();
}

function handleSearch() {
    const usernameInput = document.getElementById("usernameInput");
    const username = usernameInput.value.trim();

    if (!username) {
        showNotification("Please enter a username", "warning");
        return;
    }

    const cleanUsername = getCleanInstagramUsername(username);

    if (!isValidUsername(cleanUsername)) {
        showNotification("Please enter a valid Instagram username", "error");
        return;
    }

    addToRecentSearches(cleanUsername);

    /*
    showLoadingOverlay();
    const resultsSection = document.getElementById('resultsSection');
    if (resultsSection) {
        resultsSection.style.display = 'block';
    }
    scrollToResults();
    showGridSkeleton('stories');

    try {
        const profileData = await fetchProfile(cleanUsername);
        hideLoadingOverlay();
        displayProfile(profileData);

        setActiveTab('stories');
        scrollToResults();

    } catch (error) {
        hideLoadingOverlay();
        showNotification(error.message || "Failed to fetch Instagram data. Please try again.", "error");
        console.error("Search error:", error);
    }
    */
}

function isValidUsername(username) {
    // Instagram username validation
    const usernameRegex = /^[a-zA-Z0-9._]{1,30}$/;
    return usernameRegex.test(username);
}

function scrollToResults() {
    const resultsSection = document.getElementById('resultsSection');
    if (resultsSection) {
        resultsSection.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });
    }
}

// ===== RECENT SEARCHES =====
function addToRecentSearches(username) {
    let recentSearches = JSON.parse(localStorage.getItem('recentSearches') || '[]');

    // Remove if already exists
    recentSearches = recentSearches.filter(search => search !== username);

    // Add to beginning
    recentSearches.unshift(username);

    // Keep only last 5 searches
    recentSearches = recentSearches.slice(0, 5);

    localStorage.setItem('recentSearches', JSON.stringify(recentSearches));
    updateRecentSearchesDisplay();
}

function updateRecentSearchesDisplay() {
    const recentSearchesContainer = document.getElementById('recentSearches');
    if (!recentSearchesContainer) return;

    const recentSearches = JSON.parse(localStorage.getItem('recentSearches') || '[]');

    if (recentSearches.length === 0) {
        recentSearchesContainer.innerHTML = '<p class="text-muted">No recent searches</p>';
        return;
    }

    const searchesHTML = recentSearches.map(username => `
        <div class="recent-search-item">
            <a href="#" onclick="searchUsername('${username}')" class="text-decoration-none">
                <i class="fab fa-instagram me-2"></i>${username}
            </a>
        </div>
    `).join('');

    recentSearchesContainer.innerHTML = searchesHTML;
}

function searchUsername(username) {
    const usernameInput = document.getElementById('usernameInput');
    const cleanUsername = getCleanInstagramUsername(username);

    if (usernameInput) {
        usernameInput.value = cleanUsername;
    }

    if (!cleanUsername || !isValidUsername(cleanUsername)) {
        showNotification("Please enter a valid Instagram username", "error");
        return;
    }

    addToRecentSearches(cleanUsername);
    document.getElementById('searchBtn')?.click();
}

// ===== LOADING OVERLAY =====
function showLoadingOverlay() {
    const overlay = document.getElementById('loadingOverlay');
    if (overlay) {
        overlay.classList.add('show');
        document.body.style.overflow = 'hidden';
    }
}

function hideLoadingOverlay() {
    const overlay = document.getElementById('loadingOverlay');
    if (overlay) {
        overlay.classList.remove('show');
        document.body.style.overflow = '';
    }
}

// ===== NOTIFICATIONS =====
function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `alert alert-${type} notification-toast`;
    notification.innerHTML = `
        <div class="d-flex align-items-center">
            <i class="fas fa-${getNotificationIcon(type)} me-2"></i>
            <span>${message}</span>
            <button type="button" class="btn-close ms-auto" onclick="this.parentElement.parentElement.remove()"></button>
        </div>
    `;

    // Add styles
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        z-index: 9999;
        min-width: 300px;
        animation: slideInRight 0.3s ease-out;
    `;

    document.body.appendChild(notification);

    // Auto remove after 5 seconds
    setTimeout(() => {
        if (notification.parentElement) {
            notification.style.animation = 'slideOutRight 0.3s ease-out';
            setTimeout(() => notification.remove(), 300);
        }
    }, 5000);
}

function getNotificationIcon(type) {
    const icons = {
        'success': 'check-circle',
        'error': 'exclamation-circle',
        'warning': 'exclamation-triangle',
        'info': 'info-circle'
    };
    return icons[type] || 'info-circle';
}

// ===== NEWSLETTER SUBSCRIPTION =====
function handleNewsletterSubscription(event) {
    const form = event.target.closest('form') || event.target.closest('.input-group').parentElement;
    const emailInput = form.querySelector('input[type="email"]');
    const email = emailInput.value.trim();

    if (!email) {
        showNotification('Please enter your email address', 'warning');
        return;
    }

    if (!isValidEmail(email)) {
        showNotification('Please enter a valid email address', 'error');
        return;
    }

    // Simulate subscription
    event.target.disabled = true;
    event.target.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Subscribing...';

    setTimeout(() => {
        showNotification('Successfully subscribed to newsletter!', 'success');
        emailInput.value = '';
        event.target.disabled = false;
        event.target.innerHTML = 'Subscribe';
    }, 1500);
}

function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// ===== NAVBAR SCROLL EFFECT =====
function handleNavbarScroll() {
    const navbar = document.querySelector('.navbar');
    if (navbar) {
        if (window.scrollY > 50) {
            navbar.classList.add('navbar-scrolled');
        } else {
            navbar.classList.remove('navbar-scrolled');
        }
    }
}

// ===== BACK TO TOP BUTTON =====
function createBackToTopButton() {
    const backToTopBtn = document.createElement('button');
    backToTopBtn.innerHTML = '<i class="fas fa-arrow-up"></i>';
    backToTopBtn.className = 'btn btn-primary back-to-top-btn';
    backToTopBtn.style.cssText = `
        position: fixed;
        bottom: 20px;
        left: 20px;
        width: 50px;
        height: 50px;
        border-radius: 50%;
        display: none;
        z-index: 1000;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    `;

    backToTopBtn.addEventListener('click', () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });

    document.body.appendChild(backToTopBtn);
    return backToTopBtn;
}

// ===== TOOLTIPS =====
function initializeTooltips() {
    // Initialize Bootstrap tooltips if available
    if (typeof bootstrap !== 'undefined' && bootstrap.Tooltip) {
        const tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
        tooltipTriggerList.map(function (tooltipTriggerEl) {
            return new bootstrap.Tooltip(tooltipTriggerEl);
        });
    }
}

// ===== LAZY LOADING =====
function initializeLazyLoading() {
    if ('IntersectionObserver' in window) {
        const imageObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    img.src = img.dataset.src;
                    img.classList.remove('lazy');
                    imageObserver.unobserve(img);
                }
            });
        });

        document.querySelectorAll('img[data-src]').forEach(img => {
            imageObserver.observe(img);
        });
    }
}

// ===== WINDOW RESIZE HANDLER =====
function handleWindowResize() {
    // Update Swiper if it exists
    if (window.trendingSwiper) {
        window.trendingSwiper.update();
    }

    // Update AOS if it exists
    if (typeof AOS !== 'undefined') {
        AOS.refresh();
    }
}

// ===== UTILITY FUNCTIONS =====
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

function throttle(func, limit) {
    let inThrottle;
    return function () {
        const args = arguments;
        const context = this;
        if (!inThrottle) {
            func.apply(context, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

// ===== KEYBOARD NAVIGATION =====
document.addEventListener('keydown', function (e) {
    // ESC key to close modals
    if (e.key === 'Escape') {
        const openModal = document.querySelector('.modal.show');
        if (openModal) {
            const modal = bootstrap.Modal.getInstance(openModal);
            if (modal) {
                modal.hide();
            }
        }
    }

    // Enter key on search input
    if (e.key === 'Enter' && e.target.id === 'usernameInput') {
        e.preventDefault();
        handleSearch();
    }
});

// ===== PERFORMANCE MONITORING =====
function logPerformance() {
    if ('performance' in window) {
        window.addEventListener('load', () => {
            setTimeout(() => {
                const perfData = performance.getEntriesByType('navigation')[0];
                console.log('Page Load Time:', perfData.loadEventEnd - perfData.loadEventStart, 'ms');
                console.log('DOM Content Loaded:', perfData.domContentLoadedEventEnd - perfData.domContentLoadedEventStart, 'ms');
            }, 0);
        });
    }
}

// Initialize performance monitoring
logPerformance();

// ===== ERROR HANDLING =====
window.addEventListener('error', function (e) {
    console.error('JavaScript Error:', e.error);
    // You could send this to an error tracking service
});

window.addEventListener('unhandledrejection', function (e) {
    console.error('Unhandled Promise Rejection:', e.reason);
    // You could send this to an error tracking service
});

// ===== EXPORT FOR OTHER MODULES =====
window.TheInstaViewer = {
    showNotification,
    showLoadingOverlay,
    hideLoadingOverlay,
    addToRecentSearches,
    searchUsername,
    isValidUsername,
    isValidEmail
};



function displayProfile(profile) {
    const profileInfo = document.getElementById("profileInfo");
    const resultsSection = document.getElementById("resultsSection");

    if (!profile || !profile.username) {
        profileInfo.innerHTML = "";
        resultsSection.style.display = "none";
        showNotification("Profile not found or private.", "error");
        return;
    }

    resultsSection.style.display = "block";

    profileInfo.innerHTML = `
        <div class="profile-header d-flex align-items-center mb-4">
            <img src="${profile.profilePicUrl}" alt="${profile.username}" class="profile-avatar rounded-circle me-4">
            <div>
                <h2 class="profile-username mb-1">${profile.username}</h2>
                <p class="profile-fullname text-muted">${profile.fullName || ''}</p>
                <div class="profile-stats d-flex mt-2">
                    <span class="me-3"><strong>${formatNumber(profile.postsCount)}</strong> Posts</span>
                    <span class="me-3"><strong>${formatNumber(profile.followersCount)}</strong> Followers</span>
                    <span><strong>${formatNumber(profile.followingCount)}</strong> Following</span>
                </div>
            </div>
        </div>
        <p class="profile-bio mb-4">${profile.biography || 'No biography available.'}</p>
    `;
}

function formatNumber(num) {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num;
}


function displayPosts(posts) {
    const storiesGrid = document.getElementById("storiesGrid");
    const reelsGrid = document.getElementById("reelsGrid");

    storiesGrid.innerHTML = "";
    reelsGrid.innerHTML = "";

    if (!posts || posts.length === 0) {
        const messages = getMessages();
        const msg = window.__activeTab === 'stories' ? messages.noStories : messages.noPosts;
        const target = window.__activeTab === 'stories' ? storiesGrid : reelsGrid;
        target.innerHTML = `
            <div class="alert alert-info" role="alert" style="border-radius:12px; display:flex; align-items:center; gap:10px;">
                <i class="fas fa-info-circle"></i>
                <div>${msg}</div>
            </div>
        `;
        return;
    }

    posts.forEach((post, index) => {
        const media = post.mediaUrls?.[0];
        if (!media) return;

        const mediaType = media.type || 'image';
        const isVideo = mediaType === 'video';

        // Use URL directly - decode once if it's encoded
        let mediaUrl = media.url;
        if (mediaUrl && !mediaUrl.startsWith('http://') && !mediaUrl.startsWith('https://')) {
            try {
                const decoded = decodeURIComponent(mediaUrl);
                if (decoded.startsWith('http://') || decoded.startsWith('https://')) {
                    mediaUrl = decoded;
                }
            } catch {}
        }

        // Better handling of thumbnail URL - check if it exists and is not empty
        let thumbnailUrl = media.thumbnailUrl || null;
        if (!thumbnailUrl || (typeof thumbnailUrl === 'string' && thumbnailUrl.trim() === '')) {
            thumbnailUrl = mediaUrl;
        } else if (thumbnailUrl && !thumbnailUrl.startsWith('http://') && !thumbnailUrl.startsWith('https://')) {
            // If thumbnail URL is encoded, decode it once
            try {
                const decoded = decodeURIComponent(thumbnailUrl);
                if (decoded.startsWith('http://') || decoded.startsWith('https://')) {
                    thumbnailUrl = decoded;
                }
            } catch {}
        }

        // Use API proxy for production to avoid CORS issues
        const getProxiedUrl = (url) => {
            if (!url) return '';
            // If already using proxy, return as is
            if (url.includes('/api/media?url=')) return url;
            
            // If URL is encoded (doesn't start with http:// or https://), try to decode it once
            let finalUrl = url;
            if (!url.startsWith('http://') && !url.startsWith('https://')) {
                try {
                    // Try decoding once in case URL came encoded from API
                    const decoded = decodeURIComponent(url);
                    if (decoded.startsWith('http://') || decoded.startsWith('https://')) {
                        finalUrl = decoded;
                    } else {
                        console.warn('Invalid URL format after decode:', url);
                        return '';
                    }
                } catch {
                    console.warn('Invalid URL format (decode failed):', url);
                    return '';
                }
            }
            
            // Simple encoding for query parameter only
            return `https://api.theinstaviewer.com/api/media?url=${encodeURIComponent(finalUrl)}`;
        };

        // Different strategy for images vs videos:
        // - Images: Try direct URL first (works in local, may work in prod), fallback to proxy
        // - Videos: Use proxy first (already working in prod)
        const proxiedThumbnailUrl = getProxiedUrl(thumbnailUrl);
        const proxiedMediaUrl = getProxiedUrl(mediaUrl);
        
        // For images: start with direct URL, for videos: start with proxy
        let finalThumbnailUrl = isVideo ? proxiedThumbnailUrl : (thumbnailUrl || mediaUrl);

        const postItem = document.createElement("div");
        postItem.className = "post-item";
        const loaderId = `loader_${Date.now()}_${index}`;
        postItem.innerHTML = `
            <div class="media-wrapper" style="position:relative;">
                <div id="${loaderId}" class="media-loader" style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,0.05);">
                    <div class="spinner-border text-primary" role="status" style="width:2rem;height:2rem;"></div>
                </div>
                <img src="${finalThumbnailUrl}" alt="Post thumbnail" loading="lazy" ${isVideo ? 'crossorigin="anonymous" referrerpolicy="no-referrer"' : ''} style="display:block;width:100%;height:auto;opacity:0;transition:opacity .2s ease;">
                <div class="media-type-indicator">
                    <i class="fas fa-${isVideo ? "video" : "image"}"></i>
                </div>
                ${isVideo ? `
                    <div class="video-play-overlay" title="Play Video">
                        <i class="fas fa-play"></i>
                    </div>
                ` : ""}
                <div class="download-icon" title="Download">
                    <i class="fas fa-download"></i>
                </div>
            </div>
        `;

        // Fade-in image after load and remove loader
        const imgEl = postItem.querySelector('img');
        const loaderEl = postItem.querySelector(`#${CSS.escape(loaderId)}`);
        if (imgEl) {
            // Track which URL we're currently trying
            // Different fallback order for images vs videos
            let currentUrlIndex = 0;
            const urlOptions = isVideo 
                ? [
                    proxiedThumbnailUrl,  // Videos: proxy first (working)
                    proxiedMediaUrl,      // Then proxied media
                    thumbnailUrl,         // Then direct thumbnail
                    mediaUrl              // Finally direct media
                  ]
                : [
                    thumbnailUrl || mediaUrl,  // Images: direct first (works in local)
                    proxiedThumbnailUrl,        // Then proxied thumbnail
                    proxiedMediaUrl,            // Then proxied media
                    mediaUrl                    // Finally direct media
                  ];
            
            // If image is already loaded
            if (imgEl.complete && imgEl.naturalWidth > 0) {
                imgEl.style.opacity = '1';
                if (loaderEl) loaderEl.remove();
            } else {
                imgEl.addEventListener('load', () => {
                    imgEl.style.opacity = '1';
                    if (loaderEl) loaderEl.remove();
                });
                
                imgEl.addEventListener('error', () => {
                    currentUrlIndex++;
                    // Try next URL option if available
                    if (currentUrlIndex < urlOptions.length && urlOptions[currentUrlIndex]) {
                        const nextUrl = urlOptions[currentUrlIndex];
                        // If switching to proxy URL, add crossorigin attribute
                        // If switching to direct URL, remove crossorigin
                        if (nextUrl.includes('/api/media?url=')) {
                            imgEl.setAttribute('crossorigin', 'anonymous');
                            imgEl.setAttribute('referrerpolicy', 'no-referrer');
                        } else {
                            imgEl.removeAttribute('crossorigin');
                            imgEl.removeAttribute('referrerpolicy');
                        }
                        imgEl.src = nextUrl;
                    } else {
                        // If all attempts fail, remove loader and show placeholder
                        if (loaderEl) loaderEl.remove();
                        imgEl.style.opacity = '0.3';
                        imgEl.alt = 'Failed to load thumbnail';
                        console.warn('Failed to load thumbnail after all retries. Type:', isVideo ? 'video' : 'image', 'URLs tried:', urlOptions);
                    }
                });
                
                // Also add timeout fallback in case error event doesn't fire (for images only)
                if (!isVideo) {
                    let timeoutId;
                    const clearTimeoutOnLoad = () => {
                        if (timeoutId) clearTimeout(timeoutId);
                    };
                    
                    imgEl.addEventListener('load', clearTimeoutOnLoad, { once: true });
                    
                    timeoutId = setTimeout(() => {
                        // Check if image still hasn't loaded and we haven't tried all options
                        if (imgEl && imgEl.style.opacity === '0' && !imgEl.complete && currentUrlIndex < urlOptions.length - 1) {
                            currentUrlIndex++;
                            const nextUrl = urlOptions[currentUrlIndex];
                            if (nextUrl) {
                                if (nextUrl.includes('/api/media?url=')) {
                                    imgEl.setAttribute('crossorigin', 'anonymous');
                                    imgEl.setAttribute('referrerpolicy', 'no-referrer');
                                } else {
                                    imgEl.removeAttribute('crossorigin');
                                    imgEl.removeAttribute('referrerpolicy');
                                }
                                imgEl.src = nextUrl;
                            }
                        }
                    }, 2000); // 2 second timeout for images
                }
            }
        }

        if (isVideo) {
            const playButton = postItem.querySelector(".video-play-overlay");
            playButton.addEventListener("click", (e) => {
                e.stopPropagation();
                openModal(post);
            });
        }

        postItem.addEventListener("click", (e) => {
            if (!e.target.closest(".download-icon") && !e.target.closest(".video-play-overlay")) {
                openModal(post);
            }
        });

        postItem.querySelector(".download-icon").addEventListener("click", (e) => {
            e.stopPropagation();
            downloadMedia(post);
        });

        if (window.__activeTab === 'stories') {
            storiesGrid.appendChild(postItem);
        } else {
            reelsGrid.appendChild(postItem);
        }
    });
}

function openModal(post) {
    const modal = document.getElementById("mediaModal");
    const mediaContainer = modal.querySelector("#mediaContainer");
    const downloadBtn = modal.querySelector("#downloadBtn");
    const shareBtn = modal.querySelector("#shareBtn");

    // Ensure mediaContainer is properly styled
    mediaContainer.style.display = 'flex';
    mediaContainer.style.alignItems = 'center';
    mediaContainer.style.justifyContent = 'center';
    mediaContainer.style.minHeight = '300px';
    mediaContainer.style.position = 'relative';
    mediaContainer.style.width = '100%';

    const media = post.mediaUrls?.[0];
    if (!media) return;

    const mediaType = media.type || 'image';
    const isVideo = mediaType === 'video';

    // Use URLs directly - decode once if they're encoded
    let mediaUrl = media.url;
    if (mediaUrl && !mediaUrl.startsWith('http://') && !mediaUrl.startsWith('https://')) {
        try {
            const decoded = decodeURIComponent(mediaUrl);
            if (decoded.startsWith('http://') || decoded.startsWith('https://')) {
                mediaUrl = decoded;
            }
        } catch {}
    }
    
    let thumbnailUrl = media.thumbnailUrl || null;
    
    // If thumbnailUrl is not valid, use mediaUrl as fallback
    if (!thumbnailUrl || (typeof thumbnailUrl === 'string' && thumbnailUrl.trim() === '')) {
        thumbnailUrl = mediaUrl;
    } else if (thumbnailUrl && !thumbnailUrl.startsWith('http://') && !thumbnailUrl.startsWith('https://')) {
        // If thumbnail URL is encoded, decode it once
        try {
            const decoded = decodeURIComponent(thumbnailUrl);
            if (decoded.startsWith('http://') || decoded.startsWith('https://')) {
                thumbnailUrl = decoded;
            }
        } catch {}
    }

    // Use API proxy for production to avoid CORS issues
    const getProxiedUrl = (url) => {
        if (!url) return '';
        // If already using proxy, return as is
        if (url.includes('/api/media?url=')) return url;
        
        // If URL is encoded (doesn't start with http:// or https://), try to decode it once
        let finalUrl = url;
        if (!url.startsWith('http://') && !url.startsWith('https://')) {
            try {
                // Try decoding once in case URL came encoded from API
                const decoded = decodeURIComponent(url);
                if (decoded.startsWith('http://') || decoded.startsWith('https://')) {
                    finalUrl = decoded;
                } else {
                    console.warn('Invalid URL format after decode:', url);
                    return '';
                }
            } catch {
                console.warn('Invalid URL format (decode failed):', url);
                return '';
            }
        }
        
        // Simple encoding for query parameter only
        return `https://api.theinstaviewer.com/api/media?url=${encodeURIComponent(finalUrl)}`;
    };

    // Ensure URLs are decoded before creating proxy URLs
    // For videos, we MUST use proxy URLs to avoid CORS issues
    const proxiedMediaUrl = getProxiedUrl(mediaUrl);
    const proxiedThumbnailUrl = thumbnailUrl ? getProxiedUrl(thumbnailUrl) : '';
    
    // For videos on production, ensure we have at least one proxy URL
    if (isVideo && !proxiedMediaUrl && !proxiedThumbnailUrl) {
        console.error('No proxy URL available for video - this will cause CORS issues on production');
    }

    // For videos: ALWAYS use proxy first (required for production CORS)
    // For images: try direct first, then proxy
    const urlOptions = isVideo 
        ? [
            proxiedMediaUrl,      // Proxy first (required for videos)
            proxiedThumbnailUrl,  // Then proxied thumbnail
            // Don't use direct URLs for videos in production - they cause CORS issues
            ...(window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1' 
                ? [mediaUrl, thumbnailUrl]  // Only allow direct URLs on localhost
                : [])
          ]
          .filter(Boolean)
        : [
            mediaUrl,             // Direct first for images
            proxiedMediaUrl,      // Then proxy
            thumbnailUrl,         // Then direct thumbnail
            proxiedThumbnailUrl   // Finally proxied thumbnail
          ]
          .filter(Boolean);

    // Clear container and show loader
    const loaderHtml = `
        <div class="media-loader" style="position:absolute;top:0;left:0;right:0;bottom:0;min-height:400px;display:flex;align-items:center;justify-content:center;background:rgba(255,255,255,0.9);z-index:10;">
            <div class="spinner-border text-primary" role="status" style="width:3rem;height:3rem;"></div>
        </div>
    `;
    mediaContainer.innerHTML = loaderHtml;

    let currentUrlIndex = 0;
    let timeoutId = null;
    let loaderElement = mediaContainer.querySelector('.media-loader');
    
    const removeLoader = () => {
        if (loaderElement && loaderElement.parentNode) {
            loaderElement.remove();
            loaderElement = null;
        }
    };
    
    const tryLoadMedia = () => {
        // Clear any existing timeout
        if (timeoutId) {
            clearTimeout(timeoutId);
            timeoutId = null;
        }

        if (currentUrlIndex >= urlOptions.length) {
            mediaContainer.innerHTML = `
                <div class="alert alert-warning text-center">
                    <i class="fas fa-exclamation-triangle me-2"></i>
                    Failed to load media. Please try again.
                </div>
            `;
            return;
        }

        let currentUrl = urlOptions[currentUrlIndex];
        
        // For videos: If URL is not a proxy URL and we're not on localhost, skip it
        if (isVideo && !currentUrl.includes('/api/media?url=')) {
            const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
            if (!isLocalhost) {
                // Skip direct URLs for videos on production - try next option
                currentUrlIndex++;
                if (currentUrlIndex < urlOptions.length) {
                    tryLoadMedia();
                    return;
                }
            }
        }
        
        // Ensure URL is decoded before using (double-check)
        if (currentUrl && !currentUrl.includes('/api/media?url=')) {
            // If URL looks encoded (starts with https%3A instead of https://)
            if (currentUrl.includes('%3A') || currentUrl.includes('%2F')) {
                try {
                    const decoded = decodeURIComponent(currentUrl);
                    if (decoded.startsWith('http://') || decoded.startsWith('https://')) {
                        currentUrl = decoded;
                        // If we decoded it and it's a video, we should use proxy instead
                        if (isVideo && !currentUrl.includes('/api/media?url=')) {
                            currentUrl = getProxiedUrl(currentUrl);
                        }
                    }
                } catch (e) {
                    console.warn('Failed to decode URL:', currentUrl, e);
                }
            }
        }
        
        if (isVideo) {
            const video = document.createElement('video');
            
            // CRITICAL: Final decode and validation before setting src
            // Use URL directly without decoding
            let finalVideoUrl = currentUrl;
            
            // Ensure URL is absolute (starts with http:// or https://)
            if (!finalVideoUrl || !finalVideoUrl.startsWith('http://') && !finalVideoUrl.startsWith('https://')) {
                console.error('Invalid video URL format (not absolute):', finalVideoUrl);
                // Try next URL option
                currentUrlIndex++;
                if (currentUrlIndex < urlOptions.length) {
                    tryLoadMedia();
                    return;
                } else {
                    // All URLs failed
                    mediaContainer.innerHTML = `
                        <div class="alert alert-warning text-center">
                            <i class="fas fa-exclamation-triangle me-2"></i>
                            Failed to load video. Invalid URL format.
                        </div>
                    `;
                    return;
                }
            }
            
            // Step 3: For videos on production, ALWAYS use proxy (required for CORS)
            const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
            if (!isLocalhost && !finalVideoUrl.includes('/api/media?url=')) {
                // Force proxy URL for videos on production
                finalVideoUrl = getProxiedUrl(finalVideoUrl);
                if (!finalVideoUrl) {
                    console.error('Failed to create proxy URL for video');
                    currentUrlIndex++;
                    if (currentUrlIndex < urlOptions.length) {
                        tryLoadMedia();
                        return;
                    }
                }
            }
            
            // Final validation - URL must be absolute
            if (!finalVideoUrl || (!finalVideoUrl.startsWith('http://') && !finalVideoUrl.startsWith('https://'))) {
                console.error('Video URL is not absolute:', finalVideoUrl);
                currentUrlIndex++;
                if (currentUrlIndex < urlOptions.length) {
                    tryLoadMedia();
                    return;
                }
            }
            
            video.src = finalVideoUrl;
            video.controls = true;
            video.autoplay = true;
            video.loop = true;
            video.className = 'img-fluid';
            video.style.maxWidth = '100%';
            video.style.height = 'auto';
            video.style.display = 'block';
            video.style.margin = '0 auto';
            video.style.maxHeight = '70vh';
            
            if (currentUrl.includes('/api/media?url=')) {
                video.crossOrigin = 'anonymous';
                video.setAttribute('referrerpolicy', 'no-referrer');
            }
            
            const onSuccess = () => {
                removeLoader();
                video.style.display = 'block';
            };
            
            video.addEventListener('loadeddata', onSuccess, { once: true });
            video.addEventListener('canplay', onSuccess, { once: true });
            
            video.addEventListener('error', () => {
                if (video.parentNode) {
                    video.remove();
                }
                currentUrlIndex++;
                tryLoadMedia();
            }, { once: true });
            
            // Keep loader visible, append video behind it (hidden until loaded)
            video.style.display = 'none';
            mediaContainer.appendChild(video);
        } else {
            const img = document.createElement('img');
            // Final decode check before setting src - ensure URL is not encoded
            let finalUrl = currentUrl;
            // Use URL directly without decoding
            img.src = finalUrl;
            img.alt = 'Post';
            img.className = 'img-fluid';
            img.style.maxWidth = '100%';
            img.style.height = 'auto';
            img.style.display = 'block';
            img.style.margin = '0 auto';
            img.style.maxHeight = '70vh';
            img.style.opacity = '0';
            img.style.transition = 'opacity .3s ease';
            
            if (currentUrl.includes('/api/media?url=')) {
                img.crossOrigin = 'anonymous';
                img.setAttribute('referrerpolicy', 'no-referrer');
            }
            
            const onSuccess = () => {
                removeLoader();
                img.style.opacity = '1';
            };
            
            img.addEventListener('load', onSuccess, { once: true });
            
            img.addEventListener('error', () => {
                if (img.parentNode) {
                    img.remove();
                }
                currentUrlIndex++;
                tryLoadMedia();
            }, { once: true });
            
            // Timeout fallback for images
            timeoutId = setTimeout(() => {
                if (img.style.opacity === '0' && currentUrlIndex < urlOptions.length - 1) {
                    if (img.parentNode) {
                        img.remove();
                    }
                    currentUrlIndex++;
                    tryLoadMedia();
                }
            }, 2000);
            
            // Keep loader visible, append image behind it (hidden until loaded)
            mediaContainer.appendChild(img);
        }
    };

    tryLoadMedia();

    downloadBtn.onclick = () => downloadMedia(post);
    shareBtn.onclick = () => shareMediaFromModal(post);

    const bsModal = new bootstrap.Modal(modal);
    bsModal.show();
    // When user closes modal (view finished), show rating prompt
    modal.addEventListener('hidden.bs.modal', () => {
        stopVideo();
        tryTriggerRatingPrompt();
    }, { once: true });
}


function downloadMedia(post) {
    showNotification("Starting download...", "info");
    try {
        const media = post.mediaUrls?.[0];
        if (!media) return;

        const mediaType = media.type || 'image';
        const isVideo = mediaType === 'video';

        // Use URL directly, only encode for query parameter
        const mediaUrl = `https://api.theinstaviewer.com/api/media?url=${encodeURIComponent(media.url)}`;

        const link = document.createElement("a");
        link.href = mediaUrl;
        link.download = `${post.username}_${post.shortcode || Date.now()}.${isVideo ? "mp4" : "jpg"}`;

        link.rel = "noopener noreferrer";

        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        showNotification("Download started!", "success");
    } catch (error) {
        console.error("Download failed:", error);
        showNotification("Download failed. You can try right-clicking the media and saving it.", "error");
    }
}

function stopVideo() {
    const videoElement = document.querySelector('#mediaContainer video');
    if (videoElement) {
        videoElement.pause();  // Pause the video
        videoElement.currentTime = 0;  // Reset to the start of the video
    }
}

// ===== LOCALE & MESSAGES =====
function detectLocale() {
    const path = window.location.pathname.toLowerCase();
    if (path.startsWith('/es/')) return 'es';
    if (path.startsWith('/fr/')) return 'fr';
    if (path.startsWith('/de/')) return 'de';
    if (path.startsWith('/it/')) return 'it';
    if (path.startsWith('/tr/')) return 'tr';
    if (path.startsWith('/vi/')) return 'vi';
    if (path.startsWith('/ar/')) return 'ar';
    return 'en';
}

function getMessages() {
    const locale = window.__locale || 'en';
    const dict = {
        en: { noStories: 'No stories in the last 24 hours.', noPosts: 'No posts available.', linkCopied: 'Link copied to clipboard!', shareOpening: 'Opening share…' },
        es: { noStories: 'No hay historias en las últimas 24 horas.', noPosts: 'No hay publicaciones disponibles.', linkCopied: '¡Enlace copiado!', shareOpening: 'Abriendo para compartir…' },
        fr: { noStories: 'Aucune story au cours des dernières 24 heures.', noPosts: 'Aucune publication disponible.', linkCopied: 'Lien copié !', shareOpening: 'Ouverture du partage…' },
        de: { noStories: 'Keine Stories in den letzten 24 Stunden.', noPosts: 'Keine Beiträge verfügbar.', linkCopied: 'Link in die Zwischenablage kopiert!', shareOpening: 'Teilen wird geöffnet…' },
        it: { noStories: 'Nessuna storia nelle ultime 24 ore.', noPosts: 'Nessun post disponibile.', linkCopied: 'Link copiato negli appunti!', shareOpening: 'Apertura condivisione…' },
        tr: { noStories: 'Son 24 saatte hikaye yok.', noPosts: 'Mevcut gönderi yok.', linkCopied: 'Bağlantı kopyalandı!', shareOpening: 'Paylaşım açılıyor…' },
        vi: { noStories: 'Không có story trong 24 giờ qua.', noPosts: 'Không có bài viết nào.', linkCopied: 'Đã sao chép liên kết!', shareOpening: 'Đang mở chia sẻ…' },
        ar: { noStories: 'لا توجد قصص خلال آخر 24 ساعة.', noPosts: 'لا توجد منشورات متاحة.', linkCopied: 'تم نسخ الرابط!', shareOpening: 'جارٍ فتح المشاركة…' }
    };
    return dict[locale] || dict.en;
}

// ===== LOCALIZE STATIC IMAGE ALTS =====
function localizeStaticImageAlts() {
    const locale = window.__locale || 'en';
    const altDict = {
        'unlimited-access.webp': {
            en: 'Smartphone with social media icons and globe symbolizing unlimited access to Instagram viewer',
            es: 'Teléfono con iconos de redes sociales y globo que simboliza acceso ilimitado al visor de Instagram',
            fr: 'Smartphone avec icônes de réseaux sociaux et globe symbolisant un accès illimité au visionneur Instagram',
            de: 'Smartphone mit Social-Media-Symbolen und Globus für unbegrenzten Zugriff auf den Instagram-Viewer',
            it: 'Smartphone con icone social e globo che simboleggiano accesso illimitato al viewer Instagram',
            tr: 'Sosyal medya simgeleri ve küre ile sınırsız erişimi simgeleyen akıllı telefon',
            vi: 'Điện thoại với biểu tượng mạng xã hội và địa cầu biểu thị quyền truy cập không giới hạn',
            ar: 'هاتف ذكي مع رموز وسائل التواصل وكرة أرضية يرمزان للوصول غير المحدود لمشاهد إنستغرام'
        },
        'high-quality-downloads.webp': {
            en: 'Icon of browser downloading high quality JPG photos and MP4 videos',
            es: 'Icono de navegador descargando fotos JPG y videos MP4 de alta calidad',
            fr: 'Icône de navigateur téléchargeant des photos JPG et vidéos MP4 de haute qualité',
            de: 'Symbol eines Browsers, der hochwertige JPG-Fotos und MP4-Videos herunterlädt',
            it: 'Icona di browser che scarica foto JPG e video MP4 di alta qualità',
            tr: 'Yüksek kaliteli JPG fotoğraflar ve MP4 videolar indiren tarayıcı simgesi',
            vi: 'Biểu tượng trình duyệt tải ảnh JPG và video MP4 chất lượng cao',
            ar: 'أيقونة متصفح يقوم بتنزيل صور JPG وفيديوهات MP4 عالية الجودة'
        },
        'Usability-img.webp': {
            en: 'User-friendly interface icon representing easy usability of the platform',
            es: 'Icono de interfaz fácil de usar que representa la facilidad de uso de la plataforma',
            fr: 'Icône d’interface conviviale représentant la facilité d’utilisation de la plateforme',
            de: 'Benutzerfreundliches Interface-Symbol für einfache Bedienbarkeit der Plattform',
            it: 'Icona interfaccia intuitiva che rappresenta la facilità d’uso della piattaforma',
            tr: 'Platformın kolay kullanılabilirliğini temsil eden kullanıcı dostu arayüz simgesi',
            vi: 'Biểu tượng giao diện thân thiện dễ sử dụng',
            ar: 'أيقونة واجهة سهلة الاستخدام تمثل سهولة استخدام المنصة'
        },
        'safe-and-secure.webp': {
            en: 'Lock and user profile icon ensuring safe and secure browsing with SSL encryption',
            es: 'Candado y perfil de usuario que garantizan navegación segura con cifrado SSL',
            fr: 'Cadenas et profil utilisateur assurant une navigation sécurisée avec chiffrement SSL',
            de: 'Schloss und Benutzerprofil für sicheres Surfen mit SSL-Verschlüsselung',
            it: 'Lucchetto e profilo utente che garantiscono navigazione sicura con crittografia SSL',
            tr: 'SSL şifreleme ile güvenli gezinmeyi sağlayan kilit ve kullanıcı profili simgesi',
            vi: 'Biểu tượng ổ khóa và hồ sơ người dùng đảm bảo duyệt web an toàn với SSL',
            ar: 'قفل وملف مستخدم لضمان تصفح آمن مع تشفير SSL'
        },
        'fast-speed.webp': {
            en: 'Lightning bolt icon indicating fast speed for quick anonymous results',
            es: 'Icono de rayo que indica velocidad rápida para resultados anónimos rápidos',
            fr: 'Icône d’éclair indiquant une vitesse rapide pour des résultats anonymes rapides',
            de: 'Blitzsymbol für hohe Geschwindigkeit und schnelle anonyme Ergebnisse',
            it: 'Icona fulmine che indica velocità elevata per risultati anonimi rapidi',
            tr: 'Hızlı anonim sonuçlar için hızlı hızı gösteren şimşek simgesi',
            vi: 'Biểu tượng tia chớp thể hiện tốc độ nhanh cho kết quả ẩn danh nhanh',
            ar: 'أيقونة صاعقة تشير إلى السرعة العالية لنتائج سريعة ومجهولة'
        },
        'reliable-streaming.webp': {
            en: 'Streaming device icon for reliable error-free playback with smooth viewing quality',
            es: 'Icono de dispositivo de transmisión para reproducción confiable sin errores y visualización fluida',
            fr: 'Icône d’appareil de streaming pour une lecture fiable et fluide sans erreurs',
            de: 'Streaming-Gerätesymbol für zuverlässige, fehlerfreie Wiedergabe mit flüssiger Qualität',
            it: 'Icona dispositivo streaming per riproduzione affidabile e fluida senza errori',
            tr: 'Hatasız, akıcı izleme için güvenilir yayın simgesi',
            vi: 'Biểu tượng thiết bị phát trực tuyến cho phát lại ổn định không lỗi',
            ar: 'أيقونة جهاز بث لتشغيل موثوق بدون أخطاء وبجودة سلسة'
        }
    };

    document.querySelectorAll('img').forEach(img => {
        try {
            const src = img.getAttribute('src') || '';
            const file = src.split('/').pop();
            if (file && altDict[file] && altDict[file][locale]) {
                img.setAttribute('alt', altDict[file][locale]);
            }
        } catch (_) { }
    });
}

// ===== SHARE =====
function shareMediaFromModal(post) {
    const username = document.getElementById('usernameInput')?.value?.trim() || post?.username || '';
    const igShortcode = post?.shortcode;
    const siteBase = window.location.origin || 'https://theinstaviewer.com';
    const deepLink = `${siteBase}/?q=${encodeURIComponent(username)}`;
    const urlToShare = igShortcode ? `https://www.instagram.com/p/${igShortcode}/` : deepLink;
    const text = `Check this on Instagram (${username}).`;

    // Prefer native share when available
    if (navigator.share) {
        navigator.share({ title: 'TheInstaViewer', text, url: urlToShare }).catch(() => { });
        return;
    }

    // Fallback: show small menu with requested platforms + copy
    const menu = document.createElement('div');
    menu.style.cssText = 'position:absolute; right:16px; bottom:58px; background:#fff; border:1px solid #ddd; border-radius:10px; box-shadow:0 8px 24px rgba(0,0,0,.12); padding:8px; z-index:99999;';
    menu.innerHTML = `
        <div style="display:flex; gap:8px; flex-wrap:wrap; min-width:280px;">
            <a class="btn btn-sm btn-light" target="_blank" href="https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(urlToShare)}"><i class="fab fa-facebook me-1"></i>Facebook</a>
            <a class="btn btn-sm btn-light" target="_blank" href="https://www.instagram.com/?url=${encodeURIComponent(urlToShare)}"><i class="fab fa-instagram me-1"></i>Instagram</a>
            <a class="btn btn-sm btn-light" target="_blank" href="https://www.tiktok.com/share?url=${encodeURIComponent(urlToShare)}"><i class="fab fa-tiktok me-1"></i>TikTok</a>
            <a class="btn btn-sm btn-light" target="_blank" href="https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(urlToShare)}"><i class="fab fa-linkedin me-1"></i>LinkedIn</a>
            <a class="btn btn-sm btn-light" target="_blank" href="https://api.whatsapp.com/send?text=${encodeURIComponent(text + ' ' + urlToShare)}"><i class="fab fa-whatsapp me-1"></i>WhatsApp</a>
            <a class="btn btn-sm btn-light" target="_blank" href="https://discord.com/channels/@me"><i class="fab fa-discord me-1"></i>Discord</a>
            <a class="btn btn-sm btn-light" target="_blank" href="https://pinterest.com/pin/create/button/?url=${encodeURIComponent(urlToShare)}"><i class="fab fa-pinterest me-1"></i>Pinterest</a>
            <button class="btn btn-sm btn-primary" id="copyShareLink"><i class="fas fa-link me-1"></i>Copy</button>
        </div>
    `;
    document.body.appendChild(menu);

    const removeMenu = () => { if (menu && menu.parentElement) menu.parentElement.removeChild(menu); };
    setTimeout(() => document.addEventListener('click', removeMenu, { once: true }), 0);

    const copyBtn = menu.querySelector('#copyShareLink');
    if (copyBtn) {
        copyBtn.addEventListener('click', async (e) => {
            e.stopPropagation();
            try {
                await navigator.clipboard.writeText(urlToShare);
                showNotification(getMessages().linkCopied, 'success');
            } catch (_) { }
            removeMenu();
            // After share/copy, when user closes modal, prompt for rating
            const modalEl = document.getElementById('mediaModal');
            if (modalEl) {
                modalEl.addEventListener('hidden.bs.modal', () => {
                    stopVideo();
                    tryTriggerRatingPrompt();
                }, { once: true });
            }
        });
    }
}

// ===== SKELETONS =====
function showGridSkeleton(tab) {
    const storiesGrid = document.getElementById('storiesGrid');
    const reelsGrid = document.getElementById('reelsGrid');
    const target = tab === 'stories' ? storiesGrid : reelsGrid;
    if (!target) return;
    target.innerHTML = '';
    const skeletonCount = 6;
    for (let i = 0; i < skeletonCount; i++) {
        const sk = document.createElement('div');
        sk.className = 'post-item';
        sk.innerHTML = `
            <div class="media-wrapper" style="position:relative;aspect-ratio:1/1;background:linear-gradient(90deg, #f2f2f2 25%, #e9e9e9 50%, #f2f2f2 75%);background-size:200% 100%;animation:skeleton-shimmer 1.2s infinite; border-radius:8px;"></div>
        `;
        target.appendChild(sk);
    }
}




// Get the input field by ID
const inputField = document.getElementById('usernameInput');

// Check if the input field exists
if (inputField) {
    // Get the query parameter from the URL
    const urlParams = new URLSearchParams(window.location.search);
    const username = urlParams.get('q');

    // If a query parameter 'q' exists, populate the input field
    if (username) {
        inputField.value = username;

        // Simulate Enter key press
        const enterEvent = new KeyboardEvent('keypress', {
            key: 'Enter',
            code: 'Enter',
            keyCode: 13,
            which: 13,
            bubbles: true
        });
        inputField.dispatchEvent(enterEvent);
    }
}

// Initialize Mobile Showcase Carousel
function initMobileShowcase() {
    if (typeof Swiper === 'undefined') return;
    const mobileSwiper = new Swiper('.mobile-showcase-swiper', {
        slidesPerView: 1,
        spaceBetween: 30,
        loop: true,
        centeredSlides: true,
        autoplay: {
            delay: 4000,
            disableOnInteraction: false,
        },
        pagination: {
            el: '.mobile-showcase-swiper .swiper-pagination',
            clickable: true,
        },
        navigation: {
            nextEl: '.mobile-showcase-swiper .swiper-button-next',
            prevEl: '.mobile-showcase-swiper .swiper-button-prev',
        },
        breakpoints: {
            768: {
                slidesPerView: 2,
                spaceBetween: 20,
            },
            992: {
                slidesPerView: 3,
                spaceBetween: 30,
            }
        }
    });

    // Auto-play videos when they come into view
    mobileSwiper.on('slideChange', function () {
        const videos = document.querySelectorAll('.mobile-content video');
        videos.forEach(video => {
            video.pause();
            video.currentTime = 0;
        });

        const activeSlide = document.querySelector('.swiper-slide-active video');
        if (activeSlide) {
            activeSlide.play();
        }
    });
}

// Initialize Celebrity Chips functionality
function initCelebrityChips() {
    const container = document.querySelector('.chips-container'); // parent of all .chip-btn
    const usernameInput = document.getElementById('usernameInput');
    const searchBtn = document.getElementById('searchBtn');

    if (!container) return;

    // Check if already initialized to prevent duplicate listeners
    if (container.dataset.initialized === 'true') return;

    // Mark as initialized
    container.dataset.initialized = 'true';

    container.addEventListener('click', (e) => {
        const button = e.target.closest('.chip-btn');
        if (!button) return;

        const username = button.getAttribute('data-username');
        if (!username) return;

        usernameInput.value = username;

        // Add active state
        container.querySelectorAll('.chip-btn').forEach(btn => btn.classList.remove('active'));
        button.classList.add('active');

        // Trigger search
        if (searchBtn) {
            searchBtn.click();
        }
    });
}

// Initialize Mobile Action Buttons
function initMobileActionButtons() {
    const actionButtons = document.querySelectorAll('.mobile-action-btn');

    actionButtons.forEach(button => {
        button.addEventListener('click', function () {
            const link = this.getAttribute('data-link');
            if (link) {
                window.open(link, '_blank');
            }
        });
    });
}

// Initialize Hero Mobile Carousel
function initHeroMobileCarousel() {
    if (typeof Swiper === 'undefined') return;
    const heroSwiper = new Swiper('.hero-mobile-swiper', {
        slidesPerView: 1,
        spaceBetween: 0,
        loop: true,
        centeredSlides: true,
        autoplay: {
            delay: 5000,
            disableOnInteraction: false,
        },
        pagination: {
            el: '.hero-mobile-swiper .swiper-pagination',
            clickable: true,
        },
        effect: 'fade',
        fadeEffect: {
            crossFade: true
        },
        speed: 1000,
    });

    // Auto-play videos in hero section
    heroSwiper.on('slideChange', function () {
        const videos = document.querySelectorAll('.hero-mobile-content video');
        videos.forEach(video => {
            video.pause();
            video.currentTime = 0;
        });

        const activeSlide = document.querySelector('.hero-mobile-swiper .swiper-slide-active video');
        if (activeSlide) {
            setTimeout(() => {
                activeSlide.play();
            }, 500);
        }
    });

    // Play video on first load
    setTimeout(() => {
        const firstVideo = document.querySelector('.hero-mobile-swiper .swiper-slide-active video');
        if (firstVideo) {
            firstVideo.play();
        }
    }, 1000);
}

// Initialize Hero Action Buttons
function initHeroActionButtons() {
    const heroActionButtons = document.querySelectorAll('.hero-action-btn');

    heroActionButtons.forEach(button => {
        button.addEventListener('click', function () {
            const link = this.getAttribute('data-link');
            if (link) {
                window.open(link, '_blank');
            }
        });
    });
}

// Private Account Message Functions
function showPrivateAccountMessage(section) {
    const storiesGrid = document.getElementById('storiesGrid');
    const reelsGrid = document.getElementById('reelsGrid');
    const storiesPrivateMessage = document.getElementById('storiesPrivateMessage');
    const postsPrivateMessage = document.getElementById('postsPrivateMessage');

    if (section === 'stories') {
        storiesGrid.style.display = 'none';
        storiesPrivateMessage.style.display = 'block';
    } else if (section === 'posts') {
        reelsGrid.style.display = 'none';
        postsPrivateMessage.style.display = 'block';
    }
}

function hidePrivateAccountMessage(section) {
    const storiesGrid = document.getElementById('storiesGrid');
    const reelsGrid = document.getElementById('reelsGrid');
    const storiesPrivateMessage = document.getElementById('storiesPrivateMessage');
    const postsPrivateMessage = document.getElementById('postsPrivateMessage');

    if (section === 'stories') {
        storiesGrid.style.display = 'block';
        storiesPrivateMessage.style.display = 'none';
    } else if (section === 'posts') {
        reelsGrid.style.display = 'block';
        postsPrivateMessage.style.display = 'none';
    }
}

function checkAccountPrivacy(accountData) {
    // This function should be called when account data is loaded
    // You can integrate this with your existing API calls

    if (accountData && accountData.is_private) {
        // Show private message for both sections
        showPrivateAccountMessage('stories');
        showPrivateAccountMessage('posts');

        // Hide tabs since there's no content to show
        const storiesTab = document.getElementById('storiesTab');
        const postsTab = document.getElementById('postsTab');
        if (storiesTab && postsTab) {
            storiesTab.style.display = 'none';
            postsTab.style.display = 'none';
        }
    } else {
        // Hide private messages and show normal content
        hidePrivateAccountMessage('stories');
        hidePrivateAccountMessage('posts');

        // Show tabs
        const storiesTab = document.getElementById('storiesTab');
        const postsTab = document.getElementById('postsTab');
        if (storiesTab && postsTab) {
            storiesTab.style.display = 'inline-block';
            postsTab.style.display = 'inline-block';
        }
    }
}
 function updateDateTime() {
    const now = new Date();

    let hours = now.getHours();
    const minutes = now.getMinutes().toString().padStart(2, '0');
    const seconds = now.getSeconds().toString().padStart(2, '0');
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12 || 12;
    const timeString = `${hours.toString().padStart(2, '0')}:${minutes}:${seconds} ${ampm}`;

    const options = { month: 'short', day: '2-digit', year: 'numeric' };
    const dateString = now.toLocaleDateString('en-US', options).replace(',', '').replace(' ', '-');

    document.querySelectorAll('#current-time').forEach((el) => {
        el.textContent = timeString;
    });
    document.querySelectorAll('#current-date').forEach((el) => {
        el.textContent = dateString;
    });
  }

  function startDateTimeClock() {
    if (!document.querySelector('#current-time') && !document.querySelector('#current-date')) {
        return;
    }
    updateDateTime();
    if (!window.__tivDateTimeInterval) {
        window.__tivDateTimeInterval = setInterval(updateDateTime, 1000);
    }
  }
// Example usage - you can call this function when you detect a private account
// checkAccountPrivacy({ is_private: true });

// Make functions globally available for API integration
window.showPrivateAccountMessage = showPrivateAccountMessage;
window.hidePrivateAccountMessage = hidePrivateAccountMessage;
window.checkAccountPrivacy = checkAccountPrivacy;


const date = new Date();
const lang = document.documentElement.lang || 'en';

// Translations for "Last Updated: " in different languages
const translations = {
    'en': 'Last Updated: ',
    'tr': 'Son Güncelleme: ',
    'ar': 'آخر تحديث: ',
    'es': 'Última actualización: ',
    'fr': 'Dernière mise à jour: ',
    'de': 'Zuletzt aktualisiert: ',
    'it': 'Ultimo aggiornamento: ',
    'ko': '마지막 업데이트: ',
    'pt-BR': 'Última atualização: ',
    'vi': 'Cập nhật lần cuối: '
};

// Language codes for date formatting
const dateLocales = {
    'en': 'en-US',
    'tr': 'tr-TR',
    'ar': 'ar-SA',
    'es': 'es-ES',
    'fr': 'fr-FR',
    'de': 'de-DE',
    'it': 'it-IT',
    'ko': 'ko-KR',
    'pt-BR': 'pt-BR',
    'vi': 'vi-VN'
};

const lastUpdatedText = translations[lang] || translations['en'];
const dateLocale = dateLocales[lang] || dateLocales['en'];

const lastUpdatedElement = document.getElementById("lastUpdated");
if (lastUpdatedElement) {
    lastUpdatedElement.innerHTML = lastUpdatedText + date.toLocaleDateString(dateLocale, { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    });
}