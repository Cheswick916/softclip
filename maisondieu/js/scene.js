/* ==========================================================================
   MAISON DIEU : SCÈNE 3D (three.js)
   Deux mondes, un seul écran cathodique :
   A. le MUR : une grille courbe dont les cases dessinent l'emblème en
      mosaïque (subdivisions de plus en plus fines sur le tracé), le clip
      en filigrane, un sol qui le reflète ;
   B. la SALLE BLANCHE : un moniteur CRT par catégorie (clip, emblème,
      neige), des panneaux, des journaux de terminal et, au bout, le
      manège : les personnages de l'emblème tournent puis se figent en logo.
   Le passage de A à B est un « changement de chaîne » (bande blanche).
   Un dernier passage plein écran ajoute fisheye, aberrations, grain,
   lignes, parasites et décrochages VHS.
   Lit window.MD.state (js/md.js) à chaque image.
   ========================================================================== */
(async () => {
  const MD = window.MD;
  if (!MD) return;
  const S = MD.state;
  const canvas = document.getElementById("gl");

  const probe = document.createElement("canvas");
  if (!probe.getContext("webgl2")) return MD.fallback("webgl2");

  let THREE, RoomEnvironment, RoundedBoxGeometry;
  try {
    THREE = await import("three");
    [{ RoomEnvironment }, { RoundedBoxGeometry }] = await Promise.all([
      import("three/addons/environments/RoomEnvironment.js"),
      import("three/addons/geometries/RoundedBoxGeometry.js"),
    ]);
  } catch (e) {
    return MD.fallback("three.js : " + e.message);
  }
  MD.loading(0.2);

  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const mobile = matchMedia("(max-width: 760px), (pointer: coarse)").matches;
  const reduced = MD.reduced;
  const cats = MD.cats, n = MD.n, W0 = S.w0;
  const tick = () => new Promise((r) => setTimeout(r, 0));
  const pad = (k) => String(k).padStart(2, "0");

  /* ---------- RENDU ---------- */
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance" });
  } catch (e) { return MD.fallback("webgl : " + e.message); }
  const DPR = Math.min(devicePixelRatio || 1, mobile ? 1.5 : 1.75);
  renderer.setPixelRatio(DPR);
  renderer.setSize(innerWidth, innerHeight, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const rt = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: mobile ? 2 : 4 });
  const sizeRT = () => rt.setSize(Math.floor(innerWidth * DPR), Math.floor(innerHeight * DPR));
  sizeRT();

  const cam = new THREE.PerspectiveCamera(45, innerWidth / innerHeight, 0.05, 200);

  const GLSL_HASH = `
    float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  `;
  const VERT = `
    varying vec2 vUv; varying vec3 vWorld;
    void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vWorld = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;

  /* ---------- LE CLIP ----------
     Une seule vidéo, partagée par le mur et les écrans. En fichier local
     (file://) le navigateur interdit de la lire en 3D : écrans en neige. */
  const D = MD.data;
  let video = null, vidTex = null;
  const blackTex = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1);
  blackTex.needsUpdate = true;
  if (D.video && location.protocol !== "file:") {
    video = document.createElement("video");
    video.muted = true; video.loop = true; video.playsInline = true;
    video.setAttribute("playsinline", ""); video.setAttribute("muted", "");
    video.preload = "auto";
    video.src = D.video;                      // même origine que la page : pas de crossOrigin
    vidTex = new THREE.VideoTexture(video);
    vidTex.colorSpace = THREE.SRGBColorSpace;
    const tryPlay = () => video.play().catch(() => {});
    tryPlay();
    addEventListener("pointerdown", tryPlay, { once: true });
    addEventListener("touchstart", tryPlay, { once: true, passive: true });
  }
  const VID = vidTex || blackTex;

  /* ==========================================================================
     A. LE MUR
     ========================================================================== */
  const sceneA = new THREE.Scene();
  sceneA.background = new THREE.Color(0x000000);
  const WALL_W = 16;
  const TW = mobile ? 2048 : 3072;
  const CELL = TW / 24;                       // grandes cases : 24 colonnes
  const TH = Math.round(CELL * 14);           // 14 rangées
  const WALL_H = (WALL_W * TH) / TW;
  const WALL_Y = 0.35;
  const FLOOR_Y = WALL_Y - WALL_H / 2;

  // Texture du mur : R = grille, G = mosaïque, B = instant d'apparition.
  const buildWall = () => {
    const EM = MD.emblem;
    const [ebx, eby, ebw, ebh] = EM.box;
    const mc = document.createElement("canvas");
    mc.width = TW; mc.height = TH;
    const g = mc.getContext("2d", { willReadFrequently: true });
    g.fillStyle = "#000"; g.fillRect(0, 0, TW, TH);
    const EH = TH * 0.74, k = EH / ebh, EW = ebw * k;
    const ox = Math.round((TW - EW) / 2), oy = Math.round((TH - EH) / 2 + TH * 0.01);
    g.save(); g.translate(ox, oy); g.scale(k, k); g.translate(-ebx, -eby);
    g.fillStyle = "#fff"; EM.paths.forEach((d) => g.fill(new Path2D(d)));
    g.restore();
    const src = g.getImageData(0, 0, TW, TH).data;

    // Table des sommes (couverture d'un rectangle en temps constant)
    const SW = TW + 1;
    const sat = new Float32Array(SW * (TH + 1));
    for (let y = 0; y < TH; y++) {
      let row = 0;
      for (let x = 0; x < TW; x++) {
        row += src[(y * TW + x) * 4] / 255;
        sat[(y + 1) * SW + x + 1] = sat[y * SW + x + 1] + row;
      }
    }
    const cov = (x, y, w, h) => {
      x = Math.round(x); y = Math.round(y);
      const x1 = Math.min(TW, Math.round(x + w)), y1 = Math.min(TH, Math.round(y + h));
      const a = (x1 - x) * (y1 - y);
      if (a <= 0) return 0;
      return (sat[y1 * SW + x1] - sat[y * SW + x1] - sat[y1 * SW + x] + sat[y * SW + x]) / a;
    };

    const out = new Uint8ClampedArray(TW * TH * 4);
    for (let i = 3; i < out.length; i += 4) out[i] = 255;
    const put = (x0, y0, w, h, ch, v, mode) => {
      const xa = Math.max(0, Math.floor(x0)), ya = Math.max(0, Math.floor(y0));
      const xb = Math.min(TW, Math.floor(x0 + w)), yb = Math.min(TH, Math.floor(y0 + h));
      for (let y = ya; y < yb; y++) {
        let i = (y * TW + xa) * 4 + ch;
        for (let x = xa; x < xb; x++, i += 4) out[i] = mode ? Math.max(out[i], v) : v;
      }
    };
    // Grande grille
    const LW = Math.max(2, Math.round(TW / 1300));
    for (let x = 0; x <= TW; x += CELL) put(x - LW / 2, 0, LW, TH, 0, 150, 1);
    for (let y = 0; y <= TH; y += CELL) put(0, y - LW / 2, TW, LW, 0, 150, 1);

    // Mosaïque : on subdivise les cases traversées par l'emblème.
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const cx = TW / 2, cy = TH / 2, maxD = Math.hypot(cx, cy);
    const MIN_H = Math.max(4, CELL / 16);
    const leaf = (x, y, w, h, c) => {
      const filled = c > 0.42;
      const delay = clamp(0.06 + 0.55 * (Math.hypot(x + w / 2 - cx, y + h / 2 - cy) / maxD) + 0.32 * rnd(), 0, 0.98);
      put(x, y, w, h, 2, Math.round(delay * 255), 0);
      const ow = Math.max(1.5, LW * 0.75);
      const edge = filled ? 235 : 120;
      put(x, y, w, ow, 1, edge, 1); put(x, y + h - ow, w, ow, 1, edge, 1);
      put(x, y, ow, h, 1, edge, 1); put(x + w - ow, y, ow, h, 1, edge, 1);
      if (filled) {
        // Hachures (effet « matrice de points » des cases pleines)
        const step = h > 24 ? 4 : 3;
        const v = 90 + Math.round(rnd() * 70);
        for (let yy = y + ow + 1; yy < y + h - ow - 1; yy += step) {
          let xx = x + ow + 1;
          while (xx < x + w - ow - 1) {
            const len = 3 + rnd() * 9;
            put(xx, yy, Math.min(len, x + w - ow - 1 - xx), 1, 1, v, 1);
            xx += len + 1 + rnd() * 2;
          }
        }
      }
    };
    const split = (x, y, w, h) => {
      const c = cov(x, y, w, h);
      if (c < 0.03) return;
      if (c > 0.9 || h <= MIN_H) return leaf(x, y, w, h, c);
      if (w > CELL / 4 + 0.5) {                 // d'abord en 4…
        const w2 = w / 2, h2 = h / 2;
        split(x, y, w2, h2); split(x + w2, y, w2, h2);
        split(x, y + h2, w2, h2); split(x + w2, y + h2, w2, h2);
      } else {                                  // …puis en bandes (cases « briques »)
        const h2 = h / 2;
        split(x, y, w, h2); split(x, y + h2, w, h2);
      }
    };
    for (let y = 0; y < TH; y += CELL) for (let x = 0; x < TW; x += CELL) split(x, y, CELL, CELL);

    const tex = new THREE.DataTexture(out, TW, TH, THREE.RGBAFormat);
    tex.flipY = false;
    tex.generateMipmaps = true;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    tex.needsUpdate = true;
    return tex;
  };

  await tick();
  const wallTex = buildWall();
  MD.loading(0.5);

  const wallUniforms = {
    uMap: { value: wallTex }, uVid: { value: VID },
    uShow: { value: 0 }, uReveal: { value: 0 }, uPush: { value: 0 }, uTime: { value: 0 },
    uVidAspect: { value: 4 / 3 }, uAspect: { value: WALL_W / WALL_H },
  };
  const WALL_LIB = `
    uniform sampler2D uMap, uVid;
    uniform float uShow, uReveal, uPush, uTime, uVidAspect, uAspect;
    varying vec2 vUv; varying vec3 vWorld;
    ${GLSL_HASH}
    vec3 wall(vec2 uv){
      vec4 t = texture2D(uMap, vec2(uv.x, 1.0 - uv.y));
      float d = t.b;
      float on = smoothstep(d - 0.025, d, uReveal) * step(0.002, t.g);
      float flash = on * (1.0 - smoothstep(0.0, 0.09, uReveal - d));
      float flick = 0.82 + 0.18 * step(0.35, hash(vec2(floor(d * 911.0), floor(uTime * 9.0))));
      vec2 vuv = vec2(uv.x, 0.5 + (uv.y - 0.5) * uVidAspect / uAspect);
      vec3 v = texture2D(uVid, vuv).rgb;
      float vl = dot(v, vec3(0.3, 0.59, 0.11));
      vec3 col = vec3(0.42, 0.43, 0.42) * t.r * uShow;
      col += mix(vec3(0.86), vec3(0.72, 1.0, 0.78), 0.28) * t.g * on * flick * (0.45 + 1.35 * vl);
      col += vec3(1.6) * flash * t.g;
      col += v * v * 0.35 * uShow * (1.0 - t.g * on);
      return col;
    }`;
  const wall = new THREE.Mesh(
    new THREE.PlaneGeometry(WALL_W, WALL_H),
    new THREE.ShaderMaterial({
      uniforms: wallUniforms, vertexShader: VERT,
      fragmentShader: WALL_LIB + `
        void main(){
          vec3 col = wall(vUv);
          float scan = smoothstep(0.0, 0.015, abs(fract(vUv.y * 0.5 - uTime * 0.08) - 0.5));
          col *= 0.9 + 0.1 * scan;
          col *= 1.0 + uPush * 2.2;
          gl_FragColor = vec4(col, 1.0);
        }`,
    }),
  );
  wall.position.set(0, WALL_Y, 0);
  sceneA.add(wall);

  // Sol : reflet bruité du mur
  const floorA = new THREE.Mesh(
    new THREE.PlaneGeometry(60, 30),
    new THREE.ShaderMaterial({
      uniforms: wallUniforms, vertexShader: VERT,
      fragmentShader: WALL_LIB + `
        void main(){
          float z = max(vWorld.z, 0.0);
          float row = floor(z * 60.0);
          float jitter = (hash(vec2(row, floor(uTime * 12.0))) - 0.5) * 0.012 * (1.0 + z);
          vec2 uv = vec2(vWorld.x / ${WALL_W.toFixed(1)} + 0.5 + jitter, z * 0.9 / ${WALL_H.toFixed(3)});
          vec3 col = vec3(0.0);
          if (uv.x > 0.0 && uv.x < 1.0 && uv.y < 1.0) col = wall(uv);
          float fade = exp(-z * 0.35) * 0.32;
          float streak = step(0.985, hash(vec2(row, floor(vWorld.x * 2.0) + floor(uTime * 14.0)))) * 0.35 * exp(-z * 0.2);
          col = col * fade * (0.75 + 0.5 * hash(vec2(row, 3.0))) + vec3(streak) * uShow;
          gl_FragColor = vec4(col, 1.0);
        }`,
    }),
  );
  floorA.rotation.x = -Math.PI / 2;
  floorA.position.set(0, FLOOR_Y, 15);
  sceneA.add(floorA);

  /* ==========================================================================
     B. LA SALLE BLANCHE
     ========================================================================== */
  await tick();
  const sceneB = new THREE.Scene();
  const WHITE = new THREE.Color(0xe9e8e3);
  sceneB.background = WHITE;
  sceneB.fog = new THREE.Fog(WHITE, 16, 48);
  const pmrem = new THREE.PMREMGenerator(renderer);
  sceneB.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  sceneB.environmentIntensity = 0.55;

  sceneB.add(new THREE.HemisphereLight(0xffffff, 0xc9c8c1, 1.9));
  const sun = new THREE.DirectionalLight(0xffffff, 2.2);
  sun.castShadow = true;
  sun.shadow.mapSize.set(mobile ? 1024 : 2048, mobile ? 1024 : 2048);
  Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 10, bottom: -10, near: 1, far: 40 });
  sun.shadow.bias = -0.0004;
  sun.shadow.radius = 6;
  sceneB.add(sun, sun.target);

  // Textures utilitaires (canvas)
  const canvasTex = (w, h, draw, srgb = true) => {
    const c = document.createElement("canvas");
    c.width = w; c.height = h;
    draw(c.getContext("2d"), w, h);
    const t = new THREE.CanvasTexture(c);
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  };
  const noiseCanvas = (g, w, h, lo, hi) => {
    const d = g.createImageData(w, h);
    for (let i = 0; i < d.data.length; i += 4) {
      const v = lo + Math.random() * (hi - lo);
      d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255;
    }
    g.putImageData(d, 0, 0);
  };

  // Sol blanc, grille fine
  const floorTex = canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = "#f1f0ec"; g.fillRect(0, 0, w, h);
    g.strokeStyle = "rgba(0,0,0,.07)"; g.lineWidth = 2;
    g.strokeRect(0, 0, w, h);
    g.strokeStyle = "rgba(0,0,0,.035)"; g.lineWidth = 1;
    for (let k = 1; k < 4; k++) { g.beginPath(); g.moveTo((k * w) / 4, 0); g.lineTo((k * w) / 4, h); g.moveTo(0, (k * h) / 4); g.lineTo(w, (k * h) / 4); g.stroke(); }
  });
  floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping;
  floorTex.repeat.set(40, 40);
  const floorB = new THREE.Mesh(new THREE.PlaneGeometry(160, 160), new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.82, metalness: 0 }));
  floorB.rotation.x = -Math.PI / 2;
  floorB.receiveShadow = true;
  sceneB.add(floorB);

  // Ombre douce au pied des objets
  const aoTex = canvasTex(256, 256, (g, w, h) => {
    const r = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    r.addColorStop(0, "rgba(0,0,0,.55)"); r.addColorStop(0.55, "rgba(0,0,0,.18)"); r.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = r; g.fillRect(0, 0, w, h);
  }, false);
  const ao = (x, z, sx, sz, rot = 0) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(sx, sz), new THREE.MeshBasicMaterial({ map: aoTex, transparent: true, depthWrite: false, opacity: 0.7 }));
    m.rotation.set(-Math.PI / 2, 0, rot);
    m.position.set(x, 0.005, z);
    m.renderOrder = 1;
    sceneB.add(m);
  };

  // Journaux de terminal (texte gris sur blanc) pour les panneaux du fond
  const LOG = [
    "MAISON DIEU // ARCHIVE SYSTEM v2.6", "> mount /tape/04 ............ OK", "> load candyboy.profile ...... OK",
    "> load nappau.profile ........ OK", "> play gulliver_mode.vhs", "  tracking ±0.37  signal 47.2%",
    "  frame 0x3F2A decoded", "> scan /release ............. EMPTY", "> scan /merch ............... EMPTY",
    "  awaiting new material_", "> sync 24R", "  night vision ON", "  chroma lock FAILED, retry",
    "  chroma lock OK", "> render emblem.mosaic", "  cells 4096  depth 6", "> buffer 98%", "  head drum 1800rpm",
    "> eject", "  // french independent label", "> rewind <<", "  00:00:00:00",
  ];

  // Polices chargées avant de dessiner textes et titres
  await Promise.race([
    Promise.all([document.fonts.load('900 100px "Doto"'), document.fonts.load('800 30px "Doto"'), document.fonts.load('500 20px "Geist Mono"')]),
    new Promise((r) => setTimeout(r, 2500)),
  ]).catch(() => {});
  MD.loading(0.6);

  const logTex = (seed) => canvasTex(1024, 1024, (g, w, h) => {
    g.fillStyle = "#f2f1ed"; g.fillRect(0, 0, w, h);
    g.font = '500 22px "Geist Mono", ui-monospace, monospace';
    g.fillStyle = "rgba(20,20,20,.5)";
    let y = 60;
    for (let k = 0; y < h - 120; k++) {
      g.fillText(LOG[(k * 7 + seed * 5) % LOG.length], 56, y);
      y += 34 + (k % 5 === 4 ? 30 : 0);
    }
    g.fillStyle = "rgba(20,20,20,.75)";
    g.font = '900 64px "Doto", ui-monospace, monospace';
    g.fillText(`[${pad(Math.abs(seed))}]`, 56, h - 60);
  });

  // Panneaux blancs inclinés autour des écrans
  const SP = 6.2;                             // écart entre deux écrans
  const panelMat = new THREE.MeshStandardMaterial({ color: 0xf3f2ee, roughness: 0.7 });
  const rand = (() => { let s = 11; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })();
  for (let k = -2; k < n + 3; k++) {
    const w = 3 + rand() * 4, h = 5 + rand() * 6;
    const face = k % 2 === 0 ? new THREE.MeshStandardMaterial({ color: 0xffffff, map: logTex(k + 3), roughness: 0.75 }) : panelMat;
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.12), [panelMat, panelMat, panelMat, panelMat, face, panelMat]);
    m.position.set(k * SP + (rand() - 0.5) * 3, h / 2, -5 - rand() * 6);
    m.rotation.y = (rand() - 0.5) * 1.2;
    m.castShadow = true; m.receiveShadow = true;
    sceneB.add(m);
  }
  for (let k = 0; k < n + 2; k++) {           // plaques posées au sol, en biais
    const m = new THREE.Mesh(new THREE.BoxGeometry(1.6 + rand() * 1.6, 2.4 + rand() * 1.5, 0.08), panelMat);
    m.position.set(k * SP - SP / 2 + (rand() - 0.5), 1.1, -1.8 - rand() * 1.5);
    m.rotation.set(-0.25, (rand() - 0.5) * 1.6, 0.1 * (rand() - 0.5));
    m.castShadow = true; m.receiveShadow = true;
    sceneB.add(m);
  }
  await tick();

  // Écran « emblème » (Vision) : l'emblème blanc sur noir, grainé
  const emblemTex = canvasTex(1024, 768, (g, w, h) => {
    noiseCanvas(g, w, h, 0, 22);
    const EM = MD.emblem, [ebx, eby, ebw, ebh] = EM.box;
    const k = (w * 0.62) / ebw;
    g.save(); g.translate((w - ebw * k) / 2, (h - ebh * k) / 2 - 20); g.scale(k, k); g.translate(-ebx, -eby);
    g.fillStyle = "#e9e7df"; g.shadowColor = "rgba(255,255,255,.6)"; g.shadowBlur = 14;
    EM.paths.forEach((d) => g.fill(new Path2D(d)));
    g.restore();
  });

  const titleTex = (c, i) => canvasTex(1024, 768, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.fillStyle = "#fff";
    g.shadowColor = "rgba(255,255,255,.85)"; g.shadowBlur = 10;
    g.font = '800 30px "Doto", monospace';
    g.fillText(`[${pad(i + 1)}]`, 64, 92);
    const right = MD.isOpenable(c) ? "PLAY ▶" : "STOP ■";
    g.fillText(right, w - 64 - g.measureText(right).width, 92);
    g.font = '600 24px "Doto", monospace';
    g.fillText(`MAISON DIEU // TAPE ${pad(i + 1)}`, 64, 130);
    let size = 170;
    g.font = `900 ${size}px "Doto", monospace`;
    const tw = g.measureText(c.title.toUpperCase()).width;
    if (tw > w - 128) { size *= (w - 128) / tw; g.font = `900 ${size}px "Doto", monospace`; }
    g.fillText(c.title.toUpperCase(), 64, h - 120);
    g.font = '800 32px "Doto", monospace';
    const st = MD.isOpenable(c) ? (c.items && c.items.length ? `${pad(c.items.length)} ${c.id === "artists" ? "ARTISTS" : "ITEMS"} · OPEN` : "READ") : "COMING SOON";
    g.fillText(st, 64, h - 66);
    const tc = "SP 0:00:" + pad(17 + i * 9);
    g.fillText(tc, w - 64 - g.measureText(tc).width, h - 66);
  });

  // Moniteurs
  const SCREEN_W = 3.6, SCREEN_H = 2.7;
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0x1c1c1e, roughness: 0.42, metalness: 0.15 });
  const plinthMat = new THREE.MeshStandardMaterial({ color: 0xf5f4f0, roughness: 0.6 });
  const glassGeo = (() => {
    const geo = new THREE.PlaneGeometry(SCREEN_W, SCREEN_H, 32, 24);
    const p = geo.attributes.position;
    for (let k = 0; k < p.count; k++) {
      const x = p.getX(k) / (SCREEN_W / 2), y = p.getY(k) / (SCREEN_H / 2);
      p.setZ(k, 0.16 * (1 - x * x * 0.7) * (1 - y * y * 0.7));
    }
    geo.computeVertexNormals();
    return geo;
  })();
  const SCREEN_FRAG = `
    uniform sampler2D uMap, uTitle;
    uniform float uKind, uTime, uAct, uHover, uSoon, uSeed, uOpen;
    varying vec2 vUv;
    ${GLSL_HASH}
    void main(){
      vec2 c = vUv - 0.5;
      float r2 = dot(c, c);
      vec2 uv = 0.5 + c * (1.0 + 0.22 * r2) * 0.96;
      float inside = step(0.0, uv.x) * step(uv.x, 1.0) * step(0.0, uv.y) * step(uv.y, 1.0);
      float t = uTime;
      float nz = hash(floor(uv * vec2(260.0, 200.0)) + floor(t * 24.0) + uSeed);
      float band = smoothstep(0.0, 0.02, 0.04 - abs(fract(uv.y - t * 0.11 + uSeed) - 0.5));
      vec2 suv = uv + vec2((hash(vec2(floor(uv.y * 90.0), floor(t * 30.0))) - 0.5) * 0.03 * band, 0.0);
      vec3 col = texture2D(uMap, suv).rgb;
      if (uKind > 0.5 && uKind < 1.5) col *= 0.85 + 0.15 * sin(t * 3.0);
      if (uKind > 1.5) col = vec3(nz) * 0.75;
      col = mix(col, vec3(nz) * 0.6, uSoon * (0.45 + 0.25 * sin(t * 1.3 + uSeed)));
      col *= 1.25;
      col = mix(col * 0.22 + vec3(nz) * 0.12, col, 0.25 + 0.75 * uAct);
      col *= 0.8 + 0.2 * sin(uv.y * 3.14159 * 480.0);
      float m = mod(gl_FragCoord.x, 3.0);
      col *= vec3(m < 1.0 ? 1.08 : 0.94, (m >= 1.0 && m < 2.0) ? 1.08 : 0.94, m >= 2.0 ? 1.08 : 0.94);
      vec4 tt = texture2D(uTitle, uv + vec2(0.003 * band, 0.0));
      col = mix(col, vec3(1.0), tt.a * (0.35 + 0.65 * uAct) * (1.0 - uOpen));
      col += 0.05 * sin((uv.y - t * 0.25) * 6.2831) * uAct;
      col *= 1.0 - r2 * 1.5;
      col *= 1.0 - 0.92 * uOpen;
      col *= (1.5 + uHover * 0.5) * inside;
      gl_FragColor = vec4(col, 1.0);
    }`;
  const screens = [];
  const pickables = [];
  cats.forEach((c, i) => {
    const g = new THREE.Group();
    const yaw = [-0.16, 0.1, -0.08, 0.14, -0.1, 0.08][i % 6];
    g.position.set(i * SP, 0, 0);
    g.rotation.y = yaw;
    sceneB.add(g);
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.62, 2.3), plinthMat);
    plinth.position.y = 0.31; plinth.castShadow = true; plinth.receiveShadow = true;
    const body = new THREE.Mesh(new RoundedBoxGeometry(4.3, 3.4, 2.1, 5, 0.22), bodyMat);
    body.position.set(0, 0.62 + 1.7, -0.05);
    body.castShadow = true; body.receiveShadow = true;
    const back = new THREE.Mesh(new RoundedBoxGeometry(3.2, 2.5, 1.4, 4, 0.3), bodyMat);
    back.position.set(0, 0.62 + 1.65, -1.4);
    back.castShadow = true;
    g.add(plinth, body, back);
    const kind = c.screen === "emblem" ? 1 : c.screen === "static" ? 2 : 0;
    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uMap: { value: kind === 1 ? emblemTex : VID }, uTitle: { value: titleTex(c, i) },
        uKind: { value: kind }, uTime: { value: 0 }, uAct: { value: 0 }, uHover: { value: 0 },
        uSoon: { value: MD.isOpenable(c) ? 0 : 1 }, uSeed: { value: i * 0.37 }, uOpen: { value: 0 },
      },
      vertexShader: VERT, fragmentShader: SCREEN_FRAG,
    });
    const glass = new THREE.Mesh(glassGeo, mat);
    glass.position.set(0, 0.62 + 1.7, 1.004);
    glass.userData.i = i;
    const gloss = new THREE.Mesh(glassGeo, new THREE.MeshPhysicalMaterial({ color: 0x000000, transparent: true, opacity: 0.12, roughness: 0.08, clearcoat: 1, envMapIntensity: 1.4, depthWrite: false }));
    gloss.position.copy(glass.position); gloss.position.z += 0.006;
    g.add(glass, gloss);
    ao(i * SP, 0.1, 5.2, 4.2, -yaw);
    screens.push({ mat, i, g });
    pickables.push(glass);
  });

  MD.loading(0.85);

  /* ==========================================================================
     PASSE FINALE : fisheye, VHS, changement de chaîne
     ========================================================================== */
  const PU = {
    tScene: { value: rt.texture }, uTime: { value: 0 }, uRes: { value: new THREE.Vector2() },
    uBarrel: { value: 0.3 }, uGlitch: { value: 0 }, uWipe: { value: 0 }, uDark: { value: 1 }, uCalm: { value: reduced ? 1 : 0 },
  };
  const post = new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2),
    new THREE.ShaderMaterial({
      uniforms: PU,
      vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }",
      fragmentShader: `
        uniform sampler2D tScene;
        uniform vec2 uRes;
        uniform float uTime, uBarrel, uGlitch, uWipe, uDark, uCalm;
        varying vec2 vUv;
        ${GLSL_HASH}
        vec2 barrel(vec2 uv, float k){
          float a = uRes.x / uRes.y;
          vec2 c = (uv - 0.5) * vec2(a, 1.0);
          float r0 = (a * a + 1.0) * 0.25;
          c *= (1.0 + k * dot(c, c)) / (1.0 + k * r0);
          return 0.5 + c / vec2(a, 1.0);
        }
        void main(){
          float t = uTime;
          float calm = 1.0 - uCalm;
          vec2 uv = barrel(vUv, uBarrel);
          float y = uv.y;
          // bande de tracking qui glisse lentement
          float trk = smoothstep(0.035, 0.0, abs(fract(y * 0.5 + t * 0.045) - 0.5)) * calm;
          float g = uGlitch * calm;
          float row = floor(y * uRes.y / 3.0);
          float jit = hash(vec2(row, floor(t * 30.0))) - 0.5;
          float bandG = step(0.6, hash(vec2(floor(y * 18.0), floor(t * 14.0)))) * g;
          uv.x += jit * (0.004 * trk + 0.05 * bandG);
          uv.x += sin(y * 220.0 + t * 40.0) * 0.0012 * trk;
          vec2 vc = vUv - 0.5;
          float ca = (0.0007 + 0.003 * dot(vc, vc) + 0.012 * g + 0.004 * trk) * calm;
          vec3 col;
          col.r = texture2D(tScene, uv + vec2(ca, 0.0)).r;
          col.g = texture2D(tScene, uv).g;
          col.b = texture2D(tScene, uv - vec2(ca, 0.0)).b;
          vec2 px = vec2(1.5 / uRes.x, 0.0);
          col = col * 0.7 + 0.15 * (texture2D(tScene, uv + px).rgb + texture2D(tScene, uv - px).rgb);
          gl_FragColor = vec4(col, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
          vec3 o = gl_FragColor.rgb;
          vec2 fc = gl_FragCoord.xy;
          o = mix(o, vec3(hash(vUv * uRes + t)), trk * 0.22);
          o += (hash(vUv * uRes + fract(t * 7.0) * 100.0) - 0.5) * mix(0.05, 0.07, uDark);
          float dash = step(0.9993 - 0.004 * g, hash(vec2(floor(fc.y / 2.0) * 0.13 + floor(fc.x / 36.0), floor(t * 10.0))));
          o = mix(o, uDark > 0.5 ? vec3(0.95) : vec3(0.35), dash * mix(0.5, 0.8, uDark) * calm);
          o *= 1.0 - mix(0.025, 0.07, uDark) + mix(0.025, 0.07, uDark) * sin(fc.y * 3.14159 * 0.5);
          o *= 1.0 - dot(vc, vc) * mix(0.35, 0.55, uDark);
          float w = uWipe;
          float band = 1.0 - smoothstep(w * 0.5, w * 0.5 + 0.015, abs(vUv.y - 0.5));
          vec3 wcol = vec3(0.96) + (hash(vec2(floor(fc.y / 2.0), floor(t * 40.0))) - 0.5) * 0.25;
          o = mix(o, wcol, band * step(0.001, w));
          gl_FragColor = vec4(o, 1.0);
        }`,
      depthTest: false, depthWrite: false,
    }),
  );
  post.frustumCulled = false;
  const postScene = new THREE.Scene();
  postScene.add(post);
  const postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  /* ---------- Taille ---------- */
  const resize = () => {
    renderer.setSize(innerWidth, innerHeight, false);
    sizeRT();
    cam.aspect = innerWidth / innerHeight;
    cam.updateProjectionMatrix();
    PU.uRes.value.set(innerWidth * DPR, innerHeight * DPR);
  };
  addEventListener("resize", resize);
  resize();

  /* ---------- Souris : survol et clic des écrans ---------- */
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  let hover = -1, hasPointer = false, px = 0, py = 0;
  const barrelJS = (u, v, k) => {             // même déformation que la passe finale
    const a = innerWidth / innerHeight;
    const cx = (u - 0.5) * a, cy = v - 0.5;
    const f = (1 + k * (cx * cx + cy * cy)) / (1 + k * (a * a + 1) * 0.25);
    return [0.5 + (cx * f) / a, 0.5 + cy * f];
  };
  const pick = () => {
    if (!hasPointer || S.p < 1.6 || S.open >= 0) return -1;
    const [u, v] = barrelJS(px / innerWidth, 1 - py / innerHeight, PU.uBarrel.value);
    ndc.set(u * 2 - 1, v * 2 - 1);
    ray.setFromCamera(ndc, cam);
    const hit = ray.intersectObjects(pickables, false)[0];
    return hit ? hit.object.userData.i : -1;
  };
  addEventListener("pointermove", (e) => { hasPointer = e.pointerType === "mouse"; px = e.clientX; py = e.clientY; }, { passive: true });
  canvas.addEventListener("click", (e) => {
    px = e.clientX; py = e.clientY; hasPointer = true;
    if (S.open >= 0) { MD.close(); return; }
    const i = pick();
    if (i < 0) return;
    if (i === S.active) MD.activate(i); else MD.goTo(W0 + i);
  });

  /* ---------- La vitre à l'écran : on y cale le contenu HTML de la télé ---------- */
  const GLASS_Y = 0.62 + 1.7, GLASS_Z = 1.004;
  const tmpV = new THREE.Vector3();
  const unbarrel = (su, sv, k) => {           // inverse de barrel() (quelques itérations)
    let u = su, v = sv;
    for (let it = 0; it < 6; it++) { const [bu, bv] = barrelJS(u, v, k); u += su - bu; v += sv - bv; }
    return [u, v];
  };
  let placed = false;
  const placeTV = () => {
    const i = S.open >= 0 ? S.open : lastOpen;
    if (S.open >= 0) lastOpen = S.open;
    if (i < 0 || openK < 0.02) { if (placed) { MD.placeScreen(null); placed = false; } return; }
    const g = screens[i].g;
    cam.updateMatrixWorld();
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const [cx, cy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      g.localToWorld(tmpV.set(cx * SCREEN_W / 2, GLASS_Y + cy * SCREEN_H / 2, GLASS_Z + 0.02)).project(cam);
      const [u, v] = unbarrel((tmpV.x + 1) / 2, (tmpV.y + 1) / 2, PU.uBarrel.value);
      const X = u * innerWidth, Y = (1 - v) * innerHeight;
      x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
    }
    const iw = (x1 - x0) * 0.012, ih = (y1 - y0) * 0.018;   // bord intérieur du tube
    // On garde le contenu dans la fenêtre (sur mobile, la vitre déborde).
    const L = Math.max(x0 + iw, 10), R = Math.min(x1 - iw, innerWidth - 10);
    const T = Math.max(y0 + ih, 64), B = Math.min(y1 - ih, innerHeight - (innerWidth < 760 ? 84 : 10));
    MD.placeScreen({ x: Math.round(L), y: Math.round(T), w: Math.round(R - L), h: Math.round(B - T) });
    placed = true;
  };
  let lastOpen = -1;

  /* ---------- Caméra ---------- */
  const look = new THREE.Vector3();
  const camPos = new THREE.Vector3(), camLook = new THREE.Vector3();
  let openK = 0, sway = 0;
  const fitA = () => {                        // recul pour que l'emblème tienne à l'écran
    const tv = Math.tan(THREE.MathUtils.degToRad(cam.fov) / 2);
    return Math.max((WALL_H * 0.92) / (2 * tv), (WALL_W * 0.62) / (2 * tv * cam.aspect));
  };

  /* ---------- Boucle ---------- */
  const clock = new THREE.Clock();
  let t = 0, first = true;
  const frame = () => {
    const dt = Math.min(clock.getDelta(), 0.1);
    t += dt;
    const p = S.p;
    const mx = reduced ? 0 : S.mx, my = reduced ? 0 : S.my;
    const k6 = first ? 1 : 1 - Math.exp(-dt * 6);

    // Changement de chaîne entre 1,22 et 1,8
    const wipe = p < 1.5 ? smooth(1.22, 1.5, p) : 1 - smooth(1.5, 1.8, p);
    PU.uWipe.value = reduced ? 0 : wipe * 1.02;
    PU.uGlitch.value = Math.max(S.glitch, wipe * 0.9);
    PU.uTime.value = t;

    if (p < 1.5) {
      cam.fov = cam.aspect < 1 ? 58 : 50;
      cam.updateProjectionMatrix();
      const push = smooth(1.0, 1.5, p);
      const d = fitA() * (1.05 - 0.07 * smooth(0, 1, p));
      camPos.set(mx * 0.5 * (1 - push), WALL_Y - 0.2 - my * 0.25, d - (d - 0.6) * push * push);
      camLook.set(mx * 0.15, WALL_Y - 0.1, 0);
      cam.position.lerp(camPos, k6);
      look.lerp(camLook, k6);
      cam.lookAt(look);
      cam.rotation.z = Math.sin(t * 0.3) * 0.004;
      wallUniforms.uShow.value = smooth(0.04, 0.55, p);
      wallUniforms.uReveal.value = smooth(0.1, 0.98, p) * 1.04;
      wallUniforms.uPush.value = push;
      wallUniforms.uTime.value = t;
      PU.uBarrel.value = 0.32 + push * 0.5;
      PU.uDark.value = 1;
      renderer.setRenderTarget(rt);
      renderer.render(sceneA, cam);
    } else {
      cam.fov = cam.aspect < 1 ? 62 : 45;
      cam.updateProjectionMatrix();
      const s = p - W0;                                     // -0.5 … n
      const enter = smooth(1.5, 2.0, p);
      const x = s * SP;
      openK += ((S.open >= 0 ? 1 : 0) - openK) * (1 - Math.exp(-dt * 3.5));
      const portrait = cam.aspect < 1;
      const dist = portrait ? 13 : 9.4;
      const n1 = n - 1;
      const end = smooth(n1 + 0.2, n, s);                    // fin : vue d'ensemble
      const xo = x + (n1 * SP * 0.5 - x) * end;
      sway += ((S.target - S.p) - sway) * (1 - Math.exp(-dt * 3));
      camPos.set(
        xo + mx * 0.55,
        2.45 + (1 - enter) * 2.6 - my * 0.3 + end * 3.4,
        dist + (1 - enter) * 5 + end * (portrait ? 16 : 9),
      );
      camLook.set(xo, 2.3 - end * 0.5, 0);
      let kk = p < 1.55 ? 1 : 1 - Math.exp(-dt * 7);
      if (S.open >= 0 && screens[S.open]) {
        // Dans la télé : la caméra se met face à la vitre, qui remplit l'écran.
        const g = screens[S.open].g;
        const tn = Math.tan(THREE.MathUtils.degToRad(cam.fov) / 2);
        const d = portrait ? (SCREEN_H / 0.42) / (2 * tn) : Math.max((SCREEN_H / 0.8) / (2 * tn), (SCREEN_W / 0.94) / (2 * tn * cam.aspect));
        camPos.copy(g.localToWorld(tmpV.set(0, GLASS_Y, GLASS_Z + 0.16 + d)));
        camLook.copy(g.localToWorld(tmpV.set(0, GLASS_Y, GLASS_Z)));
        kk = 1 - Math.exp(-dt * 4.5);
      }
      cam.position.lerp(camPos, kk);
      look.lerp(camLook, kk);
      cam.lookAt(look);
      cam.rotation.z += clamp(sway, -1, 1) * -0.05 * (1 - openK);
      sun.position.set(xo - 6, 14, 10);
      sun.target.position.set(xo, 0, 0);
      const h = pick();
      if (h !== hover) { hover = h; canvas.style.cursor = h >= 0 ? "pointer" : ""; }
      screens.forEach((sc) => {
        const u = sc.mat.uniforms;
        const a = clamp(1 - Math.abs(s - sc.i), 0, 1);
        u.uAct.value = a * a * (3 - 2 * a);
        u.uHover.value += ((hover === sc.i ? 1 : 0) - u.uHover.value) * 0.15;
        u.uOpen.value += ((S.open === sc.i ? 1 : 0) - u.uOpen.value) * (1 - Math.exp(-dt * 3));
        u.uTime.value = t;
      });
      PU.uBarrel.value = (0.17 + (1 - enter) * 0.25) * (1 - openK) + 0.1 * openK;
      PU.uDark.value = 0;
      renderer.setRenderTarget(rt);
      renderer.render(sceneB, cam);
      placeTV();
    }
    renderer.setRenderTarget(null);
    renderer.render(postScene, postCam);
    first = false;
  };

  // Compile les deux mondes avant de lever le rideau
  try {
    renderer.compile(sceneA, cam);
    renderer.compile(sceneB, cam);
    frame();
  } catch (e) {
    return MD.fallback("rendu : " + e.message);
  }
  if (video) {
    await Promise.race([
      new Promise((r) => { if (video.readyState >= 2) r(); else video.addEventListener("loadeddata", r, { once: true }); }),
      new Promise((r) => setTimeout(r, 4000)),
    ]);
  }
  renderer.setAnimationLoop(frame);
  MD.ready();
  window.MD_SCENE = { renderer, cam }; // débogage
})();
