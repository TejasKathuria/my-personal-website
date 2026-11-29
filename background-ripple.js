/**
 * Ultra-Lightweight Canvas Background Boxes Ripple Effect
 * Inspired by Aceternity UI's BackgroundRippleEffect
 * - Single <canvas> element (zero DOM cell overhead, zero forced reflows)
 * - Runs animation loop ONLY during active hover/ripple, 0% CPU/GPU when idle
 * - Subtle low-opacity aesthetic that keeps foreground UI crisp
 * - Automatically attached to both the iPod Stage and the Expanded View
 */

(function () {
    const CELL_SIZE = 60;

    class CanvasBackgroundRipple {
        constructor(container) {
            this.container = container;
            this.canvas = document.createElement('canvas');
            this.canvas.className = 'bg-ripple-canvas';
            this.canvas.setAttribute('aria-hidden', 'true');
            this.ctx = this.canvas.getContext('2d');

            // Insert as first child so it sits behind content
            this.container.insertBefore(this.canvas, this.container.firstChild);

            this.width = 0;
            this.height = 0;
            this.dpr = 1;
            this.cols = 0;
            this.rows = 0;

            this.hoverCell = null; // { r, c }
            this.hoverPos = null;  // { x, y }
            this.hoverAlpha = 0;
            this.ripples = []; // Array of { r, c, startTime }
            this.rafId = null;

            this.bindEvents();
            this.resize();
        }

        isDark() {
            return document.documentElement.getAttribute('data-theme') === 'dark' ||
                   document.documentElement.classList.contains('dark');
        }

        resize() {
            const rect = this.container.getBoundingClientRect();
            const w = Math.max(1, Math.floor(rect.width || window.innerWidth));
            const h = Math.max(1, Math.floor(rect.height || window.innerHeight));
            const dpr = Math.min(window.devicePixelRatio || 1, 2);

            if (w === this.width && h === this.height && dpr === this.dpr) return;

            this.width = w;
            this.height = h;
            this.dpr = dpr;
            this.canvas.width = Math.floor(w * dpr);
            this.canvas.height = Math.floor(h * dpr);

            this.cols = Math.ceil(w / CELL_SIZE) + 1;
            this.rows = Math.ceil(h / CELL_SIZE) + 1;

            this.draw(performance.now());
        }

        getCellFromEvent(e) {
            const rect = this.canvas.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            if (x < 0 || y < 0 || x > rect.width || y > rect.height) return null;
            return {
                c: Math.floor(x / CELL_SIZE),
                r: Math.floor(y / CELL_SIZE)
            };
        }

        isInteractiveTarget(target) {
            if (!target || !target.closest) return false;
            return Boolean(target.closest('a, button, input, select, .ipod-device, .ipod-meta-bar, .ipod-instruction-pill, .ipod-zoom-topbar, .zoom-cert-card, .gh-card, .chat__card, .resume__row, .gear-card'));
        }

        bindEvents() {
            this.container.addEventListener('pointermove', (e) => {
                if (e.pointerType === 'touch') return;
                if (this.isInteractiveTarget(e.target)) {
                    if (this.hoverCell !== null) {
                        this.hoverCell = null;
                        this.ensureAnimating();
                    }
                    return;
                }
                const rect = this.canvas.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                if (x < 0 || y < 0 || x > rect.width || y > rect.height) {
                    if (this.hoverCell !== null) {
                        this.hoverCell = null;
                        this.ensureAnimating();
                    }
                    return;
                }
                this.hoverPos = { x, y };
                this.hoverCell = {
                    c: Math.floor(x / CELL_SIZE),
                    r: Math.floor(y / CELL_SIZE)
                };
                this.ensureAnimating();
            }, { passive: true });

            this.container.addEventListener('mouseleave', () => {
                if (this.hoverCell !== null) {
                    this.hoverCell = null;
                    this.ensureAnimating();
                }
            });

            this.container.addEventListener('click', (e) => {
                if (this.isInteractiveTarget(e.target)) return;
                const cell = this.getCellFromEvent(e);
                if (!cell) return;

                this.ripples.push({
                    r: cell.r,
                    c: cell.c,
                    startTime: performance.now()
                });
                if (this.ripples.length > 4) this.ripples.shift();
                this.ensureAnimating();
            });

            let resizeTimer = null;
            window.addEventListener('resize', () => {
                clearTimeout(resizeTimer);
                resizeTimer = setTimeout(() => this.resize(), 150);
            }, { passive: true });

            const observer = new MutationObserver(() => {
                this.draw(performance.now());
            });
            observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class'] });
        }

        ensureAnimating() {
            if (!this.rafId) {
                this.rafId = requestAnimationFrame((now) => this.tick(now));
            }
        }

        tick(now) {
            const targetAlpha = this.hoverCell ? 1 : 0;
            this.hoverAlpha += (targetAlpha - this.hoverAlpha) * 0.2;
            if (Math.abs(targetAlpha - this.hoverAlpha) < 0.01) {
                this.hoverAlpha = targetAlpha;
            }

            // Prune finished ripples
            const maxRippleLifetime = 1500;
            this.ripples = this.ripples.filter(rp => (now - rp.startTime) < maxRippleLifetime);

            this.draw(now);

            const needsMoreFrames = this.ripples.length > 0 || this.hoverAlpha !== targetAlpha;
            if (needsMoreFrames) {
                this.rafId = requestAnimationFrame((t) => this.tick(t));
            } else {
                this.rafId = null;
            }
        }

        draw(now) {
            const ctx = this.ctx;
            if (!ctx || this.width <= 0 || this.height <= 0) return;

            ctx.save();
            ctx.scale(this.dpr, this.dpr);
            ctx.clearRect(0, 0, this.width, this.height);

            const dark = this.isDark();
            const lineColor = dark ? 'rgba(255, 255, 255, 0.035)' : 'rgba(17, 17, 19, 0.042)';
            const accentRgb = dark ? '96, 165, 250' : '47, 131, 247';

            // 1. Draw subtle grid lines in two fast path passes
            ctx.strokeStyle = lineColor;
            ctx.lineWidth = 1;
            ctx.beginPath();
            for (let c = 0; c <= this.cols; c++) {
                const x = c * CELL_SIZE + 0.5;
                ctx.moveTo(x, 0);
                ctx.lineTo(x, this.height);
            }
            for (let r = 0; r <= this.rows; r++) {
                const y = r * CELL_SIZE + 0.5;
                ctx.moveTo(0, y);
                ctx.lineTo(this.width, y);
            }
            ctx.stroke();

            // 2. Draw subtle glowing grid lines near cursor on hover (no full tile fill)
            if (this.hoverPos && this.hoverAlpha > 0.01) {
                const { x: hx, y: hy } = this.hoverPos;
                const glowRadius = CELL_SIZE * 1.9;
                const grad = ctx.createRadialGradient(hx, hy, 0, hx, hy, glowRadius);
                grad.addColorStop(0, `rgba(${accentRgb}, ${(0.42 * this.hoverAlpha).toFixed(3)})`);
                grad.addColorStop(0.55, `rgba(${accentRgb}, ${(0.18 * this.hoverAlpha).toFixed(3)})`);
                grad.addColorStop(1, `rgba(${accentRgb}, 0)`);

                const cMin = Math.max(0, Math.floor((hx - glowRadius) / CELL_SIZE));
                const cMax = Math.min(this.cols, Math.ceil((hx + glowRadius) / CELL_SIZE));
                const rMin = Math.max(0, Math.floor((hy - glowRadius) / CELL_SIZE));
                const rMax = Math.min(this.rows, Math.ceil((hy + glowRadius) / CELL_SIZE));

                ctx.save();
                ctx.strokeStyle = grad;
                ctx.lineWidth = 1.25;
                ctx.shadowColor = `rgba(${accentRgb}, ${(0.45 * this.hoverAlpha).toFixed(3)})`;
                ctx.shadowBlur = 6;
                ctx.beginPath();
                for (let c = cMin; c <= cMax; c++) {
                    const gx = c * CELL_SIZE + 0.5;
                    ctx.moveTo(gx, Math.max(0, hy - glowRadius));
                    ctx.lineTo(gx, Math.min(this.height, hy + glowRadius));
                }
                for (let r = rMin; r <= rMax; r++) {
                    const gy = r * CELL_SIZE + 0.5;
                    ctx.moveTo(Math.max(0, hx - glowRadius), gy);
                    ctx.lineTo(Math.min(this.width, hx + glowRadius), gy);
                }
                ctx.stroke();
                ctx.restore();
            }

            // 3. Draw active radial ripple waves
            if (this.ripples.length > 0) {
                for (let i = 0; i < this.ripples.length; i++) {
                    const rp = this.ripples[i];
                    const elapsed = now - rp.startTime;
                    const maxDist = 15;

                    const rMin = Math.max(0, rp.r - maxDist);
                    const rMax = Math.min(this.rows - 1, rp.r + maxDist);
                    const cMin = Math.max(0, rp.c - maxDist);
                    const cMax = Math.min(this.cols - 1, rp.c + maxDist);

                    for (let r = rMin; r <= rMax; r++) {
                        for (let c = cMin; c <= cMax; c++) {
                            const dist = Math.hypot(rp.r - r, rp.c - c);
                            if (dist > maxDist) continue;

                            const delay = dist * 42;
                            const duration = 380 + dist * 35;
                            const localT = (elapsed - delay) / duration;

                            if (localT <= 0 || localT >= 1) continue;

                            // Smooth bell curve wave (peaks at 0.5)
                            const wave = Math.sin(localT * Math.PI);
                            const distFade = 1 - (dist / (maxDist + 1));
                            const alpha = wave * distFade * 0.11;

                            if (alpha > 0.004) {
                                const x = c * CELL_SIZE;
                                const y = r * CELL_SIZE;
                                ctx.fillStyle = `rgba(${accentRgb}, ${alpha.toFixed(3)})`;
                                ctx.fillRect(x + 1, y + 1, CELL_SIZE - 1, CELL_SIZE - 1);
                            }
                        }
                    }
                }
            }

            ctx.restore();
        }
    }

    const instances = new WeakMap();

    window.attachBackgroundRipple = function (el) {
        if (!el) return null;
        if (instances.has(el)) {
            const inst = instances.get(el);
            inst.resize();
            return inst;
        }
        const inst = new CanvasBackgroundRipple(el);
        instances.set(el, inst);
        return inst;
    };

    function initAll() {
        const stageRoot = document.getElementById('bg-ripple-root');
        if (stageRoot) {
            window.attachBackgroundRipple(stageRoot);
        }
        const zoomChrome = document.getElementById('ipod-zoom-chrome');
        if (zoomChrome) {
            window.attachBackgroundRipple(zoomChrome);
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initAll);
    } else {
        initAll();
    }
})();
