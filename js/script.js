// Configuración: reemplaza este número por el WhatsApp comercial autorizado.
// Debe incluir indicativo de país, solo números. Ejemplo Colombia: 57 + número.
const WHATSAPP_NUMBER = "57XXXXXXXXXX";

const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");

menuToggle.addEventListener("click", () => {
  const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Abrir menú" : "Cerrar menú");
  navLinks.classList.toggle("open", !isOpen);
});

navLinks.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    navLinks.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Abrir menú");
  });
});

document.querySelectorAll("[data-product]").forEach((button) => {
  button.addEventListener("click", () => {
    const product = button.dataset.product;
    document.querySelector("#customer-product").value = product;
    document.querySelector("#pedido").scrollIntoView({ behavior: "smooth" });
    document.querySelector("#customer-name").focus({ preventScroll: true });
  });
});

function openWhatsApp(message) {
  if (!/^57\d{10}$/.test(WHATSAPP_NUMBER)) {
    const status = document.querySelector("#form-message");
    status.textContent = "El WhatsApp del negocio aún no está configurado. Reemplaza WHATSAPP_NUMBER en js/script.js por el número comercial autorizado (57 + 10 dígitos).";
    status.classList.remove("success");
    return;
  }
  const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  window.open(url, "_blank", "noopener,noreferrer");
}

document.querySelector("#order-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const status = document.querySelector("#form-message");
  const name = form.elements.name.value.trim();
  const phone = form.elements.phone.value.trim();
  const product = form.elements.product.value;
  const details = form.elements.details.value.trim();

  if (name.length < 2 || !/^[+\d\s()-]{7,20}$/.test(phone) || !product) {
    status.textContent = "Revisa tu nombre, teléfono y producto. Completa los campos obligatorios.";
    status.classList.remove("success");
    if (name.length < 2) form.elements.name.focus();
    else if (!/^[+\d\s()-]{7,20}$/.test(phone)) form.elements.phone.focus();
    else form.elements.product.focus();
    return;
  }

  const message = [
    "¡Hola, Forno Rosso! Quiero consultar/realizar un pedido.",
    `Nombre: ${name}`,
    `Teléfono: ${phone}`,
    `Producto: ${product}`,
    details ? `Detalles: ${details}` : ""
  ].filter(Boolean).join("\n");

  status.textContent = "Preparando tu mensaje de WhatsApp…";
  status.classList.add("success");
  openWhatsApp(message);
});

const floatingWhatsApp = document.querySelector("#floating-whatsapp");
floatingWhatsApp.addEventListener("click", (event) => {
  event.preventDefault();
  openWhatsApp("¡Hola, Forno Rosso! Quisiera conocer el menú y las promociones disponibles.");
});

document.querySelector("#year").textContent = new Date().getFullYear();
