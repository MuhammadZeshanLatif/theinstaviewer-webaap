// Blog JavaScript Functionality

function bootBlogPage() {
    const isBlogIndex =
        document.querySelector('.blog-posts .blog-card') &&
        document.querySelector('.blog-pagination');

    initBackToTop();
    initNewsletterForm();
    initSocialSharing();
    initReadingProgress();
    initSmoothScrolling();

    if (isBlogIndex) {
        initBlogSearch();
        initCategoryFilter();
        initPagination();
        autoUpdateCategoryCounts();
        autoSortBlogPosts();
        autoUpdateFeaturedPost();
    }

    if (document.querySelector('.article-content')) {
        initRelatedArticlesForBlogPost();
    }

    if (document.getElementById('latest-article')) {
        autoUpdateLatestArticlesCarousel();
    }
}

document.addEventListener('DOMContentLoaded', bootBlogPage);
window.bootBlogPage = bootBlogPage;

const POSTS_PER_PAGE = 6;
let currentPage = 1;

// Back to top button
function initBackToTop() {
    const backToTopBtn = document.getElementById('backToTop');
    
    if (backToTopBtn) {
        window.addEventListener('scroll', function() {
            if (window.pageYOffset > 300) {
                backToTopBtn.classList.add('show');
            } else {
                backToTopBtn.classList.remove('show');
            }
        });
        
        backToTopBtn.addEventListener('click', function() {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });
    }
}

// Blog search functionality
function initBlogSearch() {
    const searchInput = document.getElementById('blogSearch');
    const blogCards = document.querySelectorAll('.blog-card');
    
    if (searchInput && blogCards.length > 0) {
        searchInput.addEventListener('input', function() {
            const searchTerm = this.value.toLowerCase();
            
            blogCards.forEach(card => {
                const title = card.querySelector('h3').textContent.toLowerCase();
                const content = card.querySelector('p').textContent.toLowerCase();
                const category = card.querySelector('.blog-category').textContent.toLowerCase();
                const matches = title.includes(searchTerm) || content.includes(searchTerm) || category.includes(searchTerm);
                card.closest('.col-md-6').dataset.filtered = matches ? 'false' : 'true';
            });
            
            // Show "no results" message if needed
            const visibleCards = Array.from(blogCards).filter(card => 
                card.closest('.col-md-6').dataset.filtered !== 'true'
            );
            
            if (visibleCards.length === 0 && searchTerm.length > 0) {
                showNoResultsMessage();
            } else {
                hideNoResultsMessage();
            }

            currentPage = 1;
            refreshPagination();
        });
    }
}

// Category filtering
function initCategoryFilter() {
    const categoryLinks = document.querySelectorAll('[data-category]');
    const blogCards = document.querySelectorAll('.blog-card');
    
    categoryLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const category = this.getAttribute('data-category');
            
            // Remove active class from all category links
            categoryLinks.forEach(l => l.classList.remove('active'));
            this.classList.add('active');
            
            // Filter blog cards
            blogCards.forEach(card => {
                const cardCategory = card.querySelector('.blog-category').textContent.trim().toLowerCase();
                const categoryLower = category.toLowerCase();
                const matches = category === 'all' || cardCategory === categoryLower;
                card.closest('.col-md-6').dataset.filtered = matches ? 'false' : 'true';
            });

            currentPage = 1;
            refreshPagination();
        });
    });
}

// Pagination functionality
function initPagination() {
    const paginationContainer = document.querySelector('.blog-pagination');
    const paginationList = paginationContainer ? paginationContainer.querySelector('.pagination') : null;
    const blogColumns = Array.from(document.querySelectorAll('.blog-card')).map(card => card.closest('.col-md-6'));

    if (!paginationContainer || !paginationList || blogColumns.length === 0) return;

    // initialize filter flags
    blogColumns.forEach(col => {
        col.dataset.filtered = col.dataset.filtered || 'false';
        col.dataset.pagehidden = 'false';
    });

    function renderPagination(totalPages) {
        paginationList.innerHTML = '';

        const addItem = (label, page, disabled = false, active = false) => {
            const li = document.createElement('li');
            li.className = `page-item${disabled ? ' disabled' : ''}${active ? ' active' : ''}`;

            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'page-link';
            button.textContent = label;

            if (!disabled) {
                button.addEventListener('click', () => {
                    currentPage = page;
                    updatePagination();

                    const blogSection = document.querySelector('.blog-posts');
                    if (blogSection) {
                        window.scrollTo({
                            top: blogSection.offsetTop - 80,
                            behavior: 'smooth'
                        });
                    }
                });
            }

            li.appendChild(button);
            paginationList.appendChild(li);
        };

        addItem('Prev', Math.max(1, currentPage - 1), currentPage === 1);

        for (let page = 1; page <= totalPages; page++) {
            addItem(page, page, false, page === currentPage);
        }

        addItem('Next', Math.min(totalPages, currentPage + 1), currentPage === totalPages);
    }

    function updatePagination() {
        const filteredColumns = blogColumns.filter(col => col.dataset.filtered !== 'true');
        const totalPages = Math.max(1, Math.ceil(filteredColumns.length / POSTS_PER_PAGE));

        if (currentPage > totalPages) {
            currentPage = totalPages;
        }

        filteredColumns.forEach(col => {
            col.dataset.pagehidden = 'true';
        });

        const start = (currentPage - 1) * POSTS_PER_PAGE;
        filteredColumns.slice(start, start + POSTS_PER_PAGE).forEach(col => {
            col.dataset.pagehidden = 'false';
        });

        blogColumns.forEach(col => {
            const shouldShow = col.dataset.filtered !== 'true' && col.dataset.pagehidden !== 'true';
            col.style.display = shouldShow ? 'block' : 'none';
        });

        paginationContainer.style.display = totalPages > 1 ? 'flex' : 'none';
        renderPagination(totalPages);
    }

    // Expose updater so filters can refresh pagination
    window.updateBlogPagination = updatePagination;

    updatePagination();
}

