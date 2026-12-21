/* ===== Configuración: completá estos datos y listo =====
   whatsapp: número con código de país y sin signos, ej. "5429XXXXXXXX"
   instagram: usuario sin @, ej. "levelsbarber"
   Si los dejás vacíos, los botones no se muestran. */
const CONFIG = {
  whatsapp: "+54 9 2984 63-1331", instagram: "levels.barber",
  /* Reseñas de Google: la sección aparece sola cuando hay puntaje y cantidad.
     Cargá solo datos reales (mirá la ficha de Google Maps).
     puntaje: 1 a 5 (ej. 4.9) · cantidad: total de reseñas · enlace: link https de la ficha
     items (opcional, máx. 3): { texto: "...", autor: "Nombre" } con permiso de quien reseñó */
  resenas: {
    puntaje: 4.9, cantidad: 27, /* datos de la ficha de Google Maps (dic. 2026): actualizar si cambian */
    enlace: "https://maps.app.goo.gl/ZqM1zsfhiUZ7ySyv8",
    items: [
      { texto: "Excelente servicios y muy buena onda los chicos que trabajan ahi, te resiven con la mejor de las ondas", autor: "Benjamin A." },
      { texto: "Gonzalo, excelente barbero. Un lugar muy cómodo y muy buena la atención. Super recomendado!", autor: "Brisa C." },
      { texto: "Muy buen servicio, excelente atención por parte del barber Gonzalo. Se los súper recomiendo.", autor: "Guadalupe C." }
    ]
  }
};

(function () {
  const header = document.getElementById("header");
  const toggle = document.getElementById("menuToggle");
  const menu = document.getElementById("menu");
  const floating = document.getElementById("floatingBtn");
  const hero = document.getElementById("top");
  const finalCta = document.getElementById("finalcta");

  /* Header con fondo al hacer scroll */
  const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 50);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* Menú móvil */
  function setMenu(open) {
    menu.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
    toggle.textContent = open ? "✕" : "☰";
    document.body.classList.toggle("no-scroll", open);
  }
  toggle.addEventListener("click", () => setMenu(!menu.classList.contains("open")));
  menu.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && menu.classList.contains("open")) { setMenu(false); toggle.focus(); }
  });
  window.matchMedia("(min-width:1024px)").addEventListener("change", (e) => { if (e.matches) setMenu(false); });

  /* Botón flotante: aparece al salir del hero y se oculta en el cierre */
  if (floating && hero && finalCta && "IntersectionObserver" in window) {
    let heroVisible = true, finalVisible = false;
    const update = () => floating.classList.toggle("show", !heroVisible && !finalVisible);
    new IntersectionObserver((en) => { heroVisible = en[0].isIntersecting; update(); }).observe(hero);
    new IntersectionObserver((en) => { finalVisible = en[0].isIntersecting; update(); }).observe(finalCta);
  }

  /* Estado "Abierto ahora" (hora de Argentina). Lunes a sábado, 10 a 21 hs */
  const OPEN_H = 10, CLOSE_H = 21;
  const DAYS = ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"];
  function estado(date) {
    const p = new Intl.DateTimeFormat("en-US", {
      timeZone: "America/Argentina/Buenos_Aires", weekday: "short", hour: "numeric", minute: "numeric", hour12: false
    }).formatToParts(date);
    const get = (t) => p.find((x) => x.type === t).value;
    const dow = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(get("weekday"));
    const mins = (parseInt(get("hour"), 10) % 24) * 60 + parseInt(get("minute"), 10);
    const abreHoy = dow !== 0;
    if (abreHoy && mins >= OPEN_H * 60 && mins < CLOSE_H * 60) {
      return { abierto: true, texto: "Abierto ahora · hasta las " + CLOSE_H + " hs" };
    }
    if (abreHoy && mins < OPEN_H * 60) return { abierto: false, texto: "Cerrado · abre hoy a las " + OPEN_H + " hs" };
    const manana = (dow + 1) % 7;
    if (manana === 0) return { abierto: false, texto: "Cerrado · abre el lunes a las " + OPEN_H + " hs" };
    return { abierto: false, texto: "Cerrado · abre mañana a las " + OPEN_H + " hs" };
  }
  const st = document.getElementById("openStatus");
  if (st) {
    const e = estado(new Date());
    st.textContent = e.texto;
    st.classList.toggle("open", e.abierto);
  }

  /* WhatsApp e Instagram (solo si están configurados) */
  const wa = document.getElementById("waBtn");
  const waNum = String(CONFIG.whatsapp || "").replace(/\D/g, "");
  if (wa && /^\d{8,15}$/.test(waNum)) {
    wa.href = "https://wa.me/" + waNum + "?text=" + encodeURIComponent("Hola, quería consultar por un turno en Level's Barber.");
    wa.hidden = false;
  }
  const ig = document.getElementById("igLink");
  if (ig && /^[\w.]{1,30}$/.test(CONFIG.instagram)) {
    ig.href = "https://instagram.com/" + CONFIG.instagram;
    ig.hidden = false;
  }

  /* Reseñas de Google (solo si hay puntaje y cantidad reales en CONFIG.resenas) */
  const rv = CONFIG.resenas || {};
  const rvSec = document.getElementById("resenas");
  const nota = Number(rv.puntaje), total = Number(rv.cantidad);
  if (rvSec && nota >= 1 && nota <= 5 && total >= 1) {
    const notaTxt = nota.toFixed(1).replace(".", ",");
    document.getElementById("rvScore").textContent = notaTxt;
    const stars = document.getElementById("rvStars");
    stars.style.setProperty("--rv", Math.round((nota / 5) * 1000) / 10 + "%");
    stars.setAttribute("aria-label", "Puntaje " + notaTxt + " de 5");
    document.getElementById("rvCount").textContent = total + (total === 1 ? " reseña" : " reseñas") + " en Google";
    const list = document.getElementById("rvList");
    (Array.isArray(rv.items) ? rv.items : []).slice(0, 3).forEach((it) => {
      if (!it || !it.texto) return;
      const fig = document.createElement("figure");
      fig.className = "rv-card";
      const q = document.createElement("blockquote");
      q.textContent = "“" + it.texto + "”";
      fig.appendChild(q);
      if (it.autor) {
        const cap = document.createElement("figcaption");
        cap.textContent = "— " + it.autor;
        fig.appendChild(cap);
      }
      list.appendChild(fig);
    });
    const rvLink = document.getElementById("rvLink");
    if (rvLink && /^https:\/\//.test(rv.enlace || "")) { rvLink.href = rv.enlace; rvLink.hidden = false; }
    rvSec.hidden = false;
    const navRv = document.getElementById("navResenas");
    if (navRv) navRv.hidden = false;
  }

  window.__estado = estado; /* solo para pruebas */
})();

