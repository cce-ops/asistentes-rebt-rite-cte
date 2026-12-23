# Cuaderno técnico · Asistentes REBT · RITE · CTE

Un solo repositorio estático (HTML/CSS/JS sin build) con asistentes personales de normativa técnica para uso propio:

- **REBT** — Instalaciones eléctricas de baja tensión (RD 842/2002 e ITC-BT)
- **RITE** — Instalaciones térmicas en los edificios (RD 1027/2007)
- **CTE** — Código Técnico de la Edificación (RD 314/2006 y actualizaciones)

## Estructura

```
asistentes-rebt-rite-cte/
├── index.html           # Selector de normativas (landing)
├── rebt.html            # Asistente REBT
├── rite.html            # Asistente RITE (pendiente de construir)
├── cte.html             # Asistente CTE (pendiente de construir)
├── assets/css/app.css   # Hoja de estilo única (sin fuentes externas)
├── assets/js/core.js    # Componentes compartidos: pestañas, guía, tablas, buscador, casos, cuestionario, checklist, impresión, PWA
├── assets/js/rebt-engine.js   # Motor de cálculo REBT (funciones puras)
├── assets/js/rebt-data.js     # Datos REBT: ITC, tablas, guía, casos, cuestionario, checklist
├── assets/js/rebt-app.js      # Interfaz de los calculadores REBT
├── manifest.webmanifest       # PWA
├── sw.js                      # Service worker (uso sin conexión en http/https)
├── icons/                     # Iconos PWA generados con Pillow
└── README.md
```

## Cómo usarlo

Abre `index.html` directamente en el navegador (funciona también en `file://`). Elige una normativa; cada asistente abre solo su propio espacio de trabajo con pestañas, para no saturar una única página.

Cada asistente incluye:

| Pestaña | Contenido |
|---|---|
| Guía | Normativa explicada por bloques con ejemplos, fórmulas, diagramas SVG y tablas |
| Tablas | Explorador de tablas normativas con filtro por texto y categoría |
| Casos corregidos | Casos prácticos con respuestas numéricas o de selección; reintentos ilimitados y corrección razonada siempre disponible |
| Cuestionario | Test de autoevaluación con explicación y referencia por pregunta; mejor puntuación guardada en el dispositivo |
| Checklist | Lista de comprobación imprimible, guardada en el navegador |
| Buscar | Búsqueda transversal (guía + tablas + casos + cuestionario + checklist), sin acentos, todos los términos |

### Teclado

- `/` abre el buscador global desde cualquier pestaña.
- Flechas izquierda/derecha en la barra de pestañas navegan entre ellas.
- `Imprimir` (o `Ctrl+P`) despliega automáticamente todos los detalles antes de imprimir/guardar PDF.

## Requisitos y dependencias

- **Ninguna dependencia externa.** No hay CDN, ni fuentes web, ni API key, ni cookies.
- Todo se calcula y renderiza en el navegador (client-side).
- Los datos del usuario (checklist, mejor puntuación del cuestionario) se guardan solo en `localStorage` de tu navegador.

## Publicación gratuita

Es un sitio estático. Puedes publicarlo gratis en:

1. **GitHub Pages** (recomendado): sube el repositorio y activa Pages en la configuración.
2. **Cloudflare Pages**: despliegue continuo desde GitHub.
3. **Netlify** o **Vercel**: arrastra la carpeta o conecta el repositorio.
4. Cualquier hosting estático: solo hay que subir los archivos.

No hay build ni backend.

## Origen de los datos y alcance

- **REBT:** texto consolidado de RD 842/2002 (BOE-A-2002-18099, actualizado 03/09/2025) e ITC-BT-52 (RD 1053/2014).
- **RITE:** RD 1027/2007 modificado por RD 238/2013 y RD 178/2021.
- **CTE:** RD 314/2006, RD 732/2019, RD 450/2022 (HE6) y RD 164/2025 (DB-SI / RSCIEI).

Este asistente es una herramienta de apoyo personal y didáctico. **No sustituye** al proyecto, memoria o certificado firmado por técnico competente, ni a la interpretación de la Administración competente ni de la empresa distribuidora. Verifica siempre el texto consolidado vigente.

## Desarrollo

Validación de sintaxis JS:

```bash
node --check assets/js/core.js
node --check assets/js/rebt-engine.js
node --check assets/js/rebt-data.js
node --check assets/js/rebt-app.js
```

Servidor local para pruebas (el service worker solo corre en http/https):

```bash
python3 -m http.server 8000
# Abrir http://localhost:8000
```

Los iconos PWA se generaron con Pillow (PIL) desde este repositorio; no requieren fuente externa.
