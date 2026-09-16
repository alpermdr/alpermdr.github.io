/* ================================================================
   KOMMANDANT PORTFOLIO — JavaScript
   Corporate Monochrome
   ================================================================ */

const GITHUB_USERNAME = 'alpermdr';
const GITHUB_API_URL  = `https://api.github.com/users/${GITHUB_USERNAME}`;

let translations = {};

/* ────────────────────────────────────────────────────────────────
   BOOTSTRAP
──────────────────────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', async () => {
    initTheme();
    await initLanguage();
    initNavbar();
    initMobileMenu();
    initScrollReveal();
    initSmoothScroll();
    initActiveNav();
    initHatScroll();
    loadBlogArticles();
});

/* ────────────────────────────────────────────────────────────────
   THEME
──────────────────────────────────────────────────────────────── */
function initTheme() {
    const toggle = document.getElementById('theme-toggle');
    const saved  = localStorage.getItem('theme') || 'dark';
    document.documentElement.setAttribute('data-theme', saved);

    toggle?.addEventListener('click', () => {
        const next = document.documentElement.getAttribute('data-theme') === 'dark'
            ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', next);
        localStorage.setItem('theme', next);
    });
}

/* ────────────────────────────────────────────────────────────────
   LANGUAGE
──────────────────────────────────────────────────────────────── */
async function initLanguage() {
    const btns = document.querySelectorAll('.lang-toggle button');
    const lang = localStorage.getItem('lang') || 'tr';
    window.currentLang = lang;

    try {
        const res  = await fetch('translations.json');
        translations = await res.json();
        applyLang(lang);
    } catch(e) {
        console.warn('translations.json yüklenemedi', e);
    }

    btns.forEach(b => {
        b.classList.toggle('active', b.dataset.lang === lang);
        b.addEventListener('click', () => {
            window.currentLang = b.dataset.lang;
            localStorage.setItem('lang', b.dataset.lang);
            btns.forEach(x => x.classList.remove('active'));
            b.classList.add('active');
            applyLang(b.dataset.lang);
            loadBlogArticles();
            if (window.allRepos) renderProjects(window.allRepos);
        });
    });
}

function applyLang(lang) {
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-i18n]').forEach(el => {
        const v = translations?.[lang]?.[el.dataset.i18n];
        if (v) el.textContent = v;
    });
}

