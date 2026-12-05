class IPodAudioEngine {
    constructor() {
        this.ctx = null;
        this.enabled = true;
        this.isPlayingMusic = false;
        this.musicGain = null;
        this.musicTimer = null;
        this.musicStep = 0;
        this.lofiAudio = null;
        this.lofiTrackUrl = null;
        this.lofiCatalogPromise = null;
    }

    init() {
        if (!this.ctx) {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (AudioCtx) {
                this.ctx = new AudioCtx();
            }
        }
        if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }

    // Authentic crisp mechanical Click Wheel tick (10ms click impulse)
    playWheelClick() {
        if (!this.enabled) return;
        this.init();
        if (!this.ctx) return;

        try {
            const now = this.ctx.currentTime;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            const filter = this.ctx.createBiquadFilter();

            osc.type = 'triangle';
            osc.frequency.setValueAtTime(2400, now);
            osc.frequency.exponentialRampToValueAtTime(320, now + 0.009);

            filter.type = 'highpass';
            filter.frequency.setValueAtTime(700, now);

            gain.gain.setValueAtTime(0.28, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.012);

            osc.connect(filter);
            filter.connect(gain);
            gain.connect(this.ctx.destination);

            osc.start(now);
            osc.stop(now + 0.013);
        } catch (e) {
            // Audio context policy safe
        }
    }

    // Tactile button push click
    playButtonClick() {
        if (!this.enabled) return;
        this.init();
        if (!this.ctx) return;

        try {
            const now = this.ctx.currentTime;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();

            osc.type = 'sine';
            osc.frequency.setValueAtTime(480, now);
            osc.frequency.exponentialRampToValueAtTime(110, now + 0.024);

            gain.gain.setValueAtTime(0.35, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.026);

            osc.connect(gain);
            gain.connect(this.ctx.destination);

            osc.start(now);
            osc.stop(now + 0.027);
        } catch (e) { }
    }

    // Menu transition swoosh/chime
    playChime() {
        if (!this.enabled) return;
        this.init();
        if (!this.ctx) return;

        try {
            const now = this.ctx.currentTime;
            [523.25, 659.25, 783.99].forEach((freq, idx) => {
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                const start = now + idx * 0.035;

                osc.type = 'sine';
                osc.frequency.setValueAtTime(freq, start);

                gain.gain.setValueAtTime(0.08, start);
                gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.14);

                osc.connect(gain);
                gain.connect(this.ctx.destination);

                osc.start(start);
                osc.stop(start + 0.15);
            });
        } catch (e) { }
    }

    // Ambient Lofi Guitar Chord Progression (Acoustic Explorations)
    toggleMusic(onUpdateState) {
        this.init();
        if (this.isPlayingMusic) {
            this.stopMusic();
            if (onUpdateState) onUpdateState(false);
            return false;
        } else {
            this.startMusic();
            if (onUpdateState) onUpdateState(true);
            return true;
        }
    }

    async resolveNoCopyrightLofiUrl() {
        if (this.lofiTrackUrl) return this.lofiTrackUrl;
        if (!this.lofiCatalogPromise) {
            const base = 'https://raw.githubusercontent.com/btahir/open-lofi/main/';
            this.lofiCatalogPromise = fetch(base + 'catalog.json')
                .then(res => res.ok ? res.json() : null)
                .then(data => {
                    const list = Array.isArray(data) ? data : (data && Array.isArray(data.tracks) ? data.tracks : []);
                    const pick = list.find(t => t && (t.file || t.path || t.url || typeof t === 'string'));
                    if (!pick) return null;
                    const rel = typeof pick === 'string' ? pick : (pick.url || pick.path || pick.file);
                    this.lofiTrackUrl = /^https?:\/\//i.test(rel) ? rel : base + rel.replace(/^\/+/, '');
                    return this.lofiTrackUrl;
                })
                .catch(() => null);
        }
        return this.lofiCatalogPromise;
    }

    startMusic() {
        this.isPlayingMusic = true;

        if (!this.lofiAudio) {
            this.lofiAudio = new Audio();
            this.lofiAudio.loop = true;
            this.lofiAudio.volume = 0.45;
            this.lofiAudio.crossOrigin = 'anonymous';
        }

        this.resolveNoCopyrightLofiUrl().then((url) => {
            if (!this.isPlayingMusic) return;
            if (url) {
                if (this.lofiAudio.src !== url) {
                    this.lofiAudio.src = url;
                }
                const playPromise = this.lofiAudio.play();
                if (playPromise && typeof playPromise.catch === 'function') {
                    playPromise.catch(() => this.startSynthFallback());
                }
            } else {
                this.startSynthFallback();
            }
        }).catch(() => {
            if (this.isPlayingMusic) this.startSynthFallback();
        });
    }

    startSynthFallback() {
        this.init();
        if (!this.ctx || !this.isPlayingMusic) return;

        if (!this.musicGain) {
            this.musicGain = this.ctx.createGain();
            this.musicGain.gain.setValueAtTime(0.18, this.ctx.currentTime);
            this.musicGain.connect(this.ctx.destination);
        }

        // Chords: Am7 -> Fmaj7 -> C -> G6
        const chordProgression = [
            [220.00, 261.63, 329.63, 392.00],
            [174.61, 220.00, 261.63, 329.63],
            [130.81, 196.00, 261.63, 329.63],
            [196.00, 246.94, 293.66, 329.63]
        ];

        this.musicStep = 0;
        const playArpeggio = () => {
            if (!this.isPlayingMusic) return;

            const chordIdx = Math.floor(this.musicStep / 8) % chordProgression.length;
            const chord = chordProgression[chordIdx];
            const noteIdx = this.musicStep % 4;
            const freq = chord[noteIdx];

            const now = this.ctx.currentTime;
            const osc = this.ctx.createOscillator();
            const noteGain = this.ctx.createGain();
            const filter = this.ctx.createBiquadFilter();

            osc.type = noteIdx === 0 ? 'triangle' : 'sine';
            osc.frequency.setValueAtTime(freq, now);

            filter.type = 'lowpass';
            filter.frequency.setValueAtTime(1400, now);
            filter.frequency.exponentialRampToValueAtTime(600, now + 0.45);

            noteGain.gain.setValueAtTime(0.22, now);
            noteGain.gain.exponentialRampToValueAtTime(0.001, now + 0.58);

            osc.connect(filter);
            filter.connect(noteGain);
            noteGain.connect(this.musicGain);

            osc.start(now);
            osc.stop(now + 0.60);

            this.musicStep++;
            this.musicTimer = setTimeout(playArpeggio, 240);
        };

        playArpeggio();
    }

    stopMusic() {
        this.isPlayingMusic = false;
        if (this.lofiAudio) {
            this.lofiAudio.pause();
        }
        if (this.musicTimer) {
            clearTimeout(this.musicTimer);
            this.musicTimer = null;
        }
    }
}

class IPodClassic {
    constructor() {
        this.audio = new IPodAudioEngine();
        this.currentFinish = 'silver'; // 'silver' | 'black' | 'u2'
        this.soundEnabled = true;

        // Navigation state stack
        this.history = [];
        this.currentScreen = 'main';
        this.selectedIndex = 0;
        this.isLocked = true;

        // Wheel drag tracking
        this.wheelEl = null;
        this.isDragging = false;
        this.startAngle = 0;
        this.accumulatedAngle = 0;
        this.tickThreshold = 18 * (Math.PI / 180); // 18 degrees per menu tick

        // Music player elapsed time state & Last.fm recent scrobble
        this.trackElapsed = 42;
        this.trackDuration = 198;
        this.trackTimer = null;
        this.lastFmTrack = null;

        // Portfolio data model (all original content)
        this.setupData();
        this.initDOM();
        this.bindEvents();
        this.render();
        this.startClock();
        this.fetchLastFmRecentTrack();
    }

