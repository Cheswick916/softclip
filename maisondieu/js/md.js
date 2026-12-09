/* ==========================================================================
   MAISON DIEU : INTERFACE
   Vanilla JS, sans dépendance. Chargement, menu, défilement « virtuel »
   (la page ne défile pas : la molette, le doigt ou le clavier font avancer
   une bande, comme un magnétoscope), liste « OUR WORK », textes qui se
   brouillent, et la télé : un clic sur un écran zoome dedans et on fait
   défiler son contenu à l'intérieur.
   La 3D (js/scene.js) lit window.MD.state à chaque image. Sans WebGL, tout
   marche pareil, sur fond d'emblème.

   Repère du défilement (state.p) :
     0          haut de page (nom, présentation)
     1          le mur : l'emblème en mosaïque
     2 … 1+n    écran n° 0 … n-1 (une catégorie par écran)
     2+n        fin (contact)
   ========================================================================== */
(() => {
  const D = window.MAISONDIEU;
  const EM = window.MD_EMBLEM;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const pad = (k) => String(k).padStart(2, "0");
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const root = document.documentElement;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const lang = /^fr/i.test(navigator.language || "") ? "fr" : "en";
  const cats = D.categories;
  const n = cats.length;
  const W0 = 2, MAX = W0 + n;                       // début des écrans, fin

  /* ---------- LIENS VERS SOFTCLIP ----------
     Sur maisondieu.softclipmusic.com : liens absolus vers softclipmusic.com.
     Ailleurs (softclipmusic.com/maisondieu/, fichier ouvert en local) : "../". */
  const MAIN = /^maisondieu\./i.test(location.hostname)
    ? `${location.protocol}//${location.hostname.replace(/^maisondieu\./i, "")}/`
    : "../";
  const mainUrl = (p = "") => MAIN + p;
  $$("[data-main]").forEach((a) => { a.href = mainUrl(a.dataset.main); });

  const isOpenable = (c) => !!((c.items && c.items.length) || (c.text && c.text.length));
  const textOf = (c) => (lang === "en" && c.textEN) || c.text || [];
  const LINK_LABELS = { spotify: "Spotify", instagram: "Instagram", soundcloud: "SoundCloud", youtube: "YouTube", apple: "Apple Music", bandcamp: "Bandcamp", deezer: "Deezer", shop: "Shop" };

  /* ---------- Emblème (SVG) dans l'en-tête, le chargement, le fond sans 3D ---------- */
  const [bx, by, bw, bh] = EM.box;
  const emblemSVG = `<svg viewBox="${bx} ${by} ${bw} ${bh}" aria-hidden="true">${EM.paths.map((d) => `<path d="${d}"/>`).join("")}</svg>`;
  $$(".hd__logo, .pre__logo, .flat__logo, .mark").forEach((el) => { el.innerHTML = emblemSVG; });

  /* ---------- Le logo qui voyage ----------
     En arrivant, l'emblème est grand, au centre. En défilant vers le mur
     (p de 0 à ~0.75), il rétrécit et glisse jusqu'au petit logo de
     l'en-tête, qui prend le relais une fois arrivé. Taille de départ fixe en
     px et réduction par transform : le SVG reste net. */
  const mark = $(".mark"), hdLogo = $(".hd__logo"), hdName = $(".hd__name [data-scr]");
  let mk = null, markDone = null;
  const measureMark = () => {
    const vw = innerWidth, vh = innerHeight, mob = vw <= 760;
    const w = Math.min(mob ? vw * 0.58 : vw * 0.26, (mob ? vh * 0.26 : vh * 0.38) * (bw / bh));
    const h = (w * bh) / bw;
    const r = hdLogo.getBoundingClientRect();
    mk = { w, x0: vw / 2 - w / 2, y0: (mob ? vh * 0.22 : vh * 0.46) - h / 2, x1: r.left, y1: r.top, s1: r.width / w };
    mark.style.width = `${w}px`;
  };
  const placeMark = (p) => {
    if (!mk || !mk.s1) measureMark();
    const t = reduced ? (p > 0.35 ? 1 : 0) : smooth(0.03, 0.75, p), e = t;
    const x = mk.x0 + (mk.x1 - mk.x0) * e, y = mk.y0 + (mk.y1 - mk.y0) * e, s = 1 + (mk.s1 - 1) * e;
    mark.style.transform = `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) scale(${s.toFixed(4)})`;
    const done = t >= 0.999;
    if (done !== markDone) {
      mark.style.visibility = done ? "hidden" : "";
      hdLogo.style.visibility = done ? "" : "hidden";
      if (done && markDone === false) scramble(hdName, { duration: 500 });
      markDone = done;
    }
  };
  addEventListener("resize", () => { mk = null; });
  document.fonts && document.fonts.ready.then(() => { mk = null; });

  /* ==========================================================================
     TEXTES QUI SE BROUILLENT
     scramble(el) : les lettres défilent en signes aléatoires puis se posent
     de gauche à droite, derrière un curseur « _ ». Au survol des liens, à
     l'apparition des blocs, et de temps en temps, au hasard (flicker).
     Le vrai texte reste dans data-text (lu par les lecteurs d'écran via
     aria-label quand il le faut).
     ========================================================================== */
  const GLYPHS = "!%#_|*+=<>/\\[]{}?0123456789▀▄█▌▐░▒▓";
  const rndGlyph = () => GLYPHS[(Math.random() * GLYPHS.length) | 0];
  const running = new WeakMap();
  const textOfEl = (el) => (el.dataset.text != null ? el.dataset.text : (el.dataset.text = el.textContent));
  function scramble(el, { duration = 700, blank = false, delay = 0 } = {}) {
    if (!el) return;
    const text = textOfEl(el);
    if (reduced) { el.textContent = text; return; }
    cancelAnimationFrame(running.get(el));
    const chars = [...text], N = chars.length;
    let t0 = performance.now() + delay, lastSwap = 0, noise = chars.map(rndGlyph);
    const step = (now) => {
      if (now < t0) { if (blank) el.textContent = chars.map((c) => (c === " " ? " " : " ")).join(""); running.set(el, requestAnimationFrame(step)); return; }
      const k = clamp((now - t0) / duration, 0, 1);
      const front = (1 - Math.pow(1 - k, 3)) * (N + 1);
      if (now - lastSwap > 45) { noise = chars.map(rndGlyph); lastSwap = now; }
      let s = "";
      for (let i = 0; i < N; i++) {
        const c = chars[i];
        if (c === " " || c === "\n") s += c;
        else if (i < front - 1) s += c;
        else if (i < front) s += "_";
        else s += blank && i > front + 6 ? " " : noise[i];
      }
      el.textContent = s;
      if (k < 1) running.set(el, requestAnimationFrame(step));
      else { el.textContent = text; running.delete(el); }
    };
    running.set(el, requestAnimationFrame(step));
  }
  // Remplace le texte d'un élément brouillable (et le brouille).
  const setScr = (el, txt, opts) => { el.dataset.text = txt; el.textContent = txt; scramble(el, opts); };
  // Brouille tous les [data-scr] d'un bloc, en cascade.
  const scrambleAll = (box, opts = {}) => $$("[data-scr]", box).forEach((el, k) => scramble(el, { ...opts, delay: (opts.delay || 0) + k * 60 }));

  // Survol : chaque lien / bouton rebrouille ses textes (pas les grands titres).
  document.addEventListener("pointerover", (e) => {
    const a = e.target.closest("a, button");
    if (!a || (e.relatedTarget && a.contains(e.relatedTarget))) return;
    $$("[data-scr]", a).concat(a.matches("[data-scr]") ? [a] : []).forEach((el) => scramble(el, { duration: 550 }));
  });

  /* ---------- Textes ---------- */
  const setText = (sel, v) => $$(sel).forEach((el) => { el.textContent = v; el.dataset.text = v; });
  setText(".js-kicker", D.kicker);
  setText(".js-year", `©${D.year || new Date().getFullYear()}`);
  setText(".js-year2", new Date().getFullYear());
  setText(".js-intro", D.intro);
  setText(".js-credit", D.videoCredit ? `▶ ${D.videoCredit}` : "");

  /* ==========================================================================
     ÉTAT PARTAGÉ AVEC LA 3D
     ========================================================================== */
  const bus = new EventTarget();
  const emit = (name, detail) => bus.dispatchEvent(new CustomEvent(name, { detail }));
  const state = {
    p: 0, target: 0, max: MAX, w0: W0, n,
    active: -1,          // écran visé (-1 : hors salle)
    open: -1,            // écran dans lequel on est entré
    glitch: 0,           // à-coup VHS (0..1), retombe tout seul
    mx: 0, my: 0,        // souris (-1..1)
  };
  const pulse = (v = 1) => { if (!reduced) state.glitch = Math.max(state.glitch, v); };

  /* ---------- Quitter la page : l'écran s'éteint ---------- */
  const go = (url) => {
    if (reduced) { location.href = url; return; }
    pulse(1);
    root.classList.add("is-leaving");
    setTimeout(() => { location.href = url; }, 520);
  };
  addEventListener("pageshow", (e) => { if (e.persisted) root.classList.remove("is-leaving"); });
  document.addEventListener("click", (e) => {
    const a = e.target.closest("a[href]");
    if (!a || a.target || e.metaKey || e.ctrlKey || e.shiftKey || a.closest(".menu__panel")) return;
    if (a.hasAttribute("data-main")) { e.preventDefault(); go(a.href); }
  });

  /* ==========================================================================
     CHARGEMENT
     La 3D annonce sa progression (MD.loading) puis MD.ready().
     Sans réponse au bout de 15 s : version sans 3D.
     ========================================================================== */
  const pre = $(".pre"), preBar = $(".pre__bar i"), prePct = $(".pre__pct span");
  let shown = 0, wanted = 0, done = false;
  const fontsReady = Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 2500))]);
  const preTick = () => {
    shown += (wanted - shown) * 0.12 + 0.002;
    shown = Math.min(shown, wanted);
    preBar.style.transform = `scaleX(${shown})`;
    prePct.textContent = String(Math.round(shown * 100)).padStart(3, "0");
    if (done && shown > 0.995) return finish();
    requestAnimationFrame(preTick);
  };
  requestAnimationFrame(preTick);
  const finish = () => {
    fontsReady.then(() => {
      root.classList.remove("is-loading");
      root.classList.add("is-on");
      pulse(reduced ? 0 : 0.6);
      setTimeout(() => pre.remove(), 900);
      scrambleAll($(".hd"), { blank: true, delay: 500 });
      scrambleAll($(".hero"), { blank: true, delay: 650, duration: 900 });
      emit("start");
    });
  };
  const failTimer = setTimeout(() => fallback("timeout"), 15000);
  function fallback(why) {
    if (done) return;
    if (why) console.warn("[maisondieu] pas de 3D :", why);
    root.classList.add("no-gl");
    wanted = 1; done = true;
    clearTimeout(failTimer);
  }

  /* ==========================================================================
     MENU (en haut à droite)
     ========================================================================== */
  const menu = $(".menu"), btn = $(".menu__btn"), panel = $(".menu__panel");
  panel.innerHTML = `<ol>${D.menu.map((id, k) => {
    const c = cats.find((x) => x.id === id);
    const href = c ? `#${c.id}` : mainUrl("contact.html?type=Label");
    return `<li style="--k:${k}"><a href="${esc(href)}"${c ? ` data-cat="${cats.indexOf(c)}"` : ""}><span>[${pad(k + 1)}]</span><b data-scr>${esc(c ? c.title : "Contact")}</b></a></li>`;
  }).join("")}</ol>
  <a class="menu__back" href="${esc(mainUrl("index.html"))}" style="--k:${D.menu.length}" data-scr>← softclipmusic.com</a>`;
  const setMenu = (open) => {
    btn.setAttribute("aria-expanded", open);
    menu.classList.toggle("is-open", open);
    if (open) { pulse(0.25); scrambleAll(panel, { blank: true, duration: 500 }); }
  };
  btn.addEventListener("click", (e) => { e.stopPropagation(); setMenu(btn.getAttribute("aria-expanded") !== "true"); });
  document.addEventListener("click", (e) => { if (!menu.contains(e.target)) setMenu(false); });
  panel.addEventListener("click", (e) => {
    const a = e.target.closest("a");
    if (!a) return;
    setMenu(false);
    if (e.metaKey || e.ctrlKey) return;
    e.preventDefault();
    if (a.dataset.cat != null) {
      const i = +a.dataset.cat;
      if (state.open >= 0) close();
      goTo(W0 + i);
      setTimeout(() => activate(i), reduced ? 0 : 900);
    } else go(a.href);
  });

  /* ==========================================================================
     LISTE « OUR WORK » + écran actif
     ========================================================================== */
  const list = $("#worklist");
  list.innerHTML = cats.map((c, i) =>
    `<li><a href="#${esc(c.id)}" data-i="${i}"><i aria-hidden="true"></i><span class="n">[${pad(i + 1)}]</span><span data-scr>${esc(c.title)}</span></a></li>`).join("");
  const listLinks = $$("a", list);
  list.addEventListener("click", (e) => {
    const a = e.target.closest("a[data-i]");
    if (!a) return;
    e.preventDefault();
    const i = +a.dataset.i;
    if (state.active === i) activate(i); else goTo(W0 + i);
  });
  const cur = $(".cur"), curN = $(".cur__n"), curTitle = $(".cur__title"), curState = $(".cur__state");
  $(".cur__open").addEventListener("click", () => { if (state.active >= 0) activate(state.active); });
  const statusOf = (c) => (isOpenable(c) ? (c.items && c.items.length ? `${pad(c.items.length)} ${c.id === "artists" ? "artists" : "items"} — enter ↗` : "enter ↗") : "coming soon");

  const setActive = (i) => {
    if (i === state.active) return;
    state.active = i;
    listLinks.forEach((a, k) => (k === i ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")));
    if (i >= 0) {
      const c = cats[i];
      setScr(curN, `[${pad(i + 1)}/${pad(n)}]`, { duration: 450 });
      curTitle.textContent = c.title;
      setScr(curState, statusOf(c), { blank: true, delay: 120 });
      cur.classList.remove("swap"); void cur.offsetWidth; cur.classList.add("swap");
      pulse(0.35);
    }
    emit("active", { i });
  };

  /* ==========================================================================
     DÉFILEMENT VIRTUEL
     ========================================================================== */
  const SNAPS = [0, 1, ...cats.map((_, i) => W0 + i), MAX];
  let lastInput = 0;
  const goTo = (p, instant = false) => {
    state.target = clamp(p, 0, MAX);
    if (instant || reduced) state.p = state.target;
    lastInput = 0; // pas d'aimant : on y va
  };
  const nudge = (dp) => {
    if (root.classList.contains("is-loading")) return;
    state.target = clamp(state.target + dp, 0, MAX);
    lastInput = performance.now();
  };
  const wheelPx = (e) => {
    let d = e.deltaY || e.deltaX;
    if (e.deltaMode === 1) d *= 16; else if (e.deltaMode === 2) d *= innerHeight;
    return d;
  };
  addEventListener("wheel", (e) => {
    if (e.target.closest(".menu__panel")) return;
    e.preventDefault();
    const d = wheelPx(e);
    if (state.open >= 0) return tvWheel(d);       // dans la télé : on fait défiler la télé
    nudge(clamp(d, -240, 240) / innerHeight);
  }, { passive: false });

  let ty = null, tlast = 0, tvel = 0;
  addEventListener("touchstart", (e) => {
    if (state.open >= 0 || e.target.closest(".menu__panel")) return;
    ty = e.touches[0].clientY; tlast = performance.now(); tvel = 0;
  }, { passive: true });
  addEventListener("touchmove", (e) => {
    if (ty == null) return;
    const y = e.touches[0].clientY, now = performance.now();
    const dp = ((ty - y) / innerHeight) * 1.6;
    tvel = dp / Math.max(8, now - tlast);
    ty = y; tlast = now;
    nudge(dp);
    e.preventDefault();
  }, { passive: false });
  addEventListener("touchend", () => { if (ty != null) { nudge(clamp(tvel * 160, -0.9, 0.9)); ty = null; } });

  addEventListener("keydown", (e) => {
    if (e.target.closest("input, textarea")) return;
    const k = e.key;
    if (state.open >= 0) {                          // dans la télé
      const page = tvScroll.clientHeight * 0.85;
      if (k === "Escape") close();
      else if (k === "ArrowDown") { e.preventDefault(); tvWheel(80); }
      else if (k === "ArrowUp") { e.preventDefault(); tvWheel(-80); }
      else if (k === "PageDown" || (k === " " && !e.shiftKey)) { e.preventDefault(); tvWheel(page); }
      else if (k === "PageUp" || (k === " " && e.shiftKey)) { e.preventDefault(); tvWheel(-page); }
      else if (k === "Home") { e.preventDefault(); tvWheel(-1e6); }
      else if (k === "End") { e.preventDefault(); tvWheel(1e6); }
      else if (k === "Tab") {                       // focus gardé dans la télé
        const f = $$("button, a[href]", tv).filter((el) => el.offsetParent);
        if (!f.length) return;
        if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
      }
      return;
    }
    const step = (dir) => {
      const t = state.target;
      const next = dir > 0 ? SNAPS.find((s) => s > t + 0.01) : [...SNAPS].reverse().find((s) => s < t - 0.01);
      if (next != null) goTo(next);
    };
    if (k === "ArrowDown" || k === "PageDown" || (k === " " && !e.shiftKey)) { e.preventDefault(); step(1); }
    else if (k === "ArrowUp" || k === "PageUp" || (k === " " && e.shiftKey)) { e.preventDefault(); step(-1); }
    else if (k === "Home") { e.preventDefault(); goTo(0); }
    else if (k === "End") { e.preventDefault(); goTo(MAX); }
    else if (k === "Enter" && state.active >= 0 && document.activeElement === document.body) activate(state.active);
  });
  $$("[data-go]").forEach((a) => a.addEventListener("click", (e) => { e.preventDefault(); if (state.open >= 0) close(); goTo(+a.dataset.go); }));

  addEventListener("pointermove", (e) => {
    state.mx = (e.clientX / innerWidth) * 2 - 1;
    state.my = (e.clientY / innerHeight) * 2 - 1;
  }, { passive: true });

  /* ==========================================================================
     FLICKER : de temps en temps, un petit texte visible se brouille ou clignote
     ========================================================================== */
  const FLK = {
    hero: [".hero__kick span", ".hero__hint span"],
    wall: [".hero__kick span"],
    work: [".wl__title", ".cur__n", ".cur__state", ".work__credit", ".wl__list a:not([aria-current]) [data-scr]"],
    outro: [".outro__k", ".outro__by"],
    all: [".hd__name [data-scr]", ".hd__talk [data-scr]", ".menu__btn [data-scr]"],
  };
  const flicker = () => {
    if (!reduced && !root.classList.contains("is-loading") && !document.hidden) {
      const zone = state.open >= 0 ? "tv" : root.dataset.zone;
      const sels = zone === "tv" ? [".tv__hud [data-scr]", ".tv__content .is-in [data-scr]"] : [...(FLK[zone] || []), ...(Math.random() < 0.3 ? FLK.all : [])];
      const els = sels.flatMap((s) => $$(s)).filter((el) => el.offsetParent && el.textContent.trim());
      const el = els[(Math.random() * els.length) | 0];
      if (el) {
        if (Math.random() < 0.55) scramble(el, { duration: 260 + Math.random() * 380 });
        else { el.classList.remove("is-flick"); void el.offsetWidth; el.classList.add("is-flick"); }
      }
    }
    setTimeout(flicker, 500 + Math.random() * 1500);
  };
  setTimeout(flicker, 2500);

  /* ---------- Boucle : lissage, aimant, couches HTML ---------- */
  const hero = $(".hero"), hint = $(".hero__hint"), work = $(".work"), outro = $(".outro");
  let prev = performance.now(), lastZone = "";
  const enterZone = (zone) => {
    if (zone === "work") { scramble($(".wl__title"), { blank: true }); scrambleAll(list, { blank: true, delay: 100 }); scramble($(".work__credit"), { blank: true, delay: 300 }); }
    if (zone === "outro") scrambleAll(outro, { blank: true });
    if (zone === "hero" && lastZone) scrambleAll($(".hero__kick"), { duration: 500 });
  };
  const loop = (now) => {
    const dt = Math.min(0.1, (now - prev) / 1000); prev = now;
    // Aimant : à l'arrêt, on se cale sur le repère le plus proche.
    if (lastInput && now - lastInput > 170) {
      const t = state.target;
      state.target = SNAPS.reduce((a, s) => (Math.abs(s - t) < Math.abs(a - t) ? s : a), SNAPS[0]);
      lastInput = 0;
    }
    const k = reduced ? 1 : 1 - Math.exp(-dt * 5.5);
    state.p += (state.target - state.p) * k;
    if (Math.abs(state.target - state.p) < 1e-4) state.p = state.target;
    state.glitch = Math.max(0, state.glitch - dt * 1.6);

    const p = state.p;
    placeMark(p);
    hero.style.opacity = 1 - smooth(1.08, 1.32, p);
    hint.style.opacity = 1 - smooth(0.05, 0.3, p);
    work.style.opacity = smooth(1.55, 1.95, p) * (1 - smooth(MAX - 0.6, MAX - 0.25, p));
    outro.style.opacity = smooth(MAX - 0.4, MAX - 0.05, p);
    const zone = p < 0.5 ? "hero" : p < 1.5 ? "wall" : p < MAX - 0.45 ? "work" : "outro";
    if (zone !== lastZone) { enterZone(zone); lastZone = zone; root.dataset.zone = zone; }
    setActive(zone === "work" ? clamp(Math.round(p - W0), 0, n - 1) : -1);
    tvLoop(dt);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);

  /* ==========================================================================
     LA TÉLÉ : on entre dans l'écran, son contenu défile à l'intérieur
     La 3D place .tv__screen pile sur la vitre (MD.placeScreen) ; sans 3D,
     l'écran est centré.
     ========================================================================== */
  const tv = $("#tv"), tvScreen = $(".tv__screen", tv), tvScroll = $(".tv__scroll", tv), tvContent = $(".tv__content", tv);
  const tvCh = $(".tv__ch", tv), tvPlay = $(".tv__play", tv), tvTc = $(".tv__tc", tv), tvBar = $(".tv__bar i", tv);
  let lastFocus = null, tvTarget = 0, tvDrive = false, tvLen = 60, io = null;

  const linksHTML = (links) => Object.entries(links || {}).filter(([, u]) => u)
    .map(([key, u]) => `<li><a href="${esc(u)}" target="_blank" rel="noopener"><span data-scr>${esc(LINK_LABELS[key] || key)}</span> ↗</a></li>`).join("") || "<li>—</li>";

  const build = (c, i) => {
    const head = (k) => `
      <header class="tv__intro tv__block">
        <p class="tv__k" data-scr>${esc(k)}</p>
        <h2 class="tv__h glow" id="tv-title">${esc(c.title)}</h2>
        <p class="tv__scrollhint"><span data-scr>scroll</span> <i aria-hidden="true">▼</i></p>
      </header>`;
    if (c.items && c.items.length) {
      return head(`[${pad(i + 1)}] ${D.name} // ${pad(c.items.length)} tapes`) + c.items.map((it, k) => `
        <article class="tv__item tv__block">
          <p class="tv__k"><span data-scr>[tape ${pad(k + 1)}]</span><span data-scr>${esc(it.subtitle || "")}</span></p>
          ${it.image ? `<figure class="tv__img"><img src="${esc(it.image)}" alt="${esc(it.title || "")}" loading="lazy"></figure>` : ""}
          <h3 class="tv__title glow">${esc(it.title || "")}</h3>
          <dl class="tv__cols">
            <div><dt data-scr>Info</dt><dd>${esc(it.text || "—")}</dd></div>
            <div><dt data-scr>Role</dt><dd>${esc(it.role || "—")}</dd></div>
            <div><dt data-scr>Links</dt><dd><ul>${linksHTML(it.links)}</ul></dd></div>
          </dl>
        </article>`).join("") + `<p class="tv__end tv__block" data-scr>— end of tape —</p>`;
    }
    if (c.text && c.text.length) {
      return head(`[${pad(i + 1)}] ${D.name}`) + `<div class="tv__text tv__block">${textOf(c).map((p) =>
        (typeof p === "string" ? `<p>${esc(p)}</p>` : `<h3 data-scr>${esc(p.h)}</h3>`)).join("")}</div><p class="tv__end tv__block" data-scr>— end of tape —</p>`;
    }
    return `<div class="tv__soon"><p class="tv__k" data-scr>[${pad(i + 1)}] ${esc(c.title)}</p><p class="tv__soonbig glow" id="tv-title">Coming<br>soon</p><p class="tv__k" data-scr>// stay tuned</p></div>`;
  };

  function activate(i) { if (cats[i]) open(i); }

  function open(i) {
    const c = cats[i];
    if (state.open === i) return;
    lastFocus = document.activeElement;
    goTo(W0 + i);
    state.open = i;
    const soon = !isOpenable(c);
    tv.dataset.mode = soon ? "soon" : "scroll";
    tvContent.innerHTML = build(c, i);
    tvScroll.scrollTop = 0; tvTarget = 0;
    tvCh.dataset.text = `CH ${pad(i + 1)} · ${c.title}`; tvCh.textContent = tvCh.dataset.text;
    tvPlay.dataset.text = soon ? "STOP ■" : "PLAY ▶"; tvPlay.textContent = tvPlay.dataset.text;
    tvLen = soon ? 0 : 45 + (c.items ? c.items.length * 72 : 90);
    tv.hidden = false;
    root.classList.add("is-open");
    requestAnimationFrame(() => requestAnimationFrame(() => tv.classList.add("is-in")));
    history.replaceState(null, "", `#${c.id}`);
    pulse(0.9);
    emit("open", { i });
    // Les blocs se brouillent à leur arrivée dans l'écran.
    if (io) io.disconnect();
    io = new IntersectionObserver((ents) => ents.forEach((en) => {
      if (!en.isIntersecting || en.target.classList.contains("is-in")) return;
      en.target.classList.add("is-in");
      scrambleAll(en.target, { blank: true, delay: tv.classList.contains("is-in") ? 0 : 650 });
    }), { root: tvScroll, threshold: 0.15 });
    $$(".tv__block, .tv__soon", tvContent).forEach((b) => io.observe(b));
    $$(".tv__hud", tv).forEach((h) => scrambleAll(h, { blank: true, delay: 600 }));
    setTimeout(() => { if (state.open === i) tvScroll.focus({ preventScroll: true }); }, 50);
  }

  function close() {
    if (state.open < 0) return;
    const i = state.open;
    state.open = -1;
    tv.classList.remove("is-in");
    root.classList.remove("is-open");
    pulse(0.6);
    emit("close", { i });
    if (io) { io.disconnect(); io = null; }
    history.replaceState(null, "", location.pathname + location.search);
    setTimeout(() => { if (state.open < 0) tv.hidden = true; }, reduced ? 0 : 500);
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }

  // Défilement dans la télé : molette lissée, doigt natif.
  function tvWheel(d) {
    const max = tvScroll.scrollHeight - tvScroll.clientHeight;
    tvTarget = clamp((tvDrive ? tvTarget : tvScroll.scrollTop) + d, 0, Math.max(0, max));
    tvDrive = true;
    if (Math.abs(d) > 60) pulse(Math.min(0.35, Math.abs(d) / 900));
  }
  tvScroll.addEventListener("touchstart", () => { tvDrive = false; }, { passive: true });
  const fmt = (s) => `${pad(Math.floor(s / 60))}:${pad(Math.floor(s % 60))}`;
  let lastTop = -1;
  function tvLoop(dt) {
    if (state.open < 0) return;
    if (tvDrive) {
      const cur0 = tvScroll.scrollTop;
      const nxt = reduced ? tvTarget : cur0 + (tvTarget - cur0) * (1 - Math.exp(-dt * 9));
      tvScroll.scrollTop = Math.abs(tvTarget - nxt) < 0.5 ? tvTarget : nxt;
      if (Math.abs(tvTarget - tvScroll.scrollTop) < 0.5) tvDrive = false;
    }
    const top = tvScroll.scrollTop;
    if (top !== lastTop) {
      lastTop = top;
      const max = Math.max(1, tvScroll.scrollHeight - tvScroll.clientHeight);
      const f = clamp(top / max, 0, 1);
      tvBar.style.transform = `scaleX(${f})`;
      tvTc.textContent = tvTc.dataset.text = `SP 0:${fmt(f * tvLen)}`;
    }
  }

  $(".tv__back", tv).addEventListener("click", close);
  // Clic hors de l'écran : on ressort (la 3D appelle aussi MD.close au clic sur le canvas).
  tv.addEventListener("click", (e) => { if (e.target === tv) close(); });

  /* ---------- Lien direct (#artists, #vision…) ---------- */
  bus.addEventListener("start", () => {
    const i = cats.findIndex((c) => `#${c.id}` === location.hash);
    if (i < 0) return;
    goTo(W0 + i, true);
    setTimeout(() => open(i), 500);
  });

  /* ---------- API pour la 3D ---------- */
  window.MD = {
    data: D, emblem: EM, cats, n, state, bus, reduced, isOpenable,
    activate, open, close, pulse, goTo, scramble,
    // Rectangle de la vitre à l'écran (px), fourni par la 3D à chaque image.
    placeScreen(r) {
      if (!r) { tvScreen.removeAttribute("style"); return; }
      tvScreen.style.cssText = `left:${r.x}px;top:${r.y}px;width:${r.w}px;height:${r.h}px;transform:none`;
    },
    loading(x) { wanted = Math.max(wanted, clamp(x, 0, 0.98)); },
    ready() { if (done) return; clearTimeout(failTimer); wanted = 1; done = true; root.classList.add("has-gl"); },
    fallback,
  };
})();