/* ────────────────────────────────────────────────────────────────
   HAT — Scroll-Driven 3D Animation & Hover Spin (Three.js)
──────────────────────────────────────────────────────────────── */
function initHatScroll() {
    const container = document.getElementById('three-container');
    const hero = document.querySelector('.hero');
    if (!container || !hero || !window.THREE) return;

    // Scene setup
    const scene = new THREE.Scene();
    
    // Camera
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    camera.position.z = 14;
    camera.position.y = 1.0;

    // Renderer
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(500, 500);
    renderer.setPixelRatio(window.devicePixelRatio);
    container.appendChild(renderer.domElement);

    // Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 0.9);
    dirLight.position.set(5, 10, 7);
    scene.add(dirLight);
    
    const fillLight = new THREE.DirectionalLight(0xaaccff, 0.4);
    fillLight.position.set(-5, 0, -5);
    scene.add(fillLight);

    // Hat Group
    const hat = new THREE.Group();
    scene.add(hat);

    // Materials
    const hatMat = new THREE.MeshStandardMaterial({ 
        color: 0xffffff, 
        roughness: 0.6, 
        metalness: 0.1 
    });
    const bandMat = new THREE.MeshStandardMaterial({ 
        color: 0x111111, 
        roughness: 0.8 
    });

    // 1. Brim (Solid flat cylinder)
    const brimGeo = new THREE.CylinderGeometry(3.6, 3.6, 0.1, 64);
    const brim = new THREE.Mesh(brimGeo, hatMat);
    brim.position.y = 0;
    // slightly tilt brim down at front and up at back
    brim.rotation.x = -0.05;
    brim.scale.set(1, 1, 1.15); // make it an oval
    hat.add(brim);

    // 2. Crown Base
    const crownBaseGeo = new THREE.CylinderGeometry(2.0, 2.3, 2.5, 32);
    const crownBase = new THREE.Mesh(crownBaseGeo, hatMat);
    crownBase.position.y = 1.25;
    crownBase.scale.set(1, 1, 1.15);
    hat.add(crownBase);

    // 3. Crown Top (pinched sphere)
    const crownTopGeo = new THREE.SphereGeometry(2.0, 32, 16);
    const crownTop = new THREE.Mesh(crownTopGeo, hatMat);
    crownTop.position.y = 2.5;
    crownTop.scale.set(1, 0.4, 1.15); // flat squished top
    hat.add(crownTop);

    // 4. Band
    const bandGeo = new THREE.CylinderGeometry(2.35, 2.35, 0.5, 32);
    const band = new THREE.Mesh(bandGeo, bandMat);
    band.position.y = 0.25;
    band.scale.set(1, 1, 1.15);
    hat.add(band);

    // Initial hat rotation
    hat.rotation.x = 0.3;
    hat.rotation.y = -0.5;

    // Animation state
    let idleTime = 0;
    // hoverState: 0 = IDLE, 1 = IN, 2 = HOLD, 3 = OUT
    let hoverState = 0; 
    let hoverProgress = 0;
    let hoverDirection = 1;
    let scrollProgress = 0;
    
    // Position hat perfectly centered vertically
    const baseY = 0.0; 

    // Animation Loop
    const animate = () => {
        requestAnimationFrame(animate);

        idleTime += 0.02;
        // Idle float always active
        const floatY = Math.sin(idleTime) * 0.2;
        const floatRotX = Math.sin(idleTime * 0.5) * 0.05;

        if (hoverState === 0) {
            // Scroll transforms (tilt disabled)
            const scale = 1 - scrollProgress * 0.25;
            const translateY = scrollProgress * -2;
            
            hat.position.y = baseY + floatY + translateY;
            hat.rotation.x = 0.3 + floatRotX;
            hat.rotation.z = 0;
            hat.rotation.y = -0.5;
            hat.scale.set(scale, scale, scale);
        } else {
            if (hoverState === 1) { // IN
                hoverProgress += 0.008; // SLOWED DOWN
                if (hoverProgress >= 1) {
                    hoverProgress = 1;
                    hoverState = 2; // HOLD
                }
            } else if (hoverState === 3) { // OUT
                hoverProgress -= 0.008; // SLOWED DOWN
                if (hoverProgress <= 0) {
                    hoverProgress = 0;
                    hoverState = 0; // IDLE
                }
            }

            if (hoverState !== 0) {
                // Ease in out bezier
                const t = hoverProgress;
                const ease = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
                
                // Smoothly blend out scroll offsets as the hat lifts
                const invEase = 1 - ease;
                const scrollTransY = scrollProgress * -2 * invEase;
                const scrollScale = 1 - (scrollProgress * 0.25 * invEase);
                
                // Stand up (rotate X to ~85deg) + float
                hat.rotation.x = 0.3 + floatRotX + ease * 1.2;
                // Spin (rotate Y by 2PI)
                hat.rotation.y = -0.5 + ease * Math.PI * 2 * hoverDirection;
                // Lift up relative to baseY + float + scroll blend
                hat.position.y = baseY + floatY + scrollTransY + ease * 1.5;

                // Apply blended scale (no z rotation)
                hat.rotation.z = 0;
                hat.scale.set(scrollScale, scrollScale, scrollScale);
            }
        }

        renderer.render(scene, camera);
    };
    animate();

    // Scroll Logic
    const onScroll = () => {
        const heroH = hero.offsetHeight;
        scrollProgress = Math.min(window.scrollY / heroH, 1);
        
        // Fade out wrapper
        const visual = document.getElementById('hero-visual');
        if (visual) visual.style.opacity = String(Math.max(0, 1 - scrollProgress * 1.6));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // Hover Logic
    container.addEventListener('mouseenter', () => {
        if (hoverState === 0) {
            hoverDirection = Math.random() > 0.5 ? 1 : -1;
            hoverState = 1; // Start going in
        } else if (hoverState === 3) {
            hoverState = 1; // Reverse back in
        }
    });

    container.addEventListener('mouseleave', () => {
        if (hoverState === 1 || hoverState === 2) {
            hoverState = 3; // Start going out
        }
    });
}

/* ────────────────────────────────────────────────────────────────
   NAVBAR — glass activates on scroll (homepage only)
──────────────────────────────────────────────────────────────── */
function initNavbar() {
    const nav = document.getElementById('navbar');
    if (!nav) return;
    // Sub-pages use .always-glass, no scroll listener needed
    if (nav.classList.contains('always-glass')) return;

    const update = () => {
        nav.classList.toggle('scrolled', window.scrollY > 30);
    };
    window.addEventListener('scroll', update, { passive: true });
    update();
}

/* ────────────────────────────────────────────────────────────────
   MOBILE MENU
──────────────────────────────────────────────────────────────── */
function initMobileMenu() {
    const burger = document.getElementById('nav-burger');
    const drawer = document.getElementById('nav-drawer');
    if (!burger || !drawer) return;

    burger.addEventListener('click', () => {
        const open = drawer.classList.toggle('open');
        burger.classList.toggle('open', open);
        document.body.style.overflow = open ? 'hidden' : '';
    });

    drawer.querySelectorAll('a').forEach(a => {
        a.addEventListener('click', () => {
            drawer.classList.remove('open');
            burger.classList.remove('open');
            document.body.style.overflow = '';
        });
    });
}

/* ────────────────────────────────────────────────────────────────
   SCROLL REVEAL
──────────────────────────────────────────────────────────────── */
function initScrollReveal() {
    const els = document.querySelectorAll('.reveal:not(.shown)');
    const io  = new IntersectionObserver(
        entries => entries.forEach(e => {
            if (e.isIntersecting) {
                e.target.classList.add('shown');
                io.unobserve(e.target);
            }
        }),
        { threshold: 0.07, rootMargin: '0px 0px -24px 0px' }
    );
    els.forEach(el => io.observe(el));
}

/* ────────────────────────────────────────────────────────────────
   SMOOTH SCROLL
──────────────────────────────────────────────────────────────── */
function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(a => {
        a.addEventListener('click', e => {
            const target = document.querySelector(a.getAttribute('href'));
            if (!target) return;
            e.preventDefault();
            const top = target.getBoundingClientRect().top + window.scrollY - 76;
            window.scrollTo({ top, behavior: 'smooth' });
        });
    });
}

