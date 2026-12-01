# Demo Glow Up Studio | Hair & Beauty Studio

Landing demo (estática, mobile first) preparada por IGNIS para Glow Up Studio (@glowupstudio_ec). **No es el sitio oficial.**

URL: https://rjaramilloestrada.github.io/glowup-demo/

## Qué resuelve
Hoy la clienta pasa de Instagram a beacons, abre un PDF de Drive y luego escribe por WhatsApp. Aquí ve los servicios por categoría y arma su pedido de cita (categoría, servicio, día, mañana/tarde, nombre y si es estudiante UEES), que llega escrito a WhatsApp 593986509669. No es un calendario real: el estudio confirma la hora.

## Secciones
Hero · Servicios por categoría · **Agenda tu cita** · Promo UEES · Antifrizz orgánico · Galería (ilustraciones referenciales) · Glow Up Make Up · Ubicación (horario PENDIENTE) · Pie.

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