function refreshPagination() {
    if (typeof window.updateBlogPagination === 'function') {
        window.updateBlogPagination();
    }
}

// Newsletter subscription
function initNewsletterForm() {
    const newsletterForms = document.querySelectorAll('.newsletter-form');
    
    newsletterForms.forEach(form => {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const emailInput = this.querySelector('input[type="email"]');
            const submitBtn = this.querySelector('button[type="submit"]');
            const email = emailInput.value;
            
            if (validateEmail(email)) {
                // Simulate subscription
                submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i>';
                submitBtn.disabled = true;
                
                setTimeout(() => {
                    submitBtn.innerHTML = 'Subscribe';
                    submitBtn.disabled = false;
                    emailInput.value = '';
                    
                    showNotification('Successfully subscribed to newsletter!', 'success');
                }, 1500);
            } else {
                showNotification('Please enter a valid email address.', 'error');
            }
        });
    });
}

// Social sharing
function initSocialSharing() {
    const shareButtons = document.querySelectorAll('.social-share a');
    
    shareButtons.forEach(button => {
        button.addEventListener('click', function(e) {
            e.preventDefault();
            
            const platform = this.querySelector('i').classList.contains('fa-twitter') ? 'twitter' :
                           this.querySelector('i').classList.contains('fa-facebook') ? 'facebook' :
                           this.querySelector('i').classList.contains('fa-linkedin') ? 'linkedin' : 'copy';
            
            const url = window.location.href;
            const title = document.title;
            
            switch(platform) {
                case 'twitter':
                    window.open(`https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`, '_blank', 'width=600,height=400');
                    break;
                case 'facebook':
                    window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`, '_blank', 'width=600,height=400');
                    break;
                case 'linkedin':
                    window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`, '_blank', 'width=600,height=400');
                    break;
                case 'copy':
                    copyToClipboard(url);
                    showNotification('Link copied to clipboard!', 'success');
                    break;
            }
        });
    });
}

// Reading progress indicator
function initReadingProgress() {
    const article = document.querySelector('.article-content');
    
    if (article) {
        // Create progress bar
        const progressBar = document.createElement('div');
        progressBar.className = 'reading-progress';
        progressBar.innerHTML = '<div class="reading-progress-bar"></div>';
        document.body.appendChild(progressBar);
        
        // Add CSS for progress bar
        const style = document.createElement('style');
        style.textContent = `
            .reading-progress {
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 3px;
                background: rgba(225, 48, 108, 0.1);
                z-index: 9999;
            }
            .reading-progress-bar {
                height: 100%;
                background: linear-gradient(135deg, #E1306C, #405DE6);
                width: 0%;
                transition: width 0.3s ease;
            }
        `;
        document.head.appendChild(style);
        
        // Update progress on scroll
        window.addEventListener('scroll', function() {
            const articleTop = article.offsetTop;
            const articleHeight = article.offsetHeight;
            const windowHeight = window.innerHeight;
            const scrollTop = window.pageYOffset;
            
            const progress = Math.min(100, Math.max(0, 
                ((scrollTop - articleTop + windowHeight) / articleHeight) * 100
            ));
            
            progressBar.querySelector('.reading-progress-bar').style.width = progress + '%';
        });
    }
}

// Smooth scrolling for table of contents
function initSmoothScrolling() {
    const tocLinks = document.querySelectorAll('.table-of-contents a[href^="#"]');
    
    tocLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            
            const targetId = this.getAttribute('href').substring(1);
            const targetElement = document.getElementById(targetId);
            
            if (targetElement) {
                const offsetTop = targetElement.offsetTop - 100; // Account for fixed header
                
                window.scrollTo({
                    top: offsetTop,
                    behavior: 'smooth'
                });
            }
        });
    });
}

// Utility functions
function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

function copyToClipboard(text) {
    if (navigator.clipboard) {
        navigator.clipboard.writeText(text);
    } else {
        // Fallback for older browsers
        const textArea = document.createElement('textarea');
        textArea.value = text;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
    }
}

function showNotification(message, type = 'info') {
    // Remove existing notifications
    const existingNotifications = document.querySelectorAll('.notification-toast');
    existingNotifications.forEach(notification => notification.remove());
    
    // Create notification
    const notification = document.createElement('div');
    notification.className = `notification-toast alert alert-${type === 'error' ? 'danger' : type} alert-dismissible fade show`;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        z-index: 9999;
        min-width: 300px;
        box-shadow: 0 10px 30px rgba(0,0,0,0.2);
        border-radius: 10px;
    `;
    
    notification.innerHTML = `
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;
    
    document.body.appendChild(notification);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        if (notification.parentNode) {
            notification.remove();
        }
    }, 5000);
}

