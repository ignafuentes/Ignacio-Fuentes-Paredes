{
  // ── Contacto ──────────────────────────────────────────────
  // Rellena estos datos y la sección "¿Hablamos?" aparecerá sola.
  // Si se dejan vacíos, la sección queda oculta (sin enlaces rotos).
  const CONTACTO = {
    linkedin: "", // p. ej. "https://www.linkedin.com/in/tu-usuario"
    email: ""     // p. ej. "nombre@dominio.com"
  };

  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const links = [];
  if (CONTACTO.linkedin) links.push(`<a class="button" href="${esc(CONTACTO.linkedin)}" rel="noopener">Escríbeme en LinkedIn</a>`);
  if (CONTACTO.email) links.push(`<a class="link" href="mailto:${esc(CONTACTO.email)}">${esc(CONTACTO.email)}</a>`);
  if (links.length) {
    document.getElementById("contact-links").innerHTML = links.join("");
    document.getElementById("contacto").hidden = false;
  }

  // ── Segmentación: base de clientes con un segmento resaltado ──
  const dots = document.querySelector(".dots");
  const chosen = new Set([3, 4, 13, 14, 15, 24, 25, 26, 27, 35, 36, 37, 46, 47]);
  dots.innerHTML = Array.from({ length: 50 }, (_, i) => `<i class="${chosen.has(i) ? "in" : ""}"></i>`).join("");

  // ── Onboarding Locker: antes / después ─────────────────────
  const pasos = [
    { t: "Datos personales", d: "Identificación y contacto" },
    { t: "Selfie de verificación", d: "Validación de identidad" },
    { t: "Pantalla de revisión", d: "Revisar la selfie antes de continuar", k: "add", only: "despues" },
    { t: "Dirección fiscal", d: "Si difiere, adjuntar un justificante", dAntes: "Sin opción de aportar justificante", k: "mod" },
    { t: "Pregunta adicional", d: "Eliminada para simplificar el final", k: "del" },
    { t: "Alta completada", d: "Cuenta lista" }
  ];
  const lista = document.getElementById("steps");
  const botones = document.querySelectorAll(".toggle button");
  const pintar = v => {
    let n = 0;
    lista.innerHTML = pasos
      .filter(p => !(p.only && p.only !== v))
      .map(p => {
        const despues = v === "despues";
        const k = despues ? (p.k || "") : "";
        const num = k === "del" ? "–" : ++n;
        const desc = !despues && p.dAntes ? p.dAntes : (!despues && p.k === "del" ? "Parte del cierre del alta" : p.d);
        return `<li class="${k}"><b>${num}</b><div><span>${p.t}</span><small>${desc}</small></div></li>`;
      }).join("");
    botones.forEach(b => b.setAttribute("aria-pressed", String(b.dataset.v === v)));
  };
  botones.forEach(b => b.addEventListener("click", () => pintar(b.dataset.v)));
  pintar("despues");

  // ── Automatizaciones: entrada → Claude → salida ─────────────
  const flujos = {
    "t-seg": {
      inTitle: "Base de clientes",
      campos: [["Datos", "Posiciones de toda la base por producto"], ["Agrupación", "Grandes grupos: fondos, bróker, depósitos"], ["Detalle", "Productos específicos dentro de cada grupo"]],
      paso: "Segmentación visual",
      out: `<h4>Mapa de la base</h4>
        <p class="h">Qué % de la base invierte en cada producto</p>
        <div class="seg"><span>Fondos</span><i style="--v:78%"></i><span>Bróker</span><i style="--v:52%"></i><span>Depósitos</span><i style="--v:64%"></i></div>
        <div class="persona"><b>Buyer persona por segmento</b><small>Quién invierte en cada grupo y cómo hablarle</small></div>
        <span class="cta">Extraer emails para ML</span>`,
      resultados: ["Campañas dirigidas a cada segmento", "Sube el open rate", "Sube el % de conversión"],
      texto: "Muestra de forma visual toda la base de clientes, qué porcentaje invierte en cada producto y el buyer persona de cada grupo. Un apartado para ML extrae los emails de esos clientes para lanzar campañas con más impacto."
    },
    "t-report": {
      inTitle: "Consultas y reglas",
      campos: [["Entrada", "Queries que facilitamos"], ["Reglas", "Un conjunto amplio de reglas definidas"], ["Petición", "Lo que pide dirección en cada reporte"]],
      paso: "Reporte automático",
      out: `<h4>Reporte para dirección</h4>
        <p class="h">Datos clave, en visual y listos para presentar</p>
        <div class="kpis"><span><i></i>KPI</span><span><i></i>KPI</span><span><i></i>KPI</span></div>
        <svg class="mini" viewBox="0 0 200 50" preserveAspectRatio="none" aria-hidden="true"><path d="M0 42 L30 36 L60 38 L90 26 L120 28 L150 16 L200 8"/></svg>`,
      resultados: ["Reporte visual para la directiva", "Datos adaptados a cada petición", "Sin montarlo a mano"],
      texto: "A partir de las queries que facilitamos genera un reporte visual para la directiva con todos los datos importantes, adaptado a lo que piden. Funciona con un conjunto amplio de reglas."
    },
    "t-landing": {
      inTitle: "Briefing",
      campos: [["Objetivo", "Captar registros para un nuevo fondo"], ["Audiencia", "Ahorradores de 30 a 45 años"], ["Oferta", "Inversión desde importes bajos"]],
      paso: "Estructura y contenido",
      out: `<h4>Landing generada</h4><p class="h">Empieza a invertir sin necesitar un gran capital</p><p>Secciones: propuesta de valor, cómo funciona en tres pasos, preguntas frecuentes y formulario de registro.</p><span class="cta">Quiero empezar</span>`
    },
    "t-copy": {
      inTitle: "Oferta y audiencia",
      campos: [["Propuesta", "Bróker con comisiones claras"], ["Público", "Inversores que operan cada mes"], ["Formato", "Titular, descripción y CTA"]],
      paso: "Generación de variantes",
      out: `<h4>Variantes de copy</h4><div class="variant"><small>Variante A · directa</small>Opera en bolsa sabiendo lo que pagas</div><div class="variant"><small>Variante B · beneficio</small>Más control sobre cada operación</div><div class="variant"><small>Variante C · llamada a la acción</small>Abre tu cuenta de bróker hoy</div>`
    },
    "t-fichas": {
      inTitle: "Formulario del inmueble",
      campos: [["Tipo", "Piso de 3 dormitorios"], ["Zona", "Barrio residencial, Madrid"], ["Extras", "Terraza y garaje"]],
      paso: "Ficha y propuesta",
      out: `<h4>Ficha y página por ubicación</h4><p class="h">Piso familiar con terraza y garaje</p><p><strong>Comprador ideal:</strong> familia que busca espacio exterior sin salir de la ciudad.</p><div class="pages"><span>Madrid</span><span>Barrio</span><span>Pisos con terraza</span></div>`
    }
  };
  const tabs = [...document.querySelectorAll('[role="tab"]')];
  const panel = document.getElementById("flow");
  const mostrar = id => {
    const f = flujos[id];
    panel.innerHTML =
      (f.texto ? `<p class="flow-text">${f.texto}</p>` : "") +
      `<div class="panel"><h4>${f.inTitle}</h4>${f.campos.map(([a, b]) => `<div class="field"><span>${a}</span>${b}</div>`).join("")}</div>` +
      `<div class="engine"><b>Claude<br><small>${f.paso}</small></b></div>` +
      `<div class="panel out">${f.out}</div>` +
      (f.resultados ? `<div class="results"><b>Resultados</b>${f.resultados.map(r => `<span>${r}</span>`).join("")}</div>` : "");
    panel.setAttribute("aria-labelledby", id);
    tabs.forEach(t => { const on = t.id === id; t.setAttribute("aria-selected", on); t.tabIndex = on ? 0 : -1; });
  };
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => mostrar(t.id));
    t.addEventListener("keydown", e => {
      const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (!d) return;
      const next = tabs[(i + d + tabs.length) % tabs.length];
      next.focus(); mostrar(next.id);
    });
  });
  mostrar("t-seg");

  // ── Navegación: resalta la sección visible ─────────────────
  const navLinks = [...document.querySelectorAll(".bar nav a")];
  const navObs = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      navLinks.forEach(a => a.classList.toggle("on", a.getAttribute("href") === "#" + en.target.id));
    });
  }, { rootMargin: "-40% 0px -55% 0px" });
  navLinks.forEach(a => { const s = document.querySelector(a.getAttribute("href")); if (s) navObs.observe(s); });
}