/* ===== Recorrido a pantalla completa =====
   El video del local (editado con ffmpeg) está cortado en frames webp, 15 por segundo:
     assets/recorrido/m/001.webp …  vertical, para celu (720x1280)
     assets/recorrido/d/001.webp …  horizontal, para compu (1080x675)
   Cada capítulo (.ch) tiene data-start / data-end en segundos del video. Mientras
   scrolleás ese capítulo, el video avanza de start a end. Se dibuja en un canvas fijo
   que tapa toda la pantalla, con un suavizado para que el movimiento fluya. */
(function () {
  const FPS = 15, TOTAL = 329;
  const canvas = document.getElementById("stage");
  const chapters = Array.from(document.querySelectorAll(".ch"));
  if (!canvas || !chapters.length) return;
  const ctx = canvas.getContext("2d");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const loader = document.getElementById("loader");
  const loaderBar = document.getElementById("loaderBar");
  const rail = document.getElementById("rail");
  const fill = document.getElementById("railFill");
  const hint = document.getElementById("scrollHint");
  const finalCta = document.getElementById("finalcta");

  let set = "", frames = [], shown = -1, smooth = 0, target = 0, zoom = 1, raf = 0, firstReady = false;
  const pickSet = () => (window.innerWidth / window.innerHeight >= 1 ? "d" : "m");
  const src = (s, i) => "./assets/recorrido/" + s + "/" + String(i + 1).padStart(3, "0") + ".webp";
  const ok = (i) => frames[i] && frames[i].complete && frames[i].naturalWidth;

  /* ---- carga progresiva: primero 1 de cada 8 frames de todo el video, después el resto ---- */
  function startSet(s) {
    if (s === set) return;
    set = s; frames = new Array(TOTAL); shown = -1;
    let done = 0;
    const load = (i) => {
      if (frames[i]) return;
      const img = new Image();
      img.decoding = "async";
      img.onload = () => {
        done++;
        if (loaderBar) loaderBar.style.setProperty("--p", Math.min(1, done / 60).toFixed(2));
        if (!firstReady && ok(0)) { firstReady = true; hideLoader(); }
        if (Math.abs(i - smooth) < 10 || shown < 0) { shown = -2; paint(); }
      };
      img.src = src(s, i);
      frames[i] = img;
    };
    load(0);
    for (let i = 8; i < TOTAL; i += 8) load(i);
    let next = 1;
    const mySet = s;
    (function rest() {
      if (set !== mySet) return;
      for (let n = 0; n < 12 && next < TOTAL; next++, n++) load(next);
      if (next < TOTAL) setTimeout(rest, 40);
    })();
  }
  function hideLoader() { if (loader) setTimeout(() => loader.classList.add("done"), 250); }
  setTimeout(hideLoader, 4000); /* por si la conexión es muy lenta */

  /* ---- canvas del tamaño de la pantalla ---- */
  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    canvas.width = Math.round(window.innerWidth * dpr);
    canvas.height = Math.round(window.innerHeight * dpr);
    startSet(pickSet());
    shown = -2; paint(); measure();
  }

  /* dibuja el frame "tapando" toda la pantalla (como background-size: cover) */
  function paint() {
    const want = Math.max(0, Math.min(TOTAL - 1, Math.round(smooth)));
    let k = -1;
    for (let d = 0; d < TOTAL && k < 0; d++) {
      if (ok(want - d)) k = want - d; else if (ok(want + d)) k = want + d;
    }
    if (k < 0) return;
    if (k === shown && !paint.force) return;
    paint.force = false;
    shown = k;
    const img = frames[k], cw = canvas.width, ch = canvas.height;
    const s = Math.max(cw / img.naturalWidth, ch / img.naturalHeight) * zoom;
    const w = img.naturalWidth * s, h = img.naturalHeight * s;
    ctx.drawImage(img, (cw - w) / 2, (ch - h) / 2, w, h);
  }

  /* ---- riel de paradas, armado desde los capítulos ---- */
  const dots = chapters.map((c, i) => {
    const a = document.createElement("a");
    a.href = "#" + c.id;
    a.innerHTML = "<span></span>";
    a.querySelector("span").textContent = c.dataset.name || "";
    a.setAttribute("aria-label", (i + 1) + ". " + (c.dataset.name || ""));
    rail.appendChild(a);
    return a;
  });

  let current = -1;
  function measure() {
    const y = window.scrollY, vh = window.innerHeight;
    const vis = chapters.filter((c) => !c.hidden);
    const tops = vis.map((c) => c.getBoundingClientRect().top + y);
    const last = vis[vis.length - 1];
    const end = last.getBoundingClientRect().bottom + y - vh;
    let f = 0, idx = 0, p = 0;
    for (let i = 0; i < vis.length; i++) {
      const a = i === 0 ? 0 : tops[i] - vh * 0.6;
      const b = i + 1 < vis.length ? tops[i + 1] - vh * 0.6 : end;
      if (y < b || i === vis.length - 1) {
        p = Math.min(1, Math.max(0, (y - a) / Math.max(1, b - a)));
        const s0 = +vis[i].dataset.start, s1 = +vis[i].dataset.end;
        f = (s0 + (s1 - s0) * p) * FPS;
        idx = chapters.indexOf(vis[i]);
        break;
      }
    }
    target = Math.min(TOTAL - 1, f);
    zoom = reduce ? 1 : 1 + 0.045 * Math.sin(p * Math.PI); /* leve acercamiento dentro de cada parada */
    const prog = Math.min(1, Math.max(0, y / Math.max(1, end)));
    if (fill) fill.style.transform = "scaleY(" + prog.toFixed(3) + ")";
    if (hint) hint.style.opacity = String(Math.max(0, 1 - y / (vh * 0.35)));
    const pastEnd = y > end + vh * 0.25;
    rail.classList.toggle("hide", pastEnd);
    document.body.classList.toggle("is-end", pastEnd);
    if (idx !== current) {
      current = idx;
      dots.forEach((d, i) => d.setAttribute("aria-current", String(i === idx)));
    }
    paint.force = true;
    if (!raf) raf = requestAnimationFrame(tick);
  }
  function tick() {
    raf = 0;
    smooth += (target - smooth) * (reduce ? 1 : 0.16);
    if (Math.abs(target - smooth) < 0.04) smooth = target;
    paint();
    if (smooth !== target) raf = requestAnimationFrame(tick);
  }

  /* ---- bloques que entran con desenfoque ---- */
  const reveals = document.querySelectorAll("[data-reveal]");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((en) => en.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
    }), { rootMargin: "0px 0px -8% 0px" });
    reveals.forEach((el, i) => { el.style.setProperty("--d", (i % 5) * 0.07 + "s"); io.observe(el); });
  } else reveals.forEach((el) => el.classList.add("is-in"));

  /* ---- texto que se enciende palabra por palabra ---- */
  const wordBlocks = Array.from(document.querySelectorAll("[data-words]")).map((el) => {
    const words = el.textContent.trim().split(/\s+/);
    el.textContent = "";
    const spans = words.map((w) => { const s = document.createElement("span"); s.textContent = w + " "; el.appendChild(s); return s; });
    return { el, spans };
  });
  function lightWords() {
    const vh = window.innerHeight;
    wordBlocks.forEach(({ el, spans }) => {
      const r = el.getBoundingClientRect();
      const p = reduce ? 1 : Math.min(1, Math.max(0, (vh * 0.88 - r.top) / (vh * 0.5)));
      const n = Math.round(p * spans.length);
      spans.forEach((s, i) => s.classList.toggle("lit", i < n));
    });
  }

  window.addEventListener("scroll", () => { measure(); lightWords(); }, { passive: true });
  window.addEventListener("resize", resize);
  resize();
  lightWords();
  window.addEventListener("load", measure);
})();