function showNoResultsMessage() {
    const existingMessage = document.querySelector('.no-results-message');
    if (existingMessage) return;
    
    const blogGrid = document.querySelector('.blog-posts .row .col-lg-8 .row');
    if (blogGrid) {
        const message = document.createElement('div');
        message.className = 'no-results-message col-12 text-center py-5';
        message.innerHTML = `
            <i class="fas fa-search fa-3x text-muted mb-3"></i>
            <h4>No articles found</h4>
            <p class="text-muted">Try adjusting your search terms or browse our categories.</p>
        `;
        blogGrid.appendChild(message);
    }
}

function hideNoResultsMessage() {
    const message = document.querySelector('.no-results-message');
    if (message) {
        message.remove();
    }
}

// Blog post interactions
function initBlogPostInteractions() {
    // Like button functionality
    const likeButtons = document.querySelectorAll('.like-btn');
    likeButtons.forEach(button => {
        button.addEventListener('click', function() {
            const icon = this.querySelector('i');
            const count = this.querySelector('.like-count');
            
            if (icon.classList.contains('far')) {
                icon.classList.remove('far');
                icon.classList.add('fas');
                this.classList.add('liked');
                count.textContent = parseInt(count.textContent) + 1;
            } else {
                icon.classList.remove('fas');
                icon.classList.add('far');
                this.classList.remove('liked');
                count.textContent = parseInt(count.textContent) - 1;
            }
        });
    });
    
    // Bookmark functionality
    const bookmarkButtons = document.querySelectorAll('.bookmark-btn');
    bookmarkButtons.forEach(button => {
        button.addEventListener('click', function() {
            const icon = this.querySelector('i');
            
            if (icon.classList.contains('far')) {
                icon.classList.remove('far');
                icon.classList.add('fas');
                this.classList.add('bookmarked');
                showNotification('Article bookmarked!', 'success');
            } else {
                icon.classList.remove('fas');
                icon.classList.add('far');
                this.classList.remove('bookmarked');
                showNotification('Bookmark removed!', 'info');
            }
        });
    });
}

// Initialize blog post interactions if on article page
if (document.querySelector('.article-content')) {
    document.addEventListener('DOMContentLoaded', initBlogPostInteractions);
}

// Lazy loading for images
function initLazyLoading() {
    const images = document.querySelectorAll('img[data-src]');
    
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
    
    images.forEach(img => imageObserver.observe(img));
}

// Initialize lazy loading if supported
if ('IntersectionObserver' in window) {
    document.addEventListener('DOMContentLoaded', initLazyLoading);
}

// Blog analytics (placeholder for real analytics)
function trackBlogEvent(eventName, data = {}) {
    // In a real application, you would send this to your analytics service
    console.log('Blog Event:', eventName, data);
    
    // Example: Google Analytics 4
    if (typeof gtag !== 'undefined') {
        gtag('event', eventName, data);
    }
}

// Track blog interactions
document.addEventListener('DOMContentLoaded', function() {
    // Track article views
    if (document.querySelector('.article-content')) {
        trackBlogEvent('article_view', {
            article_title: document.title,
            article_url: window.location.href
        });
    }
    
    // Track search usage
    const searchInput = document.getElementById('blogSearch');
    if (searchInput) {
        searchInput.addEventListener('input', debounce(function() {
            if (this.value.length > 2) {
                trackBlogEvent('blog_search', {
                    search_term: this.value
                });
            }
        }, 500));
    }
});

// Debounce utility function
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

