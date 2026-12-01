/* Glow Up Studio · demo IGNIS
   Todo el contenido sale de data.json. Nada de precios u horarios inventados:
   precio null = "Consulta precio"; horario null = PENDIENTE. */
(() => {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let D = null;
  const M = { fb: false, ga: false };

  const state = { cat: null, serv: null, dia: null, franja: null, nombre: '', uees: false };

  /* ---------- Utilidades ---------- */
  const waLink = text => `https://wa.me/${D.whatsapp}?text=${encodeURIComponent(text)}`;
  const catById = id => D.categorias.find(c => c.id === id);

  function precioHTML(s) {
    if (s.precio == null) return `<span class="card__price">${esc(D.precio_notas.sin_precio)}</span>`;
    const nota = D.precio_notas[s.precio_tipo] || '';
    return `<span class="card__price"><b>$${s.precio}</b> · ${esc(nota)}</span>`;
  }

  const fmtDia = d => d.toLocaleDateString('es-EC', { weekday: 'long', day: 'numeric', month: 'long' });

  /* ---------- Medición (solo si hay IDs) ---------- */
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
      window.fbq('init', pid);
      window.fbq('track', 'PageView');
      M.fb = true;
    }
    if (/^G-[A-Z0-9]+$/i.test(gid)) {
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { window.dataLayer.push(arguments); };
      window.gtag('js', new Date());
      window.gtag('config', gid);
      const s = document.createElement('script');
      s.async = true;
      s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(gid);
      document.head.appendChild(s);
      M.ga = true;
    }
  }
  function track(name, params = {}) {
    try {
      if (M.fb && window.fbq) window.fbq('track', name === 'form_submit' ? 'Lead' : 'Contact', params);
      if (M.ga && window.gtag) window.gtag('event', name, params);
    } catch (e) { /* sin medición */ }
  }

  /* ---------- Marca y textos generales ---------- */
  function renderBase() {
    const c = D.marca.colores, r = document.documentElement.style;
    r.setProperty('--rosa', c.rosa); r.setProperty('--rosa-osc', c.rosa_oscuro);
    r.setProperty('--crema', c.crema); r.setProperty('--dorado', c.dorado); r.setProperty('--tinta', c.tinta);

    if (!D.demo.banner) $('[data-demo-bar]').remove();
    $('[data-demo-text]') && ($('[data-demo-text]').textContent = D.demo.texto);
    $('[data-demo-text-foot]').textContent = D.demo.texto;
    $('[data-colores-nota]').textContent = D.marca.nota_colores;

    $$('[data-wa]').forEach(a => { a.href = waLink(D.mensajes.general); });
    $('[data-chat-num]').textContent = '+593 ' + D.whatsapp_visible.replace(/^0/, '');
    $('[data-wa-visible]').textContent = D.whatsapp_visible;

    const ig = $('[data-ig]');
    ig.href = `https://www.instagram.com/${encodeURIComponent(D.instagram)}/`;
    ig.querySelector('span').textContent = '@' + D.instagram;
    const tt = $('[data-tt]');
    tt.href = `https://www.tiktok.com/@${encodeURIComponent(D.tiktok)}`;
    tt.querySelector('span').textContent = '@' + D.tiktok;

    const u = D.ubicacion;
    $('[data-ub-lugar]').textContent = `${u.lugar}, ${u.ciudad}`;
    $('[data-maps]').href = u.maps_url;
    $('[data-ub-horario]').textContent = D.horario || 'PENDIENTE';
    $('[data-horario-nota]').textContent = D.horario ? `Horario: ${D.horario}` : D.horario_nota;

    $('[data-precio-nota]').textContent = 'Los precios visibles son los publicados en la promo para estudiantes UEES. Los precios regulares se confirman con el estudio; donde no hay precio verificado dice "Consulta precio".';
  }

  /* ---------- Servicios ---------- */
  let servTab = null;
  function renderServicios() {
    const tabs = $('[data-serv-tabs]');
    tabs.innerHTML = D.categorias.map(c =>
      `<button class="tab" role="tab" type="button" id="tab-${c.id}" aria-selected="false" data-tab="${c.id}">${esc(c.nombre)}</button>`
    ).join('');
    tabs.addEventListener('click', e => {
      const b = e.target.closest('[data-tab]');
      if (b) showServ(b.dataset.tab);
    });
    tabs.addEventListener('keydown', e => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const ids = D.categorias.map(c => c.id);
      let i = ids.indexOf(servTab) + (e.key === 'ArrowRight' ? 1 : -1);
      i = (i + ids.length) % ids.length;
      showServ(ids[i]);
      $(`#tab-${ids[i]}`).focus();
    });
    $('[data-serv-panel]').addEventListener('click', e => {
      const b = e.target.closest('[data-pick]');
      if (!b) return;
      const [cat, idx] = b.dataset.pick.split('|');
      pickFromOutside(cat, catById(cat).servicios[+idx].nombre);
    });
    showServ(D.categorias[0].id);
  }
  function showServ(id) {
    servTab = id;
    $$('[data-tab]').forEach(t => {
      const on = t.dataset.tab === id;
      t.setAttribute('aria-selected', on);
      t.tabIndex = on ? 0 : -1;
    });
    const c = catById(id);
    const panel = $('[data-serv-panel]');
    panel.setAttribute('aria-labelledby', `tab-${id}`);
    panel.innerHTML = `
      <p class="serv__desc">${esc(c.descripcion)}</p>
      <ul class="serv__list">
        ${c.servicios.map((s, i) => `
          <li><button class="card" type="button" data-pick="${c.id}|${i}" aria-label="Agendar ${esc(s.nombre)}">
            <span class="card__main"><span class="card__name">${esc(s.nombre)}</span>${precioHTML(s)}</span>
            <span class="card__go" aria-hidden="true">→</span>
          </button></li>`).join('')}
      </ul>`;
  }

  /* ---------- Agenda tu cita ---------- */
  function renderAgenda() {
    // 1. Categorías
    const cc = $('[data-cat-chips]');
    cc.innerHTML = D.categorias.map(c =>
      `<button class="chip" type="button" aria-pressed="false" data-cat="${c.id}">${esc(c.nombre)}</button>`).join('');
    cc.addEventListener('click', e => {
      const b = e.target.closest('[data-cat]');
      if (!b) return;
      setCat(b.dataset.cat);
      clearErr('cat');
    });

    // 2. Servicios (se dibujan según la categoría)
    $('[data-serv-chips]').addEventListener('click', e => {
      const b = e.target.closest('[data-serv]');
      if (!b) return;
      setServ(b.dataset.serv);
      clearErr('serv');
    });

    // 3. Días: hoy + N días. Sin calendario real (horario PENDIENTE).
    const dd = $('[data-days]');
    const hoy = new Date(); hoy.setHours(12, 0, 0, 0);
    const n = D.dias_a_mostrar || 10;
    const dias = [];
    for (let i = 0; i < n; i++) { const d = new Date(hoy); d.setDate(hoy.getDate() + i); dias.push(d); }
    dd.innerHTML = dias.map((d, i) => {
      const top = i === 0 ? 'Hoy' : i === 1 ? 'Mañana' : d.toLocaleDateString('es-EC', { weekday: 'short' }).replace('.', '');
      const mes = d.toLocaleDateString('es-EC', { month: 'short' }).replace('.', '');
      return `<button class="day" type="button" role="radio" aria-checked="false" data-dia="${i}" aria-label="${esc(fmtDia(d))}">
        <span>${esc(top)}</span><b>${d.getDate()}</b><small>${esc(mes)}</small></button>`;
    }).join('');
    dd.addEventListener('click', e => {
      const b = e.target.closest('[data-dia]');
      if (!b) return;
      state.dia = dias[+b.dataset.dia];
      $$('[data-dia]', dd).forEach(x => x.setAttribute('aria-checked', x === b));
      clearErr('dia'); updatePreview('dia');
    });

    // 4. Franja
    const fr = $('[data-franjas]');
    fr.innerHTML = D.franjas.map(f =>
      `<button class="chip" type="button" role="radio" aria-checked="false" data-franja="${f.id}">${esc(f.nombre)}</button>`).join('');
    fr.setAttribute('role', 'radiogroup'); fr.setAttribute('aria-label', 'Horario');
    fr.addEventListener('click', e => {
      const b = e.target.closest('[data-franja]');
      if (!b) return;
      state.franja = D.franjas.find(f => f.id === b.dataset.franja);
      $$('[data-franja]', fr).forEach(x => x.setAttribute('aria-checked', x === b));
      clearErr('franja'); updatePreview('franja');
    });

    // 5. Nombre
    const inp = $('#f-nombre');
    inp.addEventListener('input', () => { state.nombre = inp.value.trim(); if (state.nombre) clearErr('nombre'); updatePreview('nombre'); });

    // UEES
    const ue = $('[data-uees]');
    ue.addEventListener('change', () => { state.uees = ue.checked; updatePreview('uees'); });

    $('[data-form]').addEventListener('submit', onSubmit);
    updatePreview();
  }

  function setCat(id, keepServ) {
    state.cat = id;
    if (!keepServ) state.serv = null;
    $$('[data-cat]').forEach(x => x.setAttribute('aria-pressed', x.dataset.cat === id));
    const c = catById(id);
    $('[data-serv-chips]').innerHTML = c.servicios.map(s => {
      const p = s.precio == null ? D.precio_notas.sin_precio : `$${s.precio} · ${D.precio_notas[s.precio_tipo] || ''}`;
      return `<button class="chip" type="button" aria-pressed="false" data-serv="${esc(s.nombre)}">${esc(s.nombre)}<small>${esc(p)}</small></button>`;
    }).join('');
    updatePreview('servicio');
  }
  function setServ(nombre) {
    state.serv = nombre;
    $$('[data-serv]').forEach(x => x.setAttribute('aria-pressed', x.dataset.serv === nombre));
    updatePreview('servicio');
  }

  // Desde tarjetas de servicios, promo o antifrizz
  function pickFromOutside(cat, serv, opts = {}) {
    setCat(cat);
    if (serv) setServ(serv);
    if (opts.uees) { state.uees = true; $('[data-uees]').checked = true; }
    clearErr('cat'); clearErr('serv');
    const target = $('#agenda');
    target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    const next = state.serv ? $('[data-days]').closest('.step') : $('[data-serv-chips]').closest('.step');
    next.classList.remove('pulse'); void next.offsetWidth; next.classList.add('pulse');
    updatePreview();
  }

  function buildLines() {
    const c = state.cat ? catById(state.cat) : null;
    return [
      { k: null, v: D.mensajes.saludo_cita },
      { k: 'Servicio', v: c && state.serv ? `${c.nombre} · ${state.serv}` : (c ? `${c.nombre} · (servicio)` : null), ph: 'elige un servicio', id: 'servicio' },
      { k: 'Día', v: state.dia ? fmtDia(state.dia) : null, ph: 'elige un día', id: 'dia' },
      { k: 'Horario', v: state.franja ? state.franja.nombre.toLowerCase() : null, ph: 'mañana o tarde', id: 'franja' },
      { k: 'Nombre', v: state.nombre || null, ph: 'tu nombre', id: 'nombre' },
      state.uees ? { k: null, v: D.promos[0].mensaje_extra, id: 'uees' } : null
    ].filter(Boolean);
  }

  function buildMessage() {
    return buildLines().map(l => (l.k ? `${l.k}: ${l.v}` : l.v)).join('\n');
  }

  function updatePreview(changed) {
    const b = $('[data-bubble]');
    b.innerHTML = buildLines().map(l => {
      const val = l.v ? esc(l.v) : `<span class="ph">${esc(l.ph)}</span>`;
      const cls = changed && l.id === changed ? ' class="new"' : '';
      return `<div${cls}>${l.k ? `<b>${esc(l.k)}:</b> ` : ''}${val}</div>`;
    }).join('');
  }

  function showErr(k) { const e = $(`[data-err="${k}"]`); e.hidden = false; e.closest('.step').classList.add('is-err'); }
  function clearErr(k) { const e = $(`[data-err="${k}"]`); if (!e) return; e.hidden = true; e.closest('.step').classList.remove('is-err'); }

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
      const first = $(`[data-err="${missing[0]}"]`).closest('.step');
      first.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
      if (missing[0] === 'nombre') $('#f-nombre').focus({ preventScroll: true });
      return;
    }
    const url = waLink(buildMessage());
    track('form_submit', { categoria: state.cat, servicio: state.serv, franja: state.franja.id, uees: state.uees });
    const w = window.open(url, '_blank');
    if (w) w.opener = null; else location.href = url;
  }

  /* ---------- Promos ---------- */
  function renderPromos() {
    const box = $('[data-promos]');
    box.innerHTML = D.promos.map(p => `
      <article class="promo rv">
        <span class="promo__badge">Promo</span>
        <h3 class="promo__t">${esc(p.titulo)}</h3>
        <p class="promo__b">${esc(p.bajada)}</p>
        <ul class="promo__list">${p.items.map(i => `<li><span>${esc(i.nombre)}</span><b>${esc(i.precio)}</b></li>`).join('')}</ul>
        <p class="fine">${esc(p.condiciones)}</p>
        <button class="btn btn--gold btn--block" type="button" data-promo="${p.id}">La quiero</button>
      </article>`).join('');
    box.addEventListener('click', e => {
      const b = e.target.closest('[data-promo]');
      if (!b) return;
      // Marca la promo y deja elegir el servicio en la agenda.
      state.uees = true; $('[data-uees]').checked = true;
      updatePreview('uees');
      track('whatsapp_click', { origen: 'promo_' + b.dataset.promo });
      const t = $('#agenda');
      t.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
      const st = $('[data-cat-chips]').closest('.step');
      st.classList.remove('pulse'); void st.offsetWidth; st.classList.add('pulse');
    });
  }

  /* ---------- Antifrizz ---------- */
  function renderAntifrizz() {
    const a = D.antifrizz;
    $('[data-antifrizz]').innerHTML = `
      <div class="af__art rv" role="img" aria-label="Ilustración referencial de cabello">
        ${ICONS.hairBig}
        <small>Ilustración referencial</small>
      </div>
      <div class="rv">
        <p class="eyebrow">Tratamiento</p>
        <h2 id="af-t" class="h2">${esc(a.titulo)}</h2>
        <p class="lead">${esc(a.texto)}</p>
        <p class="af__pill">${esc(a.ideal)}</p>
        <div><button class="btn btn--gold" type="button" data-af>Agendar antifrizz</button></div>
        <p class="fine">${esc(D.precio_notas.sin_precio)}.</p>
      </div>`;
    $('[data-af]').addEventListener('click', () => pickFromOutside(a.categoria, a.servicio));
  }

  /* ---------- Galería ---------- */
  function renderGaleria() {
    const g = D.galeria;
    $('[data-gal-title]').textContent = g.titulo;
    $('[data-gal]').innerHTML = g.items.map(i =>
      `<figure class="tile rv" role="img" aria-label="Ilustración referencial: ${esc(i.texto)}">${ICONS[i.icono] || ''}<span>${esc(i.texto)}</span></figure>`).join('');
    $('[data-gal-nota]').textContent = g.nota;
  }

  /* ---------- Make up ---------- */
  function renderMakeup() {
    const m = D.makeup_tienda;
    $('[data-makeup]').innerHTML = `
      <div class="rv">
        <p class="eyebrow">Tienda</p>
        <h2 id="mk-t" class="h2">${esc(m.titulo)}</h2>
        <p class="mk__t">${esc(m.texto)}</p>
      </div>
      <div class="rv">
        <a class="btn btn--light btn--block" href="${esc(m.url)}" target="_blank" rel="noopener">Ver catálogo</a>
      </div>`;
  }

  /* ---------- Íconos (ilustraciones de línea, referenciales) ---------- */
  const S = 'fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"';
  const ICONS = {
    nail: `<svg viewBox="0 0 64 64" ${S}><path d="M22 60V26a10 10 0 0 1 20 0v34"/><path d="M26 26a6 6 0 0 1 12 0v6a6 6 0 0 1-12 0z" fill="currentColor" fill-opacity=".18"/><path d="M30 24l2-3 2 3"/></svg>`,
    hair: `<svg viewBox="0 0 64 64" ${S}><path d="M14 8c10 8-6 20 4 30s-4 18 0 20"/><path d="M28 6c10 8-6 22 4 32s-4 18 0 20"/><path d="M42 8c10 8-6 20 4 30s-4 18 0 20"/></svg>`,
    brow: `<svg viewBox="0 0 64 64" ${S}><path d="M8 30c10-12 34-14 48-4"/><path d="M14 26l-1-4M22 22l-1-5M30 20v-5M38 20l1-5M46 22l2-4"/><path d="M12 44c12-6 28-6 40 0"/></svg>`,
    lash: `<svg viewBox="0 0 64 64" ${S}><path d="M6 34c14-14 38-14 52 0"/><path d="M6 34c14 12 38 12 52 0"/><circle cx="32" cy="34" r="7" fill="currentColor" fill-opacity=".18"/><path d="M14 27l-4-6M22 22l-2-7M32 20v-7M42 22l2-7M50 27l4-6"/></svg>`,
    coffee: `<svg viewBox="0 0 64 64" ${S}><path d="M12 26h34v12a14 14 0 0 1-14 14h-6a14 14 0 0 1-14-14z"/><path d="M46 30h4a6 6 0 0 1 0 12h-5"/><path d="M22 8c-3 4 3 6 0 10M32 8c-3 4 3 6 0 10"/><path d="M8 58h44"/></svg>`,
    spark: `<svg viewBox="0 0 64 64" ${S}><path d="M32 6l5 17 17 5-17 5-5 17-5-17-17-5 17-5z" fill="currentColor" fill-opacity=".15"/><path d="M50 44l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/></svg>`,
    hairBig: `<svg viewBox="0 0 120 100" ${S}><path d="M60 10c-26 0-38 18-38 40 0 16 4 32 0 44"/><path d="M60 10c26 0 38 18 38 40 0 16-4 32 0 44"/><path d="M40 24c-6 14-2 30 2 40s2 20 0 28"/><path d="M80 24c6 14 2 30-2 40s-2 20 0 28"/><path d="M60 14c-6 16 6 30 0 46s4 22 0 32"/><path d="M96 16c6-6 16-4 18 2-6 4-14 4-18-2z" fill="currentColor" fill-opacity=".2"/></svg>`
  };

  /* ---------- Comportamiento general ---------- */
  function initUI() {
    // Clic en cualquier enlace de WhatsApp
    document.addEventListener('click', e => {
      const a = e.target.closest('a[data-wa]');
      if (a) track('whatsapp_click', { origen: a.dataset.wa });
    });

    // Aparición al hacer scroll
    const rv = $$('.rv');
    if (!reduced && 'IntersectionObserver' in window) {
      const io = new IntersectionObserver(es => es.forEach(en => {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      }), { rootMargin: '0px 0px -8% 0px' });
      rv.forEach(el => io.observe(el));
    } else rv.forEach(el => el.classList.add('in'));

    // El flotante se esconde en la agenda (ahí está el botón grande)
    const fab = $('.fab');
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(es => es.forEach(en => fab.classList.toggle('is-hidden', en.isIntersecting)),
        { rootMargin: '-30% 0px -30% 0px' }).observe($('#agenda'));
    }
  }

  /* ---------- Arranque ---------- */
  fetch('data.json', { cache: 'no-cache' })
    .then(r => { if (!r.ok) throw new Error('data.json ' + r.status); return r.json(); })
    .then(data => {
      D = data;
      initMedicion();
      renderBase();
      renderServicios();
      renderAgenda();
      renderPromos();
      renderAntifrizz();
      renderGaleria();
      renderMakeup();
      initUI();
    })
    .catch(err => {
      console.error(err);
      const main = $('main');
      const p = document.createElement('p');
      p.className = 'wrap fine';
      p.textContent = 'No se pudo cargar el contenido. Escríbenos por WhatsApp al 098 650 9669.';
      main.prepend(p);
    });
})();