/* ────────────────────────────────────────────────────────────────
   ACTIVE NAV (homepage)
──────────────────────────────────────────────────────────────── */
function initActiveNav() {
    const sections = document.querySelectorAll('section[id]');
    const links    = document.querySelectorAll('.nav-menu a, .nav-drawer a');
    if (!sections.length) return;

    const setActive = (id) => {
        links.forEach(l => {
            l.classList.toggle('active', l.getAttribute('href') === `#${id}`);
        });
    };

    // IntersectionObserver: fires when a section is at least 20% visible
    // rootMargin pushes the trigger line down by nav height so it feels right
    const io = new IntersectionObserver(
        (entries) => {
            entries.forEach(e => {
                if (e.isIntersecting) {
                    setActive(e.target.id);
                }
            });
        },
        {
            threshold: 0.20,
            rootMargin: `-${64}px 0px -35% 0px`
        }
    );

    sections.forEach(s => io.observe(s));

    // Fallback: also run on scroll for edge cases (near bottom, tiny sections)
    window.addEventListener('scroll', () => {
        const mid = window.scrollY + window.innerHeight / 2;
        let cur = '';
        sections.forEach(s => {
            if (s.offsetTop <= mid) cur = s.id;
        });
        if (cur) setActive(cur);
    }, { passive: true });
}


