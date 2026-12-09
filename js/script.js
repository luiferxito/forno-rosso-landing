/* ==========================================================================
   FORNO ROSSO — LÓGICA INTERACTIVA (ES6+ VANILLA)
   --------------------------------------------------------------------------
   Módulos:
   01. Configuración y utilidades
   02. Avisos (toast y estado del formulario)
   03. WhatsApp (serialización de URL y apertura segura)
   04. Menú móvil accesible (teclado, Escape y gestión de foco)
   05. Header al hacer scroll y navegación activa
   06. Selección de producto desde tarjetas del menú
   07. Validación inline y envío del formulario de pedido
   08. Botón flotante de WhatsApp
   09. Animaciones de entrada (IntersectionObserver) y parallax
   10. Imágenes, año del footer e inicialización
   ========================================================================== */

(() => {
  "use strict";

  /* ========================================================================
     01. Configuración y utilidades
     ======================================================================== */

  // Número comercial de WhatsApp en formato internacional sin "+" (E.164).
  const WHATSAPP_NUMBER = "573001234567";
  const MIN_PHONE_DIGITS = 8;
  const MAX_PHONE_DIGITS = 15;
  const MAX_DETAILS_LENGTH = 300;
  const TOAST_DURATION = 5200;

  const MOBILE_NAV_QUERY = "(max-width: 860px)";
  const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

  const reducedMotion = window.matchMedia(REDUCED_MOTION_QUERY);
  const mobileNavQuery = window.matchMedia(MOBILE_NAV_QUERY);

  let toastTimer = null;

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  const sanitizeText = (value, maxLength) =>
    String(value ?? "")
      .replace(/[\u0000-\u001F\u007F]/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, maxLength);

  const normalizeWhatsAppNumber = (value) =>
    String(value ?? "").replace(/[\s()+.\-]/g, "");

  const isWhatsAppConfigured = () => {
    const number = normalizeWhatsAppNumber(WHATSAPP_NUMBER);
    return !/X/i.test(number) && /^[1-9]\d{7,14}$/.test(number);
  };

  const isValidPhone = (phone) => {
    const raw = String(phone ?? "").trim();
    if (!/^\+?[\d\s().\-]+$/.test(raw)) return false;

    const digits = raw.replace(/\D/g, "");
    if (digits.length < MIN_PHONE_DIGITS || digits.length > MAX_PHONE_DIGITS) {
      return false;
    }

    return /[1-9]/.test(digits);
  };

  const prefersReducedMotion = () => reducedMotion.matches;

  const getScrollBehavior = () => (prefersReducedMotion() ? "auto" : "smooth");

  /* ========================================================================
     02. Avisos: toast visible y estado del formulario
     ======================================================================== */

  const hideToast = () => {
    const toast = $("#toast-notice");
    if (!toast) return;
    toast.hidden = true;
    if (toastTimer !== null) {
      window.clearTimeout(toastTimer);
      toastTimer = null;
    }
  };

  const showToast = (message) => {
    const toast = $("#toast-notice");
    if (!toast || !message) return;

    if (toastTimer !== null) {
      window.clearTimeout(toastTimer);
    }
    toast.hidden = false;
    toast.textContent = message;
    toastTimer = window.setTimeout(hideToast, TOAST_DURATION);
  };

  const setFormStatus = (message, isSuccess = false, actionUrl = "") => {
    const status = $("#form-message");
    if (!status) return;

    status.textContent = message;
    status.classList.toggle("success", isSuccess);
    status.classList.remove("is-animated");

    if (message && !prefersReducedMotion()) {
      void status.offsetWidth;
      status.classList.add("is-animated");
    }

    if (actionUrl && /^https:\/\/wa\.me\/\d+\?text=/.test(actionUrl)) {
      const link = document.createElement("a");
      link.href = actionUrl;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = "Abrir en WhatsApp ↗";
      status.appendChild(link);
    }
  };

  /* ========================================================================
     03. WhatsApp
     ======================================================================== */

  const NOT_CONFIGURED_MESSAGE =
    "El WhatsApp del negocio aún no está configurado. Reemplaza WHATSAPP_NUMBER en js/script.js por el número comercial autorizado.";

  const buildWhatsAppUrl = (message) => {
    if (!isWhatsAppConfigured()) return "";
    const number = normalizeWhatsAppNumber(WHATSAPP_NUMBER);
    return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
  };

  const openWhatsApp = (message, source = "form") => {
    const url = buildWhatsAppUrl(message);
    if (!url) {
      if (source === "floating") showToast(NOT_CONFIGURED_MESSAGE);
      setFormStatus(NOT_CONFIGURED_MESSAGE, false);
      return { opened: false, blocked: false, url: "" };
    }

    let popup = null;
    try {
      popup = window.open(url, "_blank", "noopener,noreferrer");
    } catch {
      popup = null;
    }

    if (!popup) {
      setFormStatus(
        "No pudimos abrir la pestaña automáticamente. Continúa aquí:",
        false,
        url
      );
      if (source === "floating") {
        showToast("Usa el enlace en la sección de pedido para abrir WhatsApp.");
      }
      return { opened: false, blocked: true, url };
    }

    return { opened: true, blocked: false, url };
  };

  /* ========================================================================
     04. Menú móvil accesible (Escape, foco y trap dentro del drawer)
     ======================================================================== */

  function initMobileMenu() {
    const toggle = $(".menu-toggle");
    const nav = $("#nav-links");
    if (!toggle || !nav) return;

    const menuLinks = $$("a", nav);
    const isMenuOpen = () => toggle.getAttribute("aria-expanded") === "true";

    const setMenuState = (open, { moveFocusIntoNav = false, returnFocus = false } = {}) => {
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
      nav.classList.toggle("open", open);

      if (open && moveFocusIntoNav && menuLinks.length > 0) {
        void nav.offsetWidth;
        menuLinks[0].focus();
      } else if (!open && returnFocus) {
        toggle.focus();
      }
    };

    const closeMenu = ({ returnFocus = false } = {}) => {
      if (!isMenuOpen()) return;
      setMenuState(false, { returnFocus });
    };

    toggle.addEventListener("click", (event) => {
      const nextOpen = !isMenuOpen();
      const triggeredByKeyboard = event.detail === 0;
      setMenuState(nextOpen, {
        moveFocusIntoNav: nextOpen && triggeredByKeyboard && mobileNavQuery.matches,
        returnFocus: false
      });
    });

    menuLinks.forEach((link) => {
      link.addEventListener("click", () => closeMenu());
    });

    document.addEventListener("pointerdown", (event) => {
      if (!isMenuOpen()) return;
      if (nav.contains(event.target) || toggle.contains(event.target)) return;
      closeMenu();
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        if (isMenuOpen()) {
          event.preventDefault();
          closeMenu({ returnFocus: true });
        } else {
          hideToast();
        }
        return;
      }

      if (
        event.key !== "Tab" ||
        !isMenuOpen() ||
        !mobileNavQuery.matches ||
        menuLinks.length === 0
      ) {
        return;
      }

      const focusable = [toggle, ...menuLinks];
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;

      if (event.shiftKey && (active === first || !nav.contains(active) && active !== toggle)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    });

    mobileNavQuery.addEventListener?.("change", (event) => {
      if (!event.matches) closeMenu();
    });
  }

  /* ========================================================================
     05. Header al hacer scroll y navegación activa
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
        const href = link.getAttribute("href");
        const targetId = href && href.length > 1 ? href.slice(1) : "";
        const section = targetId ? document.getElementById(targetId) : null;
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
        const product = sanitizeText(button.dataset.product, 80);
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
     07. Validación inline y envío del formulario
     ======================================================================== */

  const buildOrderMessage = ({ name, phone, product, size, quantity, details }) => {
    const isMenuInquiry = product === "Quiero consultar el menú";
    return [
      "¡Hola, Forno Rosso! Quiero consultar/realizar un pedido.",
      `Nombre: ${name}`,
      `Teléfono: ${phone}`,
      `Pedido: ${product}`,
      !isMenuInquiry && size ? `Tamaño: ${size}` : "",
      !isMenuInquiry && quantity ? `Cantidad: ${quantity}` : "",
      details ? `Detalles: ${details}` : ""
    ]
      .filter(Boolean)
      .join("\n");
  };

  const isSelectOptionValue = (select, value) =>
    Boolean(
      select &&
        value &&
        Array.from(select.options).some(
          (option) => option.value !== "" && option.value === value
        )
    );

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

    const allFields = Object.values(fields);
    if (allFields.some((field) => !field)) return;

    const errorSlots = new Map();

    allFields.forEach((field) => {
      const errorId = `${field.id}-error`;
      let errorEl = document.getElementById(errorId);
      if (!errorEl) {
        errorEl = document.createElement("p");
        errorEl.id = errorId;
        errorEl.className = "field-error";
        errorEl.hidden = true;

        const hintEl =
          field === fields.phone ? document.getElementById("phone-hint") : null;
        const anchor = hintEl ?? field;
        anchor.insertAdjacentElement("afterend", errorEl);
      }

      const describedBy = (field.getAttribute("aria-describedby") || "")
        .split(/\s+/)
        .filter(Boolean);
      if (!describedBy.includes(errorId)) {
        describedBy.push(errorId);
        field.setAttribute("aria-describedby", describedBy.join(" "));
      }

      errorSlots.set(field, errorEl);
    });

    const validateField = (field) => {
      switch (field) {
        case fields.name: {
          const value = sanitizeText(field.value, 80);
          return value.length >= 2
            ? { valid: true, message: "", value }
            : {
                valid: false,
                message: "Ingresa tu nombre (mínimo 2 caracteres).",
                value
              };
        }
        case fields.phone: {
          const value = sanitizeText(field.value, 24);
          return isValidPhone(value)
            ? { valid: true, message: "", value }
            : {
                valid: false,
                message: `Ingresa un teléfono válido (${MIN_PHONE_DIGITS} a ${MAX_PHONE_DIGITS} dígitos).`,
                value
              };
        }
        case fields.product: {
          const value = sanitizeText(field.value, 80);
          return isSelectOptionValue(field, value)
            ? { valid: true, message: "", value }
            : {
                valid: false,
                message: "Selecciona una pizza o consulta del menú.",
                value
              };
        }
        case fields.size: {
          const value = sanitizeText(field.value, 40);
          return isSelectOptionValue(field, value)
            ? { valid: true, message: "", value }
            : {
                valid: false,
                message: "Selecciona un tamaño válido.",
                value
              };
        }
        case fields.quantity: {
          const parsed = Number.parseInt(field.value, 10);
          return Number.isInteger(parsed) && parsed >= 1 && parsed <= 10
            ? { valid: true, message: "", value: parsed }
            : {
                valid: false,
                message: "Ingresa una cantidad entre 1 y 10.",
                value: parsed
              };
        }
        case fields.details: {
          const rawLength = String(field.value ?? "").trim().length;
          const value = sanitizeText(field.value, MAX_DETAILS_LENGTH);
          return rawLength <= MAX_DETAILS_LENGTH
            ? { valid: true, message: "", value }
            : {
                valid: false,
                message: `Máximo ${MAX_DETAILS_LENGTH} caracteres en detalles.`,
                value
              };
        }
        default:
          return { valid: true, message: "", value: "" };
      }
    };

    const renderFieldState = (field, { valid, message }, { shake = false } = {}) => {
      const errorEl = errorSlots.get(field);
      if (valid) {
        field.removeAttribute("aria-invalid");
        if (errorEl) {
          errorEl.textContent = "";
          errorEl.hidden = true;
        }
        return;
      }

      field.setAttribute("aria-invalid", "true");
      if (errorEl) {
        errorEl.textContent = message;
        errorEl.hidden = false;
      }

      if (shake && !prefersReducedMotion()) {
        field.classList.remove("is-shaking");
        void field.offsetWidth;
        field.classList.add("is-shaking");
        window.setTimeout(() => field.classList.remove("is-shaking"), 340);
      }
    };

    let hasSubmitted = false;

    const handleLiveValidation = (event) => {
      const target = event.target;
      if (!errorSlots.has(target)) return;
      if (!hasSubmitted && target.getAttribute("aria-invalid") !== "true") return;
      renderFieldState(target, validateField(target));
    };

    form.addEventListener("input", handleLiveValidation);
    form.addEventListener("change", handleLiveValidation);

    form.addEventListener(
      "blur",
      (event) => {
        const target = event.target;
        if (!errorSlots.has(target)) return;
        if (!hasSubmitted && String(target.value ?? "").trim() === "") return;
        renderFieldState(target, validateField(target));
      },
      true
    );

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      hasSubmitted = true;

      const results = new Map(allFields.map((field) => [field, validateField(field)]));
      const invalidFields = [];

      results.forEach((result, field) => {
        renderFieldState(field, result, { shake: !result.valid });
        if (!result.valid) invalidFields.push(field);
      });

      if (invalidFields.length > 0) {
        setFormStatus(
          "Por favor corrige los campos marcados antes de continuar.",
          false
        );
        invalidFields[0].focus();
        return;
      }

      const message = buildOrderMessage({
        name: results.get(fields.name).value,
        phone: results.get(fields.phone).value,
        product: results.get(fields.product).value,
        size: results.get(fields.size).value,
        quantity: results.get(fields.quantity).value,
        details: results.get(fields.details).value
      });

      const { opened, url } = openWhatsApp(message, "form");
      if (opened) {
        setFormStatus("Pedido listo. Abriendo WhatsApp…", true, url);
      }
    });
  }

  /* ========================================================================
     08. Botón flotante de WhatsApp
     ======================================================================== */

  function initFloatingWhatsApp() {
    const floating = $("#floating-whatsapp");
    if (!floating) return;

    const floatingMessage =
      "¡Hola, Forno Rosso! Quisiera conocer el menú y las promociones disponibles.";
    const url = buildWhatsAppUrl(floatingMessage);

    if (url) {
      floating.href = url;
      floating.target = "_blank";
      floating.rel = "noopener noreferrer";
      return;
    }

    floating.addEventListener("click", (event) => {
      event.preventDefault();
      openWhatsApp(floatingMessage, "floating");
    });
  }

  /* ========================================================================
     09. Animaciones de entrada con IntersectionObserver y parallax
     ======================================================================== */

  function initScrollReveal() {
    const targets = $$("[data-reveal]");
    if (!targets.length) return;

    const showAll = () => {
      targets.forEach((element) => {
        element.style.removeProperty("--reveal-delay");
        element.classList.add("reveal", "is-visible", "reveal-done");
      });
    };

    if (prefersReducedMotion() || !("IntersectionObserver" in window)) {
      showAll();
      return;
    }

    const pending = new Set(targets);
    targets.forEach((element) => element.classList.add("reveal"));

    let observer = null;

    const finalizeReveal = (element, delayMs) => {
      let finished = false;
      const done = () => {
        if (finished) return;
        finished = true;
        element.style.removeProperty("--reveal-delay");
        element.classList.add("reveal-done");
      };

      const onEnd = (event) => {
        if (event.target !== element) return;
        element.removeEventListener("transitionend", onEnd);
        done();
      };

      element.addEventListener("transitionend", onEnd);
      window.setTimeout(done, delayMs + 950);
    };

    const revealBatch = (elements) => {
      if (!elements.length) return;

      elements.forEach((element, index) => {
        if (!pending.has(element)) return;
        pending.delete(element);

        const attrDelay = Number.parseInt(element.dataset.revealDelay ?? "", 10);
        const stepIndex = Number.isInteger(attrDelay) ? attrDelay : index;
        const delayMs = elements.length > 1 ? Math.min(Math.max(stepIndex, 0), 5) * 75 : 0;

        element.style.setProperty("--reveal-delay", `${delayMs}ms`);
        element.classList.add("is-visible");
        observer?.unobserve(element);
        finalizeReveal(element, delayMs);
      });

      if (pending.size === 0) {
        cleanupListeners();
      }
    };

    const revealVisibleFallback = () => {
      if (pending.size === 0) return;
      const viewHeight = window.innerHeight || document.documentElement.clientHeight;
      const toReveal = [];

      pending.forEach((element) => {
        const rect = element.getBoundingClientRect();
        if (rect.top <= viewHeight - 8) {
          toReveal.push(element);
        }
      });

      revealBatch(toReveal);
    };

    let scrollTicking = false;
    const onScrollOrResize = () => {
      if (scrollTicking || pending.size === 0) return;
      scrollTicking = true;
      window.requestAnimationFrame(() => {
        scrollTicking = false;
        revealVisibleFallback();
      });
    };

    const cleanupListeners = () => {
      window.removeEventListener("scroll", onScrollOrResize);
      window.removeEventListener("resize", onScrollOrResize);
      window.removeEventListener("hashchange", onScrollOrResize);
    };

    observer = new IntersectionObserver(
      (entries) => {
        const intersecting = entries
          .filter((entry) => entry.isIntersecting)
          .map((entry) => entry.target);
        revealBatch(intersecting);
      },
      {
        threshold: 0.04,
        rootMargin: "0px 0px -12px 0px"
      }
    );

    window.requestAnimationFrame(() => {
      targets.forEach((element) => observer.observe(element));
      revealVisibleFallback();
    });

    window.addEventListener("scroll", onScrollOrResize, { passive: true });
    window.addEventListener("resize", onScrollOrResize, { passive: true });
    window.addEventListener("hashchange", onScrollOrResize);

    reducedMotion.addEventListener?.("change", (event) => {
      if (!event.matches) return;
      observer?.disconnect();
      cleanupListeners();
      pending.clear();
      showAll();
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

    reducedMotion.addEventListener?.("change", update);
  }

  /* ========================================================================
     10. Imágenes, año del footer e inicialización
     ======================================================================== */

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

  function initFooterYear() {
    const yearElement = $("#year");
    if (yearElement) {
      yearElement.textContent = String(new Date().getFullYear());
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
