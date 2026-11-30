/* ==========================================================================
   SOFTCLIP : SCRIPT
   Vanilla JS, aucune dépendance. Chaque bloc ne s'exécute que si
   l'élément correspondant existe sur la page.
   ========================================================================== */
(() => {
  const D = window.SOFTCLIP;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const page = document.body.dataset.page;

  /* ---------- NAV + FOOTER (source unique pour toutes les pages) ---------- */
  const NAV = [
    { href: "index.html", label: "Accueil", key: "home" },
    { href: "artists.html", label: "Artistes", key: "artists" },
    { href: "contact.html", label: "Contact", key: "contact" },
  ];
  const nav = $("#nav");
  if (nav) {
    nav.className = "nav";
    nav.setAttribute("aria-label", "Navigation principale");
    nav.innerHTML = NAV.map((n) => `<a href="${n.href}"${n.key === page ? ' aria-current="page"' : ""}>${n.label}</a>`).join("");
  }
  const footer = $("#footer");
  if (footer) {
    footer.className = "footer grain";
    footer.innerHTML = `
      <img class="footer__logo" src="img/logo-rough-white.svg" alt="${esc(D.brand.name)}" width="1200" height="297" loading="lazy">
      <div class="footer__row mono">
        <span>© ${new Date().getFullYear()} ${esc(D.brand.fullName)}</span>
        <div class="footer__links">
          ${D.contact.socials.map((s) => `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.label)}</a>`).join("")}
          <a href="legal.html">Mentions légales</a>
        </div>
      </div>`;
  }

  /* ---------- HERO : bandeau ---------- */
  const track = $("#marquee");
  if (track) {
    const items = D.brand.marquee.map((m) => `<span>${esc(m)}</span>`).join("");
    track.innerHTML = items + items; // doublé pour une boucle sans couture
    track.setAttribute("aria-hidden", "true");
  }

  /* ---------- SWITCH soft / rough (bascule du logo) ---------- */
  const sw = $("#switch");
  if (sw) {
    sw.addEventListener("click", () => {
      const on = document.body.classList.toggle("rough");
      sw.setAttribute("aria-pressed", on);
      $(".obj__tag", sw.closest(".obj")).textContent = on ? "rough" : "soft";
    });
  }

  /* ---------- COURBE SOFT CLIP + KNOB "drive" ----------
     y = tanh(drive · sin(x)) / tanh(drive) : c'est littéralement un
     soft clipper. Plus le drive monte, plus les sommets s'aplatissent
     contre la ligne rose pointillée. */
  const wave = $("#wave");
  if (wave) {
    const path = $("path", wave);
    const W = 1000, H = 140, MID = H / 2, AMP = 58, N = 160;
    let drive = 1.2, phase = 0, visible = true, raf = 0, last = 0;
    const draw = () => {
      const k = Math.tanh(drive);
      let d = "";
      for (let i = 0; i <= N; i++) {
        const x = (i / N) * W;
        const s = Math.sin((i / N) * Math.PI * 4 + phase);
        d += (i ? "L" : "M") + x.toFixed(1) + " " + (MID - (Math.tanh(drive * s) / k) * AMP).toFixed(1);
      }
      path.setAttribute("d", d);
    };
    const loop = (t) => {
      raf = 0;
      if (!visible) return;
      phase += Math.min(t - (last || t), 50) * 0.0009;
      last = t;
      draw();
      raf = requestAnimationFrame(loop);
    };
    const start = () => { if (!raf && !reduced) { last = 0; raf = requestAnimationFrame(loop); } };
    draw();
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) start(); }).observe(wave);
    start();

    const knob = $("#knob");
    const MIN = 0.3, MAX = 6;
    const setDrive = (v) => {
      drive = Math.min(MAX, Math.max(MIN, v));
      const pct = (drive - MIN) / (MAX - MIN);
      // le capuchon du potard lit --drive-rot (voir .dial__cap dans style.css)
      knob.style.setProperty("--drive-rot", `${Math.round(pct * 18) * 15}deg`); // crans de 15° : saccadé
      knob.setAttribute("aria-valuenow", drive.toFixed(1));
      $(".obj__tag", knob.closest(".obj")).textContent = `drive ${Math.round(pct * 100)}% ↕`;
      if (reduced || !raf) draw();
    };
    setDrive(drive);
    // Glisser haut/bas = réglage fin. Clic / tap / Entrée = +1 cran (reboucle au min).
    // preventDefault sur pointerdown : sinon le navigateur lance le "glisser
    // une image" natif sur les photos du module et annule le geste.
    const NOTCH = (MAX - MIN) / 6;
    let y0 = 0, d0 = 0, dragged = false;
    knob.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      knob.setPointerCapture(e.pointerId);
      y0 = e.clientY; d0 = drive; dragged = false;
    });
    knob.addEventListener("pointermove", (e) => {
      if (!knob.hasPointerCapture(e.pointerId)) return;
      if (!dragged && Math.abs(y0 - e.clientY) < 4) return; // petit seuil : un tap n'est pas un glisser
      dragged = true;
      knob.classList.add("is-dragging");
      setDrive(d0 + (y0 - e.clientY) / 30);
    });
    const endDrag = () => knob.classList.remove("is-dragging");
    knob.addEventListener("pointerup", endDrag);
    knob.addEventListener("pointercancel", endDrag);
    knob.addEventListener("click", () => {
      if (dragged) { dragged = false; return; }
      setDrive(drive >= MAX - 0.01 ? MIN : drive + NOTCH);
    });
    knob.addEventListener("wheel", (e) => { e.preventDefault(); setDrive(drive - Math.sign(e.deltaY) * 0.3); }, { passive: false });
    knob.addEventListener("keydown", (e) => {
      const step = { ArrowUp: 0.3, ArrowRight: 0.3, ArrowDown: -0.3, ArrowLeft: -0.3 }[e.key];
      if (step) { e.preventDefault(); setDrive(drive + step); }
    });
  }

  /* ---------- DATES ---------- */
  const datesBody = $("#datesBody");
  if (datesBody) {
    const today = new Date().toISOString().slice(0, 10);
    const byId = Object.fromEntries(D.artists.map((a) => [a.id, a]));
    const upcoming = D.dates.filter((d) => d.date >= today).sort((a, b) => a.date.localeCompare(b.date));
    const fmtMonth = new Intl.DateTimeFormat("fr-FR", { month: "short" });
    datesBody.innerHTML = upcoming.length
      ? upcoming.map((d) => {
          const dt = new Date(d.date + "T12:00:00");
          const a = byId[d.artist];
          return `<tr>
            <td class="d-day-cell"><span class="d-day">${String(dt.getDate()).padStart(2, "0")}</span></td>
            <td class="mono">${esc(fmtMonth.format(dt).replace(".", ""))} ${dt.getFullYear()}</td>
            <td class="d-big">${esc(a ? a.name : d.artist)}</td>
            <td>${esc(d.venue)}</td>
            <td class="d-big">${esc(d.city)} <span class="mono">[${esc(d.country)}]</span></td>
            <td>${d.tickets ? `<a class="btn" href="${esc(d.tickets)}" target="_blank" rel="noopener">Billets ↗</a>` : `<span class="btn" aria-disabled="true">Bientôt</span>`}</td>
          </tr>`;
        }).join("")
      : `<tr><td colspan="6" class="empty">Pas de dates annoncées pour le moment.</td></tr>`;
  }

  /* ---------- ROSTER ---------- */
  const roster = $("#roster");
  if (roster) {
    const LINK_LABELS = { soundcloud: "SoundCloud", spotify: "Spotify", youtube: "YouTube", instagram: "Instagram", bandcamp: "Bandcamp" };
    // Libellés affichés pour chaque catégorie (la clé = la valeur "scene" dans data.js)
    const SCENES = { rap: "Rap", beatmaker: "Beatmaker", electronic: "Électronique" };
    roster.innerHTML = D.artists.map((a, i) => {
      // Bouton de la fiche artiste :
      //  - cta: "inquiry" (dans data.js) → bouton « Inquiry », formulaire sans message pré-rempli
      //  - sinon → bouton « Booker », formulaire avec le message de booking pré-rempli
      const isInquiry = a.cta === "inquiry";
      const ctaHref = isInquiry
        ? "contact.html?type=Booking"
        : `contact.html?type=Booking&artist=${encodeURIComponent(a.name)}`;
      const ctaLabel = isInquiry ? "Inquiry" : "Booker";
      return `
      <li data-scene="${esc(a.scene)}" class="reveal">
        <button class="artist" aria-expanded="false" aria-controls="p-${i}" data-img="${a.image ? esc(a.image) : ""}">
          <span class="mono">[${esc(a.id)}]</span>
          <span class="artist__name">${esc(a.name)}</span>
          <span class="artist__meta mono">${esc(a.role)}<br>${esc(a.city)}</span>
        </button>
        <div class="artist__panel" id="p-${i}"><div>
          <div class="artist__body">
            <span class="mono">${esc(SCENES[a.scene] || a.scene)}</span>
            <div>
              <p>${esc(a.bio)}</p>
              <div class="artist__links">
                ${Object.entries(a.links || {}).map(([k, u]) => `<a class="btn" href="${esc(u)}" target="_blank" rel="noopener">${esc(LINK_LABELS[k] || k)} ↗</a>`).join("")}
                <a class="btn btn--solid" href="${ctaHref}">${ctaLabel}</a>
              </div>
            </div>
            ${a.image ? `<img class="artist__photo" src="${esc(a.image)}" alt="${esc(a.name)}" loading="lazy">` : `<div class="artist__photo artist__photo--ph mono">photo</div>`}
          </div>
        </div></div>
      </li>`;
    }).join("");

    roster.addEventListener("click", (e) => {
      const b = e.target.closest(".artist");
      if (!b) return;
      const li = b.parentElement, open = !li.classList.contains("open");
      li.classList.toggle("open", open);
      b.setAttribute("aria-expanded", open);
    });

    $$(".filters button").forEach((btn) => btn.addEventListener("click", () => {
      $$(".filters button").forEach((x) => x.setAttribute("aria-pressed", x === btn));
      const f = btn.dataset.filter;
      $$("li", roster).forEach((li) => (li.hidden = f !== "all" && li.dataset.scene !== f));
    }));

    // aperçu photo qui suit le curseur (seulement si l'artiste a une image)
    const prev = $("#cursorPreview");
    if (prev && matchMedia("(hover: hover)").matches) {
      let x = 0, y = 0, tx = 0, ty = 0, raf = 0;
      const tick = () => { x += (tx - x) * 0.18; y += (ty - y) * 0.18; prev.style.transform = `translate3d(${x + 24}px, ${y - 120}px, 0)`; raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.5 ? requestAnimationFrame(tick) : 0; };
      roster.addEventListener("pointermove", (e) => { tx = e.clientX; ty = e.clientY; if (!raf) raf = requestAnimationFrame(tick); });
      roster.addEventListener("pointerover", (e) => {
        const b = e.target.closest(".artist");
        const src = b && b.dataset.img;
        if (src) { prev.style.backgroundImage = `url("${src}")`; prev.classList.add("on"); } else prev.classList.remove("on");
      });
      roster.addEventListener("pointerleave", () => prev.classList.remove("on"));
    }
  }

  /* ---------- CONTACT ---------- */
  const mails = $("#mails");
  if (mails) mails.innerHTML = D.contact.emails.map((m) => `<li><span class="mono">${esc(m.label)}</span><a href="mailto:${esc(m.address)}">${esc(m.address)}</a></li>`).join("");
  const form = $("#contactForm");
  if (form) {
    const params = new URLSearchParams(location.search);
    const wanted = params.get("type") || D.contact.requestTypes[0];
    $("#types").insertAdjacentHTML("beforeend", D.contact.requestTypes.map((t) =>
      `<label><input type="radio" name="type" value="${esc(t)}"${t === wanted ? " checked" : ""}><span>${esc(t)}</span></label>`).join(""));
    if (params.get("artist")) form.message.value = `Bonjour,\n\nDemande de booking pour ${params.get("artist")}.\n\nDate : \nLieu : \nBudget : \n`;
    // Envoi depuis le site : POST /api/contact (fonction Vercel → Resend).
    // Ajoutés ici pour les 2 formulaires (accueil + contact.html) :
    //  - un pot de miel anti-spam (champ invisible, ignoré par les humains)
    //  - une zone de statut lue par les lecteurs d'écran
    form.insertAdjacentHTML("beforeend",
      `<label class="hp" aria-hidden="true">Site web<input name="website" tabindex="-1" autocomplete="off"></label>
       <p class="form-status" role="status" aria-live="polite"></p>`);
    const status = $(".form-status", form);
    const btn = $('button[type="submit"]', form);
    const btnLabel = btn.textContent;
    const fallback = `<a href="mailto:${esc(D.contact.emails[0].address)}">${esc(D.contact.emails[0].address)}</a>`;

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!form.reportValidity()) return;
      const data = Object.fromEntries(new FormData(form));
      btn.disabled = true;
      btn.textContent = "Envoi…";
      status.className = "form-status";
      status.textContent = "";
      try {
        const r = await fetch("/api/contact", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        });
        const out = await r.json().catch(() => ({}));
        if (!r.ok || !out.ok) throw new Error(out.error || "L'envoi a échoué.");
        form.reset();
        $$('input[name="type"]', form).find((i) => i.value === data.type)?.click(); // garde le type choisi
        status.classList.add("is-ok");
        status.textContent = "Message envoyé. On revient vers vous très vite.";
      } catch (err) {
        status.classList.add("is-err");
        status.innerHTML = `${esc(err.message === "Failed to fetch" ? "Connexion impossible." : err.message)} Vous pouvez aussi écrire à ${fallback}.`;
      } finally {
        btn.disabled = false;
        btn.textContent = btnLabel;
      }
    });
  }

  /* ---------- REVEAL AU SCROLL ---------- */
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
  $$(".reveal").forEach((el) => io.observe(el));
})();
