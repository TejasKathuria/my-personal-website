/**
 * Fluent Design Smooth Custom Cursor
 * - Crisp rounded Fluent arrow SVG with adaptive light/dark styling
 * - Frame-rate-independent exponential smoothing (silky on 60Hz, 120Hz, 144Hz+)
 * - Trailing Fluent Reveal ambient glow
 * - Context-aware hover & press micro-interactions
 * - Automatically disabled on touch / coarse-pointer devices & reduced-motion
 */

(function () {
    const isCoarsePointer = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
    const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (isCoarsePointer || prefersReducedMotion) return;

    const INTERACTIVE_SELECTOR = 'a, button, [role="button"], .ipod-menu-item, .center-btn, .wheel-btn, .meta-btn, .zoom-cert-card, .cert-stack-card, .footer-cute-sticker, input, select';

    // Create cursor DOM elements
    const root = document.createElement('div');
    root.className = 'fluent-cursor-layer';
    root.setAttribute('aria-hidden', 'true');

    const glow = document.createElement('div');
    glow.className = 'fluent-cursor-glow';

    const arrow = document.createElement('div');
    arrow.className = 'fluent-cursor-arrow';
    arrow.innerHTML = `
        <svg width="30" height="30" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path class="fluent-arrow-shadow" d="M6.2 4.1L18.4 11.2C19.6 11.9 19.3 13.7 18.0 14.1L13.1 15.5L10.6 19.9C9.9 21.1 8.1 20.8 7.8 19.5L4.4 5.6C4.1 4.4 5.1 3.5 6.2 4.1Z" fill="rgba(0,0,0,0.2)" stroke="rgba(0,0,0,0.12)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>
            <path class="fluent-arrow-body" d="M5.5 3.3L17.9 10.5C19.1 11.2 18.8 13.0 17.5 13.4L12.5 14.8L10.0 19.3C9.3 20.5 7.5 20.2 7.2 18.9L3.8 4.8C3.5 3.6 4.5 2.7 5.5 3.3Z" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>
        </svg>
    `;

    root.appendChild(glow);
    root.appendChild(arrow);
    document.documentElement.appendChild(root);
    document.documentElement.classList.add('has-fluent-cursor');

    let targetX = -100;
    let targetY = -100;
    let arrowX = -100;
    let arrowY = -100;
    let glowX = -100;
    let glowY = -100;
    let isVisible = false;
    let lastTime = performance.now();

    function show() {
        if (!isVisible) {
            isVisible = true;
            root.classList.add('is-visible');
        }
    }

    function hide() {
        if (isVisible) {
            isVisible = false;
            root.classList.remove('is-visible');
        }
    }

    window.addEventListener('pointermove', (e) => {
        if (e.pointerType === 'touch') {
            hide();
            return;
        }
        if (!isVisible) {
            arrowX = e.clientX;
            arrowY = e.clientY;
            glowX = e.clientX;
            glowY = e.clientY;
        }
        targetX = e.clientX;
        targetY = e.clientY;
        show();

        const targetEl = e.target && e.target.closest ? e.target.closest(INTERACTIVE_SELECTOR) : null;
        root.classList.toggle('is-hovering', Boolean(targetEl));

        const isWheel = e.target && e.target.closest ? e.target.closest('.ipod-wheel') && !targetEl : false;
        root.classList.toggle('is-wheel', Boolean(isWheel));
    }, { passive: true });

    window.addEventListener('pointerdown', (e) => {
        if (e.pointerType === 'touch' || e.button !== 0) return;
        root.classList.add('is-pressed');

        // Spawn crisp Fluent click feedback ring at cursor tip
        const ring = document.createElement('div');
        ring.className = 'fluent-cursor-click-ring';
        ring.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
        root.appendChild(ring);
        ring.addEventListener('animationend', () => ring.remove(), { once: true });
    }, { passive: true });

    const releasePress = () => root.classList.remove('is-pressed');
    window.addEventListener('pointerup', releasePress, { passive: true });
    window.addEventListener('pointercancel', releasePress, { passive: true });

    document.addEventListener('mouseleave', () => {
        releasePress();
        hide();
    });
    window.addEventListener('blur', () => {
        releasePress();
        hide();
    });

    function tick(now) {
        const dt = Math.min((now - lastTime) / 1000, 0.05);
        lastTime = now;

        if (isVisible) {
            // Snappy exponential smoothing for the Fluent arrow (zero sluggish lag)
            const arrowLerp = 1 - Math.exp(-42 * dt);
            arrowX += (targetX - arrowX) * arrowLerp;
            arrowY += (targetY - arrowY) * arrowLerp;

            // Gentle trailing Fluent Reveal glow
            const glowLerp = 1 - Math.exp(-16 * dt);
            glowX += (targetX - glowX) * glowLerp;
            glowY += (targetY - glowY) * glowLerp;

            arrow.style.transform = `translate3d(${arrowX.toFixed(2)}px, ${arrowY.toFixed(2)}px, 0)`;
            glow.style.transform = `translate3d(${glowX.toFixed(2)}px, ${glowY.toFixed(2)}px, 0)`;
        }

        requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);
})();
