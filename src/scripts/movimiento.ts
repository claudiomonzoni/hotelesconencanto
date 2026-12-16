/**
 * Movimiento del sitio
 * -----------------------------------------------------------------------------
 * Animaciones sutiles, iguales a las del prototipo de Open Design, hechas con
 * la API nativa del navegador (element.animate), sin librerías:
 *
 *   - Revelado: los bloques marcados con [data-revelar] suben y aparecen al
 *     entrar en pantalla, en cascada (70 ms entre uno y otro).
 *   - Extras al revelar:
 *       [data-revelar="fotos"]  la foto principal se aleja suavemente y la foto
 *                               pequeña aparece con un ligero rebote.
 *       [data-numero-capitulo]  el número gigante del capítulo sube despacio.
 *       .boton--whatsapp        una "respiración" para llamar la atención.
 *   - Entrada de portada: la foto de [data-zoom-entrada] se aleja al cargar.
 *   - Preguntas frecuentes: la respuesta se desliza al abrirse.
 *   - Diálogos (menú móvil): entran deslizándose, con sus enlaces en cascada.
 *
 * Los efectos de hover y de pulsación de botones son CSS (ver Boton.astro y
 * CapituloGuia.astro).
 *
 * Todo se desactiva con "reducir movimiento" del sistema. El estado inicial
 * oculto lo pone el CSS (_base.scss) solo cuando <html> tiene la clase
 * "con-movimiento", que se añade en LayoutBase antes de pintar la página.
 */

/** Curvas de aceleración (equivalentes a las de anime.js del prototipo). */
export const curvas = {
  /** Salida suave y larga: revelados y hovers. */
  salidaCuartica: "cubic-bezier(0.25, 1, 0.5, 1)",
  /** Salida más pausada: acercamientos de fotos. */
  salidaCubica: "cubic-bezier(0.33, 1, 0.68, 1)",
  /** Salida con pequeño rebote: elementos que "saltan" a su sitio. */
  salidaConRebote: "cubic-bezier(0.34, 1.56, 0.64, 1)",
  /** Entrada y salida suaves: respiración de botones. */
  vaivenSuave: "cubic-bezier(0.37, 0, 0.63, 1)",
} as const;

/** Distancia (px) que suben los bloques al revelarse. */
const desplazamientoRevelado = 28;
/** Retraso entre bloques que aparecen a la vez (efecto cascada). */
const retrasoCascada = 70;

