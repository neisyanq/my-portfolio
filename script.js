/* ==========================================================================
   NEISYA EDITORIAL PORTFOLIO — RESPONSIVE, TOUCH-FRIENDLY & ERROR-PROOF JS
   ========================================================================== */

/* ==================== GLOBAL STATE ==================== */
var projectSlideIdx = 0;
var projectSlideTotal = 0;
var lightboxImages = [];
var lightboxIdx = 0;

/* ==================== HELPER: ESCAPE HTML ==================== */
function escapeAttr(str) {
    return String(str || '')
        .replace(/&/g, '&amp;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
}

/* ==================== HELPER: ACTIVE LANGUAGE ==================== */
function getCurrentLanguage() {
    var cookies = document.cookie.split(';');
    for (var i = 0; i < cookies.length; i++) {
        var c = cookies[i].trim();
        if (c.indexOf('googtrans=') === 0) {
            if (c.indexOf('/id') !== -1) return 'id';
            break;
        }
    }
    return 'en';
}

/* ==================== HELPER: TOUCH SWIPE DETECTOR ==================== */
function attachHorizontalSwipe(element, onSwipeLeft, onSwipeRight) {
    if (!element) return;

    var touchStartX = 0;
    var touchStartY = 0;
    var isTracking = false;

    element.addEventListener('touchstart', function(e) {
        if (!e.touches || e.touches.length !== 1) return;
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
        isTracking = true;
    }, { passive: true });

    element.addEventListener('touchend', function(e) {
        if (!isTracking || !e.changedTouches || !e.changedTouches.length) return;
        isTracking = false;

        var diffX = e.changedTouches[0].clientX - touchStartX;
        var diffY = e.changedTouches[0].clientY - touchStartY;

        // Pastikan benar-benar swipe horizontal, bukan scroll vertikal
        if (Math.abs(diffX) > 45 && Math.abs(diffX) > Math.abs(diffY) * 1.2) {
            if (diffX < 0 && typeof onSwipeLeft === 'function') {
                onSwipeLeft();
            } else if (diffX > 0 && typeof onSwipeRight === 'function') {
                onSwipeRight();
            }
        }
    }, { passive: true });
}

/* ==================== GLOBAL FUNCTIONS (UNTUK INLINE ONCLICK) ==================== */

// 1. Ganti Bahasa (Google Translate Cookie)
window.setLanguage = function(lang) {
    try {
        document.cookie = 'googtrans=/auto/' + lang + '; path=/';
        location.reload();
    } catch (e) {
        console.warn('Language switch error:', e);
    }
};

// 2. Navigasi Slide di Modal Portofolio
window.showProjectSlide = function(index) {
    var container = document.getElementById('slideshowContainer');
    var counter = document.getElementById('projectSlideCounter');
    if (!container) return;

    var slides = container.querySelectorAll('.project-slide');
    if (!slides.length) return;

    for (var i = 0; i < slides.length; i++) {
        slides[i].classList.remove('active');
        var vid = slides[i].querySelector('video');
        if (vid && typeof vid.pause === 'function') {
            vid.pause();
        }
    }

    if (index >= slides.length) {
        projectSlideIdx = 0;
    } else if (index < 0) {
        projectSlideIdx = slides.length - 1;
    } else {
        projectSlideIdx = index;
    }

    slides[projectSlideIdx].classList.add('active');
    var activeVid = slides[projectSlideIdx].querySelector('video');
    if (activeVid && typeof activeVid.play === 'function') {
        var playPromise = activeVid.play();
        if (playPromise && typeof playPromise.catch === 'function') {
            playPromise.catch(function() {});
        }
    }

    if (counter) {
        counter.style.display = slides.length > 1 ? 'inline-block' : 'none';
        counter.textContent = (projectSlideIdx + 1) + ' / ' + slides.length;
    }
};

window.changeProjectSlide = function(step) {
    if (projectSlideTotal <= 1) return;
    window.showProjectSlide(projectSlideIdx + step);
};

// 3. Buka & Tutup PDF Preview Modal (CV)
window.openPdfViewer = function(pdfUrl) {
    var cvModal = document.getElementById('cvModal');
    var pdfModal = document.getElementById('pdfViewerModal');
    var pdfFrame = document.getElementById('pdfFrame');
    var directLink = pdfModal ? pdfModal.querySelector('.pdf-open-direct') : null;

    if (cvModal) cvModal.classList.remove('open');

    if (directLink && pdfUrl) {
        directLink.setAttribute('href', pdfUrl);
    }

    if (pdfModal && pdfFrame) {
        pdfFrame.src = pdfUrl;
        pdfModal.scrollTop = 0;
        pdfModal.classList.add('open');
        document.body.style.overflow = 'hidden';
    }
};

window.closePdfViewer = function() {
    var pdfModal = document.getElementById('pdfViewerModal');
    var pdfFrame = document.getElementById('pdfFrame');

    if (pdfModal) pdfModal.classList.remove('open');
    if (pdfFrame) pdfFrame.src = '';
    document.body.style.overflow = '';
};

// 4. Lightbox Modal (Galeri Pengalaman & Sertifikat)
function updateLightboxDisplay() {
    var imgEl = document.getElementById('simpleImage');
    var pageNum = document.getElementById('simplePageNum');
    if (!imgEl || !lightboxImages.length) return;

    imgEl.style.opacity = '0.25';
    setTimeout(function() {
        imgEl.src = lightboxImages[lightboxIdx];
        imgEl.style.opacity = '1';
    }, 120);

    if (pageNum) {
        if (lightboxImages.length > 1) {
            pageNum.style.display = 'inline-block';
            pageNum.textContent = (lightboxIdx + 1) + ' / ' + lightboxImages.length;
        } else {
            pageNum.style.display = 'none';
        }
    }
}

window.openImageModal = function(el) {
    var modal = document.getElementById('simpleImageModal');
    var imgEl = document.getElementById('simpleImage');
    var prevBtn = document.getElementById('lightboxPrev');
    var nextBtn = document.getElementById('lightboxNext');
    var pageNum = document.getElementById('simplePageNum');

    if (!modal || !imgEl || !el) return;

    lightboxImages = [el.src];
    lightboxIdx = 0;

    if (prevBtn) prevBtn.style.display = 'none';
    if (nextBtn) nextBtn.style.display = 'none';
    if (pageNum) pageNum.style.display = 'none';

    imgEl.src = el.src;
    imgEl.style.opacity = '1';
    modal.scrollTop = 0;
    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
};

window.openCertModal = function(cardEl) {
    var modal = document.getElementById('simpleImageModal');
    var imgEl = document.getElementById('simpleImage');
    var prevBtn = document.getElementById('lightboxPrev');
    var nextBtn = document.getElementById('lightboxNext');

    if (!modal || !imgEl || !cardEl) return;

    var imgTag = cardEl.querySelector('img');
    if (!imgTag) return;

    var rawSlides = imgTag.getAttribute('data-slides');
    if (rawSlides) {
        lightboxImages = rawSlides
            .split(',')
            .map(function(s) { return s.trim(); })
            .filter(Boolean);
        lightboxIdx = 0;

        if (prevBtn) prevBtn.style.display = lightboxImages.length > 1 ? 'flex' : 'none';
        if (nextBtn) nextBtn.style.display = lightboxImages.length > 1 ? 'flex' : 'none';

        updateLightboxDisplay();
        modal.scrollTop = 0;
        modal.classList.add('open');
        document.body.style.overflow = 'hidden';
    } else {
        window.openImageModal(imgTag);
    }
};

window.changeCertSlide = function(step) {
    if (lightboxImages.length <= 1) return;
    lightboxIdx = (lightboxIdx + step + lightboxImages.length) % lightboxImages.length;
    updateLightboxDisplay();
};

/* ==================== INITIALIZER UTAMA ==================== */
document.addEventListener('DOMContentLoaded', function() {
    var modules = [
        initPreloader,
        initMotionReveal,
        initScrollAndNav,
        initTypedHero,
        initCounters,
        initExperienceSystem,
        initExperienceThumbsFallback,
        initPortfolioSystem,
        initCertificateVault,
        initPortfolioModal,
        initCvPdfModals,
        initLightboxEvents,
        initCookieNotice,
        initContactSubmit,
        syncLanguageButtons
    ];

    modules.forEach(function(fn) {
        try {
            fn();
        } catch (err) {
            console.warn('Module warning (' + fn.name + '):', err);
        }
    });
});

/* ==================== 1. PRELOADER & TOAST ==================== */
function initPreloader() {
    var preloader = document.getElementById('preloader');
    var toast = document.getElementById('toastNotice') || document.getElementById('toastNotification');
    var done = false;

    function hidePreloader() {
        if (done) return;
        done = true;

        if (preloader) {
            preloader.classList.add('is-done');
            preloader.classList.add('hidden');
        }

        if (toast) {
            setTimeout(function() {
                toast.classList.add('show');
                setTimeout(function() {
                    toast.classList.remove('show');
                }, 3400);
            }, 350);
        }
    }

    if (document.readyState === 'complete') {
        hidePreloader();
    } else {
        window.addEventListener('load', hidePreloader);
        setTimeout(hidePreloader, 1300);
    }
}

/* ==================== 2. SCROLL REVEAL ANIMATION ==================== */
function initMotionReveal() {
    var revealEls = document.querySelectorAll('[data-reveal]');
    if (!revealEls.length) return;

    if (!('IntersectionObserver' in window)) {
        revealEls.forEach(function(el) {
            el.classList.add('is-visible');
        });
        return;
    }

    var observer = new IntersectionObserver(function(entries, obs) {
        entries.forEach(function(entry) {
            if (entry.isIntersecting) {
                var delay = entry.target.getAttribute('data-delay');
                if (delay && window.innerWidth >= 768) {
                    entry.target.style.transitionDelay = delay + 'ms';
                }
                entry.target.classList.add('is-visible');
                obs.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.01,
        rootMargin: '0px 0px -15px 0px'
    });

    revealEls.forEach(function(el) {
        observer.observe(el);
    });

    // Pengaman: pastikan elemen yang terlewat saat scroll cepat di HP/laptop tetap muncul
    function revealPassedElements() {
        var vh = window.innerHeight || document.documentElement.clientHeight;
        revealEls.forEach(function(el) {
            if (!el.classList.contains('is-visible')) {
                var rect = el.getBoundingClientRect();
                if (rect.top < vh - 10) {
                    el.classList.add('is-visible');
                }
            }
        });
    }

    window.addEventListener('scroll', revealPassedElements, { passive: true });
    window.addEventListener('resize', revealPassedElements, { passive: true });
}

/* ==================== 3. SCROLL PROGRESS, STICKY NAV & MOBILE MENU ==================== */
function initScrollAndNav() {
    var progressBar = document.getElementById('scrollProgress') || document.querySelector('.scroll-progress-bar');
    var navbar = document.getElementById('mainNav') || document.querySelector('.site-nav');
    var backToTop = document.getElementById('backToTop');
    var sections = document.querySelectorAll('section[id]');
    var navLinks = document.querySelectorAll('.site-nav .nav-link, .navbar-custom .nav-link');
    var navCtaBtn = document.querySelector('.nav-cta-btn');
    var navCollapse = document.getElementById('navMenu') || document.getElementById('mainNavbar');

    function closeMobileNav() {
        if (navCollapse && navCollapse.classList.contains('show') && typeof bootstrap !== 'undefined' && bootstrap.Collapse) {
            bootstrap.Collapse.getOrCreateInstance(navCollapse).hide();
        }
    }

    function onScroll() {
        var y = window.scrollY || window.pageYOffset || 0;
        var maxScroll = document.documentElement.scrollHeight - window.innerHeight;
        var pct = maxScroll > 0 ? Math.min(100, Math.max(0, (y / maxScroll) * 100)) : 0;

        if (progressBar) {
            progressBar.style.width = pct + '%';
        }

        if (navbar) {
            navbar.classList.toggle('is-scrolled', y > 36);
            navbar.classList.toggle('scrolled', y > 36);
        }

        if (backToTop) {
            backToTop.classList.toggle('is-visible', y > 320);
            backToTop.classList.toggle('show', y > 320);
        }

        var offsetTrigger = window.innerWidth < 992 ? 115 : 140;
        var activeId = '';
        sections.forEach(function(sec) {
            var top = sec.offsetTop - offsetTrigger;
            var bottom = top + sec.offsetHeight;
            if (y >= top && y < bottom) {
                activeId = sec.getAttribute('id');
            }
        });

        navLinks.forEach(function(link) {
            var href = link.getAttribute('href');
            link.classList.toggle('active', Boolean(activeId && href === '#' + activeId));
        });
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    onScroll();

    if (backToTop) {
        backToTop.addEventListener('click', function() {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    navLinks.forEach(function(link) {
        link.addEventListener('click', closeMobileNav);
    });

    if (navCtaBtn) {
        navCtaBtn.addEventListener('click', closeMobileNav);
    }

    // Tutup menu mobile otomatis jika mengetuk area luar navbar
    document.addEventListener('click', function(e) {
        if (navbar && navCollapse && navCollapse.classList.contains('show')) {
            if (!navbar.contains(e.target)) {
                closeMobileNav();
            }
        }
    });
}

/* ==================== 4. TYPED.JS HERO ==================== */
function initTypedHero() {
    var target = document.querySelector('.typed-role');
    if (!target || typeof Typed === 'undefined') return;

    new Typed('.typed-role', {
        strings: [
            'Graphic Design & Visual Branding',
            'UI/UX Interface Prototyping',
            'Social Media Strategy & Content',
            'Web & Educational App Development',
            '3D Modeling & Motion Animation'
        ],
        typeSpeed: 58,
        backSpeed: 34,
        backDelay: 1500,
        loop: true
    });
}

/* ==================== 5. ANIMATED COUNTERS ==================== */
function initCounters() {
    var counters = document.querySelectorAll('.stat-counter, .counter-num');
    if (!counters.length) return;

    function runCounter(el) {
        var target = parseInt(el.getAttribute('data-target'), 10) || 0;
        var duration = 1100;
        var start = performance.now();

        function step(now) {
            var progress = Math.min((now - start) / duration, 1);
            var eased = 1 - Math.pow(1 - progress, 3);
            el.textContent = Math.floor(eased * target);
            if (progress < 1) {
                requestAnimationFrame(step);
            } else {
                el.textContent = target;
            }
        }
        requestAnimationFrame(step);
    }

    if (!('IntersectionObserver' in window)) {
        counters.forEach(runCounter);
        return;
    }

    var observer = new IntersectionObserver(function(entries, obs) {
        entries.forEach(function(entry) {
            if (entry.isIntersecting) {
                runCounter(entry.target);
                obs.unobserve(entry.target);
            }
        });
    }, { threshold: 0.2 });

    counters.forEach(function(c) {
        observer.observe(c);
    });
}

/* ==================== 6. EXPERIENCE FILTER & EXPAND ==================== */
function initExperienceSystem() {
    var filterBtns = document.querySelectorAll('.exp-filter-btn');
    var items = document.querySelectorAll('.exp-item');
    var toggleBtn = document.getElementById('toggleExpBtn');
    if (!items.length) return;

    var isExpanded = false;
    var currentFilter = 'all';
    var isId = getCurrentLanguage() === 'id';

    function renderExperience() {
        var hiddenExtraCount = 0;

        items.forEach(function(item, idx) {
            var cat = item.getAttribute('data-category');
            var isExtra = item.classList.contains('exp-extra');
            var matchesCat = currentFilter === 'all' || cat === currentFilter;

            if (!matchesCat) {
                item.classList.add('is-collapsed-item');
                item.classList.remove('item-pop-in');
                return;
            }

            if (currentFilter === 'all' && isExtra && !isExpanded) {
                item.classList.add('is-collapsed-item');
                item.classList.remove('item-pop-in');
                hiddenExtraCount++;
            } else {
                var wasHidden = item.classList.contains('is-collapsed-item');
                item.classList.remove('is-collapsed-item');
                if (wasHidden) {
                    item.classList.remove('item-pop-in');
                    void item.offsetWidth;
                    item.style.animationDelay = ((idx % 6) * 55) + 'ms';
                    item.classList.add('item-pop-in');
                }
            }
        });

        if (toggleBtn) {
            if (currentFilter !== 'all') {
                toggleBtn.style.display = 'none';
            } else {
                toggleBtn.style.display = 'inline-flex';
                toggleBtn.classList.toggle('is-expanded', isExpanded);
                var labelEl = toggleBtn.querySelector('.expand-label');
                var countEl = toggleBtn.querySelector('.expand-count');
                if (labelEl) {
                    if (isId) {
                        labelEl.textContent = isExpanded ? 'Tampilkan Lebih Ringkas' : 'Lihat Semua Pengalaman';
                    } else {
                        labelEl.textContent = isExpanded ? 'Show Fewer Experiences' : 'View All Experiences';
                    }
                }
                if (countEl) {
                    if (isId) {
                        countEl.textContent = isExpanded ? items.length + ' Ditampilkan' : '+' + hiddenExtraCount + ' Lainnya';
                    } else {
                        countEl.textContent = isExpanded ? items.length + ' Shown' : '+' + hiddenExtraCount + ' More';
                    }
                }
            }
        }
    }

    filterBtns.forEach(function(btn) {
        btn.addEventListener('click', function() {
            filterBtns.forEach(function(b) { b.classList.remove('active'); });
            btn.classList.add('active');
            currentFilter = btn.getAttribute('data-filter') || 'all';
            renderExperience();

            // Geser tab aktif ke tengah secara halus pada tampilan mobile
            if (window.innerWidth < 768 && typeof btn.scrollIntoView === 'function') {
                btn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
            }
        });
    });

    if (toggleBtn) {
        toggleBtn.addEventListener('click', function() {
            isExpanded = !isExpanded;
            renderExperience();
            if (!isExpanded) {
                var orgSec = document.getElementById('organization');
                if (orgSec) orgSec.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    }

    renderExperience();
}

/* ==================== 6B. AUTO-HIDE BROKEN EXPERIENCE THUMBS ==================== */
function initExperienceThumbsFallback() {
    var thumbGroups = document.querySelectorAll('.exp-thumbs');
    if (!thumbGroups.length) return;

    function syncThumbGroup(group) {
        var imgs = group.querySelectorAll('.exp-thumb-img');
        var visibleCount = 0;

        imgs.forEach(function(img) {
            if (img.style.display !== 'none') {
                visibleCount++;
            }
        });

        // Tetap pertahankan grid 3 kolom dari CSS agar foto tidak melebar 1 baris penuh
        if (visibleCount === 0) {
            group.style.display = 'none';
        } else {
            group.style.display = '';
        }
    }

    thumbGroups.forEach(function(group) {
        var imgs = group.querySelectorAll('.exp-thumb-img');
        imgs.forEach(function(img) {
            function hideBroken() {
                img.style.display = 'none';
                syncThumbGroup(group);
            }

            img.addEventListener('error', hideBroken);

            if (img.complete && img.naturalWidth === 0) {
                hideBroken();
            }
        });
    });
}

/* ==================== 7. PORTFOLIO FILTER & EXPAND ==================== */
function initPortfolioSystem() {
    var filterBtns = document.querySelectorAll('.port-filter-btn');
    var items = document.querySelectorAll('.port-item');
    var toggleBtn = document.getElementById('togglePortBtn');
    if (!items.length) return;

    var isExpanded = false;
    var currentFilter = 'all';
    var isId = getCurrentLanguage() === 'id';

    function renderPortfolio() {
        var hiddenExtraCount = 0;

        items.forEach(function(item, idx) {
            var cat = item.getAttribute('data-category');
            var isExtra = item.classList.contains('port-extra');
            var matchesCat = currentFilter === 'all' || cat === currentFilter;

            if (!matchesCat) {
                item.classList.add('is-collapsed-item');
                item.classList.remove('item-pop-in');
                return;
            }

            if (currentFilter === 'all' && isExtra && !isExpanded) {
                item.classList.add('is-collapsed-item');
                item.classList.remove('item-pop-in');
                hiddenExtraCount++;
            } else {
                var wasHidden = item.classList.contains('is-collapsed-item');
                item.classList.remove('is-collapsed-item');
                if (wasHidden) {
                    item.classList.remove('item-pop-in');
                    void item.offsetWidth;
                    item.style.animationDelay = ((idx % 6) * 50) + 'ms';
                    item.classList.add('item-pop-in');
                }
            }
        });

        if (toggleBtn) {
            if (currentFilter !== 'all') {
                toggleBtn.style.display = 'none';
            } else {
                toggleBtn.style.display = 'inline-flex';
                toggleBtn.classList.toggle('is-expanded', isExpanded);
                var labelEl = toggleBtn.querySelector('.expand-label');
                var countEl = toggleBtn.querySelector('.expand-count');
                if (labelEl) {
                    if (isId) {
                        labelEl.textContent = isExpanded ? 'Tampilkan Karya Pilihan Saja' : 'Eksplorasi Semua Proyek';
                    } else {
                        labelEl.textContent = isExpanded ? 'Show Highlighted Works Only' : 'Explore All Projects';
                    }
                }
                if (countEl) {
                    if (isId) {
                        countEl.textContent = isExpanded ? items.length + ' Proyek' : '+' + hiddenExtraCount + ' Proyek';
                    } else {
                        countEl.textContent = isExpanded ? items.length + ' Projects' : '+' + hiddenExtraCount + ' Projects';
                    }
                }
            }
        }
    }

    filterBtns.forEach(function(btn) {
        btn.addEventListener('click', function() {
            filterBtns.forEach(function(b) { b.classList.remove('active'); });
            btn.classList.add('active');
            currentFilter = btn.getAttribute('data-filter') || 'all';
            renderPortfolio();

            if (window.innerWidth < 768 && typeof btn.scrollIntoView === 'function') {
                btn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
            }
        });
    });

    if (toggleBtn) {
        toggleBtn.addEventListener('click', function() {
            isExpanded = !isExpanded;
            renderPortfolio();
            if (!isExpanded) {
                var portSec = document.getElementById('portfolio');
                if (portSec) portSec.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    }

    renderPortfolio();
}

/* ==================== 8. CERTIFICATES VAULT DRAWER ==================== */
function initCertificateVault() {
    var toggleBtn = document.getElementById('toggleCertBtn');
    var drawer = document.getElementById('certExpandWrap');
    if (!toggleBtn || !drawer) return;

    var isOpen = false;
    var isId = getCurrentLanguage() === 'id';

    function syncLabel() {
        var label = toggleBtn.querySelector('.cert-btn-text');
        if (!label) return;
        if (isId) {
            label.textContent = isOpen ? 'Tutup Daftar Sertifikat' : 'Lihat Prestasi & Sertifikat';
        } else {
            label.textContent = isOpen ? 'Hide Achievements & Certificates' : 'View Achievements & Certificates';
        }
    }

    syncLabel();

    toggleBtn.addEventListener('click', function() {
        isOpen = !isOpen;
        drawer.classList.toggle('is-open', isOpen);
        toggleBtn.classList.toggle('is-expanded', isOpen);
        toggleBtn.setAttribute('aria-expanded', String(isOpen));
        syncLabel();

        if (isOpen) {
            setTimeout(function() {
                drawer.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            }, 220);
        }
    });
}

/* ==================== 9. PORTFOLIO DETAIL MODAL (TAP + SWIPE READY) ==================== */
function initPortfolioModal() {
    var modal = document.getElementById('portfolioModal');
    var modalPanel = modal ? modal.querySelector('.project-modal-panel') : null;
    var infoPane = modal ? modal.querySelector('.project-info-pane') : null;
    var closeBtn = document.getElementById('closePortfolioModal');
    var workCards = document.querySelectorAll('.work-card');
    var titleEl = document.getElementById('popupTitle');
    var catEl = document.getElementById('popupCategory');
    var descEl = document.getElementById('popupDesc');
    var slideshowContainer = document.getElementById('slideshowContainer');
    var techContainer = document.getElementById('techStackIcons');
    var liveLinkBtn = document.getElementById('modalLiveLink');
    var discussBtn = document.getElementById('modalDiscussBtn');

    if (!modal || !slideshowContainer) return;

    function closeProjectModal() {
        modal.classList.remove('open');
        if (modalPanel) {
            modalPanel.classList.remove('is-landscape-16x9');
        }
        if (liveLinkBtn) {
            liveLinkBtn.classList.add('d-none');
            liveLinkBtn.setAttribute('href', '#');
        }
        document.body.style.overflow = '';
        slideshowContainer.querySelectorAll('video').forEach(function(v) {
            if (typeof v.pause === 'function') v.pause();
        });
    }

    function openProjectFromTrigger(trigger) {
        if (!trigger) return;

        var title = trigger.getAttribute('data-title') || 'Project Detail';
        var cat = trigger.getAttribute('data-cat-label') || 'Featured Work';
        var desc = trigger.getAttribute('data-desc') || '';
        var rawImgs = trigger.getAttribute('data-img') || '';
        var rawTech = trigger.getAttribute('data-tech') || '';
        var fitMode = trigger.getAttribute('data-fit') || '';
        var liveUrl = (trigger.getAttribute('data-url') || '').trim();

        // Aktifkan bingkai landscape 16:9 khusus proyek bertanda data-fit="auto" / "16x9"
        if (modalPanel) {
            modalPanel.classList.toggle('is-landscape-16x9', fitMode === 'auto' || fitMode === '16x9');
        }

        // Tampilkan tombol Visit Live Website jika proyek memiliki link live
        if (liveLinkBtn) {
            if (liveUrl) {
                liveLinkBtn.setAttribute('href', liveUrl);
                liveLinkBtn.classList.remove('d-none');
            } else {
                liveLinkBtn.setAttribute('href', '#');
                liveLinkBtn.classList.add('d-none');
            }
        }

        var mediaList = rawImgs
            .split(',')
            .map(function(s) { return s.trim(); })
            .filter(Boolean);

        projectSlideTotal = mediaList.length;

        if (titleEl) titleEl.textContent = title;
        if (catEl) catEl.textContent = cat;
        if (descEl) descEl.textContent = desc;

        var safeTitle = escapeAttr(title);
        var slidesHtml = '';

        mediaList.forEach(function(src, i) {
            var activeClass = i === 0 ? ' active' : '';
            var safeSrc = escapeAttr(src);
            if (src.toLowerCase().endsWith('.mp4')) {
                slidesHtml +=
                    '<div class="project-slide' + activeClass + '">' +
                    '<video controls muted loop playsinline>' +
                    '<source src="' + safeSrc + '" type="video/mp4">' +
                    '</video>' +
                    '</div>';
            } else {
                slidesHtml +=
                    '<div class="project-slide' + activeClass + '">' +
                    '<img src="' + safeSrc + '" alt="' + safeTitle + '">' +
                    '</div>';
            }
        });

        if (mediaList.length > 1) {
            slidesHtml +=
                '<button type="button" class="slide-btn prev" onclick="changeProjectSlide(-1)" aria-label="Previous slide">' +
                '<i class="bx bx-chevron-left"></i>' +
                '</button>' +
                '<button type="button" class="slide-btn next" onclick="changeProjectSlide(1)" aria-label="Next slide">' +
                '<i class="bx bx-chevron-right"></i>' +
                '</button>';
        }

        slideshowContainer.innerHTML = slidesHtml;

        if (techContainer) {
            var techList = rawTech
                .split(',')
                .map(function(s) { return s.trim(); })
                .filter(Boolean);

            if (techList.length) {
                techContainer.innerHTML = techList.map(function(src) {
                    return '<img src="' + escapeAttr(src) + '" alt="Software" class="tech-logo-modal" onerror="this.style.display=\'none\'">';
                }).join('');
            } else {
                techContainer.innerHTML = '<span class="text-muted small">Custom Workflow</span>';
            }
        }

        projectSlideIdx = 0;
        window.showProjectSlide(0);

        modal.scrollTop = 0;
        if (infoPane) infoPane.scrollTop = 0;
        modal.classList.add('open');
        document.body.style.overflow = 'hidden';
    }

    // Seluruh kartu proyek bisa langsung diklik/tap (desktop, tablet, maupun HP)
    workCards.forEach(function(card) {
        var trigger = card.querySelector('.portfolio-trigger');
        if (!trigger) return;

        card.addEventListener('click', function(e) {
            e.preventDefault();
            openProjectFromTrigger(trigger);
        });

        var arrow = card.querySelector('.work-arrow');
        if (arrow) {
            arrow.setAttribute('tabindex', '0');
            arrow.addEventListener('keydown', function(e) {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    openProjectFromTrigger(trigger);
                }
            });
        }
    });

    // Dukungan geser jari kiri/kanan pada slideshow proyek di HP & Tablet
    attachHorizontalSwipe(
        slideshowContainer,
        function() { window.changeProjectSlide(1); },
        function() { window.changeProjectSlide(-1); }
    );

    if (closeBtn) closeBtn.addEventListener('click', closeProjectModal);
    if (discussBtn) discussBtn.addEventListener('click', closeProjectModal);
    modal.addEventListener('click', function(e) {
        if (e.target === modal) closeProjectModal();
    });
}

/* ==================== 10. CV & PDF MODAL EVENTS ==================== */
function initCvPdfModals() {
    var cvModal = document.getElementById('cvModal');
    var pdfModal = document.getElementById('pdfViewerModal');
    var openTriggers = document.querySelectorAll('.open-cv-trigger');
    var closeCvBtn = document.getElementById('closeCvModal');
    var closePdfBtn = document.getElementById('closePdfModal');

    function closeCv() {
        if (cvModal) {
            cvModal.classList.remove('open');
            document.body.style.overflow = '';
        }
    }

    openTriggers.forEach(function(btn) {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            if (cvModal) {
                cvModal.scrollTop = 0;
                cvModal.classList.add('open');
                document.body.style.overflow = 'hidden';
            }
        });
    });

    if (closeCvBtn) closeCvBtn.addEventListener('click', closeCv);
    if (closePdfBtn) closePdfBtn.addEventListener('click', window.closePdfViewer);

    if (cvModal) {
        cvModal.addEventListener('click', function(e) {
            if (e.target === cvModal) closeCv();
        });
    }

    if (pdfModal) {
        pdfModal.addEventListener('click', function(e) {
            if (e.target === pdfModal) window.closePdfViewer();
        });
    }
}

/* ==================== 11. LIGHTBOX CLOSE, SWIPE & KEYBOARD CONTROLS ==================== */
function initLightboxEvents() {
    var modal = document.getElementById('simpleImageModal');
    var stage = modal ? modal.querySelector('.lightbox-stage') : null;
    var closeBtn = document.getElementById('closeSimpleModal');

    function closeLightbox() {
        if (modal) {
            modal.classList.remove('open');
            document.body.style.overflow = '';
        }
    }

    if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
    if (modal) {
        modal.addEventListener('click', function(e) {
            if (e.target === modal) closeLightbox();
        });
    }

    // Dukungan geser jari kiri/kanan pada lightbox sertifikat di HP & Tablet
    attachHorizontalSwipe(
        stage || modal,
        function() { window.changeCertSlide(1); },
        function() { window.changeCertSlide(-1); }
    );

    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            document.querySelectorAll('.custom-modal.open').forEach(function(m) {
                m.classList.remove('open');
                m.querySelectorAll('video').forEach(function(v) {
                    if (typeof v.pause === 'function') v.pause();
                });
                var panel = m.querySelector('.project-modal-panel');
                if (panel) panel.classList.remove('is-landscape-16x9');
            });
            var liveBtn = document.getElementById('modalLiveLink');
            if (liveBtn) {
                liveBtn.classList.add('d-none');
                liveBtn.setAttribute('href', '#');
            }
            var pdfFrame = document.getElementById('pdfFrame');
            if (pdfFrame) pdfFrame.src = '';
            document.body.style.overflow = '';
        } else if (modal && modal.classList.contains('open')) {
            if (e.key === 'ArrowRight') window.changeCertSlide(1);
            if (e.key === 'ArrowLeft') window.changeCertSlide(-1);
        } else {
            var pModal = document.getElementById('portfolioModal');
            if (pModal && pModal.classList.contains('open') && projectSlideTotal > 1) {
                if (e.key === 'ArrowRight') window.changeProjectSlide(1);
                if (e.key === 'ArrowLeft') window.changeProjectSlide(-1);
            }
        }
    });
}

/* ==================== 12. LANGUAGE BUTTON STATE ==================== */
function syncLanguageButtons() {
    var lang = getCurrentLanguage();
    var enBtn = document.getElementById('btn-en');
    var idBtn = document.getElementById('btn-id');
    if (enBtn && idBtn) {
        enBtn.classList.toggle('active', lang === 'en');
        idBtn.classList.toggle('active', lang === 'id');
    }
}

/* ==================== 13. COOKIE BANNER ==================== */
function initCookieNotice() {
    var banner = document.getElementById('cookieNotice') || document.getElementById('cookieBanner');
    var acceptBtn = document.getElementById('cookieAcceptBtn');
    if (!banner || !acceptBtn) return;

    if (!localStorage.getItem('neisyaEditorialCookie')) {
        setTimeout(function() {
            banner.classList.add('active');
        }, 2200);
    }

    acceptBtn.addEventListener('click', function() {
        banner.classList.remove('active');
        localStorage.setItem('neisyaEditorialCookie', 'true');
    });
}

/* ==================== 14. CONTACT FORM CONFETTI ==================== */
function initContactSubmit() {
    var form = document.getElementById('contactForm');
    if (!form) return;

    form.addEventListener('submit', function() {
        if (typeof confetti === 'function') {
            confetti({
                particleCount: 80,
                spread: 65,
                origin: { y: 0.7 },
                colors: ['#0e2340', '#1d4ed8', '#dc2626', '#e6f0fc']
            });
        }
    });
}