/* ===== Galería con zoom ===== */
(() => {
  const items = [...document.querySelectorAll(".g-item")];
  const box = document.getElementById("lightbox");
  if (!items.length || !box) return;
  const img = document.getElementById("lbImg"), fig = box.querySelector(".lb-fig"), count = document.getElementById("lbCount");
  let i = 0, zoom = false, last = null, sx = 0, sy = 0;

  const show = (n) => {
    i = (n + items.length) % items.length;
    setZoom(false);
    img.src = items[i].dataset.full;
    img.alt = items[i].querySelector("img").alt;
    count.textContent = `${i + 1} / ${items.length}`;
  };
  const setZoom = (on, x = 50, y = 50) => {
    zoom = on;
    fig.classList.toggle("zoomed", on);
    img.style.transformOrigin = `${x}% ${y}%`;
    img.style.transform = on ? "scale(2.2)" : "";
  };
  const open = (n) => {
    last = document.activeElement;
    box.hidden = false; document.body.classList.add("lb-lock");
    show(n);
    requestAnimationFrame(() => box.classList.add("open"));
    box.querySelector(".lb-close").focus();
  };
  const close = () => {
    box.classList.remove("open"); document.body.classList.remove("lb-lock");
    setTimeout(() => { box.hidden = true; img.removeAttribute("src"); }, 250);
    if (last) last.focus();
  };

  items.forEach((b, n) => b.addEventListener("click", () => open(n)));
  box.querySelector(".lb-close").addEventListener("click", close);
  box.querySelector(".lb-prev").addEventListener("click", () => show(i - 1));
  box.querySelector(".lb-next").addEventListener("click", () => show(i + 1));
  box.addEventListener("click", (e) => { if (e.target === box) close(); });

  img.addEventListener("click", (e) => {
    const r = img.getBoundingClientRect();
    setZoom(!zoom, ((e.clientX - r.left) / r.width) * 100, ((e.clientY - r.top) / r.height) * 100);
  });
  img.addEventListener("pointermove", (e) => {
    if (!zoom || e.pointerType !== "mouse") return;
    const r = fig.getBoundingClientRect();
    img.style.transformOrigin = `${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`;
  });

  /* táctil: con zoom, arrastrar mueve la foto; sin zoom, deslizar cambia de foto */
  fig.addEventListener("touchstart", (e) => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  fig.addEventListener("touchmove", (e) => {
    if (!zoom) return;
    const r = fig.getBoundingClientRect(), t = e.touches[0];
    img.style.transformOrigin = `${Math.min(100, Math.max(0, ((t.clientX - r.left) / r.width) * 100))}% ${Math.min(100, Math.max(0, ((t.clientY - r.top) / r.height) * 100))}%`;
  }, { passive: true });
  fig.addEventListener("touchend", (e) => {
    if (zoom) return;
    const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) show(i + (dx < 0 ? 1 : -1));
  });

  document.addEventListener("keydown", (e) => {
    if (box.hidden) return;
    if (e.key === "Escape") close();
    else if (e.key === "ArrowRight") show(i + 1);
    else if (e.key === "ArrowLeft") show(i - 1);
  });
})();
