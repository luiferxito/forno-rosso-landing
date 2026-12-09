# Registro de Prompts y Bitácora de IA — Forno Rosso

Documento de evidencias para las **Fases 1, 2, 3, 8 y 9** de la guía *Diseño y desarrollo de una Landing Page con inteligencia artificial*.

- **Proyecto:** Forno Rosso — Pizzería artesanal
- **Equipo:** __________________________
- **Integrantes:** _____________________________________________
- **Fecha:** ______________
- **Repositorio GitHub:** `https://github.com/<usuario>/<repositorio>`
- **URL pública (Railway):** `https://<tu-servicio>.up.railway.app`

---

## 1. Fase 1 · Análisis del negocio (ChatGPT)

### Ficha de caracterización

| Campo | Respuesta del equipo |
| :--- | :--- |
| **Nombre y actividad comercial** | **Forno Rosso** — Pizzería artesanal |
| **Público objetivo** | Jóvenes, familias y grupos de amigos que buscan pizza artesanal para compartir y pedir rápido por WhatsApp |
| **Productos o servicios** | 6 opciones principales: Pepperoni clásica (`$28.000`), Margarita (`$25.000`), La de la casa (`$32.000`), Verde viva (`$29.000`), Cuatro quesos (`$33.000`) y Festín familiar (`$45.000`) |
| **Necesidad y objetivo del sitio** | Centralizar el menú, reforzar la presencia digital y convertir visitantes en pedidos directos por WhatsApp sin usar base de datos |
| **Eslogan y propuesta de valor** | *“El sabor que reúne momentos.”* — Masa artesanal, ingredientes frescos y pedido directo en un clic |
| **Colores y tipografía** | Paleta cálida editorial: `#171717` (Ink), `#b93225` (Rojo oscuro), `#d94732` (Rojo acento), `#e5a33d` (Dorado), `#fff5e9` (Crema), `#716b64` (Muted). Fuentes: **Playfair Display** + **Poppins** |

### Prompt utilizado (Fase 1)

> Actúa como consultor de marketing digital y diseñador UX/UI. Necesito una Landing Page para una pizzería artesanal llamada Forno Rosso. Define eslogan, público objetivo, identidad visual, paleta hexadecimal, tipografías, menú de seis productos, propuesta de valor, estrategia de atracción, secciones y llamados a la acción. Se desarrollará con HTML5, CSS3 y JavaScript, sin base de datos.

---

## 2. Fase 2 · Diseño UX/UI (Gemini)

### Decisiones visuales y de arquitectura

- **Jerarquía visual:** Hero de alto impacto con contraste oscuro sobre fotografía local (`img/hero.webp`), seguido de narrativa de marca (`#nosotros`), catálogo en grid (`#menu`), beneficios sobre fondo oscuro, banner promocional (`#promocion`), galería cuadrada (`#galeria`), testimonios ficticios claramente etiquetados, formulario de pedido (`#pedido`), contacto (`#contacto`) y footer.
- **Responsive:** CSS Grid y Flexbox adaptables (`3 columnas` en escritorio, `2` en tablet y `1` en móvil compacto), menú hamburguesa debajo de `860px` y prevención de desbordamiento horizontal con `overflow-x: clip`.
- **Accesibilidad:** `skip-link`, contraste WCAG AA, foco visible adaptado a fondos claros/oscuros, tamaños táctiles accesibles y soporte completo de `prefers-reduced-motion: reduce`.

### Prompt utilizado (Fase 2)

> Actúa como diseñador UX/UI. Propón una Landing Page para Forno Rosso, pizzería artesanal. Incluye navegación, Hero con imagen y CTA, sección Nosotros, seis tarjetas de pizzas, beneficios, promoción destacada, galería, testimonios ficticios, formulario de pedido y contacto. Define distribución, colores, tipografías, espacios, imágenes y animaciones accesibles y adaptables a escritorio, tablet y móvil.

---

## 3. Fase 3 · Registro de Prompts de Desarrollo y Corrección (OpenCode / IA)

### Prompt 1 — Auditoría de estructura HTML5 y CSS3 (`index.html` y `css/styles.css`)

> Audit `index.html` and `css/styles.css` in the root directory against these strict requirements:
> 1. Header: logo + working anchor navbar + mobile menu toggle.
> 2. Hero: hero image, H1 title, value proposition, primary CTA button.
> 3. Nosotros: concise brand story for Forno Rosso pizzeria.
> 4. Productos: exactly 6 pizza/combo cards, each with image, description, and price.
> 5. Beneficios & Promociones: 3 competitive advantages + 1 highlighted promo offer.
> 6. Galería & Testimonios: image gallery + 3 fictional reviews explicitly labeled as "(Testimonio ficticio)".
> 7. Contacto & Footer: phone, hours, address, social links, copyright.
> Refactor `index.html` and `css/styles.css` to fix any missing section, broken contrast, or horizontal overflow across mobile, tablet, and desktop. Keep HTML5, CSS3, and JS strictly separated.

**Resultado aplicado:** Verificación de las 7 secciones obligatorias, etiquetas explícitas `(Testimonio ficticio)`, contraste accesible y ausencia de desbordamiento horizontal en móvil, tablet y escritorio.

---

### Prompt 2 — Optimización de imágenes locales (`img/`)

