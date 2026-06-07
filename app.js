/**
 * Adriatica Salumi — app.js v2.0
 * Pulito, leggibile, nessuna animazione SVG giocosa.
 */

document.addEventListener('DOMContentLoaded', () => {

    // ── 1. NAVBAR scroll effect ─────────────────────────────
    const navbar = document.getElementById('navbar');
    const onScroll = () => {
        navbar.classList.toggle('scrolled', window.scrollY > 40);
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    // ── 2. MOBILE nav toggle ────────────────────────────────
    const toggle = document.getElementById('nav-toggle');
    const navLinks = document.querySelector('.nav-links');

    if (toggle && navLinks) {
        toggle.addEventListener('click', () => {
            navLinks.classList.toggle('open');
        });

        // Chiude il menu al click su un link
        navLinks.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => navLinks.classList.remove('open'));
        });
    }

    // ── 3. SCROLL REVEAL ────────────────────────────────────
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                revealObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.08 });

    document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

    // ── 4. PRODUCT ACCORDION ────────────────────────────────
    // Gestito globalmente per semplicità
});

/**
 * Apre/chiude un prodotto. Chiamato inline nell'HTML.
 * @param {HTMLElement} header — l'elemento .product-row-header cliccato
 */
function toggleProduct(header) {
    const row = header.closest('.product-row');
    const isOpen = row.classList.contains('open');

    // Chiudi tutti
    document.querySelectorAll('.product-row.open').forEach(r => r.classList.remove('open'));

    // Apri questo se era chiuso
    if (!isOpen) {
        row.classList.add('open');

        // Scroll morbido per portare la card in vista
        setTimeout(() => {
            const rect = row.getBoundingClientRect();
            const navH = 64;
            if (rect.top < navH + 20) {
                window.scrollTo({ top: window.scrollY + rect.top - navH - 20, behavior: 'smooth' });
            }
        }, 50);
    }
}