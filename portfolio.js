(function () {
    // Hero iMessage bubble: typing dots for 3s then "Scroll to explore :)"
    const heroImessage = document.getElementById('hero-imessage');
    if (heroImessage) {
        setTimeout(() => {
            heroImessage.classList.remove('is-typing');
        }, 3000);
        heroImessage.addEventListener('click', () => {
            document.getElementById('about')?.scrollIntoView({ behavior: 'smooth' });
        });
    }

    // Scroll-linked shared-element portrait glide (GIFs tuck in -> Hero -> About)
    const heroPortrait = document.querySelector('.hero-portrait-img');
    const aboutPortrait = document.querySelector('.about-cartoon-img');
    const gifWrap = document.querySelector('.hero-gif-stickers');
    const gifStickers = gifWrap ? Array.from(gifWrap.querySelectorAll('.hero-gif-sticker')) : [];
    const gifBaseRot = [-11, 9, -7, 8, -9, -8, 10];

    if (heroPortrait && aboutPortrait) {
        const flyer = document.createElement('img');
        flyer.src = heroPortrait.getAttribute('src') || 'watercolor portrait.png';
        flyer.alt = '';
        flyer.setAttribute('aria-hidden', 'true');
        flyer.className = 'hero-portrait-img scroll-portrait-flyer';
        document.body.appendChild(flyer);
        document.body.classList.add('has-scroll-portrait');

        let rafId = 0;
        const updatePortraitGlide = () => {
            rafId = 0;
            const sy = window.scrollY || window.pageYOffset || 0;
            const srcRect = heroPortrait.getBoundingClientRect();
            const dstRect = aboutPortrait.getBoundingClientRect();

            if (!srcRect.width || !dstRect.width) return;

            const dstDocTop = dstRect.top + sy;
            const endScroll = Math.max(220, dstDocTop - Math.min(window.innerHeight * 0.28, 220));
            const rawP = Math.min(1, Math.max(0, sy / endScroll));

            // Phase 1 (0 -> 0.34): GIF stickers glide into the circular portrait frame
            const gifP = Math.min(1, Math.max(0, rawP / 0.34));
            const gt = 1 - Math.pow(1 - gifP, 3);
            if (gifWrap && gifStickers.length) {
                const wrapRect = gifWrap.getBoundingClientRect();
                const cx = srcRect.left + srcRect.width / 2;
                const cy = srcRect.top + srcRect.height / 2;
                gifStickers.forEach((sticker, idx) => {
                    const baseX = sticker._dragX || 0;
                    const baseY = sticker._dragY || 0;
                    const baseRot = gifBaseRot[idx] || 0;
                    if (gifP <= 0.001) {
                        sticker.style.transform = (baseX || baseY)
                            ? `translate3d(${baseX.toFixed(2)}px, ${baseY.toFixed(2)}px, 0) rotate(${baseRot}deg)`
                            : '';
                        sticker.style.opacity = '';
                        sticker.style.pointerEvents = '';
                        return;
                    }
                    const sx = wrapRect.left + sticker.offsetLeft + sticker.offsetWidth / 2 + baseX;
                    const syCenter = wrapRect.top + sticker.offsetTop + sticker.offsetHeight / 2 + baseY;
                    const dx = baseX + (cx - sx) * gt;
                    const dy = baseY + (cy - syCenter) * gt;
                    const sc = 1 - 0.82 * gt;
                    const rot = baseRot * (1 - gt);
                    sticker.style.transform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0) scale(${sc.toFixed(3)}) rotate(${rot.toFixed(1)}deg)`;
                    sticker.style.opacity = String(Math.max(0, 1 - Math.pow(gifP, 1.5)).toFixed(3));
                    sticker.style.pointerEvents = gifP > 0.2 ? 'none' : '';
                });
            }

            // Phase 2 (0.28 -> 1.0): Circular portrait glides down into About section
            const portraitP = Math.min(1, Math.max(0, (rawP - 0.28) / 0.72));
            const t = portraitP < 0.5
                ? 4 * portraitP * portraitP * portraitP
                : 1 - Math.pow(-2 * portraitP + 2, 3) / 2;

            const x = srcRect.left + (dstRect.left - srcRect.left) * t;
            const y = srcRect.top + (dstRect.top - srcRect.top) * t;
            const targetScale = dstRect.width / srcRect.width;
            const absorbPulse = rawP > 0 && rawP < 0.36 ? 0.04 * Math.sin(gifP * Math.PI) : 0;
            const scale = 1 + (targetScale - 1) * t + absorbPulse;

            flyer.style.width = `${srcRect.width}px`;
            flyer.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
            document.body.classList.toggle('is-portrait-landed', rawP >= 0.995);
        };

        const scheduleGlide = () => {
            if (!rafId) rafId = requestAnimationFrame(updatePortraitGlide);
        };

        // Keep flyer synced during the 3s iMessage expansion glide
        setTimeout(() => {
            const start = performance.now();
            const trackExpand = (now) => {
                updatePortraitGlide();
                if (now - start < 550) requestAnimationFrame(trackExpand);
            };
            requestAnimationFrame(trackExpand);
        }, 2980);

        window.addEventListener('scroll', scheduleGlide, { passive: true });
        window.addEventListener('resize', scheduleGlide, { passive: true });
        window.addEventListener('load', scheduleGlide);
        updatePortraitGlide();

        // Make all hero stickers draggable on the board
        gifStickers.forEach((sticker, idx) => {
            sticker._dragX = 0;
            sticker._dragY = 0;
            let dragging = false;
            let startPtrX = 0;
            let startPtrY = 0;
            let startDragX = 0;
            let startDragY = 0;

            sticker.addEventListener('pointerdown', (e) => {
                if (e.button > 0) return;
                dragging = true;
                startPtrX = e.clientX;
                startPtrY = e.clientY;
                startDragX = sticker._dragX || 0;
                startDragY = sticker._dragY || 0;
                sticker.classList.add('is-dragging');
                sticker.setPointerCapture?.(e.pointerId);
                e.preventDefault();
            });

            sticker.addEventListener('pointermove', (e) => {
                if (!dragging) return;
                sticker._dragX = startDragX + (e.clientX - startPtrX);
                sticker._dragY = startDragY + (e.clientY - startPtrY);
                const baseRot = gifBaseRot[idx] || 0;
                sticker.style.transform = `translate3d(${sticker._dragX.toFixed(2)}px, ${sticker._dragY.toFixed(2)}px, 0) rotate(${baseRot}deg) scale(1.06)`;
            });

            const endDrag = (e) => {
                if (!dragging) return;
                dragging = false;
                sticker.classList.remove('is-dragging');
                try { sticker.releasePointerCapture?.(e.pointerId); } catch (err) {}
                updatePortraitGlide();
            };

            sticker.addEventListener('pointerup', endDrag);
            sticker.addEventListener('pointercancel', endDrag);
        });
    }

    const PDF_ICON_DATA_URI = "data:image/svg+xml;utf8," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 140" fill="none"><rect width="120" height="140" rx="16" fill="#f4f4f6"/><path d="M24 14h50l26 26v82a6 6 0 0 1-6 6H24a6 6 0 0 1-6-6V20a6 6 0 0 1 6-6Z" fill="#ffffff" stroke="#d4d4d8" stroke-width="3"/><path d="M74 14v22a4 4 0 0 0 4 4h22" fill="#e4e4e7"/><rect x="26" y="60" width="68" height="28" rx="6" fill="#ef4444"/><text x="60" y="80" text-anchor="middle" fill="#ffffff" font-family="Arial, sans-serif" font-size="18" font-weight="800" letter-spacing="1">PDF</text><path d="M32 104h56M32 114h38" stroke="#a1a1aa" stroke-width="4" stroke-linecap="round"/></svg>`);

    const FOLDERS = {
        about: {
            ctaLabel: 'Open Resume',
            ctaHref: 'resume.pdf',
            items: [
                {
                    img: 'watercolor portrait.png',
                    caption: 'Tejas Kathuria — AI & Software Engineer based in India.'
                },
                {
                    img: 'Stickers/macbooksticker.png',
                    caption: 'Building autonomous AI agents, macOS/SwiftUI apps & cloud systems.'
                },
                {
                    img: PDF_ICON_DATA_URI,
                    caption: 'Resume (PDF) — Click "Open Resume" below to view full CV.'
                }
            ]
        },
        projects: {
            ctaLabel: 'View GitHub Activity',
            ctaAction: () => {
                closeSpotlight();
                document.getElementById('activity')?.scrollIntoView({ behavior: 'smooth' });
            },
            items: [
                {
                    img: 'other_assets/logo_popcorn.png',
                    caption: 'Popcorn — Playful companion app with crisp visual identity.'
                },
                {
                    img: 'other_assets/logo_magpulse.png',
                    caption: 'MagPulse — Dynamic pulse lighting effects for your MacBook MagSafe LED.'
                },
                {
                    img: 'other_assets/logo_lightboard.png',
                    caption: 'LightBoard — Dynamic backlit keyboard effects for MacBook (Swift).'
                },
                {
                    img: 'Stickers/cutestickerm.png',
                    caption: 'LLM Clinic — AI agents enacting doctors & treating simulated patients.'
                }
            ]
        },
        playground: {
            ctaLabel: 'View certifications',
            ctaAction: () => {
                closeSpotlight();
                openPlayground();
            },
            items: [
                {
                    img: 'awards/Harvard University.png',
                    caption: 'Harvard University — CS50 Introduction to Computer Science.'
                },
                {
                    img: 'awards/intel_certificate.png',
                    caption: 'Intel Corporation — Artificial Intelligence & Foundations.'
                },
                {
                    img: 'awards/microsoft_certificate.png',
                    caption: 'Microsoft Certified — Azure Fundamentals & Cloud Infrastructure.'
                },
                {
                    img: 'awards/guvi_certificate.png',
                    caption: 'GUVI & IITM Research Park — Python Programming & AI.'
                }
            ]
        },
        contact: {
            ctaLabel: 'Open Resume',
            ctaHref: 'resume.pdf',
            items: [
                {
                    img: 'Stickers/mailsticker.png',
                    caption: 'Email me directly at work.tejaskathuria@gmail.com'
                },
                {
                    img: 'Stickers/youtubesticker.png',
                    caption: 'YouTube (@TejasKathuria) — Tech reviews, builds & experiments.'
                },
                {
                    img: 'Stickers/musicsticker.png',
                    caption: 'Also on GitHub, LinkedIn, X (@tejaskathuria_) & Instagram.'
                }
            ]
        }
    };

    const PLAYGROUND_ITEMS = [
        { img: 'other_assets/logo_popcorn.png', label: 'Popcorn', sub: 'App & UI', href: 'https://github.com/TejasKathuria' },
        { img: 'other_assets/logo_magpulse.png', label: 'MagPulse', sub: 'Swift · MagSafe', href: 'https://github.com/TejasKathuria/magpulse' },
        { img: 'other_assets/logo_lightboard.png', label: 'LightBoard', sub: 'Swift · macOS', href: 'https://github.com/TejasKathuria/LightBoard' },
        { img: 'Stickers/cutestickerm.png', label: 'LLM Clinic', sub: 'TypeScript · AI', href: 'https://github.com/TejasKathuria/LLM-Clinic' },
        { img: 'Stickers/swiftui sticker.png', label: 'Drift', sub: 'SwiftUI · Motion', href: 'https://github.com/TejasKathuria/Driftapp' },
        { img: 'Stickers/plantsticker.png', label: 'StillRoom', sub: 'Minimal Web UI', href: 'https://github.com/TejasKathuria/StillRoom' },
        { img: 'Stickers/macbooksticker.png', label: 'LightBoard CLI', sub: 'macOS Hardware', href: 'https://github.com/TejasKathuria/LightBoard' },
        { img: 'other_assets/tejas_logo.png', label: 'Personal Portfolio', sub: 'WebGL2 · GLSL', href: 'https://github.com/TejasKathuria/my-personal-website' },
        { img: 'Stickers/youtubesticker.png', label: 'All Repositories', sub: '@TejasKathuria on GitHub', href: 'https://github.com/TejasKathuria' },
        { img: 'Stickers/mailsticker.png', label: 'Open Source', sub: 'github.com/TejasKathuria', href: 'https://github.com/TejasKathuria' }
    ];

    const spotlightEl = document.getElementById('spotlight-overlay');
    const spotlightImg = document.getElementById('spotlight-img');
    const spotlightCaption = document.getElementById('spotlight-caption');
    const spotlightThumbs = document.getElementById('spotlight-thumbs');
    const spotlightPrimaryBtn = document.getElementById('spotlight-primary-btn');
    const spotlightCloseBtn = document.getElementById('spotlight-close-btn');
    const spotlightPrevBtn = document.getElementById('spotlight-prev-btn');
    const spotlightNextBtn = document.getElementById('spotlight-next-btn');

    let activeFolderKey = 'about';
    let activeItemIdx = 0;

    function renderSpotlight() {
        const folder = FOLDERS[activeFolderKey];
        if (!folder || !spotlightEl) return;
        const item = folder.items[activeItemIdx] || folder.items[0];

        spotlightImg.src = item.img;
        spotlightImg.alt = item.caption;
        spotlightCaption.textContent = item.caption;

        if (folder.ctaHref) {
            spotlightPrimaryBtn.href = folder.ctaHref;
            spotlightPrimaryBtn.target = '_blank';
            spotlightPrimaryBtn.rel = 'noopener noreferrer';
            spotlightPrimaryBtn.onclick = null;
        } else {
            spotlightPrimaryBtn.removeAttribute('href');
            spotlightPrimaryBtn.removeAttribute('target');
            spotlightPrimaryBtn.removeAttribute('rel');
            spotlightPrimaryBtn.onclick = (e) => {
                e.preventDefault();
                folder.ctaAction?.();
            };
        }
        spotlightPrimaryBtn.textContent = folder.ctaLabel;

        spotlightThumbs.innerHTML = '';
        folder.items.forEach((entry, idx) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = `spotlight-thumb${idx === activeItemIdx ? ' is-active' : ''}`;
            btn.setAttribute('aria-label', `Preview ${idx + 1}`);
            btn.innerHTML = `<img src="${entry.img}" alt="" />`;
            btn.addEventListener('click', () => {
                activeItemIdx = idx;
                renderSpotlight();
            });
            spotlightThumbs.appendChild(btn);
        });
    }

    function openSpotlight(folderKey, startIdx = 0) {
        if (!FOLDERS[folderKey]) return;
        activeFolderKey = folderKey;
        activeItemIdx = startIdx;
        renderSpotlight();
        spotlightEl.classList.add('is-open');
        spotlightEl.setAttribute('aria-hidden', 'false');
        document.body.classList.add('is-modal-open');
    }

    function closeSpotlight() {
        if (!spotlightEl) return;
        spotlightEl.classList.remove('is-open');
        spotlightEl.setAttribute('aria-hidden', 'true');
        document.body.classList.remove('is-modal-open');
    }

    document.querySelectorAll('.folder-card').forEach((card) => {
        card.addEventListener('click', () => {
            const key = card.getAttribute('data-folder');
            if (key === 'about') {
                document.getElementById('about')?.scrollIntoView({ behavior: 'smooth' });
                return;
            }
            if (key === 'projects') {
                openSubpage('projects.html');
                return;
            }
            if (key === 'playground') {
                openSubpage('certifications.html');
                return;
            }
            if (key === 'contact') {
                openSubpage('contact.html');
                return;
            }
            if (key) openSpotlight(key, 0);
        });
    });

    spotlightPrevBtn?.addEventListener('click', () => {
        const items = FOLDERS[activeFolderKey]?.items || [];
        activeItemIdx = (activeItemIdx - 1 + items.length) % items.length;
        renderSpotlight();
    });

    spotlightNextBtn?.addEventListener('click', () => {
        const items = FOLDERS[activeFolderKey]?.items || [];
        activeItemIdx = (activeItemIdx + 1) % items.length;
        renderSpotlight();
    });

    spotlightCloseBtn?.addEventListener('click', closeSpotlight);
    spotlightEl?.addEventListener('click', (e) => {
        if (e.target === spotlightEl) closeSpotlight();
    });

    // =========================================================================
    // Menu Dropdown & Top Bar
    // =========================================================================
    const menuBtn = document.getElementById('menu-toggle-btn');
    const menuDropdown = document.getElementById('nav-dropdown');
    const brandPill = document.getElementById('brand-home-pill');

    function closeMenu() {
        menuDropdown?.classList.remove('is-open');
        menuBtn?.setAttribute('aria-expanded', 'false');
    }

    menuBtn?.addEventListener('click', (e) => {
        e.stopPropagation();
        const willOpen = !menuDropdown.classList.contains('is-open');
        menuDropdown.classList.toggle('is-open', willOpen);
        menuBtn.setAttribute('aria-expanded', String(willOpen));
    });

    document.addEventListener('click', (e) => {
        if (!e.target.closest('.nav-pill-wrap')) closeMenu();
    });

    document.querySelectorAll('[data-nav-action]').forEach((el) => {
        el.addEventListener('click', (e) => {
            const act = el.getAttribute('data-nav-action');
            closeMenu();
            if (act === 'playground') {
                e.preventDefault();
                openPlayground();
            } else if (act === 'projects' || act === 'about') {
                closePlayground();
            }
        });
    });

    brandPill?.addEventListener('click', (e) => {
        if (playgroundEl?.classList.contains('is-open')) {
            e.preventDefault();
            closePlayground();
        }
    });

    // =========================================================================
    // Interactive Dotted-Grid Playground Canvas
    // =========================================================================
    const playgroundEl = document.getElementById('playground-overlay');
    const playgroundCanvas = document.getElementById('playground-canvas');
    const zoomInBtn = document.getElementById('pg-zoom-in');
    const zoomOutBtn = document.getElementById('pg-zoom-out');

    let pgX = 0;
    let pgY = 0;
    let pgScale = 0.92;
    let isPanning = false;
    let hasDragged = false;
    let startPanX = 0;
    let startPanY = 0;

    function updateCanvasTransform() {
        if (!playgroundCanvas) return;
        playgroundCanvas.style.transform = `translate(calc(-50% + ${pgX}px), calc(-50% + ${pgY}px)) scale(${pgScale})`;
    }

    function buildPlayground() {
        if (!playgroundCanvas || playgroundCanvas.childElementCount > 0) return;
        PLAYGROUND_ITEMS.forEach((item) => {
            const el = document.createElement('a');
            el.className = 'pg-item';
            el.href = item.href;
            el.target = '_blank';
            el.rel = 'noopener noreferrer';
            el.style.textDecoration = 'none';
            el.innerHTML = `
                <img src="${item.img}" alt="${item.label}" loading="lazy" />
                <div class="pg-item-label">${item.label}</div>
                <div class="pg-item-sub">${item.sub} ↗</div>
            `;
            el.addEventListener('click', (e) => {
                if (hasDragged) e.preventDefault();
            });
            playgroundCanvas.appendChild(el);
        });
    }

    function openPlayground() {
        buildPlayground();
        pgX = 0;
        pgY = 0;
        pgScale = window.innerWidth < 768 ? 0.56 : 0.92;
        updateCanvasTransform();
        playgroundEl?.classList.add('is-open');
        playgroundEl?.setAttribute('aria-hidden', 'false');
        document.body.classList.add('is-playground-open');
        syncAkanePlayback();
    }

    function closePlayground() {
        playgroundEl?.classList.remove('is-open');
        playgroundEl?.setAttribute('aria-hidden', 'true');
        document.body.classList.remove('is-playground-open');
        syncAkanePlayback();
    }

    document.getElementById('view-more-btn')?.addEventListener('click', openPlayground);

    document.querySelectorAll('.showcase-tile[data-open-playground]').forEach((tile) => {
        tile.addEventListener('click', openPlayground);
    });

    playgroundEl?.addEventListener('pointerdown', (e) => {
        if (e.button !== 0) return;
        isPanning = true;
        hasDragged = false;
        startPanX = e.clientX - pgX;
        startPanY = e.clientY - pgY;
        playgroundEl.classList.add('is-dragging');
    });

    window.addEventListener('pointermove', (e) => {
        if (!isPanning) return;
        const nx = e.clientX - startPanX;
        const ny = e.clientY - startPanY;
        if (Math.hypot(nx - pgX, ny - pgY) > 4) hasDragged = true;
        pgX = nx;
        pgY = ny;
        updateCanvasTransform();
    }, { passive: true });

    window.addEventListener('pointerup', () => {
        if (!isPanning) return;
        isPanning = false;
        playgroundEl?.classList.remove('is-dragging');
    });

    playgroundEl?.addEventListener('wheel', (e) => {
        e.preventDefault();
        if (e.ctrlKey || e.metaKey) {
            pgScale = Math.min(1.6, Math.max(0.42, pgScale - e.deltaY * 0.002));
        } else {
            pgX -= e.deltaX;
            pgY -= e.deltaY;
        }
        updateCanvasTransform();
    }, { passive: false });

    zoomInBtn?.addEventListener('click', () => {
        pgScale = Math.min(1.6, pgScale + 0.14);
        updateCanvasTransform();
    });

    zoomOutBtn?.addEventListener('click', () => {
        pgScale = Math.max(0.42, pgScale - 0.14);
        updateCanvasTransform();
    });

    window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            if (spotlightEl?.classList.contains('is-open')) closeSpotlight();
            else if (playgroundEl?.classList.contains('is-open')) closePlayground();
            closeMenu();
        } else if (spotlightEl?.classList.contains('is-open')) {
            if (e.key === 'ArrowLeft') spotlightPrevBtn?.click();
            if (e.key === 'ArrowRight') spotlightNextBtn?.click();
        }
    });

    // Fluent scroll fade to white & pause Akane WebGL + tree video once faded out
    const heroStage = document.querySelector('.hero-stage');
    const glCanvas = document.getElementById('gl');
    let heroAlpha = 1;
    let akaneRunning = null;
    let scrollRaf = false;

    function syncAkanePlayback() {
        const ak = window.akane;
        if (!ak) return;
        const pgOpen = Boolean(playgroundEl?.classList.contains('is-open'));
        const shouldRun = heroAlpha > 0.01 && !pgOpen && !document.hidden;
        if (akaneRunning === shouldRun) return;
        akaneRunning = shouldRun;
        const vid = document.querySelector('video');
        if (shouldRun) {
            if (vid && vid.paused) vid.play().catch(() => {});
            ak.run();
        } else {
            ak.step(0, 0);
            if (vid && !vid.paused) vid.pause();
        }
    }

    function updateHeroFade() {
        scrollRaf = false;
        const heroH = heroStage ? heroStage.offsetHeight : window.innerHeight * 0.92;
        const fadeStart = heroH * 0.16;
        const fadeEnd = heroH * 0.72;
        const y = window.scrollY || window.pageYOffset || 0;
        const t = Math.min(1, Math.max(0, (y - fadeStart) / Math.max(1, fadeEnd - fadeStart)));
        // Smoothstep curve for silky fluent fade
        const eased = t * t * (3 - 2 * t);
        heroAlpha = 1 - eased;
        if (glCanvas) {
            glCanvas.style.opacity = heroAlpha.toFixed(3);
        }
        syncAkanePlayback();
    }

    window.addEventListener('scroll', () => {
        if (!scrollRaf) {
            scrollRaf = true;
            requestAnimationFrame(updateHeroFade);
        }
    }, { passive: true });
    window.addEventListener('resize', updateHeroFade, { passive: true });
    document.addEventListener('visibilitychange', () => {
        akaneRunning = null;
        syncAkanePlayback();
    });
    updateHeroFade();

    if (window.akane && window.akane.ready) {
        window.akane.ready.then(() => {
            akaneRunning = null;
            syncAkanePlayback();
        });
    }

    // Scroll-triggered blur-glide reveals for About Me & GitHub Activity
    const revealTargets = document.querySelectorAll('.gh-card, .about-grid > div, .explore-card');
    if (revealTargets.length && 'IntersectionObserver' in window) {
        revealTargets.forEach((el, idx) => {
            el.classList.add('reveal-scroll');
            el.style.transitionDelay = `${(idx % 3) * 0.08}s`;
        });
        const io = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    io.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });
        revealTargets.forEach((el) => io.observe(el));
    }

    // About portrait paintbrush reveal (hover strokes reveal real photo, then fade back to cartoon)
    const brushWrap = document.getElementById('about-portrait-brush');
    const brushCanvas = document.getElementById('about-portrait-canvas');
    if (brushWrap && brushCanvas) {
        const bctx = brushCanvas.getContext('2d');
        const maskCanvas = document.createElement('canvas');
        const mctx = maskCanvas.getContext('2d');
        const realImg = new Image();
        realImg.src = 'other_assets/tejas_profile.jpg';

        const SIZE = 360;
        brushCanvas.width = SIZE;
        brushCanvas.height = SIZE;
        maskCanvas.width = SIZE;
        maskCanvas.height = SIZE;

        let prevPt = null;
        let brushRaf = 0;
        const strokes = [];
        const STROKE_LIFE_MS = 1400;

        const addDab = (x, y, radius, now) => {
            strokes.push({
                x,
                y,
                r: radius,
                born: now,
                j1x: (Math.random() - 0.5) * radius * 0.45,
                j1y: (Math.random() - 0.5) * radius * 0.45,
                j1r: radius * (0.48 + Math.random() * 0.25)
            });
        };

        const strokeTo = (x, y) => {
            const now = performance.now();
            if (!prevPt) {
                addDab(x, y, 48, now);
            } else {
                const dist = Math.hypot(x - prevPt.x, y - prevPt.y);
                const steps = Math.max(1, Math.ceil(dist / 7));
                for (let s = 1; s <= steps; s++) {
                    const t = s / steps;
                    addDab(
                        prevPt.x + (x - prevPt.x) * t,
                        prevPt.y + (y - prevPt.y) * t,
                        46,
                        now
                    );
                }
            }
            if (strokes.length > 320) strokes.splice(0, strokes.length - 320);
            prevPt = { x, y };
            if (!brushRaf) brushRaf = requestAnimationFrame(renderBrush);
        };

        const renderBrush = () => {
            brushRaf = 0;
            const now = performance.now();

            // Prune expired strokes so alpha returns to exact 0 with zero residual shade
            while (strokes.length && now - strokes[0].born >= STROKE_LIFE_MS) {
                strokes.shift();
            }

            mctx.clearRect(0, 0, SIZE, SIZE);
            bctx.clearRect(0, 0, SIZE, SIZE);

            if (!strokes.length) return;

            for (let i = 0; i < strokes.length; i++) {
                const st = strokes[i];
                const p = Math.min(1, Math.max(0, (now - st.born) / STROKE_LIFE_MS));
                const fade = p < 0.2 ? 1 : 1 - Math.pow((p - 0.2) / 0.8, 1.4);
                if (fade <= 0.01) continue;

                mctx.globalAlpha = fade;
                const grad = mctx.createRadialGradient(st.x, st.y, st.r * 0.56, st.x, st.y, st.r);
                grad.addColorStop(0, 'rgba(0, 0, 0, 1)');
                grad.addColorStop(0.8, 'rgba(0, 0, 0, 0.92)');
                grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
                mctx.fillStyle = grad;
                mctx.beginPath();
                mctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
                mctx.fill();

                const g2 = mctx.createRadialGradient(
                    st.x + st.j1x,
                    st.y + st.j1y,
                    st.j1r * 0.45,
                    st.x + st.j1x,
                    st.y + st.j1y,
                    st.j1r
                );
                g2.addColorStop(0, 'rgba(0, 0, 0, 0.95)');
                g2.addColorStop(1, 'rgba(0, 0, 0, 0)');
                mctx.fillStyle = g2;
                mctx.beginPath();
                mctx.arc(st.x + st.j1x, st.y + st.j1y, st.j1r, 0, Math.PI * 2);
                mctx.fill();
            }
            mctx.globalAlpha = 1;

            if (realImg.complete && realImg.naturalWidth) {
                bctx.save();
                bctx.drawImage(maskCanvas, 0, 0);
                bctx.globalCompositeOperation = 'source-in';

                // Align real photo 1:1 with watercolor portrait (eyes, head scale & horizontal center)
                const iw = realImg.naturalWidth;
                const ih = realImg.naturalHeight;
                const scale = (SIZE / iw) * 1.28;
                const dw = iw * scale;
                const dh = ih * scale;
                const dx = -SIZE * 0.0057;
                const dy = -SIZE * 0.1038;
                bctx.fillStyle = '#6e0c12';
                bctx.fillRect(0, 0, SIZE, SIZE);
                bctx.drawImage(realImg, dx, dy, dw, dh);
                bctx.restore();
            }

            brushRaf = requestAnimationFrame(renderBrush);
        };

        const toCanvasPt = (e) => {
            const rect = brushCanvas.getBoundingClientRect();
            return {
                x: ((e.clientX - rect.left) / rect.width) * SIZE,
                y: ((e.clientY - rect.top) / rect.height) * SIZE
            };
        };

        brushWrap.addEventListener('pointerenter', (e) => {
            prevPt = null;
            const pt = toCanvasPt(e);
            strokeTo(pt.x, pt.y);
        });
        brushWrap.addEventListener('pointermove', (e) => {
            const pt = toCanvasPt(e);
            strokeTo(pt.x, pt.y);
        });
        brushWrap.addEventListener('pointerleave', () => {
            prevPt = null;
        });
    }

    // About heading: bounce individual letters on hover
    const aboutHeading = document.querySelector('.about-heading');
    if (aboutHeading) {
        const rawText = aboutHeading.textContent || '';
        aboutHeading.textContent = '';
        for (const ch of rawText) {
            if (ch === ' ') {
                aboutHeading.appendChild(document.createTextNode(' '));
                continue;
            }
            const span = document.createElement('span');
            span.className = 'about-char';
            span.textContent = ch;
            span.addEventListener('pointerenter', () => {
                span.classList.remove('is-bouncing');
                void span.offsetWidth;
                span.classList.add('is-bouncing');
            });
            span.addEventListener('animationend', () => {
                span.classList.remove('is-bouncing');
            });
            aboutHeading.appendChild(span);
        }
    }

    // Tech Stack: unique satisfying harmonic hover chime per icon
    const TECH_FREQS = [523.25, 587.33, 659.25, 783.99, 880.0, 987.77, 1046.5, 1174.66, 1318.51, 1567.98];
    let techAudioCtx = null;

    function getTechAudioCtx() {
        if (!techAudioCtx) {
            const Ctx = window.AudioContext || window.webkitAudioContext;
            if (!Ctx) return null;
            techAudioCtx = new Ctx();
        }
        if (techAudioCtx.state === 'suspended') {
            techAudioCtx.resume().catch(() => {});
        }
        return techAudioCtx;
    }

    function playTechChime(idx) {
        const ctx = getTechAudioCtx();
        if (!ctx || ctx.state !== 'running') return;
        const now = ctx.currentTime;
        const baseFreq = TECH_FREQS[idx % TECH_FREQS.length];

        // Fundamental sine + soft triangle overtone for a crisp marimba/kalimba feel
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const gain = ctx.createGain();

        osc1.type = 'sine';
        osc1.frequency.setValueAtTime(baseFreq, now);

        osc2.type = 'triangle';
        osc2.frequency.setValueAtTime(baseFreq * 2, now);

        const g2 = ctx.createGain();
        g2.gain.setValueAtTime(0.18, now);

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(0.075, now + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);

        osc1.connect(gain);
        osc2.connect(g2);
        g2.connect(gain);
        gain.connect(ctx.destination);

        osc1.start(now);
        osc2.start(now);
        osc1.stop(now + 0.24);
        osc2.stop(now + 0.24);
    }

    // Unlock Web Audio cleanly on first user gesture
    const unlockAudio = () => getTechAudioCtx();
    window.addEventListener('pointerdown', unlockAudio, { once: true, passive: true });
    window.addEventListener('keydown', unlockAudio, { once: true, passive: true });

    document.querySelectorAll('.tech-pill').forEach((pill, i) => {
        const soundIdx = parseInt(pill.getAttribute('data-sound') || String(i), 10);
        pill.addEventListener('pointerenter', () => playTechChime(soundIdx));
        pill.addEventListener('focus', () => playTechChime(soundIdx));
        pill.addEventListener('click', () => playTechChime(soundIdx));
    });

    // Live GitHub Activity Heatmap Sync (from iPod view)
    async function initGithubGrid() {
        const track = document.getElementById('gh-grid-track');
        const metricText = document.getElementById('gh-metric-text');
        if (!track) return;

        let tooltip = document.getElementById('gh-tooltip');
        if (!tooltip) {
            tooltip = document.createElement('div');
            tooltip.id = 'gh-tooltip';
            tooltip.className = 'gh-tooltip';
            tooltip.setAttribute('role', 'tooltip');
            tooltip.setAttribute('aria-hidden', 'true');
            document.body.appendChild(tooltip);
        }

        function updateTooltipPosition(e) {
            tooltip.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0) translate(-50%, -130%)`;
        }

        if (!document.body.dataset.ghTooltipBound) {
            document.body.dataset.ghTooltipBound = 'true';
            document.addEventListener('mouseover', (e) => {
                const cell = e.target && e.target.closest ? e.target.closest('.gh-cell') : null;
                if (cell) {
                    const label = cell.getAttribute('aria-label');
                    if (label) {
                        tooltip.textContent = label;
                        tooltip.classList.add('is-visible');
                        updateTooltipPosition(e);
                    }
                }
            });
            document.addEventListener('mousemove', (e) => {
                if (tooltip.classList.contains('is-visible')) {
                    updateTooltipPosition(e);
                }
            }, { passive: true });
            document.addEventListener('mouseout', (e) => {
                const cell = e.target && e.target.closest ? e.target.closest('.gh-cell') : null;
                if (cell) tooltip.classList.remove('is-visible');
            });
        }

        function renderGrid(daysArray) {
            track.innerHTML = '';
            const fragment = document.createDocumentFragment();
            const startIdx = Math.max(0, daysArray.length - 371);
            const activeDays = daysArray.slice(startIdx);

            for (let i = 0; i < activeDays.length; i += 7) {
                const weekDays = activeDays.slice(i, i + 7);
                const col = document.createElement('div');
                col.className = 'gh-col';

                weekDays.forEach((day) => {
                    const cell = document.createElement('div');
                    const level = day.level !== undefined ? day.level : (day.count > 0 ? (day.count >= 8 ? 4 : day.count >= 4 ? 3 : day.count >= 2 ? 2 : 1) : 0);
                    cell.className = `gh-cell lvl-${level}`;
                    cell.setAttribute('role', 'img');

                    const dateObj = new Date(day.date);
                    const formattedDate = !isNaN(dateObj.getTime())
                        ? dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
                        : day.date;
                    cell.setAttribute('aria-label', `${day.count || 0} contribution${day.count === 1 ? '' : 's'} on ${formattedDate}`);
                    col.appendChild(cell);
                });

                fragment.appendChild(col);
            }
            track.appendChild(fragment);
        }

        try {
            const [contribRes, userRes] = await Promise.all([
                fetch('https://github-contributions-api.jogruber.de/v4/TejasKathuria?y=last').catch(() => null),
                fetch('https://api.github.com/users/TejasKathuria').catch(() => null)
            ]);

            let repos = 18;
            if (userRes && userRes.ok) {
                const userData = await userRes.json();
                if (userData && userData.public_repos) repos = userData.public_repos;
            }

            if (contribRes && contribRes.ok) {
                const data = await contribRes.json();
                const contribList = data.contributions || [];
                const total = (data.total && data.total.lastYear) || contribList.reduce((acc, d) => acc + (d.count || 0), 0);
                if (metricText) {
                    metricText.textContent = `${total} contributions in the last year · ${repos} Repositories`;
                }
                if (contribList.length > 0) {
                    renderGrid(contribList);
                    return;
                }
            }
        } catch (err) {
            console.warn('Live GitHub fetch error:', err);
        }

        if (metricText) {
            metricText.textContent = `54 contributions in the last year · 18 Repositories`;
        }
        const now = new Date();
        const fallbackList = [];
        for (let w = 0; w < 52; w++) {
            for (let d = 0; d < 7; d++) {
                const dayOffset = (51 - w) * 7 + (6 - d);
                const date = new Date(now);
                date.setDate(date.getDate() - dayOffset);
                fallbackList.push({ date: date.toISOString().split('T')[0], count: 0, level: 0 });
            }
        }
        renderGrid(fallbackList);
    }
    initGithubGrid();

    // Footer Cute Sticker (Double-Tap Easter Egg from old site)
    const cuteSticker = document.querySelector('.footer-cute-sticker');
    if (cuteSticker) {
        let lastTap = 0;
        let hideTimer = null;
        const triggerReveal = (e) => {
            if (e) e.preventDefault();
            cuteSticker.classList.toggle('is-revealed');
            clearTimeout(hideTimer);
            if (cuteSticker.classList.contains('is-revealed')) {
                hideTimer = setTimeout(() => cuteSticker.classList.remove('is-revealed'), 3800);
            }
        };
        cuteSticker.addEventListener('dblclick', triggerReveal);
        cuteSticker.addEventListener('touchend', (e) => {
            const now = Date.now();
            if (now - lastTap < 380 && now - lastTap > 40) triggerReveal(e);
            lastTap = now;
        });
        document.addEventListener('click', (e) => {
            if (!cuteSticker.contains(e.target)) cuteSticker.classList.remove('is-revealed');
        });
    }

    // Live Last.fm Last Played Track (Song Name — Artist)
    async function initLastPlayedTrack() {
        const textEl = document.getElementById('last-played-text');
        const artistEl = document.getElementById('last-played-artist');
        const labelEl = document.getElementById('last-played-label');
        if (!textEl) return;

        const cleanTitle = (raw) => String(raw || '').replace(/\s*[\(\[]From\s+[^\)\]]*[\)\]]/gi, '').trim();

        const setTrack = (title, artist, nowPlaying) => {
            if (labelEl) labelEl.textContent = nowPlaying ? 'Now playing' : 'Last played';
            textEl.textContent = cleanTitle(title);
            if (artistEl) artistEl.textContent = artist || '';
        };

        try {
            const res = await fetch('https://lastfm-last-played.biancarosa.com.br/tejaskathuria/latest-song');
            if (res.ok) {
                const data = await res.json();
                const t = data && data.track ? data.track : null;
                if (t && t.name) {
                    const artist = (t.artist && (t.artist['#text'] || t.artist.name)) || 'Unknown Artist';
                    const nowPlaying = Boolean(t['@attr'] && t['@attr'].nowplaying === 'true');
                    setTrack(t.name, artist, nowPlaying);
                    return;
                }
            }
        } catch (e) {}

        try {
            const rssRes = await fetch('https://api.rss2json.com/v1/api.json?rss_url=' + encodeURIComponent('https://ws.audioscrobbler.com/1.0/user/tejaskathuria/recenttracks.rss'));
            if (rssRes.ok) {
                const rssData = await rssRes.json();
                const item = rssData && Array.isArray(rssData.items) ? rssData.items[0] : null;
                if (item && item.title) {
                    const parts = item.title.split(' – ');
                    const artist = parts.length > 1 ? parts[0].trim() : 'Last.fm';
                    const title = parts.length > 1 ? parts.slice(1).join(' – ').trim() : item.title.trim();
                    setTrack(title, artist, false);
                    return;
                }
            }
        } catch (e) {}

        textEl.textContent = 'Unavailable offline';
    }
    initLastPlayedTrack();

    // Live IST Clock in Footer
    function updateClock() {
        const el = document.getElementById('live-clock');
        if (!el) return;
        const fmt = new Intl.DateTimeFormat('en-US', {
            timeZone: 'Asia/Kolkata',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: true
        });
        el.textContent = `${fmt.format(new Date())} IST`;
    }
    updateClock();
    setInterval(updateClock, 1000);

    // Seamless in-page subpage overlay (prevents full website reload on Back to home)
    const isHomePath = (p) => p === '/' || p.endsWith('/') || p.endsWith('/index.html') || p === '';
    const isHomePage = isHomePath(window.location.pathname);
    const SUBPAGE_FILES = new Set(['my-gear.html', 'projects.html', 'certifications.html', 'contact.html']);
    const subpageCache = new Map();
    const subpageInflight = new Map();
    const injectedStyles = new Set();
    let subpageOverlay = null;
    let activeSubpage = null;
    const homeTitle = document.title;

    function injectSubpageStyle(url, styles) {
        if (!styles || injectedStyles.has(url)) return;
        const styleEl = document.createElement('style');
        styleEl.textContent = styles;
        document.head.appendChild(styleEl);
        injectedStyles.add(url);
    }

    function fetchSubpage(url) {
        if (subpageCache.has(url)) return Promise.resolve(subpageCache.get(url));
        if (subpageInflight.has(url)) return subpageInflight.get(url);

        const promise = fetch(url)
            .then((res) => {
                if (!res.ok) throw new Error('Fetch failed');
                return res.text();
            })
            .then((html) => {
                const doc = new DOMParser().parseFromString(html, 'text/html');
                const styles = Array.from(doc.querySelectorAll('head style')).map((s) => s.textContent).join('\n');
                const main = doc.querySelector('main');
                const footer = doc.querySelector('footer');
                const entry = {
                    title: doc.title || homeTitle,
                    styles,
                    html: (main ? main.outerHTML : '') + (footer ? footer.outerHTML : '')
                };
                subpageCache.set(url, entry);
                injectSubpageStyle(url, styles);
                return entry;
            })
            .finally(() => {
                subpageInflight.delete(url);
            });

        subpageInflight.set(url, promise);
        return promise;
    }

    function ensureSubpageOverlay() {
        if (subpageOverlay) return subpageOverlay;
        subpageOverlay = document.createElement('div');
        subpageOverlay.id = 'subpage-overlay';
        subpageOverlay.className = 'subpage-overlay';
        subpageOverlay.setAttribute('aria-hidden', 'true');
        document.body.appendChild(subpageOverlay);
        return subpageOverlay;
    }

    function closeSubpage(skipHistory = false) {
        if (!activeSubpage) return;
        activeSubpage = null;
        if (subpageOverlay) {
            subpageOverlay.classList.remove('is-open');
            subpageOverlay.setAttribute('aria-hidden', 'true');
        }
        document.body.style.overflow = '';
        document.title = homeTitle;
        if (!skipHistory && !isHomePath(window.location.pathname)) {
            if (window.history.state && window.history.state.subpage) {
                window.history.back();
            } else {
                window.history.replaceState(null, '', 'index.html');
            }
        }
    }

    async function openSubpage(url, push = true) {
        if (!isHomePage) {
            window.location.href = url;
            return;
        }
        closeMenu();
        closeSpotlight();
        try {
            const entry = await fetchSubpage(url);
            injectSubpageStyle(url, entry.styles);

            const overlay = ensureSubpageOverlay();
            const wasOpen = overlay.classList.contains('is-open');

            if (wasOpen) {
                overlay.classList.add('is-switching');
                await new Promise((r) => setTimeout(r, 140));
            }

            overlay.innerHTML = entry.html;
            overlay.scrollTop = 0;

            if (wasOpen) {
                overlay.classList.add('is-switching');
                requestAnimationFrame(() => {
                    requestAnimationFrame(() => {
                        overlay.classList.remove('is-switching');
                    });
                });
            } else {
                overlay.classList.remove('is-open', 'is-switching');
                void overlay.offsetWidth;
                requestAnimationFrame(() => {
                    overlay.classList.add('is-open');
                });
            }

            overlay.setAttribute('aria-hidden', 'false');
            document.body.style.overflow = 'hidden';
            document.title = entry.title;
            activeSubpage = url;
            updateClock();

            if (push) {
                window.history.pushState({ subpage: url }, entry.title, url);
            }
        } catch (err) {
            window.location.href = url;
        }
    }

    if (isHomePage) {
        const warmSubpages = () => {
            SUBPAGE_FILES.forEach((url) => {
                fetchSubpage(url).catch(() => {});
            });
        };
        if ('requestIdleCallback' in window) {
            window.requestIdleCallback(warmSubpages, { timeout: 1500 });
        } else {
            setTimeout(warmSubpages, 700);
        }

        const folderToUrl = {
            projects: 'projects.html',
            playground: 'certifications.html',
            contact: 'contact.html'
        };
        const prefetchFromTarget = (target) => {
            const link = target.closest?.('a[href]');
            if (link) {
                const href = link.getAttribute('href');
                if (href && SUBPAGE_FILES.has(href)) fetchSubpage(href).catch(() => {});
                return;
            }
            const card = target.closest?.('.folder-card[data-folder]');
            if (card) {
                const url = folderToUrl[card.getAttribute('data-folder')];
                if (url) fetchSubpage(url).catch(() => {});
            }
        };
        document.addEventListener('pointerenter', (e) => prefetchFromTarget(e.target), true);
        document.addEventListener('touchstart', (e) => prefetchFromTarget(e.target), { passive: true, capture: true });
    }

    if (isHomePage) {
        document.addEventListener('click', (e) => {
            const link = e.target.closest('a[href]');
            if (!link) return;
            const href = link.getAttribute('href');
            if (!href) return;

            if (SUBPAGE_FILES.has(href)) {
                e.preventDefault();
                openSubpage(href, true);
                return;
            }

            if (activeSubpage && (href === 'index.html' || href === '#hero' || link.id === 'brand-home-pill')) {
                e.preventDefault();
                closeSubpage(false);
                if (href === '#hero' || link.id === 'brand-home-pill') {
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                }
                return;
            }

            if (activeSubpage && (href.startsWith('index.html#') || (href.startsWith('#') && href.length > 1))) {
                e.preventDefault();
                const hash = href.startsWith('index.html#') ? href.slice('index.html'.length) : href;
                closeMenu();
                closeSubpage(false);
                requestAnimationFrame(() => {
                    document.querySelector(hash)?.scrollIntoView({ behavior: 'smooth' });
                });
            }
        });

        window.addEventListener('popstate', (e) => {
            if (e.state && e.state.subpage && SUBPAGE_FILES.has(e.state.subpage)) {
                openSubpage(e.state.subpage, false);
            } else if (activeSubpage) {
                closeSubpage(true);
            }
        });

        window.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && activeSubpage) {
                closeSubpage(false);
            }
        });
    }

    // Return to home without full reload when navigating back from standalone subpages
    if (!isHomePage) {
        document.querySelectorAll('a[href="index.html"]').forEach((link) => {
            link.addEventListener('click', (e) => {
                if (window.history.length > 1 && document.referrer) {
                    try {
                        const ref = new URL(document.referrer);
                        if (ref.origin === window.location.origin && isHomePath(ref.pathname)) {
                            e.preventDefault();
                            window.history.back();
                        }
                    } catch (err) {}
                }
            });
        });
    }
    // Dark / Light mode toggle
    const themeToggleBtn = document.getElementById('theme-toggle-btn');
    if (themeToggleBtn) {
        const syncThemeAria = () => {
            const isDark = document.documentElement.classList.contains('dark');
            themeToggleBtn.setAttribute('aria-pressed', String(isDark));
            themeToggleBtn.setAttribute('title', isDark ? 'Switch to light mode' : 'Switch to dark mode');
        };
        syncThemeAria();
        themeToggleBtn.addEventListener('click', (e) => {
            const applyToggle = () => {
                const isDark = document.documentElement.classList.toggle('dark');
                try {
                    localStorage.setItem('theme', isDark ? 'dark' : 'light');
                } catch (err) {}
                syncThemeAria();
            };

            const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            if (!document.startViewTransition || reduceMotion) {
                applyToggle();
                return;
            }

            const rect = themeToggleBtn.getBoundingClientRect();
            const x = rect.left + rect.width / 2;
            const y = rect.top + rect.height / 2;
            const endRadius = Math.hypot(
                Math.max(x, window.innerWidth - x),
                Math.max(y, window.innerHeight - y)
            );

            const transition = document.startViewTransition(applyToggle);
            transition.ready.then(() => {
                document.documentElement.animate(
                    {
                        clipPath: [
                            `circle(0px at ${x}px ${y}px)`,
                            `circle(${endRadius}px at ${x}px ${y}px)`
                        ]
                    },
                    {
                        duration: 560,
                        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
                        pseudoElement: '::view-transition-new(root)'
                    }
                );
            }).catch(() => {});
        });
    }

    // Sliding black pill indicator in top navbar
    const pillNavbar = document.querySelector('.pill-navbar');
    if (pillNavbar) {
        const indicator = document.createElement('span');
        indicator.className = 'pill-nav-indicator';
        indicator.setAttribute('aria-hidden', 'true');
        pillNavbar.prepend(indicator);

        const navLinks = Array.from(pillNavbar.querySelectorAll('.pill-nav-link'));
        const moveIndicatorTo = (link) => {
            navLinks.forEach((el) => el.classList.toggle('is-active-pill', el === link));
            indicator.style.width = `${link.offsetWidth}px`;
            indicator.style.transform = `translate3d(${link.offsetLeft}px, 0, 0)`;
            indicator.style.opacity = '1';
        };
        const hideIndicator = () => {
            navLinks.forEach((el) => el.classList.remove('is-active-pill'));
            indicator.style.opacity = '0';
        };

        navLinks.forEach((link) => {
            link.addEventListener('pointerenter', () => moveIndicatorTo(link));
            link.addEventListener('focus', () => moveIndicatorTo(link));
        });
        pillNavbar.addEventListener('pointerleave', hideIndicator);
        pillNavbar.addEventListener('focusout', (e) => {
            if (!pillNavbar.contains(e.relatedTarget)) hideIndicator();
        });

        const navCluster = pillNavbar.closest('.top-nav-cluster') || pillNavbar;
        const syncNavbarScroll = () => {
            navCluster.classList.toggle('is-scrolled', (window.scrollY || window.pageYOffset || 0) > 40);
        };
        window.addEventListener('scroll', syncNavbarScroll, { passive: true });
        syncNavbarScroll();
    }

    // Top-right Aqua email copy button (green "Copied!" for 5s)
    const aquaEmailBtn = document.getElementById('aqua-email-btn');
    if (aquaEmailBtn) {
        const label = aquaEmailBtn.querySelector('.aqua-email-label');
        const defaultEmail = 'work.tejaskathuria@gmail.com';
        const mobileQuery = window.matchMedia('(max-width: 640px)');
        const getDefaultLabel = () => (mobileQuery.matches ? 'Copy Mail' : defaultEmail);
        const syncEmailLabel = () => {
            if (label && !aquaEmailBtn.classList.contains('is-copied')) {
                label.textContent = getDefaultLabel();
            }
        };
        syncEmailLabel();
        if (mobileQuery.addEventListener) {
            mobileQuery.addEventListener('change', syncEmailLabel);
        } else if (mobileQuery.addListener) {
            mobileQuery.addListener(syncEmailLabel);
        }
        let copiedTimer = null;
        const triggerAquaAnim = () => {
            aquaEmailBtn.classList.remove('is-animating');
            void aquaEmailBtn.offsetWidth;
            aquaEmailBtn.classList.add('is-animating');
        };
        aquaEmailBtn.addEventListener('animationend', (e) => {
            if (e.animationName === 'aquaPop') aquaEmailBtn.classList.remove('is-animating');
        });
        aquaEmailBtn.addEventListener('click', async () => {
            try {
                await navigator.clipboard.writeText(defaultEmail);
            } catch (err) {
                const ta = document.createElement('textarea');
                ta.value = defaultEmail;
                ta.style.position = 'fixed';
                ta.style.opacity = '0';
                document.body.appendChild(ta);
                ta.select();
                document.execCommand('copy');
                document.body.removeChild(ta);
            }
            aquaEmailBtn.classList.add('is-copied');
            if (label) label.textContent = 'Copied!';
            triggerAquaAnim();
            clearTimeout(copiedTimer);
            copiedTimer = setTimeout(() => {
                aquaEmailBtn.classList.remove('is-copied');
                if (label) label.textContent = getDefaultLabel();
                triggerAquaAnim();
            }, 5000);
        });
    }

    // Contact form forwarding & email copy (works both in overlay and standalone)
    document.addEventListener('click', async (e) => {
        const copyBtn = e.target.closest('[data-copy-email]');
        if (!copyBtn) return;
        const email = copyBtn.getAttribute('data-copy-email');
        if (!email) return;
        try {
            await navigator.clipboard.writeText(email);
            const prev = copyBtn.textContent;
            copyBtn.textContent = 'Copied!';
            setTimeout(() => { copyBtn.textContent = prev; }, 1800);
        } catch (err) {}
    });

    document.addEventListener('submit', async (e) => {
        const form = e.target.closest('#contact-form');
        if (!form) return;
        e.preventDefault();

        const honey = form.querySelector('input[name="_honey"]')?.value;
        if (honey) return;

        const name = form.querySelector('#contact-name')?.value.trim() || '';
        const email = form.querySelector('#contact-email')?.value.trim() || '';
        const subject = form.querySelector('#contact-subject')?.value.trim() || '';
        const message = form.querySelector('#contact-message')?.value.trim() || '';
        const submitBtn = form.querySelector('.contact-submit-btn');
        const statusEl = form.querySelector('#contact-status');

        if (!name || !email || !subject || !message) return;

        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.textContent = 'Sending...';
        }
        if (statusEl) {
            statusEl.className = 'contact-status';
            statusEl.textContent = '';
        }

        try {
            const res = await fetch('https://formsubmit.co/ajax/work.tejaskathuria@gmail.com', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify({
                    name,
                    email,
                    _replyto: email,
                    _subject: `[Portfolio] ${subject}`,
                    message,
                    _template: 'table'
                })
            });
            const data = await res.json().catch(() => ({}));
            if (res.ok && (data.success === 'true' || data.success === true)) {
                form.reset();
                if (statusEl) {
                    statusEl.className = 'contact-status is-success';
                    statusEl.textContent = 'Message sent! Thanks for reaching out.';
                }
            } else {
                throw new Error('Forwarding failed');
            }
        } catch (err) {
            const mailtoUrl = `mailto:work.tejaskathuria@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(`From: ${name} (${email})\n\n${message}`)}`;
            window.location.href = mailtoUrl;
            if (statusEl) {
                statusEl.className = 'contact-status';
                statusEl.textContent = 'Opening your mail client to send directly.';
            }
        } finally {
            if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.textContent = 'Send Message';
            }
        }
    });
})();
