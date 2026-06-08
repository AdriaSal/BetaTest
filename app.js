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
    const gestureTrack = gesture ? gesture.querySelector('.gesture-track') : null;
    const realGestureSlides = gestureTrack ? Array.from(gestureTrack.querySelectorAll('.gesture-slide')) : [];

    if (gestureTrack && realGestureSlides.length) {
        const realCount = realGestureSlides.length;
        const hasLoop = realCount > 1;
        let realIndex = 0;
        let bufferIndex = hasLoop ? 1 : 0;
        let transitionFallbackTimer;
        let isGestureAnimating = false;
        let queuedGestureDirection = 0;
        let pointerStartX = 0;
        let isDraggingGesture = false;
        const prevButton = gesture.querySelector('[data-gesture-prev]');
        const nextButton = gesture.querySelector('[data-gesture-next]');
        const gestureCaptions = Array.from(gesture.querySelectorAll('.gesture-caption'));
        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const gestureTransitionFallbackMs = 1700;

        realGestureSlides.forEach((slide, slideIndex) => {
            slide.dataset.slideIndex = String(slideIndex);
        });

        if (hasLoop) {
            const firstClone = realGestureSlides[0].cloneNode(true);
            const lastClone = realGestureSlides[realCount - 1].cloneNode(true);

            firstClone.dataset.slideIndex = '0';
            lastClone.dataset.slideIndex = String(realCount - 1);
            firstClone.setAttribute('aria-hidden', 'true');
            lastClone.setAttribute('aria-hidden', 'true');
            gestureTrack.prepend(lastClone);
            gestureTrack.append(firstClone);
        }

        const renderGesture = () => {
            gestureTrack.style.transform = `translate3d(${-bufferIndex * 100}%, 0, 0)`;

            gestureCaptions.forEach((caption, captionIndex) => {
                caption.classList.toggle('is-active', captionIndex === realIndex);
            });
        };

        const jumpGestureBuffer = index => {
            bufferIndex = index;
            gestureTrack.classList.add('is-jumping');
            renderGesture();
            gestureTrack.offsetHeight;
            gestureTrack.classList.remove('is-jumping');
        };

        const finishGestureTransition = () => {
            window.clearTimeout(transitionFallbackTimer);
            transitionFallbackTimer = undefined;

            if (bufferIndex === 0) {
                jumpGestureBuffer(realCount);
            } else if (bufferIndex === realCount + 1) {
                jumpGestureBuffer(1);
            }

            isGestureAnimating = false;

            if (queuedGestureDirection) {
                const nextDirection = queuedGestureDirection;
                queuedGestureDirection = 0;
                window.requestAnimationFrame(() => moveGesture(nextDirection));
            }
        };

        const moveGesture = (direction, shouldQueue = true) => {
            if (!hasLoop) return;

            if (isGestureAnimating) {
                if (shouldQueue) {
                    queuedGestureDirection = direction;
                }

                return;
            }

            realIndex = (realIndex + direction + realCount) % realCount;
            bufferIndex += direction;

            if (reduceMotion) {
                jumpGestureBuffer(realIndex + 1);
                return;
            }

            isGestureAnimating = true;
            renderGesture();
            transitionFallbackTimer = window.setTimeout(finishGestureTransition, gestureTransitionFallbackMs);
        };

        const handleManualGestureMove = direction => {
            moveGesture(direction);
        };

        prevButton?.addEventListener('click', () => {
            handleManualGestureMove(-1);
        });

        nextButton?.addEventListener('click', () => {
            handleManualGestureMove(1);
        });

        gestureTrack.addEventListener('transitionend', event => {
            if (event.propertyName !== 'transform' || !hasLoop) return;

            finishGestureTransition();
        });

        gestureTrack.addEventListener('pointerdown', event => {
            if (isGestureAnimating) return;

            pointerStartX = event.clientX;
            isDraggingGesture = true;
            gestureTrack.setPointerCapture?.(event.pointerId);
        });

        gestureTrack.addEventListener('pointerup', event => {
            if (!isDraggingGesture) return;

            const deltaX = event.clientX - pointerStartX;

            if (Math.abs(deltaX) > 42) {
                moveGesture(deltaX < 0 ? 1 : -1);
            }

            isDraggingGesture = false;
        });

        gestureTrack.addEventListener('pointercancel', () => {
            isDraggingGesture = false;
        });

        jumpGestureBuffer(bufferIndex);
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
    }
};
