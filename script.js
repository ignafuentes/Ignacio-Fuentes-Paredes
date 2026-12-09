{
  // ── Contact / Contacto ────────────────────────────────────
  // email: where the contact form is delivered (via FormSubmit.co).
  // linkedin: optional; if filled, a LinkedIn button appears next to the form.
  const CONTACTO = {
    email: "fuentesparedesignacio@gmail.com",
    linkedin: "" // e.g. "https://www.linkedin.com/in/your-user"
  };

  // ── KPIs / Resultados ─────────────────────────────────────
  // Fill in the real numbers and the cards show them big, with before → after.
  // Rellena las cifras reales y las tarjetas las muestran en grande, con antes → después.
  //   before / after: números (p. ej. 18 y 27)   unit: "%", " min", etc.
  //   delta: texto libre si solo sabes la subida (p. ej. "+9 pts", "x1,7", "+25%")
  //   period: periodo (p. ej. "3 meses" / "3 months")
  // Si se deja todo vacío, la tarjeta muestra la tendencia sin cifra.
  const KPIS = [
    { href: "#automatizaciones", tab: "t-seg", trend: "up",
      label: { en: "Email open rate", es: "Open rate de emails" },
      source: { en: "Segmentation automation", es: "Automatización de segmentación" },
      before: null, after: null, unit: "%", delta: "", period: { en: "", es: "" } },
    { href: "#automatizaciones", tab: "t-seg", trend: "up",
      label: { en: "Conversion rate", es: "% de conversión" },
      source: { en: "Segmentation automation", es: "Automatización de segmentación" },
      before: null, after: null, unit: "%", delta: "", period: { en: "", es: "" } },
    { href: "#ch-title", trend: "win",
      label: { en: "Retention and LTV", es: "Retención y LTV" },
      source: { en: "Meta Ads vs Google Ads", es: "Meta Ads frente a Google Ads" },
      qual: { en: "Meta > Google", es: "Meta > Google" },
      before: null, after: null, unit: "%", delta: "", period: { en: "", es: "" } },
    { href: "#automatizaciones", tab: "t-report", trend: "down",
      label: { en: "Time per leadership report", es: "Tiempo por reporte a dirección" },
      source: { en: "Reporting automation", es: "Automatización de reportes" },
      qual: { en: "Automated", es: "Automático" },
      before: null, after: null, unit: " min", delta: "", period: { en: "", es: "" } }
  ];

  const ES = window.I18N_ES || {};
  let lang = "en";

  // ── Static text: English comes from the HTML, Spanish from i18n.js ──
  const EN = { title: document.title, description: document.querySelector('meta[name="description"]').content };
  const textEls = [...document.querySelectorAll("[data-i18n]")];
  const ariaEls = [...document.querySelectorAll("[data-i18n-aria]")];
  const altEls = [...document.querySelectorAll("[data-i18n-alt]")];
  textEls.forEach(el => { EN[el.dataset.i18n] ??= el.innerHTML; });
  ariaEls.forEach(el => { EN["aria:" + el.dataset.i18nAria] ??= el.getAttribute("aria-label"); });
  altEls.forEach(el => { EN["alt:" + el.dataset.i18nAlt] ??= el.alt; });

  const applyStatic = () => {
    const es = lang === "es";
    textEls.forEach(el => { const k = el.dataset.i18n; el.innerHTML = es && ES[k] ? ES[k] : EN[k]; });
    ariaEls.forEach(el => { const k = el.dataset.i18nAria; el.setAttribute("aria-label", es && ES[k] ? ES[k] : EN["aria:" + k]); });
    altEls.forEach(el => { const k = el.dataset.i18nAlt; el.alt = es && ES[k] ? ES[k] : EN["alt:" + k]; });
    document.documentElement.lang = lang;
    document.title = es ? ES.title : EN.title;
    document.querySelector('meta[name="description"]').content = es ? ES.description : EN.description;
  };

  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const L = o => (o && typeof o === "object" && "en" in o ? o[lang] : o);

  // ── Contact ───────────────────────────────────────────────
  const renderContact = () => {
    const box = document.getElementById("contact-links");
    box.innerHTML = CONTACTO.linkedin
      ? `<a class="button" href="${esc(CONTACTO.linkedin)}" rel="noopener">${lang === "es" ? "Escríbeme en LinkedIn" : "Message me on LinkedIn"}</a>`
      : "";
  };

  const MSG = {
    en: { req: "Please fill in company, subject and message.", mail: "That email doesn't look right. Check it or leave it blank.",
          sending: "Sending…", ok: "Message sent. Thanks, I'll get back to you soon.",
          err: "The message couldn't be sent. Write to me directly at", send: "Send message" },
    es: { req: "Rellena empresa, asunto y mensaje.", mail: "Ese email no parece correcto. Revísalo o déjalo en blanco.",
          sending: "Enviando…", ok: "Mensaje enviado. Gracias, te responderé pronto.",
          err: "No se ha podido enviar el mensaje. Escríbeme directamente a", send: "Enviar mensaje" }
  };
  const REASONS = { job: "Oferta de empleo", application: "Candidatura", project: "Proyecto o colaboración", other: "Otro" };
  const form = document.getElementById("cform");
  const status = document.getElementById("cf-status");
  const say = (text, cls) => { status.className = "fstatus " + (cls || ""); status.innerHTML = text; };
  form.addEventListener("input", e => { if (e.target.getAttribute("aria-invalid") === "true") e.target.removeAttribute("aria-invalid"); });
  form.addEventListener("submit", async e => {
    e.preventDefault();
    const m = MSG[lang];
    const f = Object.fromEntries(new FormData(form));
    if (f._honey) return;
    let bad = false;
    ["company", "subject", "message"].forEach(n => {
      const el = form.elements[n]; const empty = !el.value.trim();
      el.setAttribute("aria-invalid", String(empty)); if (empty) bad = true;
    });
    if (bad) { say(m.req, "err"); form.querySelector('[aria-invalid="true"]').focus(); return; }
    const em = form.elements.email;
    const badMail = em.value.trim() && !em.checkValidity();
    em.setAttribute("aria-invalid", String(!!badMail));
    if (badMail) { say(m.mail, "err"); em.focus(); return; }

    const btn = form.querySelector("button[type=submit]");
    btn.disabled = true; say(m.sending);
    const body = {
      _subject: `Portfolio · ${REASONS[f.reason] ? REASONS[f.reason] + " · " : ""}${f.company.trim()} · ${f.subject.trim()}`,
      _template: "table",
      _captcha: "false",
      Motivo: REASONS[f.reason] ? REASONS[f.reason] : "—",
      Empresa: f.company.trim(),
      Asunto: f.subject.trim(),
      Mensaje: f.message.trim(),
      "Email de contacto": f.email.trim() || "—",
      "Teléfono": f.phone.trim() || "—"
    };
    if (f.email.trim()) body._replyto = f.email.trim();
    try {
      const r = await fetch(`https://formsubmit.co/ajax/${CONTACTO.email}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(body)
      });
      const data = await r.json().catch(() => ({}));
      if (!r.ok || String(data.success) !== "true") throw new Error(data.message || r.status);
      form.reset();
      form.querySelectorAll("[aria-invalid]").forEach(el => el.removeAttribute("aria-invalid"));
      say(m.ok, "ok");
    } catch (err) {
      const href = `mailto:${CONTACTO.email}?subject=${encodeURIComponent(body._subject)}&body=${encodeURIComponent(
        `${body.Mensaje}\n\n${body.Empresa}\n${f.email.trim()}\n${f.phone.trim()}`)}`;
      say(`${m.err} <a href="${esc(href)}">${esc(CONTACTO.email)}</a>`, "err");
    } finally {
      btn.disabled = false;
    }
  });

  // ── Segmentation dots ─────────────────────────────────────
  const dots = document.querySelector(".dots");
  const chosen = new Set([3, 4, 13, 14, 15, 24, 25, 26, 27, 35, 36, 37, 46, 47]);
  dots.innerHTML = Array.from({ length: 50 }, (_, i) => `<i class="${chosen.has(i) ? "in" : ""}"></i>`).join("");

  // ── Onboarding Locker: before / after ─────────────────────
  const pasos = [
    { t: { en: "Personal details", es: "Datos personales" }, d: { en: "ID and contact", es: "Identificación y contacto" } },
    { t: { en: "Verification selfie", es: "Selfie de verificación" }, d: { en: "Identity check", es: "Validación de identidad" } },
    { t: { en: "Review screen", es: "Pantalla de revisión" }, d: { en: "Check the selfie before continuing", es: "Revisar la selfie antes de continuar" }, k: "add", only: "despues" },
    { t: { en: "Tax address", es: "Dirección fiscal" }, d: { en: "If different, attach proof", es: "Si difiere, adjuntar un justificante" }, dAntes: { en: "No option to provide proof", es: "Sin opción de aportar justificante" }, k: "mod" },
    { t: { en: "Extra question", es: "Pregunta adicional" }, d: { en: "Removed to simplify the ending", es: "Eliminada para simplificar el final" }, dAntes: { en: "Part of the final step", es: "Parte del cierre del alta" }, k: "del" },
    { t: { en: "Sign-up complete", es: "Alta completada" }, d: { en: "Account ready", es: "Cuenta lista" } }
  ];
  const lista = document.getElementById("steps");
  const botones = document.querySelectorAll(".toggle button");
  let version = "despues";
  const pintar = () => {
    let n = 0;
    const despues = version === "despues";
    lista.innerHTML = pasos
      .filter(p => !(p.only && p.only !== version))
      .map(p => {
        const k = despues ? (p.k || "") : "";
        const num = k === "del" ? "–" : ++n;
        const desc = !despues && p.dAntes ? L(p.dAntes) : L(p.d);
        return `<li class="${k}"><b>${num}</b><div><span>${L(p.t)}</span><small>${desc}</small></div></li>`;
      }).join("");
    botones.forEach(b => b.setAttribute("aria-pressed", String(b.dataset.v === version)));
  };
  botones.forEach(b => b.addEventListener("click", () => { version = b.dataset.v; pintar(); }));

  // ── AI automations: input → AI → output ───────────────
  const flujos = {
    "t-seg": {
      inTitle: { en: "Customer base", es: "Base de clientes" },
      campos: [
        [{ en: "Data", es: "Datos" }, { en: "Holdings across the whole base by product", es: "Posiciones de toda la base por producto" }],
        [{ en: "Grouping", es: "Agrupación" }, { en: "Large groups: funds, brokerage, deposits", es: "Grandes grupos: fondos, bróker, depósitos" }],
        [{ en: "Detail", es: "Detalle" }, { en: "Specific products within each group", es: "Productos específicos dentro de cada grupo" }]
      ],
      paso: { en: "Visual segmentation", es: "Segmentación visual" },
      out: {
        en: `<h4>Customer base map</h4>
          <p class="h">What % of the base invests in each product</p>
          <div class="seg"><span>Funds</span><i style="--v:78%"></i><span>Brokerage</span><i style="--v:52%"></i><span>Deposits</span><i style="--v:64%"></i></div>
          <div class="persona"><b>Buyer persona by segment</b><small>Who invests in each group and how to talk to them</small></div>
          <span class="cta">Extract emails for ML</span>`,
        es: `<h4>Mapa de la base</h4>
          <p class="h">Qué % de la base invierte en cada producto</p>
          <div class="seg"><span>Fondos</span><i style="--v:78%"></i><span>Bróker</span><i style="--v:52%"></i><span>Depósitos</span><i style="--v:64%"></i></div>
          <div class="persona"><b>Buyer persona por segmento</b><small>Quién invierte en cada grupo y cómo hablarle</small></div>
          <span class="cta">Extraer emails para ML</span>`
      },
      resultados: () => {
        const o = kpiValue(KPIS[0]), c = kpiValue(KPIS[1]);
        return lang === "es"
          ? ["Campañas dirigidas a cada segmento", o ? `Open rate: ${o}` : "Sube el open rate", c ? `Conversión: ${c}` : "Sube el % de conversión"]
          : ["Campaigns targeted to each segment", o ? `Open rate: ${o}` : "Higher open rate", c ? `Conversion: ${c}` : "Higher conversion rate"];
      },
      texto: {
        en: "Shows the whole customer base visually: what percentage invests in each product and the buyer persona of each group. A section for ML extracts those customers' emails to run campaigns with greater impact.",
        es: "Muestra de forma visual toda la base de clientes, qué porcentaje invierte en cada producto y el buyer persona de cada grupo. Un apartado para ML extrae los emails de esos clientes para lanzar campañas con más impacto."
      }
    },
    "t-report": {
      inTitle: { en: "Queries and rules", es: "Consultas y reglas" },
      campos: [
        [{ en: "Input", es: "Entrada" }, { en: "Queries we provide", es: "Queries que facilitamos" }],
        [{ en: "Rules", es: "Reglas" }, { en: "An extensive set of defined rules", es: "Un conjunto amplio de reglas definidas" }],
        [{ en: "Request", es: "Petición" }, { en: "What leadership asks for in each report", es: "Lo que pide dirección en cada reporte" }]
      ],
      paso: { en: "Automated report", es: "Reporte automático" },
      out: {
        en: `<h4>Leadership report</h4><p class="h">Key data, visual and ready to present</p>`,
        es: `<h4>Reporte para dirección</h4><p class="h">Datos clave, en visual y listos para presentar</p>`
      },
      outExtra: `<div class="kpis"><span><i></i>KPI</span><span><i></i>KPI</span><span><i></i>KPI</span></div>
        <svg class="mini" viewBox="0 0 200 50" preserveAspectRatio="none" aria-hidden="true"><path d="M0 42 L30 36 L60 38 L90 26 L120 28 L150 16 L200 8"/></svg>`,
      resultados: {
        en: ["Visual report for the board", "Data tailored to each request", "No manual assembly"],
        es: ["Reporte visual para la directiva", "Datos adaptados a cada petición", "Sin montarlo a mano"]
      },
      texto: {
        en: "From the queries we provide, it generates a visual report for the board with all the key data, tailored to what they ask for. It runs on an extensive set of rules.",
        es: "A partir de las queries que facilitamos genera un reporte visual para la directiva con todos los datos importantes, adaptado a lo que piden. Funciona con un conjunto amplio de reglas."
      }
    },
    "t-landing": {
      inTitle: { en: "Brief", es: "Briefing" },
      campos: [
        [{ en: "Goal", es: "Objetivo" }, { en: "Get sign-ups for a new fund", es: "Captar registros para un nuevo fondo" }],
        [{ en: "Audience", es: "Audiencia" }, { en: "Savers aged 30 to 45", es: "Ahorradores de 30 a 45 años" }],
        [{ en: "Offer", es: "Oferta" }, { en: "Invest from small amounts", es: "Inversión desde importes bajos" }]
      ],
      paso: { en: "Structure and content", es: "Estructura y contenido" },
      out: {
        en: `<h4>Generated landing page</h4><p class="h">Start investing without needing big capital</p><p>Sections: value proposition, how it works in three steps, FAQ and sign-up form.</p><span class="cta">I want to start</span>`,
        es: `<h4>Landing generada</h4><p class="h">Empieza a invertir sin necesitar un gran capital</p><p>Secciones: propuesta de valor, cómo funciona en tres pasos, preguntas frecuentes y formulario de registro.</p><span class="cta">Quiero empezar</span>`
      }
    },
    "t-copy": {
      inTitle: { en: "Offer and audience", es: "Oferta y audiencia" },
      campos: [
        [{ en: "Proposition", es: "Propuesta" }, { en: "Brokerage with clear fees", es: "Bróker con comisiones claras" }],
        [{ en: "Audience", es: "Público" }, { en: "Investors who trade every month", es: "Inversores que operan cada mes" }],
        [{ en: "Format", es: "Formato" }, { en: "Headline, description and CTA", es: "Titular, descripción y CTA" }]
      ],
      paso: { en: "Variant generation", es: "Generación de variantes" },
      out: {
        en: `<h4>Copy variants</h4><div class="variant"><small>Variant A · direct</small>Trade knowing exactly what you pay</div><div class="variant"><small>Variant B · benefit</small>More control over every trade</div><div class="variant"><small>Variant C · call to action</small>Open your brokerage account today</div>`,
        es: `<h4>Variantes de copy</h4><div class="variant"><small>Variante A · directa</small>Opera en bolsa sabiendo lo que pagas</div><div class="variant"><small>Variante B · beneficio</small>Más control sobre cada operación</div><div class="variant"><small>Variante C · llamada a la acción</small>Abre tu cuenta de bróker hoy</div>`
      }
    },
    "t-fichas": {
      inTitle: { en: "Property form", es: "Formulario del inmueble" },
      campos: [
        [{ en: "Type", es: "Tipo" }, { en: "3-bedroom flat", es: "Piso de 3 dormitorios" }],
        [{ en: "Area", es: "Zona" }, { en: "Residential neighbourhood, Madrid", es: "Barrio residencial, Madrid" }],
        [{ en: "Extras", es: "Extras" }, { en: "Terrace and garage", es: "Terraza y garaje" }]
      ],
      paso: { en: "Listing and pitch", es: "Ficha y propuesta" },
      out: {
        en: `<h4>Listing and location page</h4><p class="h">Family flat with terrace and garage</p><p><strong>Ideal buyer:</strong> a family looking for outdoor space without leaving the city.</p><div class="pages"><span>Madrid</span><span>Neighbourhood</span><span>Flats with terrace</span></div>`,
        es: `<h4>Ficha y página por ubicación</h4><p class="h">Piso familiar con terraza y garaje</p><p><strong>Comprador ideal:</strong> familia que busca espacio exterior sin salir de la ciudad.</p><div class="pages"><span>Madrid</span><span>Barrio</span><span>Pisos con terraza</span></div>`
      }
    }
  };
  const tabs = [...document.querySelectorAll('[role="tab"]')];
  const panel = document.getElementById("flow");
  let actual = "t-seg";
  const mostrar = id => {
    actual = id;
    const f = flujos[id];
    const res = typeof f.resultados === "function" ? f.resultados() : L(f.resultados);
    panel.innerHTML =
      (f.texto ? `<p class="flow-text">${L(f.texto)}</p>` : "") +
      `<div class="panel"><h4>${L(f.inTitle)}</h4>${f.campos.map(([a, b]) => `<div class="field"><span>${L(a)}</span>${L(b)}</div>`).join("")}</div>` +
      `<div class="engine"><b>${lang === "es" ? "IA" : "AI"}<br><small>${L(f.paso)}</small></b></div>` +
      `<div class="panel out">${L(f.out)}${f.outExtra || ""}</div>` +
      (res ? `<div class="results"><b>${lang === "es" ? "Resultados" : "Results"}</b>${res.map(r => `<span>${r}</span>`).join("")}</div>` : "");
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

  // ── Results cards ─────────────────────────────────────────
  const num = n => Number(n).toLocaleString(lang === "es" ? "es-ES" : "en-GB");
  const kpiValue = k => {
    const has = k.before != null && k.after != null;
    if (has) return `${num(k.after)}${k.unit || ""}`;
    if (k.delta) return k.delta;
    return "";
  };
  const renderKpis = () => {
    document.getElementById("kpis").innerHTML = KPIS.map((k, i) => {
      const has = k.before != null && k.after != null;
      const val = kpiValue(k);
      const up = k.trend !== "down";
      const trendTxt = k.trend === "win" ? "" : (up ? (lang === "es" ? "Incremento" : "Increase") : (lang === "es" ? "Reducción" : "Reduction"));
      const big = val
        ? `<span class="kv">${esc(val)}</span>`
        : `<span class="kv q">${k.qual ? esc(L(k.qual)) : trendTxt}</span>`;
      const arrow = k.trend === "win" ? "" : `<i class="arr ${up ? "" : "dn"}" aria-hidden="true"></i>`;
      const max = has ? Math.max(k.before, k.after) || 1 : 0;
      const bars = has
        ? `<div class="kb"><span>${lang === "es" ? "Antes" : "Before"}</span><i style="--v:${(k.before / max) * 100}%"></i><em>${num(k.before)}${k.unit || ""}</em>
           <span>${lang === "es" ? "Después" : "After"}</span><i class="now" style="--v:${(k.after / max) * 100}%"></i><em>${num(k.after)}${k.unit || ""}</em></div>`
        : (k.delta && k.trend !== "win" ? "" : "");
      const per = L(k.period) ? `<small class="kp">${esc(L(k.period))}</small>` : "";
      return `<a class="kpi" href="${k.href}" data-tab="${k.tab || ""}" style="--i:${i}">
        <small class="ks">${esc(L(k.source))}</small>
        <div class="kt">${arrow}${big}</div>
        <b class="kl">${esc(L(k.label))}</b>${bars}${per}</a>`;
    }).join("");
  };
  document.getElementById("kpis").addEventListener("click", e => {
    const a = e.target.closest(".kpi"); if (a && a.dataset.tab) mostrar(a.dataset.tab);
  });

  // ── Language switch ───────────────────────────────────────
  const langBtns = document.querySelectorAll(".lang button");
  const setLang = l => {
    lang = l === "es" ? "es" : "en";
    applyStatic();
    pintar();
    mostrar(actual);
    renderContact();
    renderKpis();
    langBtns.forEach(b => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
  };
  langBtns.forEach(b => b.addEventListener("click", () => setLang(b.dataset.lang)));
  // English is always the default; Spanish only via the switch or ?lang=es
  try { localStorage.removeItem("lang"); } catch (e) {}
  setLang(new URLSearchParams(location.search).get("lang") === "es" ? "es" : "en");

  // ── Floating contact button: visible after the hero, hidden at the form ──
  const floatBtn = document.querySelector(".float-cta");
  const seen = new Map();
  const floatObs = new IntersectionObserver(entries => {
    entries.forEach(en => seen.set(en.target, en.isIntersecting));
    floatBtn.classList.toggle("show", ![...seen.values()].some(Boolean));
  }, { threshold: 0 });
  // Hidden on the hero, during the scroll story (it has its own CTA) and at the form
  [".hero", ".story-track", "#contacto"].forEach(q => { const el = document.querySelector(q); if (el) { seen.set(el, q === ".hero"); floatObs.observe(el); } });

  // ── Nav: highlight the visible section ────────────────────
  const navLinks = [...document.querySelectorAll(".bar nav a")];
  const navObs = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      navLinks.forEach(a => a.classList.toggle("on", a.getAttribute("href") === "#" + en.target.id));
    });
  }, { rootMargin: "-40% 0px -55% 0px" });
  navLinks.forEach(a => { const s = document.querySelector(a.getAttribute("href")); if (s) navObs.observe(s); });
}