// Function to fix paths in loaded component HTML
function fixComponentPaths(html) {
    // Create a temporary div to parse HTML
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = html;
    
    // Get current page depth (how many levels deep from root)
    const currentPath = window.location.pathname;
    const depth = currentPath.split('/').filter(p => p && !p.includes('.html')).length;
    
    // Fix all image src attributes - convert to absolute paths
    const images = tempDiv.querySelectorAll('img[src]');
    images.forEach(img => {
        let src = img.getAttribute('src');
        // Convert relative paths to absolute
        if (src.startsWith('../')) {
            // Count ../ and convert to absolute
            const upLevels = (src.match(/\.\.\//g) || []).length;
            const cleanPath = src.replace(/^(\.\.\/)+/, '');
            // If going up to or beyond root, use absolute path
            if (upLevels >= depth) {
                img.setAttribute('src', '/' + cleanPath);
            } else {
                // Calculate remaining path
                const remainingDepth = depth - upLevels;
                const prefix = '../'.repeat(remainingDepth);
                img.setAttribute('src', prefix + cleanPath);
            }
        } else if (!src.startsWith('/') && !src.startsWith('http')) {
            // Relative path without ../, make it absolute
            img.setAttribute('src', '/' + src);
        }
    });
    
    // Fix all link href attributes
    const links = tempDiv.querySelectorAll('a[href]');
    links.forEach(link => {
        let href = link.getAttribute('href');
        // Only fix internal links
        if (href && !href.startsWith('http') && !href.startsWith('#')) {
            if (href.startsWith('../')) {
                const upLevels = (href.match(/\.\.\//g) || []).length;
                const cleanPath = href.replace(/^(\.\.\/)+/, '');
                if (upLevels >= depth) {
                    link.setAttribute('href', '/' + cleanPath);
                } else {
                    const remainingDepth = depth - upLevels;
                    const prefix = '../'.repeat(remainingDepth);
                    link.setAttribute('href', prefix + cleanPath);
                }
            } else if (!href.startsWith('/')) {
                link.setAttribute('href', '/' + href);
            }
        }
    });
    
    return tempDiv.innerHTML;
}

// Make it globally available
window.fixComponentPaths = fixComponentPaths;

// Automated Category Counter and Latest Articles Generator
function autoUpdateCategories() {
    const blogItems = document.querySelectorAll('.blog-item');
    const categoryCounts = {};
    let totalBlogs = 0;

    // Count blogs by category
    blogItems.forEach(item => {
        const categoryElement = item.querySelector('.blog-category');
        if (categoryElement) {
            let category = categoryElement.textContent.trim();
            // Normalize category names
            if (category.toLowerCase() === 'privacy') {
                category = 'Privacy';
            }
            
            if (!categoryCounts[category]) {
                categoryCounts[category] = 0;
            }
            categoryCounts[category]++;
            totalBlogs++;
        }
    });

    // Update category list in sidebar
    const categoryList = document.querySelector('.category-list');
    if (categoryList) {
        // Remove existing items except the structure
        const existingItems = categoryList.querySelectorAll('li');
        existingItems.forEach(item => item.remove());

        // Icon mapping for categories
        const categoryIcons = {
            'Instagram Marketing': 'fa-hashtag',
            'Advise': 'fa-lightbulb',
            'Guides': 'fa-book',
            'Instagram Guides': 'fa-book-open',
            'Guide': 'fa-bookmark',
            'Privacy': 'fa-shield-alt',
            'Tools': 'fa-tools',
            'Legal Advise': 'fa-gavel'
        };

        // Create "All" option
        const allLi = document.createElement('li');
        allLi.innerHTML = `
            <a href="#" data-category="all" class="category-filter active">
                <i class="fas fa-th me-2"></i>All 
                <span class="category-count">(${totalBlogs})</span>
            </a>
        `;
        categoryList.appendChild(allLi);

        // Sort categories by count (descending)
        const sortedCategories = Object.entries(categoryCounts)
            .sort((a, b) => b[1] - a[1]);

        // Create category items
        sortedCategories.forEach(([category, count]) => {
            const li = document.createElement('li');
            const icon = categoryIcons[category] || 'fa-tag';
            li.innerHTML = `
                <a href="#" data-category="${category}" class="category-filter">
                    <i class="fas ${icon} me-2"></i>${category} 
                    <span class="category-count">(${count})</span>
                </a>
            `;
            categoryList.appendChild(li);
        });

        // Re-initialize category filters
        initCategoryFilter();
    }
}

// Generate Latest Articles from Blog Items
function generateLatestArticles() {
    const blogItems = document.querySelectorAll('.blog-item');
    const articles = [];

    // Extract data from blog items
    blogItems.forEach((item, index) => {
        const card = item.querySelector('.blog-card');
        if (!card) return;

        const image = card.querySelector('.blog-image img');
        const category = card.querySelector('.blog-category');
        const title = card.querySelector('h3 a');
        const meta = card.querySelectorAll('.blog-meta span');
        const description = card.querySelector('.blog-content p');
        const link = card.querySelector('.blog-footer a');

        if (title && link) {
            const dateText = meta[0] ? meta[0].textContent.replace(/.*?(\w+ \d+, \d+).*/, '$1') : '';
            const authorText = meta[1] ? meta[1].textContent.replace(/.*?(\w+).*/, '$1') : 'Admin';

            articles.push({
                image: image ? image.getAttribute('src') : '',
                alt: image ? image.getAttribute('alt') : '',
                category: category ? category.textContent.trim() : '',
                title: title.textContent.trim(),
                link: link.getAttribute('href'),
                date: dateText,
                author: authorText,
                description: description ? description.textContent.trim().substring(0, 150) + '...' : '',
                order: index // Maintain order
            });
        }
    });

    // Sort by date (newest first) - you might want to parse dates properly
    // For now, keeping original order (first items are newest)

    // Update latest-article component
    updateLatestArticleComponent(articles.slice(0, 10)); // Show first 10 latest
}

// Update Latest Article Component HTML
function updateLatestArticleComponent(articles) {
    const latestArticleSection = document.getElementById('latest-article');
    if (!latestArticleSection || articles.length === 0) return;

    // Get current page path to determine relative paths
    const currentPath = window.location.pathname;
    const isBlogPage = currentPath.includes('/blog/');
    const imagePrefix = isBlogPage ? '../../' : '/';
    const linkPrefix = isBlogPage ? '../../' : '/blog/';

    // Generate HTML
    let swiperHTML = `
        <div class="container">
            <div class="row">
                <div class="col-12 text-center mb-4">
                    <h2 class="section-title">Latest Articles</h2>
                    <p class="section-subtitle">Explore our comprehensive guides and tips for Instagram privacy and anonymous browsing</p>
                </div>
            </div>

            <div class="swiper trending-swiper">
                <div class="swiper-wrapper">
    `;

    articles.forEach(article => {
        // Fix image path
        let imageSrc = article.image;
        if (imageSrc.startsWith('../')) {
            imageSrc = imageSrc.replace(/^\.\.\//, imagePrefix);
        } else if (!imageSrc.startsWith('/') && !imageSrc.startsWith('http')) {
            imageSrc = imagePrefix + imageSrc.replace(/^\.\//, '');
        }

        // Fix link path
        let articleLink = article.link;
        if (articleLink && articleLink.startsWith('./')) {
            articleLink = articleLink.replace(/^\.\//, linkPrefix);
        } else if (articleLink && !articleLink.startsWith('/') && !articleLink.startsWith('http')) {
            articleLink = linkPrefix + articleLink;
        }

        swiperHTML += `
                    <div class="swiper-slide">
                        <article class="blog-card">
                            <div class="blog-image">
                                <img src="${imageSrc}" alt="${article.alt}" class="img-fluid">
                                <div class="blog-category">${article.category}</div>
                            </div>
                            <div class="blog-content">
                                <div class="blog-meta">
                                    <span><i class="fas fa-calendar me-1"></i>${article.date}</span>
                                    <span><i class="fas fa-user me-1"></i>${article.author}</span>
                                </div>
                                <h3><a href="${articleLink}">${article.title}</a></h3>
                                <p>${article.description}</p>
                                <div class="blog-footer">
                                    <a href="${articleLink}" class="read-more">Read More <i class="fas fa-arrow-right"></i></a>
                                </div>
                            </div>
                        </article>
                    </div>
        `;
    });

    swiperHTML += `
                </div>
                <div class="swiper-pagination"></div>
                <div class="swiper-button-next"></div>
                <div class="swiper-button-prev"></div>
            </div>
        </div>
    `;

    latestArticleSection.innerHTML = swiperHTML;

    // Initialize Swiper after content is loaded
    setTimeout(() => {
        initLatestArticlesSwiper();
    }, 100);
}

// Initialize Swiper for Latest Articles
function initLatestArticlesSwiper() {
    const container = document.querySelector('#latest-article .trending-swiper');
    if (!container) return;

    // Destroy existing Swiper instance if any
    if (container.swiper) {
        container.swiper.destroy(true, true);
    }

    // Create new Swiper instance
    new Swiper(container, {
        slidesPerView: 1,
        spaceBetween: 20,
        loop: true,
        pagination: {
            el: container.querySelector('.swiper-pagination'),
            clickable: true,
        },
        navigation: {
            nextEl: container.querySelector('.swiper-button-next'),
            prevEl: container.querySelector('.swiper-button-prev'),
        },
        breakpoints: {
            768: { slidesPerView: 2 },
            992: { slidesPerView: 3 }
        }
    });
}

// Make it globally available for compatibility
window.initLatestArticles = initLatestArticlesSwiper;

// ============================================
// AUTOMATED BLOG MANAGEMENT FUNCTIONS
// ============================================

// Auto-update category counts from blog posts
function autoUpdateCategoryCounts() {
    const blogCards = document.querySelectorAll('.blog-card');
    const categoryCounts = {};
    let totalBlogs = 0;

    // Count blogs by category
    blogCards.forEach(card => {
        const categoryElement = card.querySelector('.blog-category');
        if (categoryElement) {
            let category = categoryElement.textContent.trim();
            // Normalize category names
            if (category.toLowerCase() === 'privacy') {
                category = 'Privacy';
            }
            if (category.toLowerCase() === 'guide') {
                category = 'Guides';
            }
            if (category === 'Instagram Guides') {
                category = 'Guides';
            }
            
            if (!categoryCounts[category]) {
                categoryCounts[category] = 0;
            }
            categoryCounts[category]++;
            totalBlogs++;
        }
    });

    // Update category list in sidebar
    const categoryList = document.querySelector('.category-list');
    if (categoryList && blogCards.length > 0) {
        // Icon mapping for categories
        const categoryIcons = {
            'Instagram Marketing': 'fa-hashtag',
            'Advise': 'fa-lightbulb',
            'Guides': 'fa-book',
            'Privacy': 'fa-shield-alt',
            'Tools': 'fa-tools',
            'Legal Advise': 'fa-gavel'
        };

        // Get existing category links to preserve order
        const existingCategories = Array.from(categoryList.querySelectorAll('[data-category]'))
            .map(link => link.getAttribute('data-category'));

        // Update counts in existing links
        categoryList.querySelectorAll('[data-category]').forEach(link => {
            const category = link.getAttribute('data-category');
            const countSpan = link.querySelector('.category-count');
            if (countSpan) {
                if (category === 'all') {
                    countSpan.textContent = `(${totalBlogs})`;
                } else if (categoryCounts[category]) {
                    countSpan.textContent = `(${categoryCounts[category]})`;
                }
            }
        });

        // Add new categories if they don't exist
        Object.keys(categoryCounts).forEach(category => {
            if (!existingCategories.includes(category) && category !== 'all') {
                const li = document.createElement('li');
                const icon = categoryIcons[category] || 'fa-tag';
                li.innerHTML = `
                    <a href="#" data-category="${category}" class="category-filter">
                        <i class="fas ${icon} me-2"></i>${category} 
                        <span class="category-count">(${categoryCounts[category]})</span>
                    </a>
                `;
                categoryList.appendChild(li);
            }
        });

        // Re-initialize category filters
        initCategoryFilter();
    }
}

// Auto-sort blog posts by date (newest first)
function autoSortBlogPosts() {
    const blogContainer = document.querySelector('.blog-posts .col-lg-8 .row.g-4');
    if (!blogContainer) return;

    const blogPosts = Array.from(blogContainer.querySelectorAll('.col-md-6'));
    
    if (blogPosts.length === 0) return;

    // Extract date from each post and sort
    blogPosts.forEach(post => {
        const dateElement = post.querySelector('.blog-meta span');
        if (dateElement) {
            const dateText = dateElement.textContent;
            // Extract date string (e.g., "January 25, 2026")
            const dateMatch = dateText.match(/(\w+)\s+(\d+),\s+(\d+)/);
            if (dateMatch) {
                const [, month, day, year] = dateMatch;
                const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
                    'July', 'August', 'September', 'October', 'November', 'December'];
                const monthIndex = monthNames.indexOf(month);
                if (monthIndex !== -1) {
                    const date = new Date(year, monthIndex, parseInt(day));
                    post.dataset.sortDate = date.getTime();
                }
            }
        }
    });

    // Sort posts by date (newest first)
    blogPosts.sort((a, b) => {
        const dateA = parseInt(a.dataset.sortDate) || 0;
        const dateB = parseInt(b.dataset.sortDate) || 0;
        return dateB - dateA; // Descending order (newest first)
    });

    // Re-append sorted posts
    blogPosts.forEach(post => {
        blogContainer.appendChild(post);
    });

    // Refresh pagination after sorting
    if (typeof refreshPagination === 'function') {
        setTimeout(() => {
            refreshPagination();
        }, 100);
    }
}

// Initialize related articles for blog post pages (latest 6 posts)
function initRelatedArticlesForBlogPost() {
    const relatedSection = document.querySelector('.related-articles');
    if (!relatedSection) return;

    // Get current page URL to exclude it from related posts
    const currentUrl = window.location.pathname;
    const currentFileName = currentUrl.split('/').pop().replace('.html', '');

    // Get all blog posts from index page
    fetch('/blog/index.html')
        .then(response => response.text())
        .then(html => {
            const parser = new DOMParser();
            const doc = parser.parseFromString(html, 'text/html');
            const blogCards = doc.querySelectorAll('.blog-card');
            
            const posts = [];
            
            blogCards.forEach(card => {
                const link = card.querySelector('h3 a, .blog-footer a');
                const image = card.querySelector('.blog-image img');
                const title = card.querySelector('h3');
                const description = card.querySelector('.blog-content p');
                const dateElement = card.querySelector('.blog-meta span');
                
                if (link && title) {
                    const postUrl = link.getAttribute('href');
                    const postFileName = postUrl.split('/').pop().replace('.html', '');
                    
                    // Skip current post
                    if (postFileName === currentFileName) return;
                    
                    // Extract date for sorting
                    let sortDate = 0;
                    if (dateElement) {
                        const dateText = dateElement.textContent;
                        const dateMatch = dateText.match(/(\w+)\s+(\d+),\s+(\d+)/);
                        if (dateMatch) {
                            const [, month, day, year] = dateMatch;
                            const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
                                'July', 'August', 'September', 'October', 'November', 'December'];
                            const monthIndex = monthNames.indexOf(month);
                            if (monthIndex !== -1) {
                                sortDate = new Date(year, monthIndex, parseInt(day)).getTime();
                            }
                        }
                    }
                    
                    posts.push({
                        title: title.textContent.trim(),
                        link: postUrl.startsWith('./') ? postUrl : './' + postUrl,
                        image: image ? image.getAttribute('src') : '',
                        alt: image ? image.getAttribute('alt') : '',
                        description: description ? description.textContent.trim().substring(0, 100) + '...' : '',
                        date: sortDate
                    });
                }
            });
            
            // Sort by date (newest first) and take latest 6
            posts.sort((a, b) => b.date - a.date);
            const latestPosts = posts.slice(0, 6);
            
            // Generate HTML for related articles
            if (latestPosts.length > 0) {
                const relatedHTML = `
                    <h3 class="mb-4">Related Articles</h3>
                    <div class="row g-4">
                        ${latestPosts.map(post => `
                            <div class="col-md-4">
                                <div class="related-card">
                                    ${post.image ? `<img src="${post.image}" alt="${post.alt}" class="img-fluid rounded mb-3">` : ''}
                                    <h5><a href="${post.link}">${post.title}</a></h5>
                                    ${post.description ? `<p class="text-muted">${post.description}</p>` : ''}
                                </div>
                            </div>
                        `).join('')}
                    </div>
                `;
                
                relatedSection.innerHTML = relatedHTML;
            }
        })
        .catch(error => {
            console.error('Error loading related articles:', error);
        });
}

// Auto-update featured post (latest post)
function autoUpdateFeaturedPost() {
    const featuredCard = document.querySelector('.featured-card');
    if (!featuredCard) return;

    const blogCards = document.querySelectorAll('.blog-card');
    if (blogCards.length === 0) return;

    // Find the newest post
    let newestPost = null;
    let newestDate = 0;

    blogCards.forEach(card => {
        const dateElement = card.querySelector('.blog-meta span');
        if (dateElement) {
            const dateText = dateElement.textContent;
            const dateMatch = dateText.match(/(\w+)\s+(\d+),\s+(\d+)/);
            if (dateMatch) {
                const [, month, day, year] = dateMatch;
                const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
                    'July', 'August', 'September', 'October', 'November', 'December'];
                const monthIndex = monthNames.indexOf(month);
                if (monthIndex !== -1) {
                    const date = new Date(year, monthIndex, parseInt(day)).getTime();
                    if (date > newestDate) {
                        newestDate = date;
                        newestPost = card;
                    }
                }
            }
        }
    });

    if (newestPost) {
        const image = newestPost.querySelector('.blog-image img');
        const category = newestPost.querySelector('.blog-category');
        const title = newestPost.querySelector('h3 a');
        const description = newestPost.querySelector('.blog-content p');
        const dateElement = newestPost.querySelector('.blog-meta span');
        const link = newestPost.querySelector('.blog-footer a, h3 a');

        // Update featured post content
        if (image) {
            const featuredImage = featuredCard.querySelector('.featured-image');
            if (featuredImage) {
                featuredImage.src = image.getAttribute('src');
                featuredImage.alt = image.getAttribute('alt') || '';
            }
        }

        if (category) {
            const featuredCategory = featuredCard.querySelector('.category-badge');
            if (featuredCategory) {
                featuredCategory.innerHTML = `<i class="fas fa-tag me-1"></i>${category.textContent.trim()}`;
            }
        }

        if (dateElement) {
            const featuredDate = featuredCard.querySelector('.date-badge');
            if (featuredDate) {
                const dateText = dateElement.textContent.match(/(\w+ \d+, \d+)/);
                if (dateText) {
                    featuredDate.innerHTML = `<i class="fas fa-calendar me-1"></i>${dateText[1]}`;
                }
            }
        }

        if (title && link) {
            const featuredTitle = featuredCard.querySelector('.featured-title a');
            if (featuredTitle) {
                featuredTitle.textContent = title.textContent.trim();
                featuredTitle.href = link.getAttribute('href');
            }

            const featuredLink = featuredCard.querySelector('.featured-btn');
            if (featuredLink) {
                featuredLink.href = link.getAttribute('href');
            }
        }

        if (description) {
            const featuredDesc = featuredCard.querySelector('.featured-description');
            if (featuredDesc) {
                featuredDesc.textContent = description.textContent.trim();
            }
        }
    }
}

// Auto-update Latest Articles Carousel (Latest 6 articles, newest first)
function autoUpdateLatestArticlesCarousel() {
    const latestArticleSection = document.getElementById('latest-article');
    if (!latestArticleSection) {
        // If section doesn't exist yet, wait a bit and try again
        setTimeout(() => autoUpdateLatestArticlesCarousel(), 500);
        return;
    }

    // Get all blog posts from blog/index.html
    fetch('/blog/index.html')
        .then(response => response.text())
        .then(html => {
            const parser = new DOMParser();
            const doc = parser.parseFromString(html, 'text/html');
            const blogCards = doc.querySelectorAll('.blog-card');
            
            const articles = [];
            
            blogCards.forEach(card => {
                const link = card.querySelector('h3 a, .blog-footer a');
                const image = card.querySelector('.blog-image img');
                const title = card.querySelector('h3');
                const description = card.querySelector('.blog-content p');
                const dateElement = card.querySelector('.blog-meta span');
                const category = card.querySelector('.blog-category');
                const authorElement = card.querySelectorAll('.blog-meta span');
                
                if (link && title) {
                    // Extract date for sorting
                    let sortDate = 0;
                    let dateText = '';
                    if (dateElement) {
                        dateText = dateElement.textContent;
                        const dateMatch = dateText.match(/(\w+)\s+(\d+),\s+(\d+)/);
                        if (dateMatch) {
                            const [, month, day, year] = dateMatch;
                            const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
                                'July', 'August', 'September', 'October', 'November', 'December'];
                            const monthIndex = monthNames.indexOf(month);
                            if (monthIndex !== -1) {
                                sortDate = new Date(year, monthIndex, parseInt(day)).getTime();
                                dateText = `${month} ${day}, ${year}`;
                            }
                        }
                    }
                    
                    const author = authorElement.length > 1 ? authorElement[1].textContent.replace(/.*?(\w+).*/, '$1') : 'Admin';
                    
                    articles.push({
                        title: title.textContent.trim(),
                        link: link.getAttribute('href'),
                        image: image ? image.getAttribute('src') : '',
                        alt: image ? image.getAttribute('alt') : '',
                        description: description ? description.textContent.trim().substring(0, 120) + '...' : '',
                        date: dateText,
                        sortDate: sortDate,
                        category: category ? category.textContent.trim() : '',
                        author: author
                    });
                }
            });
            
            // Sort by date (newest first) and take latest 6 only
            articles.sort((a, b) => b.sortDate - a.sortDate);
            const latest6Articles = articles.slice(0, 6);
            
            // Generate HTML for carousel
            if (latest6Articles.length > 0) {
                const currentPath = window.location.pathname;
                const isBlogIndex = currentPath === '/blog/index.html' || currentPath === '/blog/' || currentPath.endsWith('/blog/index.html');
                const isBlogPost = currentPath.includes('/blog/') && !isBlogIndex;
                const isRoot = currentPath === '/' || currentPath === '/index.html' || currentPath.endsWith('/index.html');
                
                // Determine prefixes based on current page location
                let imagePrefix, linkPrefix;
                if (isRoot) {
                    // From root index.html
                    imagePrefix = '/';
                    linkPrefix = '/blog/';
                } else if (isBlogIndex) {
                    // From blog/index.html
                    imagePrefix = '../';
                    linkPrefix = './';
                } else if (isBlogPost) {
                    // From blog post page (e.g., /blog/advice/article.html)
                    imagePrefix = '../../';
                    linkPrefix = '../';
                } else {
                    // Fallback
                    imagePrefix = '/';
                    linkPrefix = '/blog/';
                }
                
                let swiperHTML = `
                    <section class="trending-section py-5 bg-light">
                        <div class="container">
                            <div class="row">
                                <div class="col-12 text-center mb-4">
                                    <h2 class="section-title">Latest Articles</h2>
                                    <p class="section-subtitle">Explore our comprehensive guides and tips for Instagram privacy and anonymous browsing</p>
                                </div>
                            </div>
                            <div class="swiper trending-swiper">
                                <div class="swiper-wrapper">
                `;
                
                latest6Articles.forEach(article => {
                    // Fix image path
                    let imageSrc = article.image;
                    if (imageSrc) {
                        if (imageSrc.startsWith('../')) {
                            // Remove ../ and add appropriate prefix
                            imageSrc = imagePrefix + imageSrc.replace(/^\.\.\//, '');
                        } else if (imageSrc.startsWith('./')) {
                            // Remove ./ and add appropriate prefix
                            imageSrc = imagePrefix + imageSrc.replace(/^\.\//, '');
                        } else if (!imageSrc.startsWith('/') && !imageSrc.startsWith('http')) {
                            // Relative path without ./
                            imageSrc = imagePrefix + imageSrc;
                        }
                    }
                    
                    // Fix link path - article.link comes from blog/index.html which has ./ prefix
                    let articleLink = article.link;
                    if (articleLink) {
                        if (articleLink.startsWith('./')) {
                            // From blog/index.html, convert based on current location
                            const cleanLink = articleLink.replace(/^\.\//, '');
                            if (isRoot) {
                                // From root: /blog/advice/article.html
                                articleLink = '/blog/' + cleanLink;
                            } else if (isBlogIndex) {
                                // From blog/index.html: keep as ./advice/article.html
                                articleLink = './' + cleanLink;
                            } else if (isBlogPost) {
                                // From blog post: ../advice/article.html
                                articleLink = '../' + cleanLink;
                            }
                        } else if (articleLink.startsWith('../')) {
                            // Already has ../, adjust based on current location
                            const cleanLink = articleLink.replace(/^\.\.\//, '');
                            if (isRoot) {
                                articleLink = '/blog/' + cleanLink;
                            } else if (isBlogIndex) {
                                articleLink = './' + cleanLink;
                            } else {
                                articleLink = '../' + cleanLink;
                            }
                        } else if (!articleLink.startsWith('/') && !articleLink.startsWith('http')) {
                            // No prefix, add appropriate one
                            if (isRoot) {
                                articleLink = '/blog/' + articleLink;
                            } else if (isBlogIndex) {
                                articleLink = './' + articleLink;
                            } else {
                                articleLink = '../' + articleLink;
                            }
                        }
                    }
                    
                    swiperHTML += `
                        <div class="swiper-slide">
                            <article class="blog-card">
                                <div class="blog-image">
                                    <img src="${imageSrc}" alt="${article.alt}" class="img-fluid">
                                    <div class="blog-category">${article.category}</div>
                                </div>
                                <div class="blog-content">
                                    <div class="blog-meta">
                                        <span><i class="fas fa-calendar me-1"></i>${article.date}</span>
                                        <span><i class="fas fa-user me-1"></i>${article.author}</span>
                                    </div>
                                    <h3><a href="${articleLink}">${article.title}</a></h3>
                                    <p>${article.description}</p>
                                    <div class="blog-footer">
                                        <a href="${articleLink}" class="read-more">Read More <i class="fas fa-arrow-right"></i></a>
                                    </div>
                                </div>
                            </article>
                        </div>
                    `;
                });
                
                swiperHTML += `
                                </div>
                                <div class="swiper-pagination"></div>
                            </div>
                        </div>
                    </section>
                `;
                
                latestArticleSection.innerHTML = swiperHTML;
                
                // Re-protect links after carousel is loaded
                setTimeout(() => {
                    // Store original hrefs for newly added links
                    latestArticleSection.querySelectorAll('a[href]').forEach(link => {
                        const href = link.getAttribute('href');
                        if (href && !href.startsWith('#') && !href.startsWith('javascript:') && !link.getAttribute('data-original-href')) {
                            link.setAttribute('data-original-href', href);
                        }
                    });
                    
                    initLatestArticlesSwiper();
                }, 100);
            }
        })
        .catch(error => {
            console.error('Error loading latest articles:', error);
        });
}

// Override initLatestArticles to use auto-update function
const originalInitLatestArticles = window.initLatestArticles;
window.initLatestArticles = function() {
    // Call auto-update function instead of using static HTML
    autoUpdateLatestArticlesCarousel();
    
    // Also call original if it exists (for backward compatibility)
    if (typeof originalInitLatestArticles === 'function') {
        originalInitLatestArticles();
    }
};

// Make functions globally available
window.autoUpdateCategoryCounts = autoUpdateCategoryCounts;
window.autoSortBlogPosts = autoSortBlogPosts;
window.initRelatedArticlesForBlogPost = initRelatedArticlesForBlogPost;
window.autoUpdateFeaturedPost = autoUpdateFeaturedPost;
window.autoUpdateLatestArticlesCarousel = autoUpdateLatestArticlesCarousel;