/* ────────────────────────────────────────────────────────────────
   GITHUB PROJECTS
──────────────────────────────────────────────────────────────── */
async function loadGitHubProjects(targetId = 'github-projects-grid', limit = null) {
    const grid    = document.getElementById(targetId);
    const loading = document.getElementById('projects-loading');
    const error   = document.getElementById('projects-error');
    if (!grid) return;

    try {
        const reposRes = await fetch(`${GITHUB_API_URL}/repos?sort=updated&per_page=100`);
        if (!reposRes.ok) throw new Error('API error');

        const repos = (await reposRes.json()).filter(r => !r.fork);
        window.allRepos = repos;

        if (loading) loading.style.display = 'none';
        if (error)   error.style.display   = 'none';

        renderProjects(limit ? repos.slice(0, limit) : repos, targetId);
    } catch(e) {
        console.error(e);
        if (loading) loading.style.display = 'none';
        if (error)   error.style.display   = 'flex';
    }
}

function renderProjects(repos, targetId = 'github-projects-grid') {
    const grid = document.getElementById(targetId);
    if (!grid) return;

    if (!repos.length) {
        grid.innerHTML = `<div class="state-box"><p>Henüz proje bulunamadı.</p></div>`;
        return;
    }

    grid.innerHTML = repos.map(repoCard).join('');
    initScrollReveal();

    // Make card flip animations unstoppable once started
    const cards = grid.querySelectorAll('.proj-card');
    cards.forEach(card => {
        card.addEventListener('mouseenter', () => {
            if (!card.classList.contains('is-flipping')) {
                card.classList.add('is-flipping');
                // Remove the class exactly when the 1.2s CSS animation finishes
                setTimeout(() => card.classList.remove('is-flipping'), 1200);
            }
        });
    });
}

const LANG_COLORS = {
    JavaScript:'#f7df1e', TypeScript:'#3178c6', Python:'#3776ab',
    HTML:'#e34c26', CSS:'#1572b6', Java:'#b07219', 'C++':'#00599c',
    C:'#555555', 'C#':'#239120', PHP:'#4f5d95', Ruby:'#cc342d',
    Go:'#00add8', Rust:'#dea584', Vue:'#41b883', Swift:'#f05138',
    Kotlin:'#7f52ff', Shell:'#89e051'
};

function repoCard(repo) {
    const lang    = repo.language;
    const dot     = LANG_COLORS[lang] || '#888';
    const locale  = window.currentLang === 'tr' ? 'tr-TR' : 'en-US';
    const date    = new Date(repo.updated_at).toLocaleDateString(locale,
        { year:'numeric', month:'short', day:'numeric' });
    const desc    = repo.description || 'Açıklama bulunmuyor.';

    return `
    <article class="proj-card gl-card reveal">
      <div class="proj-head">
        <div class="proj-icon">
          <svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"/>
          </svg>
        </div>
        <a href="${repo.html_url}" target="_blank" class="proj-ext" title="GitHub'da Aç">
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>
            <polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>
          </svg>
        </a>
      </div>
      <h3>${repo.name}</h3>
      <p>${desc}</p>
      <div class="proj-meta">
        ${lang ? `<span class="proj-lang"><span class="lang-dot" style="background:${dot}"></span>${lang}</span>` : ''}
        <span class="proj-stat">
          <svg xmlns="http://www.w3.org/2000/svg" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
          </svg>
          ${repo.stargazers_count}
        </span>
        <span class="proj-date">${date}</span>
      </div>
    </article>`;
}

function initFilterTabs() {
    document.querySelectorAll('.filter-tab').forEach(tab => {
        tab.addEventListener('click', () => {
            document.querySelectorAll('.filter-tab').forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            if (!window.allRepos) return;
            let repos = [...window.allRepos];
            if      (tab.dataset.filter === 'pinned') repos = repos.sort((a,b)=>b.stargazers_count-a.stargazers_count).slice(0,6);
            else if (tab.dataset.filter === 'recent') repos = repos.sort((a,b)=>new Date(b.updated_at)-new Date(a.updated_at)).slice(0,10);
            renderProjects(repos);
        });
    });
}

