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

  function setFormStatus(message, isSuccess = false, actionUrl = "") {
    const status = $("#form-message");
    if (!status) return;

    status.textContent = message;
    status.classList.toggle("success", isSuccess);
    status.classList.remove("is-animated");

    if (message && !prefersReducedMotion()) {
      void status.offsetWidth;
      status.classList.add("is-animated");
    }

    if (actionUrl && /^https:\/\/wa\.me\/\d+/.test(actionUrl)) {
      const link = document.createElement("a");
      link.href = actionUrl;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = "Abrir WhatsApp ↗";
      status.appendChild(link);
    }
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
      return { opened: false, blocked: false, url: "" };
    }

    const number = normalizeWhatsAppNumber(WHATSAPP_NUMBER);
    const url = `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
    const popup = window.open(url, "_blank", "noopener,noreferrer");

    if (!popup) {
      const blockedMsg = "El navegador bloqueó la ventana emergente. Usa el enlace directo:";
      setFormStatus(blockedMsg, false, url);
      if (source === "floating") {
        showToast("No pudimos abrir WhatsApp automáticamente. Usa el enlace en la sección de pedido.");
      }
      return { opened: false, blocked: true, url };
    }

    return { opened: true, blocked: false, url };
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
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const progress =
        maxScroll > 0 ? Math.min(Math.max(window.scrollY / maxScroll, 0), 1) : 0;
      header.style.setProperty("--scroll-progress", progress.toFixed(4));
      ticking = false;
    };

    const requestUpdate = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate, { passive: true });
  }

  function initActiveNav() {
    const links = $$("#nav-links a[href^='#']");
    if (!links.length || !("IntersectionObserver" in window)) return;

    const sectionPairs = links
      .map((link) => {
        const id = link.getAttribute("href");
        const section = id && id.length > 1 ? $(id) : null;
        return section ? { link, section } : null;
      })
      .filter(Boolean);

    if (!sectionPairs.length) return;

    const setActive = (activeSection) => {
      sectionPairs.forEach(({ link, section }) => {
        const isCurrent = section === activeSection;
        if (!link.classList.contains("nav-cta")) {
          link.classList.toggle("is-active", isCurrent);
        }
        if (isCurrent) {
          link.setAttribute("aria-current", "location");
        } else {
          link.removeAttribute("aria-current");
        }
      });
    };

    const visibleSections = new Set();

    const syncFromScroll = () => {
      if (window.scrollY < 140) {
        setActive(null);
        return;
      }
      const atBottom =
        window.scrollY + window.innerHeight >=
        document.documentElement.scrollHeight - 24;
      if (atBottom) {
        setActive(sectionPairs[sectionPairs.length - 1].section);
        return;
      }
      const current = sectionPairs.find(({ section }) =>
        visibleSections.has(section)
      );
      if (current) {
        setActive(current.section);
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            visibleSections.add(entry.target);
          } else {
            visibleSections.delete(entry.target);
          }
        });
        syncFromScroll();
      },
      {
        rootMargin: "-28% 0px -55% 0px",
        threshold: 0
      }
    );

    sectionPairs.forEach(({ section }) => observer.observe(section));
    window.addEventListener("scroll", syncFromScroll, { passive: true });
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
          select.classList.remove("is-prefilled");
          if (!prefersReducedMotion()) {
            void select.offsetWidth;
          }
          select.classList.add("is-prefilled");
          window.setTimeout(() => select.classList.remove("is-prefilled"), 1400);
          showToast(`${product} lista para tu pedido.`);
        }

        orderSection.scrollIntoView({ behavior: getScrollBehavior(), block: "start" });
        nameInput.focus({ preventScroll: true });
      });
    });
  }

  /* ========================================================================
     07. Validación y envío del formulario
     ======================================================================== */

  function buildOrderMessage({ name, phone, product, size, quantity, details }) {
    const isMenuInquiry = product === "Quiero consultar el menú";
    return [
      "¡Hola, Forno Rosso! Quiero consultar/realizar un pedido.",
      `Nombre: ${name}`,
      `Teléfono: ${phone}`,
      `Producto: ${product}`,
      !isMenuInquiry && size ? `Tamaño: ${size}` : "",
      !isMenuInquiry && quantity ? `Cantidad: ${quantity}` : "",
      details ? `Detalles: ${details}` : ""
    ]
      .filter(Boolean)
      .join("\n");
  }

  function isSelectOptionValue(select, value) {
    if (!select || !value) return false;
    return Array.from(select.options).some(
      (option) => option.value !== "" && option.value === value
    );
  }

  function initOrderForm() {
    const form = $("#order-form");
    if (!form) return;

    const fields = {
      name: form.elements.name,
      phone: form.elements.phone,
      product: form.elements.product,
      size: form.elements.size,
      quantity: form.elements.quantity,
      details: form.elements.details
    };

    if (
      !fields.name ||
      !fields.phone ||
      !fields.product ||
      !fields.size ||
      !fields.quantity ||
      !fields.details
    ) {
      return;
    }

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
      const size = sanitizeText(fields.size.value, 40);
      const parsedQty = Number.parseInt(fields.quantity.value, 10);
      const details = sanitizeText(fields.details.value, 300);

      clearFieldErrors(form);

      const nameIsValid = name.length >= 2;
      const phoneIsValid = isValidPhone(phone);
      const productIsValid = isSelectOptionValue(fields.product, product);
      const sizeIsValid = isSelectOptionValue(fields.size, size);
      const quantityIsValid =
        Number.isInteger(parsedQty) && parsedQty >= 1 && parsedQty <= 10;

      markFieldValidity(fields.name, nameIsValid);
      markFieldValidity(fields.phone, phoneIsValid);
      markFieldValidity(fields.product, productIsValid);
      markFieldValidity(fields.size, sizeIsValid);
      markFieldValidity(fields.quantity, quantityIsValid);

      if (
        !nameIsValid ||
        !phoneIsValid ||
        !productIsValid ||
        !sizeIsValid ||
        !quantityIsValid
      ) {
        const errors = [];
        if (!nameIsValid) errors.push("tu nombre (mínimo 2 caracteres)");
        if (!phoneIsValid) {
          errors.push(
            `tu teléfono (entre ${MIN_PHONE_DIGITS} y ${MAX_PHONE_DIGITS} dígitos, con indicativo)`
          );
        }
        if (!productIsValid) errors.push("el producto que deseas");
        if (!sizeIsValid) errors.push("el tamaño");
        if (!quantityIsValid) errors.push("una cantidad entre 1 y 10");

        setFormStatus(`Revisa ${errors.join(", ")}.`, false);

        if (!prefersReducedMotion()) {
          [
            [fields.name, nameIsValid],
            [fields.phone, phoneIsValid],
            [fields.product, productIsValid],
            [fields.size, sizeIsValid],
            [fields.quantity, quantityIsValid]
          ].forEach(([field, valid]) => {
            if (valid) return;
            field.classList.remove("is-shaking");
            void field.offsetWidth;
            field.classList.add("is-shaking");
            window.setTimeout(() => field.classList.remove("is-shaking"), 340);
          });
        }

        if (!nameIsValid) fields.name.focus();
        else if (!phoneIsValid) fields.phone.focus();
        else if (!productIsValid) fields.product.focus();
        else if (!sizeIsValid) fields.size.focus();
        else fields.quantity.focus();

        return;
      }

      const message = buildOrderMessage({
        name,
        phone,
        product,
        size,
        quantity: parsedQty,
        details
      });

      const result = openWhatsApp(message, "form");
      if (result.opened) {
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
        element.style.removeProperty("--reveal-delay");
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
        const intersecting = entries.filter((entry) => entry.isIntersecting);
        if (!intersecting.length) return;

        intersecting.forEach((entry, index) => {
          const delayMs = intersecting.length > 1 ? Math.min(index, 5) * 85 : 0;
          entry.target.style.setProperty("--reveal-delay", `${delayMs}ms`);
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

  function initImageFallbacks() {
    $$("img").forEach((img) => {
      if (img.complete && img.naturalWidth === 0) {
        img.classList.add("is-broken");
        return;
      }
      img.addEventListener(
        "error",
        () => {
          img.classList.add("is-broken");
        },
        { once: true }
      );
    });
  }

  function initHeroParallax() {
    const hero = $(".hero");
    if (!hero) return;

    let ticking = false;

    const update = () => {
      ticking = false;
      if (prefersReducedMotion()) {
        hero.style.setProperty("--hero-parallax", "0px");
        return;
      }
      const limit = hero.offsetHeight + 120;
      if (window.scrollY > limit) return;
      const offset = Math.min(Math.max(window.scrollY * 0.18, 0), 90);
      hero.style.setProperty("--hero-parallax", `${offset.toFixed(1)}px`);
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

    const handleMotionChange = () => update();
    if (typeof reducedMotion.addEventListener === "function") {
      reducedMotion.addEventListener("change", handleMotionChange);
    } else {
      reducedMotion.addListener(handleMotionChange);
    }
  }

  function init() {
    initMobileMenu();
    initHeaderState();
    initActiveNav();
    initHeroParallax();
    initProductButtons();
    initOrderForm();
    initFloatingWhatsApp();
    initScrollReveal();
    initImageFallbacks();
    initFooterYear();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
