document.addEventListener('DOMContentLoaded', () => {
    const navbar = document.getElementById('navbar');

    if (navbar) {
        window.addEventListener('scroll', () => {
            navbar.classList.toggle('scrolled', window.scrollY > 40);
        }, { passive: true });
    }

    const toggle = document.getElementById('nav-toggle');
    const navLinks = document.querySelector('.nav-links');

    if (toggle && navLinks) {
        const closeMenu = () => {
            navLinks.classList.remove('open');
            toggle.classList.remove('open');
            toggle.setAttribute('aria-expanded', 'false');
        };

        const openMenu = () => {
            navLinks.classList.add('open');
            toggle.classList.add('open');
            toggle.setAttribute('aria-expanded', 'true');
        };

        toggle.setAttribute('aria-expanded', 'false');

        toggle.addEventListener('click', () => {
            if (navLinks.classList.contains('open')) {
                closeMenu();
            } else {
                openMenu();
            }
        });

        navLinks.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', closeMenu);
        });

        document.addEventListener('click', event => {
            if (!navLinks.classList.contains('open')) return;
            if (navLinks.contains(event.target) || toggle.contains(event.target)) return;

            closeMenu();
        });

        document.addEventListener('keydown', event => {
            if (event.key === 'Escape') {
                closeMenu();
            }
        });

        window.addEventListener('hashchange', closeMenu);
        window.addEventListener('resize', () => {
            if (window.innerWidth > 920) {
                closeMenu();
            }
        });
    }

    const animatedImages = document.querySelectorAll('.section-gesture .image-frame');

    if (animatedImages.length) {
        if (!('IntersectionObserver' in window)) {
            animatedImages.forEach(image => image.classList.add('is-visible'));
            return;
        }

        const observer = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;

                entry.target.classList.add('is-visible');
                observer.unobserve(entry.target);
            });
        }, {
            threshold: 0.28,
            rootMargin: '0px 0px -8% 0px'
        });

        animatedImages.forEach(image => {
            observer.observe(image);
        });
    }

    const cookieNotice = document.getElementById('cookie-notice');
    const cookieAccept = document.getElementById('cookie-accept');
    const cookieStorageKey = 'adriaticaCookieNoticeAccepted';

    if (cookieNotice && cookieAccept && localStorage.getItem(cookieStorageKey) !== '1') {
        cookieNotice.hidden = false;

        cookieAccept.addEventListener('click', () => {
            localStorage.setItem(cookieStorageKey, '1');
            cookieNotice.classList.add('is-hidden');

            setTimeout(() => {
                cookieNotice.hidden = true;
            }, 220);
        });
    }
});

window.toggleProductDetails = function toggleProductDetails(card) {
    const wasActive = card.classList.contains('active');

    document.querySelectorAll('.product-card.active').forEach(activeCard => {
        activeCard.classList.remove('active');
    });

    if (!wasActive) {
        card.classList.add('active');

        setTimeout(() => {
            const offsetTop = card.getBoundingClientRect().top;

            if (offsetTop < 82) {
                window.scrollBy({ top: offsetTop - 92, behavior: 'smooth' });
            }
        }, 80);
    }
};
