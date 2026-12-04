# Forno Rosso — Landing Page

Landing Page académica para una pizzería ficticia. Desarrollada con HTML5, CSS3 y JavaScript vanilla, sin frameworks ni base de datos.

## Estructura

- `index.html`: estructura semántica y contenido.
- `css/styles.css`: estilos, diseño responsive y accesibilidad visual.
- `js/script.js`: menú móvil, selección de producto y validación del formulario.
- `img/`: carpeta reservada para recursos gráficos locales.

## Cómo ejecutar

Abre `index.html` en un navegador. Para desarrollo local también puedes usar la extensión Live Server de Visual Studio Code.

## Configuración antes de publicar

1. En `js/script.js`, reemplaza `57XXXXXXXXXX` por el número comercial de WhatsApp autorizado, con indicativo y solo dígitos.
2. Sustituye ubicación, horario, teléfono y redes sociales de ejemplo en `index.html`.
3. Verifica y actualiza precios, tamaños, disponibilidad y condiciones de promociones.
4. Los testimonios incluidos son ficticios y están marcados como ejemplos; reemplázalos solo por reseñas reales autorizadas.
5. Las fotografías se cargan desde Unsplash mediante URLs de imágenes con tamaño y formato optimizados. Para producción, revisa las condiciones de uso y considera alojar versiones WebP locales en `img/`.
6. Revisa todos los enlaces y prueba el formulario desde móvil y escritorio.

## Funcionalidades

- Navegación responsive con menú móvil.
- Secciones de negocio, menú con seis productos, beneficios, promoción, galería, testimonios y contacto.
- Botones de producto que precargan el formulario.
- Validación de nombre, teléfono y producto.
- Generación de mensaje y apertura de WhatsApp.
- Sin almacenamiento ni envío automático de datos: el usuario revisa y envía el mensaje en WhatsApp.

## Seguridad y alcance

No contiene base de datos, autenticación, pagos, panel administrativo ni claves API. No se deben publicar datos personales o credenciales sin autorización. Los precios, datos comerciales y reseñas son contenido demostrativo, no información de un negocio real.
