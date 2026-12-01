/* Glow Up Studio · demo IGNIS · v2
   Contenido: data.json (precio null = "Consulta precio"; horario null = PENDIENTE).
   Movimiento: GSAP + ScrollTrigger + SplitText + Lenis (solo escritorio). Con
   prefers-reduced-motion o sin GSAP, todo se ve estático y completo. */
(() => {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePtr = matchMedia('(hover: hover) and (pointer: fine)');
  const pad2 = n => String(n).padStart(2, '0');

  let D = null;
  const M = { fb: false, ga: false };
  const state = { cat: null, serv: null, dia: null, franja: null, nombre: '', uees: false };

  // Respaldo: si algo falla, el hero se muestra igual.
  setTimeout(() => { if (!root.classList.contains('motion')) root.classList.add('no-curtain'); root.classList.remove('js-pending'); }, 2600);

  /* ---------- utilidades ---------- */
  const waLink = text => `https://wa.me/${D.whatsapp}?text=${encodeURIComponent(text)}`;
  const catById = id => D.categorias.find(c => c.id === id);
  const fmtDia = d => d.toLocaleDateString('es-EC', { weekday: 'long', day: 'numeric', month: 'long' });
  const precioTxt = s => s.precio == null ? D.precio_notas.sin_precio : `$${s.precio} · ${D.precio_notas[s.precio_tipo] || ''}`;

  function go(id) {
    const el = document.getElementById(id);
    if (!el) return;
    if (window.__lenis) window.__lenis.scrollTo(id === 'inicio' ? 0 : el, { offset: -8, duration: 1.3 });
    else el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
  }
  function scrollToEl(el, block = 'center') {
    if (window.__lenis) {
      const off = block === 'center' ? -(innerHeight / 2 - el.offsetHeight / 2) : -90;
      window.__lenis.scrollTo(el, { offset: off, duration: 1.1 });
    } else el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block });
  }

  /* ---------- medición (solo con IDs) ---------- */
  function initMedicion() {
    const m = D.medicion || {};
    const pid = String(m.meta_pixel_id || '').trim();
    const gid = String(m.ga4_id || '').trim();
    if (/^\d+$/.test(pid)) {
      !function (f, b, e, v, n, t, s) {
        if (f.fbq) return;
        n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
        if (!f._fbq) f._fbq = n;
        n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = [];
        t = b.createElement(e); t.async = !0; t.src = v;
        s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
      }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
      window.fbq('init', pid); window.fbq('track', 'PageView'); M.fb = true;
    }
    if (/^G-[A-Z0-9]+$/i.test(gid)) {
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { window.dataLayer.push(arguments); };
      window.gtag('js', new Date()); window.gtag('config', gid);
      const s = document.createElement('script');
      s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(gid);
      document.head.appendChild(s); M.ga = true;
    }
  }
  function track(name, params = {}) {
    try {
      if (M.fb && window.fbq) window.fbq('track', name === 'form_submit' ? 'Lead' : 'Contact', params);
      if (M.ga && window.gtag) window.gtag('event', name, params);
    } catch (e) { /* sin medición */ }
  }

  /* ---------- base ---------- */
  function renderBase() {
    const c = D.marca.colores, st = root.style;
    st.setProperty('--hueso', c.hueso); st.setProperty('--tinta', c.tinta); st.setProperty('--rosa', c.rosa);
    st.setProperty('--vino', c.vino); st.setProperty('--dorado', c.dorado);

    if (!D.demo.banner) $('[data-demo-bar]').remove();
    else $('[data-demo-text]').textContent = D.demo.texto;
    $('[data-demo-text-foot]').textContent = D.demo.texto;
    $('[data-colores-nota]').textContent = D.marca.nota_colores;
    $('[data-fotos-nota]').textContent = D.fotos_nota;

    $$('[data-wa]').forEach(a => { a.href = waLink(D.mensajes.general); });
    $$('[data-wa-visible]').forEach(a => { a.textContent = D.whatsapp_visible; });

    const ig = $('[data-ig]'); ig.href = `https://www.instagram.com/${encodeURIComponent(D.instagram)}/`; ig.textContent = 'Instagram @' + D.instagram;
    const tt = $('[data-tt]'); tt.href = `https://www.tiktok.com/@${encodeURIComponent(D.tiktok)}`; tt.textContent = 'TikTok @' + D.tiktok;

    const u = D.ubicacion;
    $('[data-ub-lugar]').innerHTML = `${esc(u.lugar)},<br><i>${esc(u.ciudad)}</i>`;
    $('[data-maps]').href = u.maps_url;
    $('[data-ub-horario]').textContent = D.horario || 'PENDIENTE';
    $('[data-horario-nota]').textContent = D.horario ? `Horario: ${D.horario}` : D.horario_nota;
    $('[data-precio-nota]').textContent = 'Los precios visibles son los publicados en la promo para estudiantes UEES; los regulares se confirman con el estudio. Donde no hay precio verificado dice "Consulta precio".';

    const h = D.hero; const hi = $('[data-hero-img]'); hi.src = h.imagen; hi.alt = h.alt; if (h.lead) $('[data-hero-lead]').textContent = h.lead;

    // marquee: dos copias para el bucle
    const items = D.marquee.map(t => `<span class="marq__item">${esc(t)}<b>✱</b></span>`).join('');
    $('[data-marq-track]').innerHTML = items + items;

    // intro en palabras
    $('[data-intro]').innerHTML = D.intro.split(' ').map(w => `<span class="w">${esc(w)}</span>`).join(' ');

    const m = D.makeup_tienda;
    $('[data-mk-link]').href = m.url;
    $('[data-mk-sub]').textContent = m.texto + ' Ver catálogo.';

    document.addEventListener('click', e => {
      const a = e.target.closest('[data-go]');
      if (a) { e.preventDefault(); go(a.dataset.go === 'inicio' ? 'inicio' : a.dataset.go); }
      const w = e.target.closest('a[data-wa]');
      if (w) track('whatsapp_click', { origen: w.dataset.wa });
    });
  }

  /* ---------- servicios: índice ---------- */
  function renderIndex() {
    const ol = $('[data-index]');
    ol.innerHTML = D.categorias.map((c, ci) => `
      <li class="irow" data-row="${c.id}" data-img="${esc(c.imagen || '')}">
        <button class="irow__btn" type="button" aria-expanded="false" aria-controls="p-${c.id}" data-cursor="Abrir">
          <span class="irow__n">${pad2(ci + 1)}</span>
          <span class="irow__name">${esc(c.nombre)}<small>${esc(c.etiqueta_ig)} · ${c.servicios.length} ${c.servicios.length === 1 ? 'servicio' : 'servicios'}</small></span>
          <span class="irow__plus" aria-hidden="true"></span>
        </button>
        <div class="irow__panel" id="p-${c.id}" role="region" aria-label="${esc(c.nombre)}">
          <div class="irow__inner">
            <div class="irow__body">
              ${c.imagen ? `<div class="irow__img"><img src="${esc(c.imagen)}" alt="Foto referencial: ${esc(c.nombre)}" loading="lazy"><span class="ref">Foto referencial</span></div>` : `<div class="irow__img irow__img--type" aria-hidden="true"><span>${esc(c.etiqueta_ig)}</span></div>`}
              <p class="irow__desc">${esc(c.descripcion)}</p>
              <ul class="svc">
                ${c.servicios.map((s, i) => `
                  <li><button type="button" data-pick="${c.id}|${i}">
                    <span>${esc(s.nombre)}</span><span class="dots" aria-hidden="true"></span>
                    <span class="pr">${s.precio == null ? esc(D.precio_notas.sin_precio) : `<b>$${s.precio}</b><small>${esc(D.precio_notas[s.precio_tipo] || '')}</small>`}</span>
                    <span class="go" aria-hidden="true">Agendar →</span>
                  </button></li>`).join('')}
              </ul>
            </div>
          </div>
        </div>
      </li>`).join('');

    ol.addEventListener('click', e => {
      const pick = e.target.closest('[data-pick]');
      if (pick) {
        const [cat, idx] = pick.dataset.pick.split('|');
        pickFromOutside(cat, catById(cat).servicios[+idx].nombre);
        return;
      }
      const btn = e.target.closest('.irow__btn');
      if (!btn) return;
      const row = btn.parentElement;
      const open = !row.classList.contains('is-open');
      $$('.irow', ol).forEach(r => { r.classList.remove('is-open'); $('.irow__btn', r).setAttribute('aria-expanded', 'false'); });
      if (open) { row.classList.add('is-open'); btn.setAttribute('aria-expanded', 'true'); }
      setTimeout(() => window.ScrollTrigger && window.ScrollTrigger.refresh(), 750);
    });

    // imagen que sigue al cursor (escritorio)
    const hv = $('[data-hover-img]');
    if (finePtr.matches && !reduced) {
      const img = $('img', hv);
      let x = 0, y = 0, cx = 0, cy = 0, raf = 0;
      const loop = () => { cx += (x - cx) * .14; cy += (y - cy) * .14; hv.style.transform = `translate(${cx + 70}px, ${cy - 190}px) ${hv.classList.contains('on') ? 'scale(1)' : 'scale(.85)'}`; raf = requestAnimationFrame(loop); };
      $$('.irow__btn', ol).forEach(b => {
        b.addEventListener('mouseenter', () => {
          const row = b.parentElement;
          if (row.classList.contains('is-open') || !row.dataset.img || row.dataset.img === 'null') return;
          img.src = row.dataset.img; hv.classList.add('on');
          if (!raf) raf = requestAnimationFrame(loop);
        });
        b.addEventListener('mouseleave', () => hv.classList.remove('on'));
        b.addEventListener('click', () => hv.classList.remove('on'));
      });
      addEventListener('mousemove', e => { x = e.clientX; y = e.clientY; }, { passive: true });
    }
  }

  /* ---------- agenda ---------- */
  let dias = [];
  function renderAgenda() {
    $('[data-cat-opts]').innerHTML = D.categorias.map(c =>
      `<button class="opt" type="button" aria-pressed="false" data-cat="${c.id}">${esc(c.nombre)}</button>`).join('');
    $('[data-cat-opts]').addEventListener('click', e => {
      const b = e.target.closest('[data-cat]'); if (!b) return;
      setCat(b.dataset.cat); clearErr('cat');
      nudge('serv');
    });
    $('[data-serv-opts]').addEventListener('click', e => {
      const b = e.target.closest('[data-serv]'); if (!b) return;
      setServ(b.dataset.serv); clearErr('serv');
      nudge('dia');
    });

    const hoy = new Date(); hoy.setHours(12, 0, 0, 0);
    dias = Array.from({ length: D.dias_a_mostrar || 14 }, (_, i) => { const d = new Date(hoy); d.setDate(hoy.getDate() + i); return d; });
    const dd = $('[data-days]');
    dd.innerHTML = dias.map((d, i) => {
      const top = i === 0 ? 'Hoy' : i === 1 ? 'Mañana' : d.toLocaleDateString('es-EC', { weekday: 'short' }).replace('.', '');
      const mes = d.toLocaleDateString('es-EC', { month: 'short' }).replace('.', '');
      return `<button class="day" type="button" role="radio" aria-checked="false" data-dia="${i}" aria-label="${esc(fmtDia(d))}"><span>${esc(top)}</span><b>${d.getDate()}</b><small>${esc(mes)}</small></button>`;
    }).join('');
    dd.addEventListener('click', e => {
      const b = e.target.closest('[data-dia]'); if (!b) return;
      state.dia = dias[+b.dataset.dia];
      $$('[data-dia]', dd).forEach(x => x.setAttribute('aria-checked', x === b));
      clearErr('dia'); update('dia'); nudge('franja');
    });

    const fr = $('[data-franjas]');
    fr.innerHTML = D.franjas.map(f => `<button class="opt" type="button" role="radio" aria-checked="false" data-franja="${f.id}">${esc(f.nombre)}</button>`).join('');
    fr.addEventListener('click', e => {
      const b = e.target.closest('[data-franja]'); if (!b) return;
      state.franja = D.franjas.find(f => f.id === b.dataset.franja);
      $$('[data-franja]', fr).forEach(x => x.setAttribute('aria-checked', x === b));
      clearErr('franja'); update('franja'); nudge('nombre');
    });

    const inp = $('#f-nombre');
    inp.addEventListener('input', () => { state.nombre = inp.value.trim(); if (state.nombre) clearErr('nombre'); update('nombre'); });
    const ue = $('[data-uees]');
    ue.addEventListener('change', () => { state.uees = ue.checked; update('uees'); });

    $('[data-form]').addEventListener('submit', onSubmit);
    update();
  }

  // En móvil, tras elegir, acerca el siguiente paso si está fuera de vista.
  function nudge(step) {
    const el = $(`[data-bstep="${step}"]`);
    if (!el || innerWidth >= 960) return;
    const r = el.getBoundingClientRect();
    if (r.top > innerHeight * .62) setTimeout(() => scrollToEl(el, 'center'), 160);
  }

  function setCat(id) {
    if (state.cat !== id) state.serv = null;
    state.cat = id;
    $$('[data-cat]').forEach(x => x.setAttribute('aria-pressed', x.dataset.cat === id));
    const c = catById(id);
    const box = $('[data-serv-opts]');
    box.innerHTML = c.servicios.map(s =>
      `<button class="opt opt--row" type="button" aria-pressed="${s.nombre === state.serv}" data-serv="${esc(s.nombre)}"><span>${esc(s.nombre)}</span><span class="dots" aria-hidden="true"></span><small>${esc(precioTxt(s))}</small></button>`).join('');
    if (window.gsap && !reduced) window.gsap.from($$('.opt--row', box), { y: 14, opacity: 0, duration: .5, stagger: .05, ease: 'power3.out' });
    update('servicio');
  }
  function setServ(nombre) {
    state.serv = nombre;
    $$('[data-serv]').forEach(x => x.setAttribute('aria-pressed', x.dataset.serv === nombre));
    update('servicio');
  }

  function pickFromOutside(cat, serv, opts = {}) {
    setCat(cat);
    if (serv) setServ(serv);
    if (opts.uees) { state.uees = true; $('[data-uees]').checked = true; }
    clearErr('cat'); clearErr('serv');
    update();
    const next = $(`[data-bstep="${serv ? 'dia' : 'cat'}"]`);
    if (window.__lenis) window.__lenis.scrollTo(next, { offset: -140, duration: 1.4 });
    else next.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
  }

  function rows() {
    const c = state.cat ? catById(state.cat) : null;
    return [
      { id: 'servicio', k: 'Servicio', v: c && state.serv ? `${c.nombre} · ${state.serv}` : null, ph: 'por elegir' },
      { id: 'dia', k: 'Día', v: state.dia ? fmtDia(state.dia) : null, ph: 'por elegir' },
      { id: 'franja', k: 'Horario', v: state.franja ? state.franja.nombre : null, ph: 'por elegir' },
      { id: 'nombre', k: 'Nombre', v: state.nombre || null, ph: 'por escribir' },
      state.uees ? { id: 'uees', k: 'Promo', v: 'Estudiante UEES' } : null
    ].filter(Boolean);
  }
  function buildMessage() {
    const c = catById(state.cat);
    return [
      D.mensajes.saludo_cita,
      `Servicio: ${c ? c.nombre : ''} · ${state.serv || ''}`,
      `Día: ${state.dia ? fmtDia(state.dia) : ''}`,
      `Horario: ${state.franja ? state.franja.nombre.toLowerCase() : ''}`,
      `Nombre: ${state.nombre}`,
      state.uees ? D.promos[0].mensaje_extra : null
    ].filter(Boolean).join('\n');
  }
  function update(changed) {
    $('[data-ticket-rows]').innerHTML = rows().map(r =>
      `<div><dt>${esc(r.k)}</dt><span class="dots" aria-hidden="true"></span><dd class="${r.v ? '' : 'ph'}${changed === r.id && r.v ? ' pop' : ''}">${esc(r.v || r.ph)}</dd></div>`).join('');
    const done = { cat: !!state.cat, serv: !!state.serv, dia: !!state.dia, franja: !!state.franja, nombre: !!state.nombre };
    Object.entries(done).forEach(([k, v]) => { const s = $(`[data-bstep="${k}"]`); s && s.classList.toggle('is-done', v); });
    const n = [done.serv, done.dia, done.franja, done.nombre].filter(Boolean).length + (done.cat ? 1 : 0);
    $('[data-count]').textContent = `${n}/5`;
    $('[data-book-bar]').style.transform = `scaleX(${n / 5})`;
    $('[data-msg-preview]').textContent = buildMessage();
    perf();
  }

  // Alinea las muescas de la ficha con la línea punteada.
  function perf() {
    const t = $('[data-ticket]'), p = $('.ticket__perf');
    if (t && p && t.offsetHeight) t.style.setProperty('--perf', ((p.offsetTop + 1) / t.offsetHeight * 100).toFixed(2) + '%');
  }
  addEventListener('resize', () => D && perf());
  document.addEventListener('toggle', e => { if (e.target.classList && e.target.classList.contains('ticket__msg')) perf(); }, true);

  function showErr(k) { const e = $(`[data-err="${k}"]`); e.hidden = false; e.closest('.bstep').classList.add('is-err'); }
  function clearErr(k) { const e = $(`[data-err="${k}"]`); if (!e) return; e.hidden = true; e.closest('.bstep').classList.remove('is-err'); }

  function onSubmit(e) {
    e.preventDefault();
    const missing = [];
    if (!state.cat) missing.push('cat');
    if (!state.serv) missing.push('serv');
    if (!state.dia) missing.push('dia');
    if (!state.franja) missing.push('franja');
    if (!state.nombre) missing.push('nombre');
    if (missing.length) {
      missing.forEach(showErr);
      const first = $(`[data-bstep="${missing[0]}"]`);
      scrollToEl(first, 'center');
      if (missing[0] === 'nombre') setTimeout(() => $('#f-nombre').focus({ preventScroll: true }), 600);
      if (window.gsap && !reduced) window.gsap.fromTo('[data-ticket]', { x: -8 }, { x: 0, duration: .5, ease: 'elastic.out(1,.3)' });
      return;
    }
    const url = waLink(buildMessage());
    track('form_submit', { categoria: state.cat, servicio: state.serv, franja: state.franja.id, uees: state.uees });
    const w = window.open(url, '_blank');
    if (w) w.opener = null; else location.href = url;
  }

  /* ---------- promo ---------- */
  function renderPromo() {
    const p = D.promos[0];
    $('[data-promo]').innerHTML = `
      <span class="shead__n">(03) Promo vigente</span>
      <h2 id="promo-t" class="promo__t"><span class="line"><span class="ln">Estudiantes</span></span><span class="line"><span class="ln"><i>UEES</i></span></span></h2>
      <p class="promo__b">${esc(p.bajada)}</p>
      <ul class="menu">${p.items.map(i => `<li><span>${esc(i.nombre)}</span><span class="dots" aria-hidden="true"></span><b>${esc(i.precio)}</b></li>`).join('')}</ul>
      <p class="fine">${esc(p.condiciones)}</p>
      <button class="btn btn--ink magnetic" type="button" data-promo-go><span>Reservar con promo</span></button>`;
    $('[data-promo-go]').addEventListener('click', () => {
      state.uees = true; $('[data-uees]').checked = true; update('uees');
      track('whatsapp_click', { origen: 'promo_' + p.id });
      const st = $('[data-bstep="cat"]');
      if (window.__lenis) window.__lenis.scrollTo(st, { offset: -140, duration: 1.4 }); else st.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
    });
  }

  /* ---------- antifrizz ---------- */
  function renderAntifrizz() {
    const a = D.antifrizz;
    $('[data-af-img]').src = a.imagen;
    $('[data-antifrizz]').innerHTML = `
      <p class="af__k">Tratamiento</p>
      <h2 id="af-t" class="af__t"><span class="line"><span class="ln">Antifrizz</span></span><span class="line"><span class="ln"><i>orgánico</i></span></span></h2>
      <ul class="af__lines" aria-label="${esc(a.texto)}">
        <li><span class="ln">Hidrata.</span></li>
        <li><span class="ln">Controla el frizz.</span></li>
        <li><span class="ln"><i>Sin alisar.</i></span></li>
      </ul>
      <p class="af__ideal"><b>Recomendado</b> para niñas y embarazadas.</p>
      <button class="btn btn--ink magnetic" type="button" data-af><span>Agendar antifrizz</span></button>
      <p class="muted">${esc(D.precio_notas.sin_precio)}.</p>`;
    $('[data-af]').addEventListener('click', () => pickFromOutside(a.categoria, a.servicio));
  }

  /* ---------- galería ---------- */
  function renderGaleria() {
    const g = D.galeria;
    $('[data-gal-title]').innerHTML = esc(g.titulo).replace('self-care', '<i class="nw">self\u2011care</i>');
    $('[data-gal-nota]').textContent = g.nota;
    $('[data-gal-track]').innerHTML = g.items.map((it, i) => `
      <li class="gtile gtile--${esc(it.forma || 'rect')}"><figure style="margin:0">
        <div class="gtile__f"><img src="${esc(it.img)}" alt="${esc(it.alt)}" loading="lazy"></div>
        <figcaption>${esc(it.texto)}<span>${pad2(i + 1)}/${pad2(g.items.length)}</span></figcaption>
      </figure></li>`).join('');
  }

  /* ---------- UI sin GSAP ---------- */
  function initUI() {
    const top = $('[data-top]'), mbar = $('[data-mbar]'), prog = $('[data-progress]');
    let lastY = scrollY;
    const onScroll = () => {
      const y = scrollY;
      const max = document.documentElement.scrollHeight - innerHeight;
      prog.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
      top.classList.toggle('is-hidden', y > lastY && y > 400);
      lastY = y;
      const hero = $('#inicio').getBoundingClientRect();
      const ag = $('#agenda').getBoundingClientRect();
      const inAgenda = ag.top < innerHeight * .6 && ag.bottom > innerHeight * .4;
      const mk = $('#makeup').getBoundingClientRect();
      const nearEnd = mk.top < innerHeight * .85;
      mbar.classList.toggle('on', hero.bottom < 0 && !inAgenda && !nearEnd);
    };
    addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // sección activa en la navegación
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(es => es.forEach(en => {
        if (en.isIntersecting) $$('[data-nav]').forEach(a => a.classList.toggle('is-on', a.dataset.nav === en.target.id));
      }), { rootMargin: '-45% 0px -50% 0px' });
      $$('[data-sec]').forEach(s => io.observe(s));
    }
  }

  /* ---------- movimiento ---------- */
  function motion() {
    const g = window.gsap, ST = window.ScrollTrigger, Split = window.SplitText;
    const curtain = $('[data-curtain]');
    if (!g || !ST || reduced) { root.classList.remove('js-pending'); root.classList.add('no-curtain'); return; }
    g.registerPlugin(ST); if (Split) g.registerPlugin(Split);
    ST.config({ ignoreMobileResize: true });
    root.classList.add('motion');

    const desk = matchMedia('(min-width: 900px)').matches;

    if (desk && window.Lenis && finePtr.matches) {
      const lenis = new window.Lenis({ lerp: .09, wheelMultiplier: 1 });
      window.__lenis = lenis;
      root.classList.add('lenis');
      lenis.on('scroll', ST.update);
      g.ticker.add(t => lenis.raf(t * 1000));
      g.ticker.lagSmoothing(0);
    }

    const fontsReady = Promise.race([(document.fonts && document.fonts.ready) || Promise.resolve(), new Promise(r => setTimeout(r, 1500))]);
    fontsReady.then(() => build(desk));

    function build(desk) {
      /* --- entrada: telón + hero --- */
      root.classList.remove('js-pending');
      const tl = g.timeline({ defaults: { ease: 'expo.out' } });
      tl.from('.curtain__mono', { opacity: 0, scale: .8, duration: .5, ease: 'power2.out' })
        .to('.curtain__mono', { opacity: 0, y: -20, duration: .35, ease: 'power2.in' }, '+=.15')
        .to(curtain, { clipPath: 'inset(0 0 100% 0)', duration: 1, ease: 'expo.inOut' }, '-=.1')
        .set(curtain, { display: 'none' })
        .from('.hero__title .ln', { yPercent: 110, duration: 1.3, stagger: .12 }, '-=.55')
        .fromTo('[data-hero-arch]', { clipPath: 'inset(100% 0 0 0 round 999px 999px 0 0)' }, { clipPath: 'inset(0% 0 0 0 round 999px 999px 0 0)', duration: 1.4, ease: 'expo.inOut' }, '<.05')
        .from('[data-hero-img]', { scale: 1.35, duration: 1.8 }, '<')
        .from('.hero__meta > *', { y: 24, opacity: 0, duration: 1, stagger: .08 }, '-=1.1');

      /* --- hero al hacer scroll --- */
      g.to('[data-hero-img]', { yPercent: -14, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
      g.to('.hero__title .line:nth-child(1)', { xPercent: -14, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
      g.to('.hero__title .line:nth-child(2)', { xPercent: 12, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

      /* --- marquee con velocidad --- */
      const track = $('[data-marq-track]');
      const loop = g.to(track, { xPercent: -50, duration: 30, ease: 'none', repeat: -1 });
      let dir = 1;
      ST.create({
        trigger: '.marq', start: 'top bottom', end: 'bottom top',
        onUpdate: self => {
          const v = self.getVelocity();
          if (self.direction !== dir) dir = self.direction;
          g.to(loop, { timeScale: dir * (1 + Math.min(Math.abs(v) / 300, 5)), duration: .2, overwrite: true });
          g.to(loop, { timeScale: dir, duration: 1.2, delay: .2, overwrite: false });
        }
      });

      /* --- intro: palabras que se iluminan --- */
      g.to('.intro__txt .w', { opacity: 1, stagger: .1, ease: 'none', scrollTrigger: { trigger: '.intro', start: 'top 82%', end: 'bottom 72%', scrub: .5 } });

      /* --- títulos de sección --- */
      $$('.shead .ln, .mk__t .ln, .promo__t .ln, .af__t .ln').forEach(el => {
        g.from(el, { yPercent: 110, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: el.closest('.line'), start: 'top 90%' } });
      });
      $$('.shead__aside, .note').forEach(el => g.from(el, { y: 18, opacity: 0, duration: .9, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 92%' } }));

      /* --- índice de servicios --- */
      g.fromTo('.irow', { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 1.1, stagger: .07, ease: 'expo.inOut', clearProps: 'clipPath', scrollTrigger: { trigger: '.index', start: 'top 85%' } });
      g.from('.irow__name', { yPercent: 60, opacity: 0, duration: 1, stagger: .07, delay: .35, ease: 'expo.out', scrollTrigger: { trigger: '.index', start: 'top 85%' } });

      /* --- agenda: el bloque sube y redondea --- */
      g.fromTo('.agenda', { borderRadius: desk ? '80px 80px 0 0' : '40px 40px 0 0' }, { borderRadius: '0px 0px 0 0', ease: 'none', scrollTrigger: { trigger: '.agenda', start: 'top bottom', end: 'top 20%', scrub: true } });
      g.from('.bstep', { y: 30, opacity: 0, duration: .9, stagger: .07, ease: 'power3.out', scrollTrigger: { trigger: '.book', start: 'top 80%' } });
      g.from('[data-ticket]', { y: 60, rotate: desk ? 3 : 0, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.book', start: 'top 70%' } });

      /* --- promo --- */
      g.fromTo('[data-promo-big]', { xPercent: 12 }, { xPercent: -12, ease: 'none', scrollTrigger: { trigger: '.promo', start: 'top bottom', end: 'bottom top', scrub: true } });
      const badge = $('.badge svg');
      const spin = g.to(badge, { rotation: 360, duration: 18, ease: 'none', repeat: -1, transformOrigin: '50% 50%' });
      ST.create({ trigger: '.promo', start: 'top bottom', end: 'bottom top', onUpdate: s => { g.to(spin, { timeScale: 1 + Math.min(Math.abs(s.getVelocity()) / 200, 8), duration: .2, overwrite: true }); g.to(spin, { timeScale: 1, duration: 1, delay: .25 }); } });
      g.from('.badge', { scale: 0, rotate: -120, duration: 1.4, ease: 'back.out(1.6)', scrollTrigger: { trigger: '.promo', start: 'top 70%' } });
      g.fromTo('.menu li', { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: .8, stagger: .09, ease: 'power4.out', clearProps: 'clipPath', scrollTrigger: { trigger: '.menu', start: 'top 85%' } });

      /* --- antifrizz --- */
      g.fromTo('[data-af-frame]', { clipPath: 'inset(0 0 100% 0 round 0 0 999px 999px)' }, { clipPath: 'inset(0 0 0% 0 round 0 0 999px 999px)', ease: 'none', scrollTrigger: { trigger: '.af', start: 'top 85%', end: 'top 25%', scrub: .6 } });
      g.fromTo('[data-af-img]', { yPercent: -12, scale: 1.15 }, { yPercent: 0, scale: 1, ease: 'none', scrollTrigger: { trigger: '.af', start: 'top bottom', end: 'bottom top', scrub: true } });
      g.from('.af__lines .ln', { yPercent: 110, duration: 1, stagger: .14, ease: 'expo.out', scrollTrigger: { trigger: '.af__lines', start: 'top 85%' } });

      /* --- galería --- */
      const gal = $('.gal'), trk = $('[data-gal-track]');
      if (desk) {
        const dist = () => Math.max(0, trk.scrollWidth - innerWidth);
        const h = g.to(trk, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: gal, start: 'top top', end: () => '+=' + dist(), pin: '.gal__pin', scrub: .8, invalidateOnRefresh: true, anticipatePin: 1 } });
        $$('.gtile__f img', trk).forEach(img => {
          g.fromTo(img, { xPercent: -6 }, { xPercent: 6, ease: 'none', scrollTrigger: { trigger: img.parentElement, containerAnimation: h, start: 'left right', end: 'right left', scrub: true } });
        });
      } else {
        const view = $('[data-gal-view]');
        const imgs = $$('.gtile__f img', trk);
        const par = () => { const vw = innerWidth; imgs.forEach(img => { const r = img.parentElement.getBoundingClientRect(); const p = ((r.left + r.width / 2) - vw / 2) / vw; img.style.transform = `translateX(${(-p * 7).toFixed(2)}%)`; }); };
        view.addEventListener('scroll', par, { passive: true }); par();
      }
      g.from('.gtile', { y: 60, opacity: 0, duration: 1.1, stagger: .08, ease: 'expo.out', scrollTrigger: { trigger: '.gal', start: desk ? 'top 60%' : 'top 75%' } });

      /* --- make up y ubicación --- */
      g.from('.mk__arrow', { x: -40, y: 40, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.mk', start: 'top 70%' } });
      g.from('.ub__addr', { y: 50, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.ub', start: 'top 75%' } });
      g.from('.ub__info > div', { y: 20, opacity: 0, duration: .8, stagger: .08, ease: 'power3.out', scrollTrigger: { trigger: '.ub__info', start: 'top 85%' } });

      /* --- pie: palabra gigante --- */
      g.from('.foot__word', { yPercent: 40, ease: 'none', scrollTrigger: { trigger: '.foot', start: 'top bottom', end: 'bottom bottom', scrub: true } });

      /* --- escritorio: cursor y magnéticos --- */
      if (desk && finePtr.matches) {
        const cur = $('[data-cursor-el]'), lab = $('[data-cursor-label]');
        const qx = g.quickTo(cur, 'x', { duration: .35, ease: 'power3' }), qy = g.quickTo(cur, 'y', { duration: .35, ease: 'power3' });
        addEventListener('mousemove', e => { qx(e.clientX); qy(e.clientY); }, { passive: true });
        document.addEventListener('mouseover', e => {
          const t = e.target.closest('[data-cursor], .gtile, .mk__link');
          if (t) { lab.textContent = t.dataset.cursor || (t.classList.contains('gtile') ? 'Scroll' : 'Ver'); cur.classList.add('is-big'); }
          else cur.classList.remove('is-big');
        });
        $$('.magnetic').forEach(el => {
          const mx = g.quickTo(el, 'x', { duration: .6, ease: 'elastic.out(1,.4)' }), my = g.quickTo(el, 'y', { duration: .6, ease: 'elastic.out(1,.4)' });
          el.addEventListener('mousemove', e => { const r = el.getBoundingClientRect(); mx((e.clientX - r.left - r.width / 2) * .3); my((e.clientY - r.top - r.height / 2) * .4); });
          el.addEventListener('mouseleave', () => { mx(0); my(0); });
        });
      }

      // recalcula cuando cargan las imágenes
      addEventListener('load', () => ST.refresh());
    }
  }

  /* ---------- arranque ---------- */
  fetch('data.json', { cache: 'no-cache' })
    .then(r => { if (!r.ok) throw new Error('data.json ' + r.status); return r.json(); })
    .then(data => {
      D = data;
      initMedicion();
      renderBase();
      renderIndex();
      renderAgenda();
      renderPromo();
      renderAntifrizz();
      renderGaleria();
      initUI();
      motion();
    })
    .catch(err => {
      console.error(err);
      root.classList.remove('js-pending'); root.classList.add('no-curtain');
      const p = document.createElement('p');
      p.className = 'note';
      p.textContent = 'No se pudo cargar el contenido. Escríbenos por WhatsApp al 098 650 9669.';
      $('main').prepend(p);
    });
})();