/** ¿Se pueden animar cosas? (soporte del navegador y preferencia del usuario). */
export function hayMovimiento(): boolean {
  return (
    typeof Element.prototype.animate === "function" &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

// -----------------------------------------------------------------------------
// Revelado al hacer scroll
// -----------------------------------------------------------------------------

/** Anima un bloque y sus extras. `retraso` en milisegundos. */
function revelar(elemento: HTMLElement, retraso: number) {
  // Se marca de inmediato: el CSS deja de ocultarlo y `fill: backwards`
  // mantiene el estado inicial durante el retraso, sin parpadeos.
  elemento.dataset.revelado = "";
  elemento.animate(
    [
      { opacity: 0, transform: `translateY(${desplazamientoRevelado}px)` },
      { opacity: 1, transform: "none" },
    ],
    { duration: 850, delay: retraso, easing: curvas.salidaCuartica, fill: "backwards" },
  );

  // Fotos de capítulo: la principal se aleja y la pequeña aparece con rebote.
  if (elemento.dataset.revelar === "fotos") {
    const [fotoPrincipal, fotoDetalle] = elemento.querySelectorAll<HTMLImageElement>("img");
    fotoPrincipal?.animate([{ transform: "scale(1.06)" }, { transform: "scale(1)" }], {
      duration: 1600,
      delay: retraso,
      easing: curvas.salidaCubica,
    });
    if (fotoDetalle) {
      fotoDetalle.style.removeProperty("opacity");
      fotoDetalle.animate(
        [
          { opacity: 0, transform: "scale(0.82)" },
          { opacity: 1, transform: "scale(1)" },
        ],
        { duration: 800, delay: retraso + 380, easing: curvas.salidaConRebote, fill: "backwards" },
      );
    }
  }

  // Número gigante del capítulo: sube despacio detrás del título.
  elemento.querySelector("[data-numero-capitulo]")?.animate(
    [{ transform: "translateY(70px)" }, { transform: "none" }],
    { duration: 1500, delay: retraso, easing: curvas.salidaCubica },
  );

  // Botones de WhatsApp: una "respiración" cuando ya se ven.
  const botonesWhatsapp = elemento.matches(".boton--whatsapp")
    ? [elemento]
    : [...elemento.querySelectorAll<HTMLElement>(".boton--whatsapp")];
  botonesWhatsapp.forEach((boton) =>
    boton.animate([{ transform: "scale(1)" }, { transform: "scale(1.045)" }, { transform: "scale(1)" }], {
      duration: 900,
      delay: retraso + 650,
      easing: curvas.vaivenSuave,
    }),
  );
}

/** Observa los bloques [data-revelar] y los anima al entrar en pantalla. */
function iniciarRevelado() {
  const todos = [...document.querySelectorAll<HTMLElement>("[data-revelar]")];
  if (!("IntersectionObserver" in window)) {
    todos.forEach((elemento) => (elemento.dataset.revelado = ""));
    return;
  }

  // Si un bloque está dentro de otro, solo se anima el exterior. Los que ya
  // llegan revelados (la tarjeta que viaja en una transición) no se animan.
  const bloques = todos.filter(
    (elemento) => !todos.some((otro) => otro !== elemento && otro.contains(elemento)) && !("revelado" in elemento.dataset),
  );

  // La foto pequeña de cada capítulo espera oculta su propia animación.
  document
    .querySelectorAll<HTMLImageElement>('[data-revelar="fotos"] picture:nth-of-type(2) img')
    .forEach((foto) => (foto.style.opacity = "0"));

  const observador = new IntersectionObserver(
    (entradas) => {
      const visibles = entradas.filter((entrada) => entrada.isIntersecting).map((entrada) => entrada.target);
      visibles.forEach((elemento, posicion) => {
        observador.unobserve(elemento);
        revelar(elemento as HTMLElement, posicion * retrasoCascada);
      });
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
  );
  bloques.forEach((bloque) => observador.observe(bloque));
}

// -----------------------------------------------------------------------------
// Otros movimientos
// -----------------------------------------------------------------------------

/** La foto de portada se aleja lentamente al cargar la página. */
function iniciarZoomDePortada() {
  document.querySelectorAll("[data-zoom-entrada]").forEach((contenedor) => {
    contenedor.querySelector("img")?.animate([{ transform: "scale(1.08)" }, { transform: "scale(1)" }], {
      duration: 2200,
      easing: curvas.salidaCubica,
    });
  });
}

/** Las respuestas de las preguntas frecuentes se deslizan al abrirse. */
function iniciarRespuestasDesplegables() {
  document.addEventListener(
    "toggle",
    (evento) => {
      const detalles = evento.target as HTMLDetailsElement;
      if (!detalles.matches?.("[data-desplegable]") || !detalles.open) return;
      detalles.querySelector("[data-desplegable-contenido]")?.animate(
        [
          { opacity: 0, transform: "translateY(-6px)" },
          { opacity: 1, transform: "none" },
        ],
        { duration: 420, easing: curvas.salidaCuartica },
      );
    },
    true, // "toggle" no burbujea: se escucha en la fase de captura.
  );
}

/**
 * Entrada de un diálogo: se desliza desde arriba y sus enlaces aparecen en
 * cascada. Llamar justo después de dialog.showModal().
 */
export function animarDialogo(dialogo: HTMLDialogElement) {
  if (!hayMovimiento()) return;
  dialogo.animate(
    [
      { opacity: 0, transform: "translateY(-10px)" },
      { opacity: 1, transform: "none" },
    ],
    { duration: 380, easing: curvas.salidaCuartica },
  );
  [...dialogo.querySelectorAll("nav a")].slice(0, 12).forEach((enlace, posicion) =>
    enlace.animate(
      [
        { opacity: 0, transform: "translateY(10px)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: 500, delay: 120 + posicion * 45, easing: curvas.salidaCuartica, fill: "backwards" },
    ),
  );
}

/** Arranca todos los movimientos de la página (se llama una vez desde LayoutBase). */
export function iniciarMovimiento() {
  if (!hayMovimiento()) {
    document.documentElement.classList.remove("con-movimiento");
    return;
  }
  iniciarZoomDePortada();
  iniciarRevelado();
  iniciarRespuestasDesplegables();
}