/* ────────────────────────────────────────────────────────────────
   BLOG
──────────────────────────────────────────────────────────────── */
async function loadBlogArticles() {
    const grid = document.getElementById('blog-grid');
    if (!grid) return;
    try {
        const response = await fetch('articles.json');
        if (!response.ok) throw new Error("Fetch blocked or failed");
        const arts = await response.json();
        grid.innerHTML = arts.slice(0,3).map(blogCard).join('');
        initScrollReveal();
        bindBlogAnimations(grid);
    } catch(e) {
        console.warn('Fetch failed (likely file:/// protocol), using fallback articles.');
        const fallbackArts = [
            {
                "slug": "sqlinjection",
                "title": "SQL injection",
                "excerpt": "SQL injection web zafiyeti basit ve sade bir dille anlatılmaya çalışılmıştır.",
                "date": "2026-01-21",
                "category": "Web Security",
                "readTime": "8-10 dk"
            },
            {
                "slug": "idor",
                "title": "IDOR(Insecure direct object references)",
                "excerpt": "IDOR zafiyeti hakkında",
                "date": "2026-02-11",
                "category": "Web Security",
                "readTime": "8-10 dk"
            }
        ];
        grid.innerHTML = fallbackArts.slice(0,3).map(blogCard).join('');
        initScrollReveal();
        bindBlogAnimations(grid);
    }
}

async function loadAllArticles() {
    const grid = document.getElementById('blog-grid');
    if (!grid) return;
    try {
        const arts = await fetch('articles.json').then(r => r.json());
        grid.innerHTML = arts.map(blogCard).join('');
        initScrollReveal();
        bindBlogAnimations(grid);
    } catch(e) { console.error(e); }
}

function bindBlogAnimations(grid) {
    const cards = grid.querySelectorAll('.blog-card');
    cards.forEach(card => {
        card.addEventListener('mouseenter', () => {
            if (!card.classList.contains('is-blog-flipping')) {
                card.classList.add('is-blog-flipping');
                setTimeout(() => card.classList.remove('is-blog-flipping'), 800);
            }
        });
    });
}

function blogCard(article) {
    const lang    = window.currentLang || 'tr';
    const locale  = lang === 'tr' ? 'tr-TR' : 'en-US';
    const date    = new Date(article.date).toLocaleDateString(locale,
        { year:'numeric', month:'long', day:'numeric' });
    const readMore = translations?.[lang]?.['read-more'] || 'Devamını Oku';

    return `
    <a href="article.html?slug=${article.slug}" class="blog-card gl-card reveal">
      <div class="blog-meta">
        <span class="meta-tag">${article.category}</span>
        <span class="meta-date">${date}</span>
        <span class="meta-read">${article.readTime}</span>
      </div>
      <h3>${article.title}</h3>
      <p>${article.excerpt}</p>
      <div class="blog-footer">
        <span class="read-link">
          ${readMore}
          <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M5 12h14M12 5l7 7-7 7"/>
          </svg>
        </span>
      </div>
    </a>`;
}

