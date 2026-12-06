/* ==========================================================================
   FORNO ROSSO — LÓGICA DE LA LANDING
   --------------------------------------------------------------------------
   Módulos:
   01. Configuración y utilidades
   02. Avisos (toast y estado del formulario)
   03. WhatsApp
   04. Menú móvil
   05. Header al hacer scroll
   06. Selección de producto
   07. Validación y envío del formulario
   08. Botón flotante de WhatsApp
   09. Animaciones de entrada (IntersectionObserver)
   10. Año del footer e inicialización
   ========================================================================== */

(() => {
  "use strict";

  /* ========================================================================
     01. Configuración y utilidades
     ======================================================================== */

  // Reemplaza este valor por el número comercial autorizado.
  // Formato recomendado: indicativo de país + número, solo dígitos.
  // Ejemplos válidos: 573001234567 (Colombia), 5215512345678 (México), 34600123456 (España).
  const WHATSAPP_NUMBER = "57XXXXXXXXXX";

  const MIN_PHONE_DIGITS = 8;
  const MAX_PHONE_DIGITS = 15;
  const TOAST_DURATION = 5200;
  const MOBILE_NAV_QUERY = "(max-width: 860px)";
  const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

  const reducedMotion = window.matchMedia(REDUCED_MOTION_QUERY);
  const mobileNavQuery = window.matchMedia(MOBILE_NAV_QUERY);

  let toastTimer = null;

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  /**
   * Limpia texto libre: quita caracteres de control, colapsa espacios y limita
   * la longitud para que nunca se genere un mensaje desproporcionado.
   */
  function sanitizeText(value, maxLength) {
    return String(value ?? "")
      .replace(/[\u0000-\u001F\u007F]/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, maxLength);
  }

  /** Deja sólo dígitos: acepta “+”, espacios, paréntesis, puntos y guiones. */
  function normalizeWhatsAppNumber(value) {
    return String(value ?? "").replace(/[\s()+.\-]/g, "");
  }

  /**
   * Acepta cualquier indicativo internacional válido (E.164 sin “+”):
   * entre 8 y 15 dígitos y sin empezar por cero. El placeholder “X” falla.
   */
  function isWhatsAppConfigured() {
    const number = normalizeWhatsAppNumber(WHATSAPP_NUMBER);
    return !/[X]/i.test(number) && /^[1-9]\d{7,14}$/.test(number);
  }

  /**
   * Valida un teléfono “humano”: permite +, espacios, paréntesis, puntos y
   * guiones, pero exige una cantidad real de dígitos (8–15).
   */
  function isValidPhone(phone) {
    const raw = String(phone ?? "").trim();
    if (!/^\+?[\d\s().\-]+$/.test(raw)) return false;

    const digits = raw.replace(/\D/g, "");
    if (digits.length < MIN_PHONE_DIGITS || digits.length > MAX_PHONE_DIGITS) return false;

    // Evita cadenas como “00000000”, que pasan el conteo pero no son reales.
    return /[1-9]/.test(digits);
  }

  function getScrollBehavior() {
    return reducedMotion.matches ? "auto" : "smooth";
  }

  function prefersReducedMotion() {
    return reducedMotion.matches;
  }

  /* ========================================================================
     02. Avisos: toast visible y estado del formulario
     ======================================================================== */

  function hideToast() {
    const toast = $("#toast-notice");
    if (!toast) return;
    toast.hidden = true;
    if (toastTimer) {
      clearTimeout(toastTimer);
      toastTimer = null;
    }
  }

  /**
   * Muestra un aviso fijo y visible incluso si el formulario está fuera de
   * pantalla. Se anuncia mediante role="status" + aria-live="polite".
   */
  function showToast(message) {
    const toast = $("#toast-notice");
    if (!toast) return;

    if (toastTimer) clearTimeout(toastTimer);
    toast.hidden = false;
    toast.textContent = message;

    toastTimer = setTimeout(hideToast, TOAST_DURATION);
  }

  function setFormStatus(message, isSuccess = false) {
    const status = $("#form-message");
    if (!status) return;

    status.textContent = message;
    status.classList.toggle("success", isSuccess);
  }

  function markFieldValidity(field, isValid) {
    if (!field) return;
    if (isValid) {
      field.removeAttribute("aria-invalid");
    } else {
      field.setAttribute("aria-invalid", "true");
    }
  }

  function clearFieldErrors(form) {
    $$("[aria-invalid]", form).forEach((field) => field.removeAttribute("aria-invalid"));
  }

  /* ========================================================================
     03. WhatsApp
     ======================================================================== */

  const NOT_CONFIGURED_MESSAGE =
    "El WhatsApp del negocio aún no está configurado. Reemplaza WHATSAPP_NUMBER en js/script.js por el número comercial autorizado.";

  /**
   * Abre WhatsApp con el mensaje indicado. Si el número sigue siendo el
   * placeholder, muestra un aviso visible (toast) y devuelve false.
   */
  function openWhatsApp(message, source = "form") {
    if (!isWhatsAppConfigured()) {
      if (source === "floating") {
        showToast(NOT_CONFIGURED_MESSAGE);
      }
      // El estado del formulario también queda actualizado para cuando el
      // usuario llegue a la sección de pedido.
      setFormStatus(NOT_CONFIGURED_MESSAGE, false);
      return false;
    }

    const number = normalizeWhatsAppNumber(WHATSAPP_NUMBER);
    const url = `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
    window.open(url, "_blank", "noopener,noreferrer");
    return true;
  }

  /* ========================================================================
     04. Menú móvil
     ======================================================================== */

  function initMobileMenu() {
    const toggle = $(".menu-toggle");
    const nav = $("#nav-links");
    if (!toggle || !nav) return;

    const setMenuState = (isOpen, { returnFocus = false } = {}) => {
      toggle.setAttribute("aria-expanded", String(isOpen));
      toggle.setAttribute("aria-label", isOpen ? "Cerrar menú" : "Abrir menú");
      nav.classList.toggle("open", isOpen);

      if (!isOpen && returnFocus) toggle.focus();
    };

    const closeMenu = ({ returnFocus = false } = {}) => {
      setMenuState(false, { returnFocus });
    };

    toggle.addEventListener("click", () => {
      const isOpen = toggle.getAttribute("aria-expanded") === "true";
      setMenuState(!isOpen);
    });

    $$("a", nav).forEach((link) => {
      link.addEventListener("click", () => closeMenu());
    });

    // Cerrar al tocar fuera del panel.
    document.addEventListener("pointerdown", (event) => {
      if (toggle.getAttribute("aria-expanded") !== "true") return;
      if (nav.contains(event.target) || toggle.contains(event.target)) return;
      closeMenu();
    });

    // Escape cierra el menú y devuelve el foco al botón.
    document.addEventListener("keydown", (event) => {
      if (event.key !== "Escape") return;
      if (toggle.getAttribute("aria-expanded") === "true") {
        closeMenu({ returnFocus: true });
      } else {
        hideToast();
      }
    });

    // Si se pasa a escritorio con el menú abierto, se restablece.
    const handleViewportChange = (event) => {
      if (!event.matches) closeMenu();
    };

    if (typeof mobileNavQuery.addEventListener === "function") {
      mobileNavQuery.addEventListener("change", handleViewportChange);
    } else {
      mobileNavQuery.addListener(handleViewportChange);
    }
  }

  /* ========================================================================
     05. Header al hacer scroll
     ======================================================================== */

  function initHeaderState() {
    const header = $(".site-header");
    if (!header) return;

    let ticking = false;

    const update = () => {
      header.classList.toggle("is-scrolled", window.scrollY > 8);
      ticking = false;
    };

    update();
    window.addEventListener(
      "scroll",
      () => {
        if (ticking) return;
        ticking = true;
        window.requestAnimationFrame(update);
      },
      { passive: true }
    );
  }

  /* ========================================================================
     06. Selección de producto desde las tarjetas del menú
     ======================================================================== */

  function initProductButtons() {
    const select = $("#customer-product");
    const orderSection = $("#pedido");
    const nameInput = $("#customer-name");
    if (!select || !orderSection || !nameInput) return;

    $$("[data-product]").forEach((button) => {
      button.addEventListener("click", () => {
        const product = (button.dataset.product || "").trim();
        if (!product) return;

        const option = Array.from(select.options).find(
          (item) => item.value === product || item.text.trim() === product
        );

        if (option) {
          select.value = option.value || option.text;
          select.dispatchEvent(new Event("change", { bubbles: true }));
          select.classList.add("is-prefilled");
          window.setTimeout(() => select.classList.remove("is-prefilled"), 1400);
        }

        orderSection.scrollIntoView({ behavior: getScrollBehavior(), block: "start" });
        nameInput.focus({ preventScroll: true });
      });
    });
  }

  /* ========================================================================
     07. Validación y envío del formulario
     ======================================================================== */

  function buildOrderMessage({ name, phone, product, details }) {
    return [
      "¡Hola, Forno Rosso! Quiero consultar/realizar un pedido.",
      `Nombre: ${name}`,
      `Teléfono: ${phone}`,
      `Producto: ${product}`,
      details ? `Detalles: ${details}` : ""
    ]
      .filter(Boolean)
      .join("\n");
  }

  function initOrderForm() {
    const form = $("#order-form");
    if (!form) return;

    const fields = {
      name: form.elements.name,
      phone: form.elements.phone,
      product: form.elements.product,
      details: form.elements.details
    };

    if (!fields.name || !fields.phone || !fields.product || !fields.details) return;

    // Al corregir un campo, se retira el estado de error inmediatamente.
    form.addEventListener("input", (event) => {
      if (event.target.matches("input, select, textarea")) {
        event.target.removeAttribute("aria-invalid");
      }
    });

    form.addEventListener("change", (event) => {
      if (event.target.matches("input, select, textarea")) {
        event.target.removeAttribute("aria-invalid");
      }
    });

    form.addEventListener("submit", (event) => {
      event.preventDefault();

      const name = sanitizeText(fields.name.value, 80);
      const phone = sanitizeText(fields.phone.value, 24);
      const product = sanitizeText(fields.product.value, 80);
      const details = sanitizeText(fields.details.value, 300);

      clearFieldErrors(form);

      const nameIsValid = name.length >= 2;
      const phoneIsValid = isValidPhone(phone);
      const productIsValid = product.length > 0;

      markFieldValidity(fields.name, nameIsValid);
      markFieldValidity(fields.phone, phoneIsValid);
      markFieldValidity(fields.product, productIsValid);

      if (!nameIsValid || !phoneIsValid || !productIsValid) {
        const errors = [];
        if (!nameIsValid) errors.push("tu nombre (mínimo 2 caracteres)");
        if (!phoneIsValid) {
          errors.push(
            `tu teléfono (entre ${MIN_PHONE_DIGITS} y ${MAX_PHONE_DIGITS} dígitos, con indicativo)`
          );
        }
        if (!productIsValid) errors.push("el producto que deseas");

        setFormStatus(`Revisa ${errors.join(", ")}.`, false);

        if (!nameIsValid) fields.name.focus();
        else if (!phoneIsValid) fields.phone.focus();
        else fields.product.focus();

        return;
      }

      const message = buildOrderMessage({ name, phone, product, details });

      if (openWhatsApp(message, "form")) {
        setFormStatus("Preparando tu mensaje de WhatsApp…", true);
      }
    });
  }

  /* ========================================================================
     08. Botón flotante de WhatsApp
     ======================================================================== */

  function initFloatingWhatsApp() {
    const floating = $("#floating-whatsapp");
    if (!floating) return;

    floating.addEventListener("click", (event) => {
      // Si el número no está configurado, el toast fijo es la vía visible.
      // El href="#pedido" queda como fallback sin JavaScript.
      event.preventDefault();

      openWhatsApp(
        "¡Hola, Forno Rosso! Quisiera conocer el menú y las promociones disponibles.",
        "floating"
      );
    });
  }

  /* ========================================================================
     09. Animaciones de entrada con IntersectionObserver
     ======================================================================== */

  function initScrollReveal() {
    const targets = $$("[data-reveal]");
    if (!targets.length) return;

    const showAll = () => {
      targets.forEach((element) => {
        element.classList.add("reveal", "is-visible");
      });
    };

    // Sin IntersectionObserver o con movimiento reducido, todo visible.
    if (prefersReducedMotion() || !("IntersectionObserver" in window)) {
      showAll();
      return;
    }

    targets.forEach((element) => element.classList.add("reveal"));

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -40px 0px"
      }
    );

    targets.forEach((element) => observer.observe(element));

    // Si el usuario activa “reducir movimiento” en caliente, se muestra todo.
    const handleMotionChange = (event) => {
      if (!event.matches) return;
      observer.disconnect();
      showAll();
    };

    if (typeof reducedMotion.addEventListener === "function") {
      reducedMotion.addEventListener("change", handleMotionChange);
    } else {
      reducedMotion.addListener(handleMotionChange);
    }
  }

  /* ========================================================================
     10. Año del footer e inicialización
     ======================================================================== */

  function initFooterYear() {
    const yearElement = $("#year");
    if (yearElement) {
      yearElement.textContent = String(new Date().getFullYear());
    }
  }

  function init() {
    initMobileMenu();
    initHeaderState();
    initProductButtons();
    initOrderForm();
    initFloatingWhatsApp();
    initScrollReveal();
    initFooterYear();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
