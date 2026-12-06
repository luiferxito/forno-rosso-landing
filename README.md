# Forno Rosso — Landing Page

Landing page académica para una pizzería ficticia. Construida con **HTML5, CSS3 y JavaScript vanilla**, sin frameworks, sin dependencias de build ni backend.

## Estructura

```text
forno-rosso-landing/
├── index.html          Estructura semántica, contenido y carga de fuentes
├── favicon.svg         Icono local de la pestaña
├── css/
│   ├── styles.css      Tokens, componentes, animaciones y media queries
│   └── noscript.css    Fallback de navegación cuando JS está desactivado
├── js/
│   └── script.js       Menú móvil, scroll reveal, pedido y WhatsApp
└── README.md
```

Las fotografías se cargan desde Unsplash mediante URLs optimizadas (`auto=format`, tamaño y calidad definidos). No hay carpeta `img/` local: si se migra a producción, conviene alojar versiones WebP/AVIF propias.

## Cómo ejecutar

Abre `index.html` directamente en el navegador o levanta un servidor local:

```bash
python -m http.server 4173
```

Luego visita `http://localhost:4173`.

## Configuración antes de publicar

1. En `js/script.js`, reemplaza `57XXXXXXXXXX` por el número comercial autorizado.
   - Formato recomendado: indicativo de país + número, solo dígitos.
   - Ejemplos: `573001234567` (Colombia), `5215512345678` (México), `34600123456` (España).
   - La validación acepta cualquier indicativo internacional de 8 a 15 dígitos.
2. Sustituye ubicación, horario, teléfono y redes sociales de ejemplo en `index.html`.
3. Verifica y actualiza precios, tamaños, disponibilidad y condiciones de promociones.
4. Los testimonios son ficticios y están marcados como ejemplos; reemplázalos solo por reseñas reales autorizadas.
5. Revisa las condiciones de uso de Unsplash y, para producción, aloja las imágenes en el dominio del negocio.
6. Prueba el formulario y el botón flotante desde móvil y escritorio.

## Funcionalidades

- Navegación responsive con menú móvil accesible (apertura/cierre suave, `Escape`, clic fuera y `aria-expanded`).
- Fallback sin JavaScript: `css/noscript.css` muestra la navegación completa y oculta el botón hamburguesa.
- Secciones: inicio, nosotros, menú con seis productos, beneficios, promoción, galería, testimonios, pedido y contacto.
- Botones de producto que precargan el formulario, resaltan la selección y llevan el foco al nombre.
- Validación de nombre, teléfono y producto con mensajes claros y `aria-invalid`.
  - El teléfono admite `+`, espacios, paréntesis, puntos y guiones, pero exige entre **8 y 15 dígitos** reales.
- Generación del mensaje y apertura de WhatsApp (`wa.me`) sin backend.
- Si `WHATSAPP_NUMBER` sigue siendo el placeholder, se muestra un aviso visible y no se abre una URL inválida.
- Animaciones de entrada con `IntersectionObserver` y clases CSS (sin saltos de layout).
- Soporte completo de `prefers-reduced-motion: reduce`.

## Accesibilidad

- `skip-link` para saltar al contenido principal.
- Landmarks semánticos (`header`, `nav`, `main`, `section`, `footer`), jerarquía de encabezados y textos alternativos.
- Atributos ARIA en el menú móvil, estrellas de valoración y regiones de estado (`role="status"`, `aria-live`).
- Foco visible global y contraste de foco adaptado a fondos claros y oscuros.
- Objetivos táctiles de al menos 44 px en controles clave (menú, scroll cue y WhatsApp flotante).
- Formularios con `label`, `autocomplete`, `inputmode` y ayudas descriptivas.

## Animaciones

- **Hero:** entrada escalonada con `heroFadeUp`.
- **Scroll reveal:** `data-reveal="up|left|right|zoom"` y `data-reveal-delay="0..3"`; el JS añade `.reveal` solo si hay `IntersectionObserver` y el usuario no pidió movimiento reducido.
- **Microinteracciones:** elevación de tarjetas, zoom de imágenes, sello giratorio y pulso del botón flotante.
- Los efectos *hover* se limitan a dispositivos con puntero fino; en táctil se usan estados `:active` discretos.
- Con `prefers-reduced-motion: reduce` se desactivan animaciones, transiciones, parallax y desplazamientos.

## Seguridad y alcance

- Sin base de datos, autenticación, pagos, panel administrativo ni claves API.
- `Content-Security-Policy` y `Referrer-Policy` en `index.html`.
- Sanitización de entradas, límites `maxlength` y apertura segura de enlaces (`noopener,noreferrer`).
- Para despliegue, refuerza las cabeceras HTTP: `X-Frame-Options: DENY` o `frame-ancestors 'none'`, `X-Content-Type-Options: nosniff` y `Strict-Transport-Security`.
- No publiques datos personales o credenciales sin autorización. Precios, datos comerciales y reseñas son contenido demostrativo.