/* ────────────────────────────────────────────────────────────────
   ARTICLE
──────────────────────────────────────────────────────────────── */
async function loadArticle() {
    const container = document.getElementById('article-content');
    if (!container) return;

    const slug = new URLSearchParams(window.location.search).get('slug');
    if (!slug) { window.location.href = 'blog.html'; return; }

    try {
        const arts = await fetch('articles.json').then(r => r.json());
        const art  = arts.find(a => a.slug === slug);

        if (!art) { container.innerHTML = '<p style="padding:60px;color:var(--c-text-2);">Makale bulunamadı.</p>'; return; }

        document.title = `${art.title} | Kommandant`;
        document.querySelector('meta[name="description"]')?.setAttribute('content', art.excerpt);

        let body = art.excerpt;
        try {
            const raw = await fetch(`/blogs/${art.slug}.txt`).then(r => r.text());
            body = raw
                .replace(/(https?:\/\/[^\s"'<>]+\.(?:png|jpg|jpeg|gif|webp|svg))/gi,
                    url => `<img src="${url}" alt="Görsel" style="max-width:100%;display:block;margin:1.5rem auto;border-radius:12px;">`)
                .replace(/\n/g, '<br>');
        } catch(_) {}

        const locale = window.currentLang === 'tr' ? 'tr-TR' : 'en-US';
        const date   = new Date(art.date).toLocaleDateString(locale,
            { year:'numeric', month:'long', day:'numeric' });

        container.innerHTML = `
            <a href="blog.html" class="back-btn">
              <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
              Tüm Yazılar
            </a>

            ${art.image ? `<div style="margin-bottom:34px;border-radius:18px;overflow:hidden;"><img src="${art.image}" alt="${art.title}" style="width:100%;max-height:400px;object-fit:cover;"></div>` : ''}

            <div class="art-meta">
              <span class="meta-tag">${art.category}</span>
              <span class="meta-date">${date}</span>
              <span class="meta-read">${art.readTime}</span>
            </div>

            <h1 class="art-title">${art.title}</h1>
            <p class="art-excerpt">${art.excerpt}</p>

            <div class="art-body gl-card">${body}</div>

            ${(art.tags||[]).length ? `
              <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:26px;">
                ${art.tags.map(t=>`<span class="meta-tag">${t}</span>`).join('')}
              </div>` : ''}

            <div style="margin-top:32px;padding-top:22px;border-top:1px solid var(--gl-border);display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
              <span style="font-size:12px;color:var(--c-text-3);font-weight:600;letter-spacing:.4px;text-transform:uppercase;">Paylaş</span>
              <a href="https://twitter.com/intent/tweet?text=${encodeURIComponent(art.title)}&url=${encodeURIComponent(location.href)}" target="_blank" class="btn btn-glass" style="padding:8px 16px;font-size:12px;">X (Twitter)</a>
              <a href="https://www.linkedin.com/shareArticle?mini=true&url=${encodeURIComponent(location.href)}&title=${encodeURIComponent(art.title)}" target="_blank" class="btn btn-glass" style="padding:8px 16px;font-size:12px;">LinkedIn</a>
              <button onclick="copyLink()" class="btn btn-glass" style="padding:8px 16px;font-size:12px;">Linki Kopyala</button>
            </div>`;

    } catch(e) {
        console.error(e);
        container.innerHTML = '<p style="padding:60px;color:var(--c-text-2);">Makale yüklenirken bir hata oluştu.</p>';
    }
}

/* ────────────────────────────────────────────────────────────────
   UTILITIES
──────────────────────────────────────────────────────────────── */
function copyLink() {
    navigator.clipboard.writeText(location.href).then(() => showToast('Link kopyalandı'));
}

function showToast(msg) {
    document.querySelectorAll('.__t').forEach(t => t.remove());
    const el = document.createElement('div');
    el.className = '__t';
    el.textContent = msg;
    Object.assign(el.style, {
        position:'fixed', bottom:'28px', left:'50%',
        transform:'translateX(-50%) translateY(10px)',
        padding:'10px 22px',
        background:'rgba(20,20,22,0.92)',
        backdropFilter:'blur(24px)',
        WebkitBackdropFilter:'blur(24px)',
        border:'1px solid rgba(255,255,255,0.09)',
        borderRadius:'100px',
        color:'rgba(255,255,255,0.88)',
        fontSize:'13px', fontWeight:'600',
        letterSpacing:'-.1px',
        fontFamily:'inherit',
        zIndex:'9999', opacity:'0',
        transition:'all .3s cubic-bezier(.34,1.56,.64,1)',
        boxShadow:'0 8px 32px rgba(0,0,0,.5)',
        pointerEvents:'none'
    });
    document.body.appendChild(el);
    requestAnimationFrame(() => {
        el.style.opacity = '1';
        el.style.transform = 'translateX(-50%) translateY(0)';
    });
    setTimeout(() => {
        el.style.opacity = '0';
        el.style.transform = 'translateX(-50%) translateY(8px)';
        setTimeout(() => el.remove(), 300);
    }, 2600);
}