    escapeHtml(str) {
        return String(str || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    async fetchLastFmRecentTrack() {
        const updatePreview = (track) => {
            if (!track || !track.title) return;
            this.lastFmTrack = track;
            if (!this.isLocked && this.currentScreen === 'main') {
                const selected = this.data.main[this.selectedIndex];
                if (selected && selected.id === 'music') {
                    const pane = this.screenEl ? this.screenEl.querySelector('.ipod-preview-pane') : null;
                    if (pane) pane.innerHTML = this.renderPreviewFor('music');
                }
            }
        };

        try {
            const res = await fetch('https://lastfm-last-played.biancarosa.com.br/tejaskathuria/latest-song');
            if (res.ok) {
                const data = await res.json();
                const t = data && data.track ? data.track : null;
                if (t && t.name) {
                    const imgs = Array.isArray(t.image) ? t.image : [];
                    const imgObj = imgs.slice().reverse().find(i => i && i['#text']);
                    updatePreview({
                        title: t.name,
                        artist: (t.artist && (t.artist['#text'] || t.artist.name)) || 'Unknown Artist',
                        album: (t.album && t.album['#text']) || '',
                        image: imgObj ? imgObj['#text'] : '',
                        nowPlaying: Boolean(t['@attr'] && t['@attr'].nowplaying === 'true')
                    });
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
                    updatePreview({
                        title,
                        artist,
                        album: '',
                        image: item.thumbnail || '',
                        nowPlaying: false
                    });
                }
            }
        } catch (e) {}
    }

    setupData() {
        this.data = {
            main: [
                { id: 'music', label: 'Music', icon: 'music', badge: '1', hasSub: true, type: 'split' },
                { id: 'expanded', label: 'View Full Website', icon: 'expand', badge: '', hasSub: true, type: 'split' },
                { id: 'about', label: 'About Tejas', icon: 'user', badge: '', hasSub: true, type: 'split' },
                { id: 'contact', label: 'Contact & Links', icon: 'mail', badge: '', hasSub: true, type: 'split' },
                { id: 'settings', label: 'Settings', icon: 'sliders', badge: '', hasSub: true, type: 'split' }
            ],

            projects: [
                {
                    id: 'proj-lightboard',
                    title: 'LightBoard',
                    cat: 'Swift · macOS',
                    desc: 'A macOS app that lets you add fantastic light effects on your MacBook\'s backlit keyboard.',
                    tech: ['Swift', 'macOS', 'Hardware'],
                    image: 'Stickers/macbooksticker.png',
                    link: 'https://github.com/TejasKathuria/LightBoard'
                },
                {
                    id: 'proj-stillroom',
                    title: 'StillRoom',
                    cat: 'CSS · Web',
                    desc: 'Minimalist web space & visual interface crafted with clean CSS architecture.',
                    tech: ['CSS', 'Web Design', 'UI'],
                    image: 'Stickers/plantsticker.png',
                    link: 'https://github.com/TejasKathuria/StillRoom'
                },
                {
                    id: 'proj-llmclinic',
                    title: 'LLM Clinic',
                    cat: 'TypeScript · AI',
                    desc: 'A digital environment for AI models to enact as doctors and treat a simulated patient.',
                    tech: ['TypeScript', 'AI Agents', 'LLM'],
                    image: 'Stickers/cutestickerm.png',
                    link: 'https://github.com/TejasKathuria/LLM-Clinic'
                },
                {
                    id: 'proj-drift',
                    title: 'Drift',
                    cat: 'Swift · App',
                    desc: 'Native Swift application exploring fluid motion and responsive interaction.',
                    tech: ['Swift', 'SwiftUI', 'iOS / macOS'],
                    image: 'Stickers/swiftui sticker.png',
                    link: 'https://github.com/TejasKathuria/Driftapp'
                },
                {
                    id: 'proj-magpulse',
                    title: 'MagPulse',
                    cat: 'Swift · macOS',
                    desc: 'Add dynamic pulse lighting effects directly to your MacBook\'s MagSafe LED.',
                    tech: ['Swift', 'macOS', 'MagSafe'],
                    image: 'Stickers/macbooksticker.png',
                    link: 'https://github.com/TejasKathuria/magpulse'
                }
            ],

            skills: [
                {
                    cat: 'Languages',
                    items: ['Python', 'SwiftUI / Swift', 'Go (Golang)', 'JavaScript', 'HTML5', 'CSS3']
                },
                {
                    cat: 'Artificial Intelligence',
                    items: ['OpenAI SDK', 'Google GenAI SDK', 'Prompt Engineering', 'Autonomous Multi-Agents']
                },
                {
                    cat: 'Cloud & DevOps',
                    items: ['Microsoft Azure', 'Vercel', 'Docker', 'Git / GitHub']
                },
                {
                    cat: 'Creative & Media',
                    items: ['YouTube Channel Creator', 'Video Production', 'Tech Reviews', 'Experiments']
                },
                {
                    cat: 'Music & Passions',
                    items: ['Acoustic Fingerstyle Guitar', 'Electric Guitars', 'Superbikes & Cars']
                }
            ],

            gear: [
                {
                    role: 'Primary Laptop',
                    name: 'Apple MacBook Air M4 13"',
                    specs: '16GB Unified RAM · 512GB SSD Storage · Apple Silicon M4',
                    icon: 'laptop'
                },
                {
                    role: 'Secondary Windows Machine',
                    name: 'HP 15s',
                    specs: 'Intel Core i3 · 16GB RAM · 1.5TB Storage',
                    icon: 'desktop'
                },
                {
                    role: 'Phone',
                    name: 'iPhone 17',
                    specs: '',
                    icon: 'mobile'
                },
                {
                    role: 'Audio',
                    name: 'Sony WH-1000XM5',
                    specs: '',
                    icon: 'headphones'
                },
                {
                    role: 'Tablet',
                    name: 'iPad (8th Generation)',
                    specs: '',
                    icon: 'tablet'
                }
            ],

            certs: [
                {
                    name: 'Harvard University',
                    cert: 'CS50 Introduction to Computer Science',
                    issuer: 'Harvard Online',
                    img: 'awards/Harvard University.png'
                },
                {
                    name: 'Intel AI Program',
                    cert: 'Artificial Intelligence & Foundations',
                    issuer: 'Intel Corporation',
                    img: 'awards/intel_certificate.png'
                },
                {
                    name: 'Microsoft Azure Fundamentals',
                    cert: 'Azure Fundamentals & Cloud Infrastructure',
                    issuer: 'Microsoft Certified',
                    img: 'awards/microsoft_certificate.png'
                },
                {
                    name: 'GUVI Python & AI',
                    cert: 'Python Programming & AI Technologies',
                    issuer: 'GUVI & IITM Research Park',
                    img: 'awards/guvi_certificate.png'
                }
            ],

            contacts: [
                { label: 'Email', value: 'work.tejaskathuria@gmail.com', href: 'mailto:work.tejaskathuria@gmail.com', icon: 'envelope' },
                { label: 'GitHub', value: '@TejasKathuria', href: 'https://github.com/TejasKathuria', icon: 'github' },
                { label: 'LinkedIn', value: 'Tejas Kathuria', href: 'https://www.linkedin.com/in/tejas-kathuria-0418a5210/', icon: 'linkedin' },
                { label: 'Twitter / X', value: '@tejaskathuria_', href: 'https://twitter.com/tejaskathuria_', icon: 'x-twitter' },
                { label: 'Instagram', value: '@tejaskathuria_', href: 'https://www.instagram.com/tejaskathuria_/', icon: 'instagram' },
                { label: 'YouTube', value: '@TejasKathuria', href: 'https://youtube.com/@tejaskathuria?si=Qx_hOdwHN3QdiLei', icon: 'youtube' }
            ],

            settings: [
                { id: 'finish', label: 'iPod Finish', get val() { return ipod.currentFinish.toUpperCase(); } },
                { id: 'sound', label: 'Click Sound', get val() { return ipod.soundEnabled ? 'ON' : 'OFF'; } },
                { id: 'music', label: 'Background Lofi', get val() { return ipod.audio.isPlayingMusic ? 'PLAYING' : 'PAUSED'; } },
                { id: 'readerview', label: 'Switch to Reader View', val: 'EXPAND ↗' }
            ]
        };
    }

    initDOM() {
        this.screenEl = document.getElementById('ipod-screen-content');
        this.headerTitleEl = document.getElementById('ipod-header-title');
        this.playIconEl = document.getElementById('ipod-play-indicator');
        this.wheelEl = document.getElementById('ipod-wheel');
        this.deviceEl = document.getElementById('ipod-device');
    }

    bindEvents() {
        // Physical Top HOLD Slider Switch
        const holdSwitch = document.getElementById('ipod-hold-switch');
        if (holdSwitch) {
            holdSwitch.addEventListener('click', (e) => {
                e.stopPropagation();
                this.toggleLock();
            });
        }

        // Physical Buttons on Click Wheel
        const btnMenu = document.getElementById('btn-menu');
        const btnSelect = document.getElementById('btn-select');
        const btnPrev = document.getElementById('btn-prev');
        const btnNext = document.getElementById('btn-next');
        const btnPlay = document.getElementById('btn-play');

        if (btnMenu) {
            btnMenu.addEventListener('click', (e) => {
                e.stopPropagation();
                if (this.isLocked) { this.nudgeLockHint(); return; }
                this.audio.playButtonClick();
                this.goBack();
            });
        }

        if (btnSelect) {
            btnSelect.addEventListener('click', (e) => {
                e.stopPropagation();
                if (this.isLocked) { this.nudgeLockHint(); return; }
                this.audio.playButtonClick();
                this.selectCurrent();
            });
        }

        if (btnPrev) {
            btnPrev.addEventListener('click', (e) => {
                e.stopPropagation();
                if (this.isLocked) { this.nudgeLockHint(); return; }
                this.audio.playButtonClick();
                this.navigatePrev();
            });
        }

        if (btnNext) {
            btnNext.addEventListener('click', (e) => {
                e.stopPropagation();
                if (this.isLocked) { this.nudgeLockHint(); return; }
                this.audio.playButtonClick();
                this.navigateNext();
            });
        }

        if (btnPlay) {
            btnPlay.addEventListener('click', (e) => {
                e.stopPropagation();
                if (this.isLocked) { this.nudgeLockHint(); return; }
                this.audio.playButtonClick();
                this.togglePlayPause();
            });
        }

        // Circular Wheel Drag Physics (Smooth capacitive touch simulation)
        if (this.wheelEl) {
            const onPointerDown = (e) => {
                // Ignore if clicked on cardinal buttons or center button
                if (e.target.closest('.wheel-btn') || e.target.closest('.center-btn')) {
                    return;
                }
                this.isDragging = true;
                const rect = this.wheelEl.getBoundingClientRect();
                this.wheelCenter = {
                    cx: rect.left + rect.width / 2,
                    cy: rect.top + rect.height / 2
                };
                const clientX = e.clientX ?? (e.touches && e.touches[0] ? e.touches[0].clientX : 0);
                const clientY = e.clientY ?? (e.touches && e.touches[0] ? e.touches[0].clientY : 0);
                this.startAngle = Math.atan2(clientY - this.wheelCenter.cy, clientX - this.wheelCenter.cx);
                this.accumulatedAngle = 0;
            };

            const onPointerMove = (e) => {
                if (!this.isDragging || !this.wheelCenter) return;
                const { cx, cy } = this.wheelCenter;
                const clientX = e.clientX ?? (e.touches && e.touches[0] ? e.touches[0].clientX : 0);
                const clientY = e.clientY ?? (e.touches && e.touches[0] ? e.touches[0].clientY : 0);

                const currentAngle = Math.atan2(clientY - cy, clientX - cx);
                let delta = currentAngle - this.startAngle;

                // Handle circular wrap-around (-PI to +PI)
                if (delta > Math.PI) delta -= 2 * Math.PI;
                if (delta < -Math.PI) delta += 2 * Math.PI;

                this.accumulatedAngle += delta;
                this.startAngle = currentAngle;

                if (Math.abs(this.accumulatedAngle) >= this.tickThreshold) {
                    if (this.accumulatedAngle > 0) {
                        this.scrollDown();
                    } else {
                        this.scrollUp();
                    }
                    this.accumulatedAngle = 0;
                }
            };

            const onPointerUp = () => {
                this.isDragging = false;
                this.wheelCenter = null;
                this.accumulatedAngle = 0;
            };

            this.wheelEl.addEventListener('pointerdown', onPointerDown);
            window.addEventListener('pointermove', onPointerMove, { passive: true });
            window.addEventListener('pointerup', onPointerUp);
            window.addEventListener('pointercancel', onPointerUp);

            // Wheel gesture (mouse wheel / trackpad over Click Wheel with step accumulator)
            let wheelDeltaAcc = 0;
            let lastWheelSign = 0;
            const WHEEL_STEP = 28;
            this.wheelEl.addEventListener('wheel', (e) => {
                e.preventDefault();
                const dy = e.deltaY;
                if (!dy) return;
                const sign = dy > 0 ? 1 : -1;
                if (sign !== lastWheelSign) {
                    wheelDeltaAcc = 0;
                    lastWheelSign = sign;
                }
                wheelDeltaAcc += dy;
                if (Math.abs(wheelDeltaAcc) >= WHEEL_STEP) {
                    if (wheelDeltaAcc > 0) {
                        this.scrollDown();
                    } else {
                        this.scrollUp();
                    }
                    wheelDeltaAcc = 0;
                }
            }, { passive: false });
        }

        // Global Keyboard Controls
        window.addEventListener('keydown', (e) => {
            // Only capture if not typing in an input
            if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

            if (this.isZoomed) {
                if (e.key === 'Escape' || e.key === 'Backspace') {
                    e.preventDefault();
                    if (this.expandedSubpage) {
                        this.returnToExpandedHome();
                    } else {
                        this.closeEnlargedView();
                    }
                }
                return;
            }

            if (this.isLocked) {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    this.nudgeLockHint();
                }
                return;
            }

            switch (e.key) {
                case 'ArrowDown':
                    e.preventDefault();
                    this.scrollDown();
                    break;
                case 'ArrowUp':
                    e.preventDefault();
                    this.scrollUp();
                    break;
                case 'Enter':
                    e.preventDefault();
                    this.audio.playButtonClick();
                    this.selectCurrent();
                    break;
                case 'Escape':
                case 'Backspace':
                    e.preventDefault();
                    this.audio.playButtonClick();
                    this.goBack();
                    break;
                case 'ArrowLeft':
                    e.preventDefault();
                    this.navigatePrev();
                    break;
                case 'ArrowRight':
                    e.preventDefault();
                    this.navigateNext();
                    break;
                case ' ':
                    if (this.currentScreen === 'now-playing') {
                        e.preventDefault();
                        this.togglePlayPause();
                    } else {
                        e.preventDefault();
                        this.audio.playButtonClick();
                        this.selectCurrent();
                    }
                    break;
                case 'm':
                case 'M':
                    this.toggleSound();
                    break;
            }
        });

        // Top Navigation Controls (Desk level)
        const finishBtn = document.getElementById('toggle-finish-btn');
        if (finishBtn) {
            finishBtn.addEventListener('click', () => {
                this.cycleFinish();
            });
        }

        const soundBtn = document.getElementById('toggle-sound-btn');
        if (soundBtn) {
            soundBtn.addEventListener('click', () => {
                this.toggleSound();
            });
        }

        const readerToggle = document.getElementById('toggle-reader-btn');
        const expandPrompt = document.getElementById('expand-unlock-prompt');
        const openExpanded = () => {
            if (expandPrompt) {
                expandPrompt.classList.remove('is-visible');
                expandPrompt.setAttribute('aria-hidden', 'true');
            }
            this.openEnlargedView('expanded', "Tejas Kathuria — Expanded View");
        };
        if (readerToggle) {
            readerToggle.addEventListener('click', openExpanded);
        }
        if (expandPrompt) {
            expandPrompt.addEventListener('click', openExpanded);
        }

        // Zoom-into-screen / Expanded View back button
        const zoomBackBtn = document.getElementById('ipod-zoom-back-btn');
        if (zoomBackBtn) {
            zoomBackBtn.addEventListener('click', () => {
                if (this.expandedSubpage) {
                    this.returnToExpandedHome();
                } else {
                    this.closeEnlargedView();
                }
            });
        }

        const zoomSigBtn = document.getElementById('zoom-signature-btn');
        if (zoomSigBtn) {
            zoomSigBtn.addEventListener('click', () => this.closeEnlargedView());
        }

        const zoomThemeBtn = document.getElementById('zoom-theme-toggle');
        if (zoomThemeBtn) {
            zoomThemeBtn.addEventListener('click', () => {
                if (typeof window.toggleThemeWithRipple === 'function') {
                    window.toggleThemeWithRipple(zoomThemeBtn);
                } else {
                    const mainThemeBtn = document.getElementById('theme-toggle');
                    if (mainThemeBtn) mainThemeBtn.click();
                }
            });
        }

        const guideCloseBtn = document.getElementById('ipod-guide-close');
        if (guideCloseBtn) {
            guideCloseBtn.addEventListener('click', () => this.hideUnlockGuide());
        }

        // Click on mini docked iPod on the left side to restore iPod View
        const dockUnit = document.getElementById('ipod-dock-unit');
        if (dockUnit) {
            dockUnit.addEventListener('click', (e) => {
                if (dockUnit.classList.contains('is-docked-mini')) {
                    e.stopPropagation();
                    this.closeEnlargedView();
                }
            });
        }

        // Close Reader View button
        const closeReaderBtn = document.getElementById('close-reader-btn');
        if (closeReaderBtn) {
            closeReaderBtn.addEventListener('click', () => {
                this.toggleReaderMode(false);
            });
        }
    }

    startClock() {
        const updateHeaderTime = () => {
            const timeEl = document.getElementById('ipod-header-time');
            if (timeEl) {
                const now = new Date();
                let hours = now.getHours();
                const mins = String(now.getMinutes()).padStart(2, '0');
                const ampm = hours >= 12 ? 'PM' : 'AM';
                hours = hours % 12 || 12;
                timeEl.textContent = `${hours}:${mins} ${ampm}`;
            }
        };
        updateHeaderTime();
        setInterval(updateHeaderTime, 30000);

        // Music player elapsed time ticker
        this.trackTimer = setInterval(() => {
            if (this.audio.isPlayingMusic) {
                this.trackElapsed++;
                if (this.trackElapsed > this.trackDuration) {
                    this.trackElapsed = 0;
                }
                if (this.currentScreen === 'now-playing') {
                    this.updateNowPlayingScrubber();
                }
            }
        }, 1000);
    }

    scrollDown() {
        if (this.isLocked) { this.nudgeLockHint(); return; }
        const count = this.getCurrentListCount();
        if (count <= 0) return;
        this.selectedIndex = (this.selectedIndex + 1) % count;
        this.audio.playWheelClick();
        this.render();
    }

    scrollUp() {
        if (this.isLocked) { this.nudgeLockHint(); return; }
        const count = this.getCurrentListCount();
        if (count <= 0) return;
        this.selectedIndex = (this.selectedIndex - 1 + count) % count;
        this.audio.playWheelClick();
        this.render();
    }

    getCurrentListCount() {
        switch (this.currentScreen) {
            case 'main':
                return this.data.main.length;
            case 'projects':
                return this.data.projects.length;
            case 'skills':
                return this.data.skills.length;
            case 'gear':
                return this.data.gear.length;
            case 'certs':
                return this.data.certs.length;
            case 'contact':
                return this.data.contacts.length;
            case 'settings':
                return this.data.settings.length;
            case 'about':
                return 4; // Menu items in About subview
            default:
                return 1;
        }
    }

    navigate(screenId) {
        this.audio.playChime();
        this.navDirection = 'forward';
        this.history.push({ screen: this.currentScreen, index: this.selectedIndex });
        this.currentScreen = screenId;
        this.selectedIndex = 0;
        this.render();
    }

    goBack() {
        if (this.history.length > 0) {
            this.audio.playChime();
            this.navDirection = 'back';
            const prev = this.history.pop();
            this.currentScreen = prev.screen;
            this.selectedIndex = prev.index;
            this.render();
        }
    }

    selectCurrent() {
        switch (this.currentScreen) {
            case 'main': {
                const item = this.data.main[this.selectedIndex];
                if (!item) return;
                if (item.id === 'music') {
                    this.navigate('now-playing');
                } else if (item.id === 'about') {
                    this.openEnlargedView('about', 'About Tejas');
                } else if (item.id === 'gear') {
                    this.navigate('gear');
                } else if (item.id === 'certs') {
                    this.openEnlargedView('certs', 'Certifications');
                } else if (item.id === 'activity') {
                    this.openEnlargedView('activity', 'GitHub Activity');
                } else if (item.id === 'contact') {
                    this.navigate('contact');
                } else if (item.id === 'expanded') {
                    this.openEnlargedView('expanded', 'Tejas Kathuria — Expanded View');
                } else if (item.id === 'settings') {
                    this.navigate('settings');
                }
                break;
            }

            case 'projects': {
                const proj = this.data.projects[this.selectedIndex];
                if (proj) {
                    this.activeProject = proj;
                    this.navigate('project-detail');
                }
                break;
            }

            case 'project-detail': {
                if (this.activeProject && this.activeProject.link) {
                    window.open(this.activeProject.link, '_blank');
                }
                break;
            }

            case 'certs': {
                const cert = this.data.certs[this.selectedIndex];
                if (cert) {
                    this.activeCert = cert;
                    this.navigate('cert-viewer');
                }
                break;
            }

            case 'contact': {
                const item = this.data.contacts[this.selectedIndex];
                if (item && item.href) {
                    window.open(item.href, '_blank');
                }
                break;
            }

            case 'settings': {
                const opt = this.data.settings[this.selectedIndex];
                if (opt.id === 'finish') {
                    this.cycleFinish();
                } else if (opt.id === 'sound') {
                    this.toggleSound();
                } else if (opt.id === 'music') {
                    this.togglePlayPause();
                } else if (opt.id === 'readerview') {
                    this.toggleReaderMode(true);
                }
                this.render();
                break;
            }

            case 'now-playing': {
                this.togglePlayPause();
                break;
            }
        }
    }

    navigatePrev() {
        if (this.currentScreen === 'projects') {
            this.scrollUp();
        } else if (this.currentScreen === 'certs') {
            this.scrollUp();
        } else if (this.currentScreen === 'now-playing') {
            this.trackElapsed = 0;
            this.render();
        } else {
            this.goBack();
        }
    }

    navigateNext() {
        if (this.currentScreen === 'projects') {
            this.scrollDown();
        } else if (this.currentScreen === 'certs') {
            this.scrollDown();
        } else if (this.currentScreen === 'now-playing') {
            this.trackElapsed = 0;
            this.render();
        } else {
            this.selectCurrent();
        }
    }

    togglePlayPause() {
        const isPlaying = this.audio.toggleMusic((playing) => {
            this.updatePlayIndicator(playing);
            if (this.currentScreen === 'now-playing') {
                this.render();
            }
        });
        this.updatePlayIndicator(isPlaying);
    }

    updatePlayIndicator(playing) {
        if (this.playIconEl) {
            this.playIconEl.style.display = playing ? 'inline-block' : 'none';
        }
    }

    cycleFinish() {
        const finishes = ['silver', 'black', 'u2'];
        const nextIdx = (finishes.indexOf(this.currentFinish) + 1) % finishes.length;
        this.currentFinish = finishes[nextIdx];

        if (this.deviceEl) {
            this.deviceEl.classList.remove('finish-silver', 'finish-black', 'finish-u2');
            this.deviceEl.classList.add(`finish-${this.currentFinish}`);
        }

        const finishBtn = document.getElementById('toggle-finish-btn');
        if (finishBtn) {
            const names = { silver: 'Classic Silver', black: 'Stealth Black', u2: 'U2 Special Edition' };
            const name = names[this.currentFinish];
            finishBtn.setAttribute('data-tooltip', `iPod Finish: ${name}`);
            finishBtn.setAttribute('aria-label', `Cycle Finish: ${name}`);
        }
    }

    toggleSound() {
        this.soundEnabled = !this.soundEnabled;
        this.audio.enabled = this.soundEnabled;

        const soundBtn = document.getElementById('toggle-sound-btn');
        if (soundBtn) {
            soundBtn.innerHTML = this.soundEnabled
                ? `<i class="fas fa-volume-up"></i>`
                : `<i class="fas fa-volume-mute"></i>`;
            const soundLabel = this.soundEnabled ? 'Click Wheel Sound: On' : 'Click Wheel Sound: Muted';
            soundBtn.setAttribute('data-tooltip', soundLabel);
            soundBtn.setAttribute('aria-label', soundLabel);
        }
    }

    toggleReaderMode(forceState) {
        const reader = document.getElementById('portfolio-reader-view');
        if (!reader) return;

        const show = forceState !== undefined ? forceState : !reader.classList.contains('is-active');
        if (show) {
            reader.classList.add('is-active');
            reader.scrollIntoView({ behavior: 'smooth' });
        } else {
            reader.classList.remove('is-active');
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    }

    formatTime(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = String(seconds % 60).padStart(2, '0');
        return `${mins}:${secs}`;
    }

    updateNowPlayingScrubber() {
        const elapsedEl = document.getElementById('np-elapsed');
        const remainEl = document.getElementById('np-remain');
        const fillEl = document.getElementById('np-fill');

        if (elapsedEl) elapsedEl.textContent = this.formatTime(this.trackElapsed);
        if (remainEl) remainEl.textContent = `-${this.formatTime(Math.max(0, this.trackDuration - this.trackElapsed))}`;
        if (fillEl) {
            const pct = Math.min(100, (this.trackElapsed / this.trackDuration) * 100);
            fillEl.style.width = `${pct}%`;
        }
    }

    toggleLock() {
        this.isLocked = !this.isLocked;
        this.audio.playButtonClick();
        if (!this.isLocked) {
            this.audio.playChime();
        }

        const holdSwitch = document.getElementById('ipod-hold-switch');
        const rig = document.getElementById('ipod-3d-rig');
        if (holdSwitch) {
            holdSwitch.classList.toggle('is-locked', this.isLocked);
            holdSwitch.setAttribute('aria-label', this.isLocked ? 'Unlock iPod HOLD switch' : 'Lock iPod HOLD switch');
        }
        if (rig) {
            rig.classList.toggle('is-locked', this.isLocked);
        }
        if (this.deviceEl) {
            this.deviceEl.classList.toggle('is-locked', this.isLocked);
        }
        this.render();

        if (!this.isLocked) {
            this.showUnlockGuide();
        } else {
            this.hideUnlockGuide();
        }
    }

    showUnlockGuide() {
        const orbit = document.getElementById('wheel-finger-orbit');
        if (orbit) {
            orbit.classList.remove('is-animating');
            void orbit.offsetWidth;
            orbit.classList.add('is-animating');
        }
        const popup = document.getElementById('ipod-guide-popup');
        if (popup) {
            popup.classList.add('is-visible');
            popup.setAttribute('aria-hidden', 'false');
        }
        const expandPrompt = document.getElementById('expand-unlock-prompt');
        if (expandPrompt) {
            expandPrompt.classList.add('is-visible');
            expandPrompt.setAttribute('aria-hidden', 'false');
        }
    }

    hideUnlockGuide() {
        const orbit = document.getElementById('wheel-finger-orbit');
        if (orbit) orbit.classList.remove('is-animating');
        const popup = document.getElementById('ipod-guide-popup');
        if (popup) {
            popup.classList.remove('is-visible');
            popup.setAttribute('aria-hidden', 'true');
        }
        const expandPrompt = document.getElementById('expand-unlock-prompt');
        if (expandPrompt) {
            expandPrompt.classList.remove('is-visible');
            expandPrompt.setAttribute('aria-hidden', 'true');
        }
    }

    nudgeLockHint() {
        this.audio.playButtonClick();
        const lockScreen = this.screenEl ? this.screenEl.querySelector('.ipod-lock-screen') : null;
        if (lockScreen) {
            lockScreen.classList.remove('lock-nudge');
            void lockScreen.offsetWidth;
            lockScreen.classList.add('lock-nudge');
        }
    }

    renderLockedScreen() {
        this.setHeader("Tejas's iPod");
        this.screenEl.innerHTML = `
            <div class="ipod-lock-screen" role="button" tabindex="0" aria-label="Tap to unlock iPod">
                <div class="lock-arrow-up"><i class="fas fa-arrow-up"></i></div>
                <div class="lock-icon-badge">
                    <i class="fas fa-lock"></i>
                </div>
                <h3 class="lock-title">Tap to Unlock</h3>
                <p class="lock-subtitle">Tap the <strong>TAP</strong> switch on the top edge — or tap here — to unlock</p>
            </div>
        `;
        const lockEl = this.screenEl.querySelector('.ipod-lock-screen');
        if (lockEl) {
            lockEl.addEventListener('click', () => {
                if (this.isLocked) this.toggleLock();
            });
        }
    }

    // -------------------------------------------------------------
    // Screen Rendering Engine
    // -------------------------------------------------------------
    render() {
        if (!this.screenEl) return;

        const screenOuter = document.getElementById('ipod-screen');
        if (screenOuter) {
            screenOuter.classList.toggle('is-split-main', this.currentScreen === 'main' && !this.isLocked);
        }

        this.screenEl.classList.remove('slide-forward', 'slide-back');
        if (this.navDirection === 'forward' || this.navDirection === 'back') {
            void this.screenEl.offsetWidth;
            this.screenEl.classList.add(this.navDirection === 'forward' ? 'slide-forward' : 'slide-back');
            this.navDirection = 'none';
        }

        if (this.isLocked) {
            this.renderLockedScreen();
            return;
        }

        switch (this.currentScreen) {
            case 'main':
                this.renderMainMenu();
                break;
            case 'now-playing':
                this.renderNowPlaying();
                break;
            case 'projects':
                this.renderProjects();
                break;
            case 'project-detail':
                this.renderProjectDetail();
                break;
            case 'about':
                this.renderAbout();
                break;
            case 'skills':
                this.renderSkills();
                break;
            case 'gear':
                this.renderGear();
                break;
            case 'certs':
                this.renderCerts();
                break;
            case 'cert-viewer':
                this.renderCertViewer();
                break;
            case 'activity':
                this.renderActivity();
                break;
            case 'contact':
                this.renderContact();
                break;
            case 'settings':
                this.renderSettings();
                break;
        }
    }

    renderMainMenu() {
        this.setHeader("Tejas's iPod");
        const selected = this.data.main[this.selectedIndex] || this.data.main[0];
        const playDisplay = this.audio.isPlayingMusic ? 'inline-block' : 'none';

        let menuHtml = `<div class="ipod-split-view">
            <!-- Left Column (50% with integrated header bar & full-height drop shadow) -->
            <div class="ipod-split-left">
                <div class="ipod-status-bar">
                    <span class="ipod-status-title">Tejas's iPod</span>
                    <div class="ipod-status-icons">
                        <span class="ipod-play-indicator" style="display: ${playDisplay};" aria-label="Playing">▶</span>
                        <div class="ipod-battery" aria-label="Battery Charging">
                            <div class="battery-body"><div class="battery-fill"><svg class="battery-plug-svg" viewBox="0 0 14 8" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M0 3.2h3v1.6H0zM3 1.5h2.5c1.4 0 2.5 1.1 2.5 2.5S6.9 6.5 5.5 6.5H3v-5zm5.2.9h2.8v.9H8.2zm0 2.3h2.8v.9H8.2z"/></svg></div></div>
                            <div class="battery-cap"></div>
                        </div>
                    </div>
                </div>
                <div class="ipod-menu-list">`;

        this.data.main.forEach((item, idx) => {
            const isSelected = idx === this.selectedIndex;
            menuHtml += `
                <div class="ipod-menu-item ${isSelected ? 'is-selected' : ''}" data-index="${idx}">
                    <span class="menu-label">${item.label}</span>
                    <span class="menu-chevron">›</span>
                </div>`;
        });

        menuHtml += `</div>
            </div>
            <!-- Right Dynamic Preview Pane (50%, full-height pure white) -->
            <div class="ipod-preview-pane">
                ${this.renderPreviewFor(selected.id)}
            </div>
        </div>`;

        this.screenEl.innerHTML = menuHtml;
        this.attachClickEvents();
    }

    renderPreviewFor(itemId) {
        const reflectIcon = (svgMarkup) => `
            <div class="preview-os-icon">${svgMarkup}</div>
        `;

        switch (itemId) {
            case 'music': {
                const musicSvg = `
                    <svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
                        <defs>
                            <linearGradient id="ipodNoteGrad" x1="0" y1="0" x2="0.4" y2="1">
                                <stop offset="0%" stop-color="#8ce0ff"/>
                                <stop offset="40%" stop-color="#2c92f8"/>
                                <stop offset="100%" stop-color="#0b46a8"/>
                            </linearGradient>
                            <linearGradient id="ipodNoteHighlight" x1="0" y1="0" x2="1" y2="1">
                                <stop offset="0%" stop-color="rgba(255,255,255,0.75)"/>
                                <stop offset="100%" stop-color="rgba(255,255,255,0)"/>
                            </linearGradient>
                        </defs>
                        <path d="M23 45V15.5l26-6.5v30.5c0 4.2-3.8 7.5-8.4 7.5-3.7 0-6.6-2.2-6.6-5.2 0-3.1 3.1-5.6 7-5.6 1.5 0 2.9.3 4 .9V18.5l-18 4.5v22c0 4.2-3.8 7.5-8.4 7.5-3.7 0-6.6-2.2-6.6-5.2 0-3.1 3.1-5.6 7-5.6 1.5 0 2.9.3 4 .9z" fill="url(#ipodNoteGrad)" stroke="#0c3c8c" stroke-width="1.4" stroke-linejoin="round"/>
                        <path d="M24 16.5l24-6v4.2l-24 6z" fill="url(#ipodNoteHighlight)"/>
                    </svg>`;
                const lfm = this.lastFmTrack;
                const badgeText = 'LAST PLAYED';
                const trackTitle = lfm ? this.escapeHtml(lfm.title) : 'Midnight Lofi';
                const trackArtist = lfm ? this.escapeHtml(lfm.artist) : 'Open Lofi (CC0)';
                const visual = (lfm && lfm.image)
                    ? `<div class="preview-album-art"><img src="${this.escapeHtml(lfm.image)}" alt="${trackTitle}" /></div>`
                    : reflectIcon(musicSvg);

                return `
                    <div class="preview-album-card">
                        ${visual}
                        <div class="preview-caption">
                            <span class="preview-lastfm-badge">${badgeText}</span>
                            <strong>${trackTitle}</strong>
                            <span>${trackArtist}</span>
                        </div>
                    </div>`;
            }

            case 'about':
                return `
                    <div class="preview-album-card">
                        <div class="preview-album-art is-portrait">
                            <img src="other_assets/tejas_profile.jpg" alt="Tejas Kathuria" />
                        </div>
                        <div class="preview-caption">
                            <strong>Tejas Kathuria</strong>
                            <span>Tech Explorer &amp; Dev</span>
                        </div>
                    </div>`;

            case 'gear': {
                const gearMacSvg = `
                    <svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
                        <defs>
                            <linearGradient id="macScreen" x1="0" y1="0" x2="1" y2="1">
                                <stop offset="0%" stop-color="#60a5fa"/>
                                <stop offset="55%" stop-color="#2563eb"/>
                                <stop offset="100%" stop-color="#1e3a8a"/>
                            </linearGradient>
                            <linearGradient id="macAlum" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stop-color="#f1f5f9"/>
                                <stop offset="100%" stop-color="#94a3b8"/>
                            </linearGradient>
                        </defs>
                        <rect x="12" y="14" width="40" height="27" rx="3" fill="#1e293b" stroke="#64748b" stroke-width="1.2"/>
                        <rect x="14.5" y="16.5" width="35" height="22" rx="1.5" fill="url(#macScreen)"/>
                        <path d="M14.5 16.5H49.5L36 30H14.5Z" fill="rgba(255,255,255,0.18)"/>
                        <path d="M6 43h52l-3 5H9l-3-5z" fill="url(#macAlum)" stroke="#64748b" stroke-width="1"/>
                        <rect x="27" y="43" width="10" height="1.8" rx="0.9" fill="#64748b"/>
                    </svg>`;
                return `
                    <div class="preview-album-card">
                        ${reflectIcon(gearMacSvg)}
                        <div class="preview-caption">
                            <strong>My Everyday Gear</strong>
                            <span>MacBook M4 · Sony · iPhone</span>
                        </div>
                    </div>`;
            }

            case 'certs':
                return `
                    <div class="preview-album-card">
                        <div class="preview-album-art is-cert">
                            <img src="awards/Harvard University.png" alt="Harvard CS50" />
                        </div>
                        <div class="preview-caption">
                            <strong>Certifications</strong>
                            <span>Harvard · Intel · Azure · GUVI</span>
                        </div>
                    </div>`;

            case 'activity': {
                // Original iPod Classic 6G: Classic brushed-steel analog Clock icon with white dial & red second hand
                const activitySvg = `
                    <svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
                        <defs>
                            <linearGradient id="clockBezel" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stop-color="#ffffff"/>
                                <stop offset="50%" stop-color="#b4becb"/>
                                <stop offset="100%" stop-color="#64748b"/>
                            </linearGradient>
                            <radialGradient id="clockDial" cx="50%" cy="42%" r="55%">
                                <stop offset="0%" stop-color="#ffffff"/>
                                <stop offset="100%" stop-color="#e2e8f0"/>
                            </radialGradient>
                        </defs>
                        <circle cx="32" cy="32" r="26" fill="url(#clockBezel)" stroke="#475569" stroke-width="1.2"/>
                        <circle cx="32" cy="32" r="21.5" fill="url(#clockDial)" stroke="#94a3b8" stroke-width="0.8"/>
                        <g stroke="#1e293b" stroke-width="1.6" stroke-linecap="round">
                            <line x1="32" y1="13" x2="32" y2="16.5"/>
                            <line x1="32" y1="47.5" x2="32" y2="51"/>
                            <line x1="13" y1="32" x2="16.5" y2="32"/>
                            <line x1="47.5" y1="32" x2="51" y2="32"/>
                        </g>
                        <line x1="32" y1="32" x2="24" y2="23" stroke="#0f172a" stroke-width="2.6" stroke-linecap="round"/>
                        <line x1="32" y1="32" x2="43" y2="21" stroke="#0f172a" stroke-width="2" stroke-linecap="round"/>
                        <line x1="32" y1="36" x2="32" y2="15" stroke="#dc2626" stroke-width="1.3" stroke-linecap="round"/>
                        <circle cx="32" cy="32" r="2.2" fill="#dc2626"/>
                        <path d="M14 26A20 20 0 0 1 50 26A26 16 0 0 0 14 26Z" fill="rgba(255,255,255,0.45)"/>
                    </svg>`;
                return `
                    <div class="preview-album-card">
                        ${reflectIcon(activitySvg)}
                        <div class="preview-caption">
                            <strong>@TejasKathuria</strong>
                            <span>Live Activity & Repos</span>
                        </div>
                    </div>`;
            }

            case 'contact': {
                // Original iPod Classic 6G: Stitched leather Address Book with cream page edge & alphabetical tabs
                const contactsSvg = `
                    <svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
                        <defs>
                            <linearGradient id="leatherCover" x1="0" y1="0" x2="1" y2="1">
                                <stop offset="0%" stop-color="#a86d42"/>
                                <stop offset="55%" stop-color="#7c4724"/>
                                <stop offset="100%" stop-color="#532b12"/>
                            </linearGradient>
                            <linearGradient id="spineGrad" x1="0" y1="0" x2="1" y2="0">
                                <stop offset="0%" stop-color="#3e1e0a"/>
                                <stop offset="100%" stop-color="#6b3a1c"/>
                            </linearGradient>
                        </defs>
                        <!-- Index tabs -->
                        <rect x="46" y="13" width="7" height="9" rx="1.5" fill="#e2e8f0" stroke="#94a3b8" stroke-width="0.8"/>
                        <rect x="46" y="24" width="7" height="9" rx="1.5" fill="#cbd5e1" stroke="#94a3b8" stroke-width="0.8"/>
                        <rect x="46" y="35" width="7" height="9" rx="1.5" fill="#94a3b8" stroke="#64748b" stroke-width="0.8"/>
                        <rect x="46" y="46" width="7" height="8" rx="1.5" fill="#60a5fa" stroke="#2563eb" stroke-width="0.8"/>
                        <!-- Cream page edge at bottom -->
                        <rect x="13" y="54" width="35" height="4" rx="1" fill="#fef3c7" stroke="#b45309" stroke-width="0.6"/>
                        <!-- Book Cover -->
                        <rect x="11" y="8" width="38" height="47" rx="3.5" fill="url(#leatherCover)" stroke="#3e1e0a" stroke-width="1.2"/>
                        <rect x="11" y="8" width="7" height="47" rx="2" fill="url(#spineGrad)"/>
                        <!-- Embossed person silhouette -->
                        <circle cx="32.5" cy="25.5" r="5.5" fill="#e2c8b0" opacity="0.92"/>
                        <path d="M23 41c0-5 4.2-8.5 9.5-8.5S42 36 42 41" fill="#e2c8b0" opacity="0.92"/>
                        <line x1="21" y1="11" x2="46" y2="11" stroke="rgba(255,255,255,0.22)" stroke-width="1"/>
                    </svg>`;
                return `
                    <div class="preview-album-card">
                        ${reflectIcon(contactsSvg)}
                        <div class="preview-caption">
                            <strong>Contacts & Links</strong>
                            <span>Get in Touch</span>
                        </div>
                    </div>`;
            }

            case 'expanded': {
                // Original iPod Classic 6G: Glossy widescreen cinema/display frame
                const expandedSvg = `
                    <svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
                        <defs>
                            <linearGradient id="expGlass" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stop-color="#60a5fa"/>
                                <stop offset="100%" stop-color="#1d4ed8"/>
                            </linearGradient>
                        </defs>
                        <rect x="8" y="13" width="48" height="38" rx="4" fill="#1e293b" stroke="#64748b" stroke-width="1.5"/>
                        <rect x="11" y="16" width="42" height="32" rx="2" fill="url(#expGlass)"/>
                        <path d="M11 16H53V29C40 25 22 31 11 27Z" fill="rgba(255,255,255,0.28)"/>
                        <g stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" fill="none">
                            <polyline points="24 23 18 23 18 29"/>
                            <line x1="18" y1="23" x2="25" y2="30"/>
                            <polyline points="40 41 46 41 46 35"/>
                            <line x1="46" y1="41" x2="39" y2="34"/>
                        </g>
                    </svg>`;
                return `
                    <div class="preview-album-card">
                        ${reflectIcon(expandedSvg)}
                        <div class="preview-caption">
                            <strong>View Full Website</strong>
                            <span>Full Portfolio Layout</span>
                        </div>
                    </div>`;
            }

            case 'settings':
            default: {
                // Original iPod Classic 6G: Floating interlocking 3D brushed-steel gears (no background box)
                const settingsSvg = `
                    <svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
                        <defs>
                            <linearGradient id="gearSteelLg" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stop-color="#f8fafc"/>
                                <stop offset="45%" stop-color="#cbd5e1"/>
                                <stop offset="100%" stop-color="#64748b"/>
                            </linearGradient>
                            <linearGradient id="gearSteelSm" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stop-color="#f1f5f9"/>
                                <stop offset="50%" stop-color="#94a3b8"/>
                                <stop offset="100%" stop-color="#475569"/>
                            </linearGradient>
                        </defs>
                        <!-- Small Interlocking Gear -->
                        <g fill="url(#gearSteelSm)" stroke="#475569" stroke-width="1" stroke-linejoin="round">
                            <path d="M55.78,17.36 L56.42,19.74 L59.97,20.08 L59.97,21.92 L56.42,22.26 L55.78,24.64 L54.55,26.76 L56.82,29.52 L55.52,30.82 L52.76,28.55 L50.64,29.78 L48.26,30.42 L47.92,33.97 L46.08,33.97 L45.74,30.42 L43.36,29.78 L41.24,28.55 L38.48,30.82 L37.18,29.52 L39.45,26.76 L38.22,24.64 L37.58,22.26 L34.03,21.92 L34.03,20.08 L37.58,19.74 L38.22,17.36 L39.45,15.24 L37.18,12.48 L38.48,11.18 L41.24,13.45 L43.36,12.22 L45.74,11.58 L46.08,8.03 L47.92,8.03 L48.26,11.58 L50.64,12.22 L52.76,13.45 L55.52,11.18 L56.82,12.48 L54.55,15.24 Z"/>
                            <circle cx="47" cy="21" r="6.2" fill="none" stroke="rgba(255,255,255,0.65)" stroke-width="0.9"/>
                            <circle cx="47" cy="21" r="3.8" fill="#ffffff" stroke="#475569" stroke-width="1"/>
                        </g>
                        <!-- Large Primary Gear -->
                        <g fill="url(#gearSteelLg)" stroke="#334155" stroke-width="1.1" stroke-linejoin="round">
                            <path d="M39.32,28.07 L40.35,31.82 L45.44,32.39 L45.44,35.61 L40.35,36.18 L39.32,39.93 L37.40,43.31 L40.59,47.31 L38.31,49.59 L34.31,46.40 L30.93,48.32 L27.18,49.35 L26.61,54.44 L23.39,54.44 L22.82,49.35 L19.07,48.32 L15.69,46.40 L11.69,49.59 L9.41,47.31 L12.60,43.31 L10.68,39.93 L9.65,36.18 L4.56,35.61 L4.56,32.39 L9.65,31.82 L10.68,28.07 L12.60,24.69 L9.41,20.69 L11.69,18.41 L15.69,21.60 L19.07,19.68 L22.82,18.65 L23.39,13.56 L26.61,13.56 L27.18,18.65 L30.93,19.68 L34.31,21.60 L38.31,18.41 L40.59,20.69 L37.40,24.69 Z"/>
                            <circle cx="25" cy="34" r="10.8" fill="none" stroke="rgba(255,255,255,0.75)" stroke-width="1"/>
                            <circle cx="25" cy="34" r="6.4" fill="#ffffff" stroke="#475569" stroke-width="1.1"/>
                        </g>
                    </svg>`;
                return `
                    <div class="preview-album-card">
                        ${reflectIcon(settingsSvg)}
                        <div class="preview-caption">
                            <strong>Tejas's iPod OS</strong>
                            <span>Preferences & Colors</span>
                        </div>
                    </div>`;
            }
        }
    }

    // -------------------------------------------------------------
    // Zoom-into-Screen Enlarged View Engine (FLIP Animation)
    // -------------------------------------------------------------
    openEnlargedView(sectionId, title) {
        if (this.isZoomed) return;
        this.isZoomed = true;
        this.activeEnlargedSection = sectionId;
        this.audio.playChime();

        const overlay = document.getElementById('ipod-zoom-overlay');
        const chrome = document.getElementById('ipod-zoom-chrome');
        const titleEl = document.getElementById('ipod-zoom-title');
        const bodyEl = document.getElementById('ipod-zoom-body');
        const screenEl = document.getElementById('ipod-screen');
        const dockUnit = document.getElementById('ipod-dock-unit');

        if (!overlay || !chrome || !bodyEl || !screenEl) return;

        if (titleEl) titleEl.textContent = title || sectionId;
        bodyEl.innerHTML = this.buildEnlargedContent(sectionId);

        // If activity, move/clone live GitHub grid or trigger render
        if (sectionId === 'activity') {
            const sourceGrid = document.querySelector('#activity .gh-card');
            const targetSlot = bodyEl.querySelector('#zoom-gh-slot');
            if (sourceGrid && targetSlot) {
                targetSlot.innerHTML = '';
                targetSlot.appendChild(sourceGrid.cloneNode(true));
            }
        }

        // Re-bind interactive components inside About View
        if (sectionId === 'about') {
            const viewFullBtn = bodyEl.querySelector('#about-view-full-page-btn');
            if (viewFullBtn) {
                viewFullBtn.addEventListener('click', () => {
                    this.activeEnlargedSection = 'expanded';
                    this.returnToExpandedHome();
                    if (this.deviceEl) this.deviceEl.classList.remove('is-zooming-in');
                    if (dockUnit) {
                        dockUnit.classList.add('is-docking', 'is-docked-mini');
                    }
                });
            }
        }

        // Re-bind interactive components inside Expanded View
        if (sectionId === 'expanded') {
            this.expandedSubpage = null;
            this.bindExpandedHomeEvents(bodyEl);

            // Dock & Smooth Zoom-Out-and-Down sequence for Expanded View
            if (dockUnit) {
                // Phase 1: Universal Dock rises from bottom & iPod seats into it (charging!)
                dockUnit.classList.add('is-docking');
                this.audio.playButtonClick();

                // Phase 2: Smooth FLIP zoom-out & glide down to bottom-left corner
                setTimeout(() => {
                    if (!this.isZoomed) return;
                    const firstRect = dockUnit.getBoundingClientRect();
                    dockUnit.classList.add('is-docked-mini');
                    const lastRect = dockUnit.getBoundingClientRect();

                    const dx = firstRect.left - lastRect.left;
                    const dy = firstRect.bottom - lastRect.bottom;
                    const invScale = firstRect.width / Math.max(1, lastRect.width);

                    dockUnit.style.transition = 'none';
                    dockUnit.style.transformOrigin = 'bottom left';
                    dockUnit.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(${0.23 * invScale})`;
                    dockUnit.offsetHeight;

                    requestAnimationFrame(() => {
                        dockUnit.style.transition = 'transform 0.65s cubic-bezier(0.16, 1, 0.3, 1)';
                        dockUnit.style.transform = '';
                        setTimeout(() => {
                            dockUnit.style.transition = '';
                            dockUnit.style.transformOrigin = '';
                        }, 660);
                    });

                    overlay.classList.add('is-open');
                    overlay.setAttribute('aria-hidden', 'false');

                    chrome.style.transition = 'opacity 0.48s ease, transform 0.56s cubic-bezier(0.16, 1, 0.3, 1)';
                    chrome.style.transform = 'translate3d(0px, 24px, 0) scale(0.96)';
                    chrome.style.opacity = '0';
                    chrome.offsetHeight;

                    requestAnimationFrame(() => {
                        chrome.style.transform = 'translate3d(0px, 0px, 0) scale(1)';
                        chrome.style.opacity = '1';
                    });

                    setTimeout(() => {
                        if (window.attachBackgroundRipple) {
                            window.attachBackgroundRipple(chrome);
                        }
                    }, 520);
                }, 300);
            }
            return;
        }

        // 1. Capture LCD screen rect before zooming
        const rect = screenEl.getBoundingClientRect();
        const vw = Math.max(window.innerWidth, 1);
        const vh = Math.max(window.innerHeight, 1);
        const scaleX = rect.width / vw;
        const scaleY = rect.height / vh;

        // 2. Zoom the iPod body towards the user centered on the LCD screen
        if (this.deviceEl) {
            this.deviceEl.classList.remove('is-zooming-out');
            this.deviceEl.classList.add('is-zooming-in');
        }

        // 3. FLIP-expand overlay from exact LCD screen bounds
        overlay.classList.add('is-open');
        overlay.setAttribute('aria-hidden', 'false');

        chrome.style.transition = 'none';
        chrome.style.transform = `translate(${rect.left}px, ${rect.top}px) scale(${scaleX}, ${scaleY})`;
        chrome.style.borderRadius = '18px';
        chrome.style.opacity = '0.25';

        // Force reflow
        chrome.offsetHeight;

        requestAnimationFrame(() => {
            chrome.style.transition = 'transform 0.48s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.36s ease, border-radius 0.48s ease';
            chrome.style.transform = 'translate(0px, 0px) scale(1, 1)';
            chrome.style.borderRadius = '0px';
            chrome.style.opacity = '1';
        });

        setTimeout(() => {
            if (window.attachBackgroundRipple) {
                window.attachBackgroundRipple(chrome);
            }
        }, 500);
    }

    closeEnlargedView() {
        if (!this.isZoomed) return;
        this.audio.playChime();

        const overlay = document.getElementById('ipod-zoom-overlay');
        const chrome = document.getElementById('ipod-zoom-chrome');
        const screenEl = document.getElementById('ipod-screen');
        const dockUnit = document.getElementById('ipod-dock-unit');

        if (!overlay || !chrome || !screenEl) {
            this.isZoomed = false;
            return;
        }

        // If returning from Expanded View docked state (Reverse FLIP zoom-in & rise back to center)
        if (this.activeEnlargedSection === 'expanded' && dockUnit) {
            chrome.style.transition = 'opacity 0.32s ease, transform 0.38s cubic-bezier(0.16, 1, 0.3, 1)';
            chrome.style.opacity = '0';
            chrome.style.transform = 'translate3d(0px, 18px, 0) scale(0.97)';

            const firstRect = dockUnit.getBoundingClientRect();
            const cx1 = firstRect.left + firstRect.width / 2;
            const cy1 = firstRect.top + firstRect.height / 2;

            dockUnit.classList.remove('is-docked-mini');
            dockUnit.style.transition = 'none';
            dockUnit.style.transformOrigin = 'center center';
            dockUnit.style.transform = 'none';
            const baseRect = dockUnit.getBoundingClientRect();
            const cx0 = baseRect.left + baseRect.width / 2;
            const cy0 = baseRect.top + baseRect.height / 2;

            const dx = cx1 - cx0;
            const dy = cy1 - cy0;
            const invScale = firstRect.width / Math.max(1, baseRect.width);

            dockUnit.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(${invScale})`;
            dockUnit.offsetHeight;

            requestAnimationFrame(() => {
                dockUnit.style.transition = 'transform 0.58s cubic-bezier(0.16, 1, 0.3, 1)';
                dockUnit.style.transform = '';
            });

            setTimeout(() => {
                overlay.classList.remove('is-open');
                overlay.setAttribute('aria-hidden', 'true');
                chrome.style.transition = '';
                chrome.style.transform = '';
                chrome.style.opacity = '';

                dockUnit.style.transition = '';
                dockUnit.style.transform = '';
                dockUnit.style.transformOrigin = '';

                // Undock & hide Universal Dock (battery returns to non-charging)
                dockUnit.classList.remove('is-docking');
                this.audio.playButtonClick();
                this.isZoomed = false;
                this.activeEnlargedSection = null;
            }, 580);
            return;
        }

        // Reverse zoom on iPod device
        if (this.deviceEl) {
            this.deviceEl.classList.remove('is-zooming-in');
            this.deviceEl.classList.add('is-zooming-out');
        }

        const rect = screenEl.getBoundingClientRect();
        const vw = Math.max(window.innerWidth, 1);
        const vh = Math.max(window.innerHeight, 1);
        const scaleX = rect.width / vw;
        const scaleY = rect.height / vh;

        chrome.style.transition = 'transform 0.40s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.32s ease, border-radius 0.40s ease';
        chrome.style.transform = `translate(${rect.left}px, ${rect.top}px) scale(${scaleX}, ${scaleY})`;
        chrome.style.borderRadius = '18px';
        chrome.style.opacity = '0';

        setTimeout(() => {
            overlay.classList.remove('is-open');
            overlay.setAttribute('aria-hidden', 'true');
            chrome.style.transition = '';
            chrome.style.transform = '';
            chrome.style.borderRadius = '';
            chrome.style.opacity = '';
            if (this.deviceEl) {
                this.deviceEl.classList.remove('is-zooming-out');
            }
            this.isZoomed = false;
        }, 410);
    }

    buildEnlargedContent(sectionId) {
        if (sectionId === 'about') {
            return `
                <div class="zoom-about-hero">
                    <div class="zoom-about-avatar-wrap">
                        <img class="zoom-about-avatar" src="other_assets/tejas_profile.jpg" alt="Tejas Kathuria" />
                    </div>
                    <div class="zoom-about-heading">
                        <h1>Tejas Kathuria</h1>
                        <p>Tech Explorer · AI Developer · Python, SwiftUI &amp; Go</p>
                    </div>
                </div>
                <div class="about-section" style="margin-top: 0;">
                    <div class="chat">
                        <div class="chat__card">
                            <p>Hi! I’m Tejas — a tech enthusiast exploring AI development, building with Python, SwiftUI &amp; Go.</p>
                            <p>Outside of coding, I love cars, bikes, and playing guitar while building autonomous AI agents and cloud architectures.</p>
                        </div>
                    </div>
                </div>
                <div style="margin-top: 1.5rem;">
                    <button type="button" class="meta-btn is-active" id="about-view-full-page-btn" style="padding: 0.6rem 1.25rem; font-size: 0.84rem;">
                        <i class="fas fa-expand"></i>
                        <span>View Full Page</span>
                    </button>
                </div>
            `;
        }

        if (sectionId === 'certs') {
            return `
                <div>
                    <h2 class="section-heading" style="margin-bottom: 0.4rem;">Certifications &amp; Awards</h2>
                    <p style="color: var(--ink-muted); font-size: 0.9rem; margin-top: 0;">
                        Verified credentials across Computer Science, AI, and Cloud Infrastructure.
                    </p>
                    <div class="zoom-certs-grid">
                        ${this.data.certs.map(c => `
                            <article class="zoom-cert-card">
                                <img src="${c.img}" alt="${c.cert}" loading="lazy" />
                                <div class="zoom-cert-meta">
                                    <h3>${c.name}</h3>
                                    <p>${c.cert} · ${c.issuer}</p>
                                </div>
                            </article>
                        `).join('')}
                    </div>
                </div>
            `;
        }

        if (sectionId === 'activity') {
            return `
                <div>
                    <h2 class="section-heading" style="margin-bottom: 0.5rem;">GitHub Activity</h2>
                    <p style="color: var(--ink-muted); font-size: 0.9rem; margin-top: 0; margin-bottom: 1.5rem;">
                        Live synced contribution graph &amp; repository activity for <strong>@TejasKathuria</strong>.
                    </p>
                    <div id="zoom-gh-slot"></div>
                    <div style="margin-top: 1.5rem; text-align: right;">
                        <a href="https://github.com/TejasKathuria" target="_blank" rel="noopener noreferrer" class="detail-btn" style="padding: 8px 18px; font-size: 0.82rem;">
                            Open @TejasKathuria on GitHub ↗
                        </a>
                    </div>
                </div>
            `;
        }

        if (sectionId === 'expanded') {
            const activityEl = document.getElementById('activity');
            const footerEl = document.querySelector('#main-content .footer');

            const selBoxHtml = `
                <span class="pointer-sel-box" aria-hidden="true">
                    <span class="pointer-sel-handle tl"></span>
                    <span class="pointer-sel-handle tr"></span>
                    <span class="pointer-sel-handle bl"></span>
                    <span class="pointer-sel-handle br"></span>
                    <span class="pointer-dim-pill">0 × 0</span>
                </span>
            `;

            return `
                <main class="content-container" style="padding: 0;">
                    <!-- Pointer-Highlight Interactive Hero -->
                    <section class="pointer-hero-section" aria-label="Introduction">
                        <div class="pointer-hover-hint" aria-hidden="true">
                            <svg class="pointer-hover-arrow" viewBox="0 0 36 28" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
                                <path d="M32 4C22 4 14 10 10 22" />
                                <path d="M6 17l4 6 6-3" />
                            </svg>
                            <span>hover here</span>
                        </div>
                        <p class="pointer-hero-copy">
                            Hi, I’m
                            <span class="pointer-entity" id="tejas-secret-trigger" tabindex="0">
                                <span class="pointer-entity-avatar">
                                    <img src="other_assets/tejas_profile.jpg" alt="Tejas Kathuria" />
                                </span>
                                <span>Tejas Kathuria</span>
                                ${selBoxHtml}
                            </span>,
                            a tech enthusiast exploring
                            <span class="pointer-entity" tabindex="0">
                                <span class="pointer-entity-badge is-blue"><i class="fas fa-microchip"></i></span>
                                <span>AI development</span>
                                ${selBoxHtml}
                            </span>
                            with
                            <span class="pointer-entity" tabindex="0">
                                <span class="pointer-entity-badge is-purple"><i class="fas fa-code"></i></span>
                                <span>Python, SwiftUI &amp; Go</span>
                                ${selBoxHtml}
                            </span>.
                            Outside of coding, I love
                            <span class="pointer-entity" tabindex="0">
                                <span class="pointer-entity-badge is-dark"><i class="fas fa-motorcycle"></i></span>
                                <span>cars &amp; bikes</span>
                                ${selBoxHtml}
                            </span>
                            and playing
                            <span class="pointer-entity" tabindex="0">
                                <span class="pointer-entity-badge is-blue"><i class="fas fa-guitar"></i></span>
                                <span>guitar</span>
                                ${selBoxHtml}
                            </span>,
                            and these days I’m building
                            <span class="pointer-entity" tabindex="0">
                                <span class="pointer-entity-badge is-purple"><i class="fas fa-robot"></i></span>
                                <span>autonomous AI agents</span>
                                ${selBoxHtml}
                            </span>
                            and cloud architectures.
                        </p>
                    </section>

                    <!-- Interactive Navigation Tiles (Redirect to Dedicated Sub-pages) -->
                    <div class="expanded-tiles-grid" role="navigation" aria-label="Portfolio sections">
                        <button type="button" class="expanded-tile" data-page="certs">
                            <div class="expanded-tile-icon"><i class="fas fa-award"></i></div>
                            <h3 class="expanded-tile-title">Certificates</h3>
                        </button>

                        <button type="button" class="expanded-tile" data-page="projects">
                            <div class="expanded-tile-icon"><i class="fas fa-code-branch"></i></div>
                            <h3 class="expanded-tile-title">Projects</h3>
                        </button>

                        <button type="button" class="expanded-tile" data-page="gear">
                            <div class="expanded-tile-icon"><i class="fas fa-laptop"></i></div>
                            <h3 class="expanded-tile-title">My Gear</h3>
                        </button>

                        <a href="resume.pdf" target="_blank" rel="noopener noreferrer" class="expanded-tile">
                            <div class="expanded-tile-icon"><i class="fas fa-file-lines"></i></div>
                            <h3 class="expanded-tile-title">Resume</h3>
                        </a>

                        <button type="button" class="expanded-tile" data-page="socials">
                            <div class="expanded-tile-icon"><i class="fas fa-share-nodes"></i></div>
                            <h3 class="expanded-tile-title">Socials</h3>
                        </button>

                        <button type="button" class="expanded-tile" data-page="contact">
                            <div class="expanded-tile-icon"><i class="fas fa-envelope"></i></div>
                            <h3 class="expanded-tile-title">Contact me</h3>
                        </button>
                    </div>

                    <!-- GitHub Activity & Footer -->
                    ${activityEl ? activityEl.outerHTML : ''}
                    ${footerEl ? footerEl.outerHTML : ''}
                </main>
            `;
        }

        return '';
    }

    bindExpandedHomeEvents(bodyEl) {
        if (window.initFooterCuteSticker) window.initFooterCuteSticker(bodyEl);

        const backBtnSpan = document.querySelector('#ipod-zoom-back-btn span');
        if (backBtnSpan) backBtnSpan.textContent = "Back to Tejas's iPod";

        const titleEl = document.getElementById('ipod-zoom-title');
        if (titleEl) titleEl.textContent = "Tejas Kathuria — Expanded View";

        const secretTrigger = bodyEl.querySelector('#tejas-secret-trigger');
        if (secretTrigger) {
            let clickCount = 0;
            let resetTimer = null;
            secretTrigger.addEventListener('click', () => {
                clickCount += 1;
                clearTimeout(resetTimer);
                if (clickCount >= 4) {
                    clickCount = 0;
                    this.openExpandedSubpage('detail');
                    return;
                }
                resetTimer = setTimeout(() => {
                    clickCount = 0;
                }, 1800);
            });
        }

        bodyEl.querySelectorAll('.pointer-entity').forEach((entity) => {
            const updateDims = () => {
                const pill = entity.querySelector('.pointer-dim-pill');
                if (pill) {
                    pill.textContent = `${Math.round(entity.offsetWidth)} × ${Math.round(entity.offsetHeight)}`;
                }
            };
            entity.addEventListener('mouseenter', updateDims);
            entity.addEventListener('focus', updateDims);
        });

        const alignHeroToGrid = () => {
            const heroSec = bodyEl.querySelector('.pointer-hero-section');
            const copyEl = bodyEl.querySelector('.pointer-hero-copy');
            const chromeEl = document.getElementById('ipod-zoom-chrome');
            if (!heroSec || !copyEl) return;

            const CELL = 60;
            heroSec.style.setProperty('--grid-snap-x', '0px');
            heroSec.style.setProperty('--grid-snap-y', '0px');

            const rect = copyEl.getBoundingClientRect();
            const scrollY = chromeEl ? chromeEl.scrollTop : 0;

            // Snap vertical start of the 60px-line-height copy to the nearest 60px grid row
            const baseTop = rect.top + scrollY;
            const remY = ((baseTop % CELL) + CELL) % CELL;
            const snapY = remY <= CELL / 2 ? -remY : CELL - remY;
            heroSec.style.setProperty('--grid-snap-y', `${Math.round(snapY)}px`);

            // On wider screens, snap left edge of copy to the nearest 60px vertical grid line
            if (window.innerWidth >= 640) {
                const remX = ((rect.left % CELL) + CELL) % CELL;
                const snapX = remX <= CELL / 2 ? -remX : CELL - remX;
                heroSec.style.setProperty('--grid-snap-x', `${Math.round(snapX)}px`);
            }
        };

        requestAnimationFrame(alignHeroToGrid);
        if (this._heroGridResizeHandler) {
            window.removeEventListener('resize', this._heroGridResizeHandler);
        }
        this._heroGridResizeHandler = alignHeroToGrid;
        window.addEventListener('resize', this._heroGridResizeHandler, { passive: true });

        const tiles = Array.from(bodyEl.querySelectorAll('.expanded-tile'));
        const isTouch = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
        const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        tiles.forEach((tile, idx) => {
            tile.addEventListener('click', () => {
                const page = tile.getAttribute('data-page');
                if (page) this.openExpandedSubpage(page);
            });

            if (isTouch || prefersReduced) return;

            tile.addEventListener('pointermove', (e) => {
                const rect = tile.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                const nx = (x / Math.max(1, rect.width)) - 0.5;
                const ny = (y / Math.max(1, rect.height)) - 0.5;

                tile.style.setProperty('--tile-mx', `${x.toFixed(1)}px`);
                tile.style.setProperty('--tile-my', `${y.toFixed(1)}px`);

                const moveX = (nx * 10).toFixed(2);
                const moveY = (ny * 8 - 8).toFixed(2);
                const rotY = (nx * 12).toFixed(2);
                const rotX = (-ny * 12).toFixed(2);
                tile.style.transform = `translate3d(${moveX}px, ${moveY}px, 0) rotateX(${rotX}deg) rotateY(${rotY}deg) scale(1.045)`;

                const rowIdx = Math.floor(idx / 3);
                tiles.forEach((other, j) => {
                    if (j === idx || Math.floor(j / 3) !== rowIdx) return;
                    const dist = j - idx;
                    const shift = (dist > 0 ? 1 : -1) * Math.max(2, 6 - Math.abs(dist) * 1.5);
                    other.style.transform = `translate3d(${shift.toFixed(1)}px, 0, 0)`;
                });
            });

            tile.addEventListener('pointerleave', () => {
                tiles.forEach((t) => {
                    t.style.transform = '';
                });
            });
        });

        const ipodBackLink = bodyEl.querySelector('a[href="#ipod-stage"]');
        if (ipodBackLink) {
            ipodBackLink.addEventListener('click', (e) => {
                e.preventDefault();
                this.closeEnlargedView();
            });
        }

        bodyEl.querySelectorAll('a[href^="#"]').forEach((link) => {
            const href = link.getAttribute('href');
            if (href && href !== '#ipod-stage') {
                link.addEventListener('click', (e) => {
                    const target = bodyEl.querySelector(href);
                    if (target) {
                        e.preventDefault();
                        target.scrollIntoView({ behavior: 'smooth' });
                    }
                });
            }
        });
    }

    openExpandedSubpage(pageId) {
        this.expandedSubpage = pageId;
        this.audio.playChime();

        const chrome = document.getElementById('ipod-zoom-chrome');
        const bodyEl = document.getElementById('ipod-zoom-body');
        const titleEl = document.getElementById('ipod-zoom-title');
        const backBtnSpan = document.querySelector('#ipod-zoom-back-btn span');
        if (!bodyEl) return;

        if (backBtnSpan) backBtnSpan.textContent = 'Back to Expanded View';

        const subpageBackHtml = `
            <div style="margin-bottom: 1.5rem;">
                <button type="button" class="ipod-zoom-back-btn" id="expanded-subpage-back-btn">
                    <i class="fas fa-chevron-left"></i>
                    <span>Back to Expanded View</span>
                </button>
            </div>
        `;

        if (pageId === 'certs') {
            if (titleEl) titleEl.textContent = 'Certifications';
            const certsEl = document.getElementById('certifications');
            bodyEl.innerHTML = `
                <div style="animation: fadeIn 0.25s ease;">
                    ${subpageBackHtml}
                    ${certsEl ? certsEl.outerHTML : ''}
                    ${this.buildEnlargedContent('certs')}
                </div>
            `;
            if (window.initCertStack) window.initCertStack(bodyEl);
        } else if (pageId === 'projects') {
            if (titleEl) titleEl.textContent = 'Projects';
            const projectsCardsHtml = this.data.projects.map(p => `
                <a href="${p.link}" target="_blank" rel="noopener noreferrer" class="expanded-project-card">
                    <div>
                        <div class="project-card-top">
                            <h3 class="project-card-name">${p.title}</h3>
                            <span class="project-card-arrow">↗</span>
                        </div>
                        <p class="project-card-desc" style="margin-top: 0.45rem;">${p.desc}</p>
                    </div>
                    <div class="project-card-meta">
                        <span>${p.cat}</span>
                        <span>github.com/TejasKathuria</span>
                    </div>
                </a>
            `).join('');
            bodyEl.innerHTML = `
                <section class="section-block" style="animation: fadeIn 0.25s ease;">
                    ${subpageBackHtml}
                    <h2 class="section-heading">Projects</h2>
                    <p style="color: var(--ink-muted); font-size: 0.9rem; margin-top: -0.4rem; margin-bottom: 1.5rem;">
                        Click any project to open its repository on GitHub.
                    </p>
                    <div class="expanded-projects-list">
                        ${projectsCardsHtml}
                    </div>
                </section>
            `;
        } else if (pageId === 'gear') {
            if (titleEl) titleEl.textContent = 'My Everyday Gear';
            const gearEl = document.getElementById('gear-section');
            bodyEl.innerHTML = `
                <div style="animation: fadeIn 0.25s ease;">
                    ${subpageBackHtml}
                    ${gearEl ? gearEl.outerHTML : ''}
                </div>
            `;
        } else if (pageId === 'socials') {
            if (titleEl) titleEl.textContent = 'Socials';
            const socialItems = this.data.contacts.filter(c => !c.href.startsWith('mailto:'));
            const socialsHtml = socialItems.map(s => `
                <a href="${s.href}" target="_blank" rel="noopener noreferrer" class="expanded-project-card">
                    <div>
                        <div class="project-card-top">
                            <h3 class="project-card-name"><i class="fab fa-${s.icon}" style="margin-right: 0.45rem; color: #2f83f7;"></i>${s.label}</h3>
                            <span class="project-card-arrow">↗</span>
                        </div>
                        <p class="project-card-desc" style="margin-top: 0.45rem;">${s.value}</p>
                    </div>
                </a>
            `).join('');
            bodyEl.innerHTML = `
                <section class="section-block" style="animation: fadeIn 0.25s ease;">
                    ${subpageBackHtml}
                    <h2 class="section-heading">Socials</h2>
                    <p style="color: var(--ink-muted); font-size: 0.9rem; margin-top: -0.4rem; margin-bottom: 1.5rem;">
                        Connect and follow my work across platforms.
                    </p>
                    <div class="expanded-projects-list">
                        ${socialsHtml}
                    </div>
                </section>
            `;
        } else if (pageId === 'contact') {
            if (titleEl) titleEl.textContent = 'Contact Me';
            const emailItem = this.data.contacts.find(c => c.href.startsWith('mailto:'));
            const emailAddr = emailItem ? emailItem.value : 'work.tejaskathuria@gmail.com';
            bodyEl.innerHTML = `
                <section class="section-block" style="animation: fadeIn 0.25s ease;">
                    ${subpageBackHtml}
                    <h2 class="section-heading">Contact Me</h2>
                    <p style="color: var(--ink-muted); font-size: 0.9rem; margin-top: -0.4rem; margin-bottom: 1.5rem;">
                        Want to collaborate, chat about AI, or say hi? Reach out anytime.
                    </p>
                    <div class="expanded-projects-list">
                        <a href="mailto:${emailAddr}" class="expanded-project-card">
                            <div>
                                <div class="project-card-top">
                                    <h3 class="project-card-name"><i class="fas fa-envelope" style="margin-right: 0.45rem; color: #2f83f7;"></i>Send an Email</h3>
                                    <span class="project-card-arrow">↗</span>
                                </div>
                                <p class="project-card-desc" style="margin-top: 0.45rem;">${emailAddr}</p>
                            </div>
                        </a>
                        <button type="button" class="expanded-project-card" id="copy-email-tile-btn" style="text-align: left; width: 100%; cursor: pointer;">
                            <div>
                                <div class="project-card-top">
                                    <h3 class="project-card-name"><i class="fas fa-copy" style="margin-right: 0.45rem; color: #2f83f7;"></i><span id="copy-email-label">Copy Email Address</span></h3>
                                    <span class="project-card-arrow">⧉</span>
                                </div>
                                <p class="project-card-desc" style="margin-top: 0.45rem;">Copy ${emailAddr} to clipboard</p>
                            </div>
                        </button>
                    </div>
                </section>
            `;
            const copyBtn = document.getElementById('copy-email-tile-btn');
            const copyLabel = document.getElementById('copy-email-label');
            if (copyBtn && copyLabel) {
                copyBtn.addEventListener('click', () => {
                    if (navigator.clipboard && navigator.clipboard.writeText) {
                        navigator.clipboard.writeText(emailAddr).then(() => {
                            copyLabel.textContent = 'Copied!';
                            setTimeout(() => { copyLabel.textContent = 'Copy Email Address'; }, 1800);
                        }).catch(() => { });
                    }
                });
            }
        } else if (pageId === 'detail') {
            if (titleEl) titleEl.textContent = 'About me in detail';
            if (this.vitalsBeatsTimer) {
                clearInterval(this.vitalsBeatsTimer);
                this.vitalsBeatsTimer = null;
            }
            const heartRate = Math.floor(Math.random() * (110 - 95 + 1)) + 95;
            const now = new Date();
            const minsSinceMidnight = now.getHours() * 60 + now.getMinutes();
            let heartbeatsToday = Math.round(minsSinceMidnight * (heartRate * 0.78) + now.getSeconds() * (heartRate / 60));
            const heightCm = 172.5;
            const weightKg = 69;
            const heightM = heightCm / 100;
            const bmi = (weightKg / (heightM * heightM)).toFixed(1);

            bodyEl.innerHTML = `
                <section class="section-block" style="animation: fadeIn 0.25s ease;">
                    <div class="about-detail-layout">
                        <div class="about-detail-model-wrap" data-mode="2d" id="about-detail-stage">
                            <canvas id="tejas-2d-model" class="about-detail-2d-img" aria-label="Tejas Kathuria 2D"></canvas>
                            <div class="about-detail-2d-shield" id="tejas-2d-shield" aria-hidden="true"></div>
                            <div class="model-hotspots" aria-label="Outfit highlights">
                                <button type="button" class="model-hotspot" style="top: 33%; left: 50%;" aria-label="Calvin Klein Men Sweatshirt">
                                    <span class="model-hotspot-dot"></span>
                                    <span class="model-hotspot-label">Calvin Klein Men Sweatshirt</span>
                                </button>
                                <button type="button" class="model-hotspot" style="top: 56%; left: 48%;" aria-label="UNIQLO Pants">
                                    <span class="model-hotspot-dot"></span>
                                    <span class="model-hotspot-label">UNIQLO Pants</span>
                                </button>
                                <button type="button" class="model-hotspot" style="top: 83%; left: 53%;" aria-label="Nike Air Jordan Chicago Lost & Found highs">
                                    <span class="model-hotspot-dot"></span>
                                    <span class="model-hotspot-label">Nike Air Jordan Chicago Lost &amp; Found highs</span>
                                </button>
                            </div>
                        </div>

                        <div class="about-detail-card">
                            <h2 class="about-detail-title">About me in detail</h2>

                            <div class="vitals-section">
                                <h3 class="vitals-heading">Vitals</h3>
                                <div class="vitals-grid">
                                    <div class="vital-item">
                                        <span class="vital-label"><i class="fas fa-heart-pulse vital-heart-icon"></i> Heart Rate</span>
                                        <strong class="vital-value">${heartRate} <small>BPM</small></strong>
                                    </div>
                                    <div class="vital-item">
                                        <span class="vital-label"><i class="fas fa-ruler-vertical"></i> Height</span>
                                        <strong class="vital-value">172.5 CM <small>5'8"</small></strong>
                                    </div>
                                    <div class="vital-item">
                                        <span class="vital-label"><i class="fas fa-weight-scale"></i> Weight</span>
                                        <strong class="vital-value">69 Kgs</strong>
                                    </div>
                                    <div class="vital-item">
                                        <span class="vital-label"><i class="fas fa-chart-line"></i> BMI</span>
                                        <strong class="vital-value">${bmi} <small>Normal</small></strong>
                                    </div>
                                    <div class="vital-item vital-item--wide">
                                        <span class="vital-label"><i class="fas fa-wave-square vital-pulse-icon"></i> Heartbeats Today</span>
                                        <strong class="vital-value" id="vital-heartbeats-today">${heartbeatsToday.toLocaleString()} <small>beats</small></strong>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
            `;

            const beatsEl = document.getElementById('vital-heartbeats-today');
            if (beatsEl) {
                const beatIntervalMs = Math.max(450, Math.round(60000 / heartRate));
                this.vitalsBeatsTimer = setInterval(() => {
                    if (!document.getElementById('vital-heartbeats-today')) {
                        clearInterval(this.vitalsBeatsTimer);
                        this.vitalsBeatsTimer = null;
                        return;
                    }
                    heartbeatsToday += 1;
                    beatsEl.innerHTML = `${heartbeatsToday.toLocaleString()} <small>beats</small>`;
                }, beatIntervalMs);
            }

            const canvas2d = document.getElementById('tejas-2d-model');
            const shield2d = document.getElementById('tejas-2d-shield');

            if (canvas2d) {
                const img2d = new Image();
                img2d.onload = () => {
                    canvas2d.width = img2d.naturalWidth;
                    canvas2d.height = img2d.naturalHeight;
                    const ctx = canvas2d.getContext('2d');
                    if (ctx) ctx.drawImage(img2d, 0, 0);
                };
                img2d.src = 'my2dmodel.png?v=2';
                ['contextmenu', 'dragstart', 'selectstart'].forEach((evt) => {
                    canvas2d.addEventListener(evt, (e) => e.preventDefault());
                });
            }
            if (shield2d) {
                ['contextmenu', 'dragstart', 'selectstart'].forEach((evt) => {
                    shield2d.addEventListener(evt, (e) => e.preventDefault());
                });
            }

            const hotspots = Array.from(bodyEl.querySelectorAll('.model-hotspot'));
            hotspots.forEach((spot) => {
                spot.addEventListener('click', (e) => {
                    e.stopPropagation();
                    this.audio.playButtonClick();
                    const willOpen = !spot.classList.contains('is-open');
                    hotspots.forEach((s) => s.classList.remove('is-open'));
                    if (willOpen) spot.classList.add('is-open');
                });
            });
        }

        const subpageBackBtn = document.getElementById('expanded-subpage-back-btn');
        if (subpageBackBtn) {
            subpageBackBtn.addEventListener('click', () => this.returnToExpandedHome());
        }

        if (chrome) chrome.scrollTop = 0;
    }

    returnToExpandedHome() {
        this.expandedSubpage = null;
        this.audio.playChime();
        const chrome = document.getElementById('ipod-zoom-chrome');
        const bodyEl = document.getElementById('ipod-zoom-body');
        if (!bodyEl) return;

        bodyEl.innerHTML = this.buildEnlargedContent('expanded');
        this.bindExpandedHomeEvents(bodyEl);
        if (chrome) chrome.scrollTop = 0;
    }

    renderNowPlaying() {
        this.setHeader('Now Playing');
        const isPlaying = this.audio.isPlayingMusic;
        const pct = Math.min(100, (this.trackElapsed / this.trackDuration) * 100);
        const albumArtSvg = `
            <svg viewBox="0 0 72 72" xmlns="http://www.w3.org/2000/svg" aria-label="Midnight Lofi">
                <defs>
                    <linearGradient id="npCoverGrad" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stop-color="#312e81"/>
                        <stop offset="55%" stop-color="#1e1b4b"/>
                        <stop offset="100%" stop-color="#090d16"/>
                    </linearGradient>
                    <radialGradient id="npMoonGlow" cx="72%" cy="28%" r="45%">
                        <stop offset="0%" stop-color="#93c5fd" stop-opacity="0.45"/>
                        <stop offset="100%" stop-color="#1e1b4b" stop-opacity="0"/>
                    </radialGradient>
                </defs>
                <rect width="72" height="72" fill="url(#npCoverGrad)"/>
                <rect width="72" height="72" fill="url(#npMoonGlow)"/>
                <circle cx="52" cy="20" r="7.5" fill="#e0f2fe" opacity="0.9"/>
                <circle cx="54.5" cy="18.5" r="6.5" fill="#272562"/>
                <path d="M27 46V24l18-3.5V42" fill="none" stroke="#60a5fa" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
                <ellipse cx="22.5" cy="46.5" rx="5.5" ry="4.2" fill="#93c5fd"/>
                <ellipse cx="40.5" cy="42.5" rx="5.5" ry="4.2" fill="#60a5fa"/>
            </svg>`;

        this.screenEl.innerHTML = `
            <div class="ipod-now-playing">
                <div class="np-header-meta">
                    <span>1 of 1</span>
                    <span class="np-state-badge">${isPlaying ? '▶ Playing' : '❚❚ Paused'}</span>
                </div>

                <div class="np-main-row">
                    <!-- Album Art with 3D reflection -->
                    <div class="np-art-wrapper">
                        <div class="np-art-img">${albumArtSvg}</div>
                        <div class="np-art-reflection" aria-hidden="true">${albumArtSvg}</div>
                    </div>

                    <!-- Track Details -->
                    <div class="np-details">
                        <h3 class="np-track-name">Midnight Lofi</h3>
                        <p class="np-artist-name">Open Lofi (CC0)</p>
                        <p class="np-album-name">Tejas's iPod Sessions</p>

                        <div class="np-eq-bars ${isPlaying ? 'is-animating' : ''}">
                            <span></span><span></span><span></span><span></span><span></span>
                        </div>
                    </div>
                </div>

                <!-- iPod Scrubber Bar -->
                <div class="np-scrubber-section">
                    <div class="np-scrubber-bar">
                        <div class="np-scrubber-fill" id="np-fill" style="width: ${pct}%"></div>
                    </div>
                    <div class="np-time-row">
                        <span id="np-elapsed">${this.formatTime(this.trackElapsed)}</span>
                        <span id="np-remain">-${this.formatTime(Math.max(0, this.trackDuration - this.trackElapsed))}</span>
                    </div>
                </div>
            </div>`;
    }

    renderProjects() {
        this.setHeader('Projects & Code');
        let html = `<div class="ipod-menu-list is-full">`;

        this.data.projects.forEach((proj, idx) => {
            const isSelected = idx === this.selectedIndex;
            html += `
                <div class="ipod-menu-item ${isSelected ? 'is-selected' : ''}" data-index="${idx}">
                    <span class="menu-label">${proj.title}</span>
                    <span class="menu-sub">${proj.cat}</span>
                    <span class="menu-chevron">›</span>
                </div>`;
        });

        html += `</div>`;
        this.screenEl.innerHTML = html;
        this.attachClickEvents();
    }

    renderProjectDetail() {
        const proj = this.activeProject || this.data.projects[0];
        this.setHeader(proj.title);

        const techPills = proj.tech.map(t => `<span class="proj-pill">${t}</span>`).join('');

        this.screenEl.innerHTML = `
            <div class="ipod-detail-view">
                <div class="detail-top-card">
                    <img class="detail-thumb" src="${proj.image}" alt="${proj.title}" />
                    <div class="detail-meta">
                        <h3>${proj.title}</h3>
                        <span class="detail-category">${proj.cat}</span>
                    </div>
                </div>
                <p class="detail-desc">${proj.desc}</p>
                <div class="detail-tech-row">
                    ${techPills}
                </div>
                <div class="detail-action-bar">
                    <a href="${proj.link}" target="_blank" rel="noopener noreferrer" class="detail-btn">
                        <span>Open Project ↗</span>
                    </a>
                </div>
            </div>`;
    }

    renderAbout() {
        this.setHeader('About Tejas');

        this.screenEl.innerHTML = `
            <div class="ipod-about-view">
                <div class="about-hero-row">
                    <img class="about-portrait" src="other_assets/tejas_profile.jpg" alt="Tejas Kathuria" />
                    <div class="about-hero-meta">
                        <h2>Tejas Kathuria</h2>
                        <span class="about-tag">AI Developer · Explorer</span>
                        <span class="about-specs">Model: v2026.1 (Curious)</span>
                    </div>
                </div>

                <div class="about-bio-scroll">
                    <p>Hi! My name is <strong>Tejas</strong>.</p>
                    <p>I’m a tech enthusiast exploring AI development, building with Python, SwiftUI, &amp; Go.</p>
                    <p>I launched my first YouTube channel when I was just seven years old, sharing tech experiments and tutorials.</p>
                    <p>Outside of coding, I have a deep passion for cars &amp; bikes, and you’ll often find me playing my guitar.</p>
                </div>

                <div class="about-footer-info">
                    <span>Scroll wheel to read · Menu to go back</span>
                </div>
            </div>`;
    }

    renderSkills() {
        this.setHeader('Skills & Tech');
        let html = `<div class="ipod-menu-list is-full">`;

        this.data.skills.forEach((group, idx) => {
            const isSelected = idx === this.selectedIndex;
            html += `
                <div class="ipod-menu-item has-subitems ${isSelected ? 'is-selected' : ''}" data-index="${idx}">
                    <div class="skill-group-title">
                        <span class="menu-label">${group.cat}</span>
                    </div>
                    <div class="skill-group-chips">
                        ${group.items.join(' · ')}
                    </div>
                </div>`;
        });

        html += `</div>`;
        this.screenEl.innerHTML = html;
        this.attachClickEvents();
    }

    renderGear() {
        this.setHeader('My Gear & Setup');
        let html = `<div class="ipod-menu-list is-full">`;

        this.data.gear.forEach((g, idx) => {
            const isSelected = idx === this.selectedIndex;
            html += `
                <div class="ipod-menu-item ${isSelected ? 'is-selected' : ''}" data-index="${idx}">
                    <span class="menu-label">${g.name}</span>
                    <span class="menu-sub">${g.role}</span>
                </div>`;
        });

        html += `</div>`;
        this.screenEl.innerHTML = html;
        this.attachClickEvents();
    }

    renderCerts() {
        this.setHeader('Certifications');
        let html = `<div class="ipod-menu-list is-full">`;

        this.data.certs.forEach((c, idx) => {
            const isSelected = idx === this.selectedIndex;
            html += `
                <div class="ipod-menu-item ${isSelected ? 'is-selected' : ''}" data-index="${idx}">
                    <span class="menu-label">${c.name}</span>
                    <span class="menu-sub">${c.cert}</span>
                    <span class="menu-chevron">›</span>
                </div>`;
        });

        html += `</div>`;
        this.screenEl.innerHTML = html;
        this.attachClickEvents();
    }

    renderCertViewer() {
        const cert = this.activeCert || this.data.certs[0];
        this.setHeader(cert.name);

        this.screenEl.innerHTML = `
            <div class="ipod-cert-viewer">
                <div class="cert-image-frame">
                    <img src="${cert.img}" alt="${cert.cert}" />
                </div>
                <div class="cert-info-bar">
                    <strong>${cert.cert}</strong>
                    <span>${cert.issuer}</span>
                </div>
            </div>`;
    }

    renderActivity() {
        this.setHeader('GitHub Activity');

        this.screenEl.innerHTML = `
            <div class="ipod-activity-view">
                <div class="activity-stat-box">
                    <i class="fab fa-github fa-2x"></i>
                    <div>
                        <h3 style="margin: 0;">@TejasKathuria</h3>
                        <span class="activity-metric">18 Repositories · Active Contributions</span>
                    </div>
                </div>

                <div class="activity-info-card">
                    <p>Consistent software development across AI tools, iOS/macOS apps, and backend utilities.</p>
                </div>

                <div class="detail-action-bar" style="margin-top: 16px;">
                    <a href="https://github.com/TejasKathuria" target="_blank" rel="noopener noreferrer" class="detail-btn">
                        <span>View GitHub Profile ↗</span>
                    </a>
                </div>
            </div>`;
    }

    renderContact() {
        this.setHeader('Contact & Links');
        let html = `<div class="ipod-menu-list is-full">`;

        this.data.contacts.forEach((c, idx) => {
            const isSelected = idx === this.selectedIndex;
            html += `
                <div class="ipod-menu-item ${isSelected ? 'is-selected' : ''}" data-index="${idx}">
                    <span class="menu-label">${c.label}</span>
                    <span class="menu-sub">${c.value}</span>
                    <span class="menu-chevron">↗</span>
                </div>`;
        });

        html += `</div>`;
        this.screenEl.innerHTML = html;
        this.attachClickEvents();
    }

    renderSettings() {
        this.setHeader('Settings');
        let html = `<div class="ipod-menu-list is-full">`;

        this.data.settings.forEach((s, idx) => {
            const isSelected = idx === this.selectedIndex;
            html += `
                <div class="ipod-menu-item ${isSelected ? 'is-selected' : ''}" data-index="${idx}">
                    <span class="menu-label">${s.label}</span>
                    <span class="menu-sub" style="font-weight: 700; color: ${isSelected ? '#fff' : '#0066cc'};">${s.val}</span>
                </div>`;
        });

        html += `</div>`;
        this.screenEl.innerHTML = html;
        this.attachClickEvents();
    }

    setHeader(title) {
        if (this.headerTitleEl) {
            this.headerTitleEl.textContent = title;
        }
    }

    attachClickEvents() {
        const list = this.screenEl.querySelector('.ipod-menu-list');
        const selectedEl = this.screenEl.querySelector('.ipod-menu-item.is-selected');
        if (list && selectedEl) {
            const itemTop = selectedEl.offsetTop;
            const itemBottom = itemTop + selectedEl.offsetHeight;
            const viewTop = list.scrollTop;
            const viewBottom = viewTop + list.clientHeight;
            if (itemBottom > viewBottom) {
                list.scrollTop = itemBottom - list.clientHeight;
            } else if (itemTop < viewTop) {
                list.scrollTop = itemTop;
            }
        }

        const items = this.screenEl.querySelectorAll('.ipod-menu-item');
        items.forEach((item) => {
            item.addEventListener('click', (e) => {
                const idx = parseInt(item.getAttribute('data-index'), 10);
                if (!isNaN(idx)) {
                    this.selectedIndex = idx;
                    this.audio.playButtonClick();
                    this.selectCurrent();
                }
            });
        });
    }
}

// Global instance initialized on DOM ready
let ipod = null;
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        ipod = new IPodClassic();
    });
} else {
    ipod = new IPodClassic();
}