> Scaffold an `img/` directory in the project root. Inspect all `<img>` tags in `index.html`:
> - Replace any broken or unoptimized image links with local optimized files inside `img/` (e.g., `img/hero.webp`, `img/pizza-01.webp` through `img/pizza-06.webp`) or valid lightweight assets.
> - Enforce descriptive `alt` attributes, explicit `width`/`height` or `aspect-ratio` in `css/styles.css`, and lazy loading on below-the-fold images.
> Verify zero broken image paths.

**Resultado aplicado:** Creación de 14 imágenes `.webp` locales (`hero.webp`, `hero-800.webp`, `nosotros.webp`, `pizza-01.webp` a `pizza-06.webp`, `promo.webp`, `galeria-01.webp` a `galeria-04.webp`), montaje de `/img` en `server.js`, atributos `width`/`height` + `aspect-ratio` y `loading="lazy"` debajo del pliegue.

---

### Prompt 3 — Refactorización y validación en JavaScript Vanilla ES6+ (`js/script.js`)

> Audit and refactor `js/script.js` using vanilla ES6+ JavaScript (no frameworks, no database). Specs:
> 1. Mobile navigation drawer toggle with keyboard accessibility (Escape key and focus management).
> 2. Contact/order form validation: validate required inputs (name, phone, order/message), display inline error states, prevent empty submissions.
> 3. WhatsApp integration: serialize validated form fields into an encoded URL (`https://wa.me/<NUMBER>?text=...`) and open in a new tab.
> 4. Ensure zero console errors.

**Resultado aplicado:** Gestión de foco y tecla `Escape`/`Tab` en el menú móvil, mensajes de error inline por campo con `aria-invalid="true"` y `aria-describedby`, serialización segura con `encodeURIComponent` hacia `https://wa.me/` y cero errores en consola.

---

### Prompt 4 — Configuración para despliegue en Railway (`server.js` y `package.json`)

> Configure `server.js` and `package.json` for zero-config Railway deployment. Specs:
> 1. Bind `server.js` strictly to `process.env.PORT || 3000` on host `0.0.0.0`.
> 2. Serve static files from root (`index.html`, `css/`, `js/`, `img/`, `favicon.svg`) with accurate `Content-Type` headers (`.html`, `.css`, `.js`, `.svg`, `.webp`, `.png`, `.jpg`) and `404` fallback.
> 3. Ensure `package.json` defines a valid `"start"` script compatible with Bun/Node runtime on Railway.
> 4. Audit codebase to ensure zero hardcoded API keys or sensitive credentials.

**Resultado aplicado:** Servidor Express 5 enlazado a `0.0.0.0` y `process.env.PORT || 3000`, cabeceras `Content-Type` explícitas, manejo de `404` y `SIGTERM`/`SIGINT`, y script `"start"` compatible con Node y Bun.

---

## 4. Bitácora de Inteligencia Artificial y Comparación de Modelos (Sección 9)

| Herramienta / Modelo | Actividad | Resultado y correcciones |
| :--- | :--- | :--- |
| **ChatGPT** | Análisis | _Completar con ficha de caracterización y propuesta inicial_ |
| **Gemini** | Diseño | _Completar con boceto UX/UI y decisiones de paleta/tipografía_ |
| **OpenCode / Modelo 1** (`<Nombre del modelo 1>`) | Generación | _Completar con fortalezas, errores detectados y ajustes realizados_ |
| **OpenCode / Modelo 2** (`<Nombre del modelo 2>`) | Revisión | _Completar con mejoras detectadas (accesibilidad, CSS, JS o servidor)_ |
| **IA seleccionada** (`<Modelo elegido>`) | Corrección final | _Completar con justificación de la elección final_ |

**Conclusión del equipo:**  
______________________________________________________________________________  
______________________________________________________________________________

---

## 5. Guía rápida para la sustentación (Sección 8 — 5 minutos)

1. **¿Qué necesidad resuelve el sitio y por qué eligieron esa identidad visual?**  
   Permite que una pizzería artesanal que depende de redes sociales presente su menú, historia y promociones en una web rápida y convierta visitantes en pedidos por WhatsApp. La paleta (`#171717`, `#b93225`, `#fff5e9`, `#e5a33d`) y las fuentes *Playfair Display* + *Poppins* transmiten calidez artesanal y legibilidad.
2. **¿Qué herramientas y modelos utilizaron y qué prompt produjo mejores resultados?**  
   *(Completar según la bitácora del equipo en la sección 4).*
3. **¿Qué errores detectaron y cómo los solucionaron?**  
   Dependencia de imágenes externas sin control local (migradas a `img/*.webp`), falta de errores inline por campo (agregados con `.field-error` + `aria-invalid`), contraste en etiquetas secundarias y compatibilidad dual Node/Bun en `package.json`.
4. **¿Cómo funciona el formulario sin base de datos y el diseño responsive?**  
   `js/script.js` intercepta `submit`, sanitiza y valida nombre, teléfono (8–15 dígitos), producto, tamaño y cantidad, y construye una URL `https://wa.me/<número>?text=...` codificada que abre WhatsApp en una nueva pestaña. El diseño usa CSS Grid, Flexbox, `aspect-ratio` y media queries (`1024px`, `900px`, `860px`, `700px`, `520px`, `390px`).
5. **¿Cómo desplegaron en Railway y cómo actualizarían la página?**  
   Conectando el repositorio de GitHub a Railway; `server.js` lee automáticamente `process.env.PORT` en `0.0.0.0` y cada `git push` a `main` dispara un nuevo despliegue automático.
6. **¿Qué mejoras implementarían en una segunda versión?**  
   Filtros por categoría en el menú, calculadora de combos/carrito en `localStorage` y mapa interactivo de cobertura de domicilios.
