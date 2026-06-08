document.addEventListener('DOMContentLoaded', () => {
    const revealFonts = () => {
        document.documentElement.classList.remove('fonts-loading');
        document.documentElement.classList.add('fonts-ready');
    };

    if (document.fonts && document.fonts.ready) {
        document.fonts.ready.finally(revealFonts);
        window.setTimeout(revealFonts, 1400);
    } else {
        revealFonts();
    }

    const navbar = document.getElementById('navbar');
    const hero = document.querySelector('.hero');
    const heroSlides = hero ? Array.from(hero.querySelectorAll('.hero-slide')) : [];
    const heroImages = heroSlides.map(slide => slide.querySelector('img')).filter(Boolean);
    let heroRotationTimer;

    const warmHeroImageCache = async imageUrls => {
        if (!('caches' in window) || !window.isSecureContext) return;

        try {
            const cache = await caches.open('adriatica-hero-images-v1');
            await Promise.all(imageUrls.map(async url => {
                const request = new Request(url, { cache: 'reload' });
                const cached = await cache.match(request);

                if (!cached) {
                    await cache.add(request);
                }
            }));
        } catch (error) {
            // Image preloading below is enough when persistent Cache API is unavailable.
        }
    };

    const loadHeroImage = image => {
        if (image.complete && image.naturalWidth > 0) {
            return (image.decode ? image.decode().catch(() => undefined) : Promise.resolve()).then(() => image);
        }

        if (image.complete && image.naturalWidth === 0) {
            return Promise.reject(new Error('Hero image unavailable'));
        }

        return new Promise((resolve, reject) => {
            image.addEventListener('load', () => resolve(image), { once: true });
            image.addEventListener('error', reject, { once: true });
        }).then(loadedImage => (
            loadedImage.decode
                ? loadedImage.decode().catch(() => undefined).then(() => loadedImage)
                : loadedImage
        ));
    };

    const setActiveHeroSlide = slide => {
        heroSlides.forEach(heroSlide => {
            heroSlide.classList.toggle('is-active', heroSlide === slide);
        });
    };

    if (hero && heroImages.length) {
        const heroUrls = heroImages.map(image => image.currentSrc || image.src);
        const loadedSlides = [];
        let activeIndex = 0;

        warmHeroImageCache(heroUrls);

        heroImages.forEach(image => {
            loadHeroImage(image).then(loadedImage => {
                const slide = loadedImage.closest('.hero-slide');

                if (!slide) return;

                slide.classList.add('is-loaded');
                loadedSlides.push(slide);

                if (!hero.classList.contains('is-ready')) {
                    hero.classList.add('is-ready');
                    setActiveHeroSlide(slide);
                }

                if (loadedSlides.length > 1 && !heroRotationTimer) {
                    heroRotationTimer = window.setInterval(() => {
                        activeIndex = (activeIndex + 1) % loadedSlides.length;
                        setActiveHeroSlide(loadedSlides[activeIndex]);
                    }, 6000);
                }
            }).catch(() => {
                const slide = image.closest('.hero-slide');

                if (slide) {
                    slide.classList.add('is-unavailable');
                }
            });
        });
    }

    const gesture = document.querySelector('.section-gesture .image-pair');
    const gestureFrames = gesture ? Array.from(gesture.querySelectorAll('.image-frame')) : [];
    const gestureCaption = gesture ? gesture.querySelector('.gesture-caption') : null;

    if (gesture && gestureFrames.length && gestureCaption) {
        let gestureIndex = 0;
        let captionLocked = false;
        let pointerInside = false;
        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const shouldPauseGesture = () => captionLocked || pointerInside || gesture.classList.contains('caption-visible');

        const setGestureCaption = frame => {
            gestureCaption.textContent = frame.dataset.caption || '';
        };

        const setActiveGestureFrame = index => {
            gestureIndex = index % gestureFrames.length;

            gestureFrames.forEach((frame, frameIndex) => {
                frame.classList.toggle('is-active', frameIndex === gestureIndex);
            });

            setGestureCaption(gestureFrames[gestureIndex]);
        };

        const openCaption = locked => {
            captionLocked = locked || captionLocked;
            gesture.classList.add('caption-visible');
            gesture.setAttribute('aria-expanded', 'true');
        };

        const closeCaption = () => {
            if (captionLocked || pointerInside) return;

            gesture.classList.remove('caption-visible');
            gesture.setAttribute('aria-expanded', 'false');
        };

        gesture.classList.add('gesture-ready');
        setActiveGestureFrame(0);

        if (!reduceMotion && gestureFrames.length > 1) {
            window.setInterval(() => {
                if (shouldPauseGesture()) return;

                setActiveGestureFrame(gestureIndex + 1);
            }, 6000);
        }

        gesture.addEventListener('pointerenter', event => {
            if (event.pointerType === 'touch') return;

            pointerInside = true;
            openCaption(false);
        });

        gesture.addEventListener('pointerleave', event => {
            if (event.pointerType === 'touch') return;

            pointerInside = false;
            closeCaption();
        });

        gesture.addEventListener('focus', () => {
            pointerInside = true;
            openCaption(false);
        });

        gesture.addEventListener('blur', () => {
            pointerInside = false;
            closeCaption();
        });

        gesture.addEventListener('click', () => {
            captionLocked = !captionLocked;

            if (captionLocked) {
                openCaption(true);
            } else {
                gesture.classList.remove('caption-visible');
                gesture.setAttribute('aria-expanded', 'false');
            }
        });

        gesture.addEventListener('keydown', event => {
            if (event.key !== 'Enter' && event.key !== ' ') return;

            event.preventDefault();
            gesture.click();
        });
    }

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
