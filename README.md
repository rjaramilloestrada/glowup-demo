# Demo Glow Up Studio | Hair & Beauty Studio

Landing demo (estática, mobile first) preparada por IGNIS para Glow Up Studio (@glowupstudio_ec). **No es el sitio oficial.**

URL: https://rjaramilloestrada.github.io/glowup-demo/

## Qué resuelve
Hoy la clienta pasa de Instagram a beacons, abre un PDF de Drive y luego escribe por WhatsApp. Aquí ve los servicios por categoría y arma su pedido de cita (categoría, servicio, día, mañana/tarde, nombre y si es estudiante UEES), que llega escrito a WhatsApp 593986509669. No es un calendario real: el estudio confirma la hora.

## Diseño v2 (editorial)
Instrument Serif + Hanken Grotesk. Paleta hueso / tinta / rosa / vino / dorado (provisional). Grano sutil.

1. Telón de entrada y hero con título en máscara, foto en arco que se revela y deriva al hacer scroll.
2. Marquee de servicios que acelera con la velocidad del scroll.
3. Intro: las palabras se iluminan con el scroll.
4. **Servicios** como índice editorial 01–05; cada fila se abre con foto y lista de servicios con precio. En escritorio, una foto sigue al cursor.
5. **Agenda tu cita**: 5 pasos con barra de progreso y una **ficha de cita** tipo ticket que se llena en vivo, con vista previa del mensaje.
6. Promo UEES como menú con líneas punteadas, sello giratorio "Aperol Spritz de cortesía".
7. Antifrizz con foto que se revela por máscara.
8. Galería: scroll horizontal fijado en escritorio, carrusel con snap en móvil, paralaje dentro de cada foto.
9. Glow Up Make Up, Ubicación (horario PENDIENTE) y pie con la marca gigante.

Movimiento: GSAP 3.13 + ScrollTrigger + SplitText + Lenis en `vendor/` (Lenis solo escritorio). Cursor y botones magnéticos solo con puntero fino. Con `prefers-reduced-motion` todo se ve estático y completo. Regla técnica: los hovers usan `translate`/`rotate` (no `transform`) para no competir con GSAP.

Fotos: `assets/img/`, referenciales de Unsplash, rotuladas en la página; créditos en `assets/img/CREDITOS.md`.

## Reglas de datos
Única fuente: `PLAN_GLOWUPSTUDIO.md`, sección 1. Todo el contenido está en `data.json`.
- `precio: null` → "Consulta precio". Los únicos precios visibles son los de la promo UEES y se rotulan como tales.
- `horario: null` → PENDIENTE.
- `makeup_tienda.url` apunta a beacons hasta tener el enlace directo de vercatalogo.
- Paleta (`marca.colores`) provisional.

## Medición
`medicion.meta_pixel_id` / `medicion.ga4_id` vacíos = no se carga ningún script. Con IDs se registran `whatsapp_click` y `form_submit` (Pixel: Contact / Lead).

## Local
```bash
python3 -m http.server 8000
```

## Despliegue
`.github/workflows/pages.yml` publica en GitHub Pages con cada push a `claude-rjp/lucid-bell-vce9jr`. Lleva `noindex` y `robots.txt` con `Disallow: /`.
