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
        toggle.addEventListener('click', () => {
            navLinks.classList.toggle('open');
        });

        navLinks.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => navLinks.classList.remove('open'));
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
