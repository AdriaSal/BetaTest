/**
 * Adriatica Salumi — app.js v2.1
 */

document.addEventListener('DOMContentLoaded', () => {

    // ── Navbar scroll ───────────────────────────────────────
    const navbar = document.getElementById('navbar');
    window.addEventListener('scroll', () => {
        navbar.classList.toggle('scrolled', window.scrollY > 40);
    }, { passive: true });

    // ── Mobile nav toggle ───────────────────────────────────
    const toggle   = document.getElementById('nav-toggle');
    const navLinks = document.querySelector('.nav-links');

    if (toggle && navLinks) {
        toggle.addEventListener('click', () => navLinks.classList.toggle('open'));
        navLinks.querySelectorAll('a').forEach(a =>
            a.addEventListener('click', () => navLinks.classList.remove('open'))
        );
    }

    const heroCarousel = document.querySelector('.hero-carousel');

    if (heroCarousel) {
        heroCarousel.addEventListener('click', event => {
            if (!window.matchMedia('(hover: none)').matches) return;

            event.stopPropagation();
            heroCarousel.classList.toggle('caption-visible');
        });

        document.addEventListener('click', () => {
            heroCarousel.classList.remove('caption-visible');
        });
    }
});

/**
 * Accordion prodotti. Chiamato onclick inline.
 */
window.toggleProductDetails = function(card) {
    const isActive = card.classList.contains('active');

    document.querySelectorAll('.product-card.active').forEach(c => c.classList.remove('active'));

    if (!isActive) {
        card.classList.add('active');
        // Porta la card in vista se finisce sotto la navbar
        setTimeout(() => {
            const top = card.getBoundingClientRect().top;
            if (top < 70) {
                window.scrollBy({ top: top - 80, behavior: 'smooth' });
            }
        }, 60);
    }
};
