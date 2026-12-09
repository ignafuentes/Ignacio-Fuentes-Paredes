# Ignacio Fuentes · Portfolio de Growth y Producto

Portfolio estático en inglés, con selector EN / ES en la barra superior. Siempre abre en inglés; para enlazar directamente en español añade `?lang=es` a la URL. Cada sección representa visualmente su contenido:

| Sección | Visual |
|---|---|
| Inicio | Trayectoria como curva de crecimiento que termina en el retrato |
| Cómo trabajo | Historia con scroll: cada punto es un cliente que pasa por visibilidad, segmentación, campaña, landing, medición y crecimiento |
| Resultados de un vistazo | Tarjetas de KPIs (open rate, conversión, Meta vs Google, tiempo por reporte) |
| Social media | Estrategia y promoción: funnel visibilidad → interés → captación |
| Del producto a la campaña | Segmentación → email → landing |
| Adquisición | Comparativa cualitativa Meta vs Google (retención y LTV) |
| Onboarding Locker | Móvil con el recorrido, botón Antes / Después |
| App España | Conexión España (Producto y Marketing) ↔ Portugal (IT) |
| Casos | Mini-gráfico por caso: captación, perfiles de riesgo, Seller/Vendor, formatos display |
| Automatizaciones con IA | Demo por pestañas (segmentación, reportes, landings, copies, fichas) con resultados |
| Trayectoria | Cronología tipo Gantt 2023–2026 y herramientas agrupadas |

## Archivos

- `index.html` — contenido en inglés
- `styles.css` — estilos (modo claro y oscuro automáticos). Paleta: cobalto `#2e46f5`, lima `#c8f560` y rosa `#ffc9dc` sobre azul noche `#0b1030`
- `script.js` — todo el JavaScript en un solo archivo: traducciones al español (arriba, objeto `I18N_ES`), historia animada con scroll, interacciones, contenido bilingüe del onboarding y las automatizaciones, y **datos de contacto**
- `ignacio-fuentes.png` — retrato

## Añadir las cifras de resultados (KPIs)

Abre `script.js` y busca `const KPIS`. En cada tarjeta puedes rellenar:

- `before` y `after`: números antes y después (p. ej. `before: 18, after: 27` con `unit: "%"`). Muestra la cifra grande y una barra antes → después.
- `delta`: si solo sabes la subida, texto libre (p. ej. `"+9 pts"`, `"x1,7"`, `"+25%"`, `"-90%"`).
- `period`: el periodo, en inglés y español (p. ej. `{ en: "3 months", es: "3 meses" }`).

Si una tarjeta no tiene cifras, muestra la tendencia ("Increase" / "Incremento") sin número. Las cifras de open rate y conversión también se muestran en los resultados de la automatización de segmentación.

## Editar textos

Para cambiar un texto, edítalo en inglés en `index.html` y su versión en español en el objeto `I18N_ES` al principio de `script.js`, con la misma clave. Los textos de Onboarding Locker y de las automatizaciones están en `script.js`, con `en` y `es` juntos.

## Formulario de contacto

Hay un botón "Contact me" fijo en la barra superior y otro flotante (abajo a la derecha) que aparece al pasar la portada y se oculta al llegar al formulario.

El formulario (motivo: empleo, candidatura, proyecto u otro; empresa, asunto, mensaje y, opcionalmente, email y teléfono) envía los mensajes a `fuentesparedesignacio@gmail.com` mediante [FormSubmit](https://formsubmit.co), gratis y sin registro.

**Activación (una sola vez):** después de publicar en Vercel, envía un mensaje de prueba desde tu web. FormSubmit te mandará un email de activación a ese Gmail; pulsa el enlace y a partir de ahí todos los mensajes llegarán directamente. Revisa la carpeta de spam si no lo ves.

Opcional: tras activarlo, FormSubmit te da un código alias; puedes ponerlo en lugar del email en `CONTACTO.email` (en `script.js`) para no mostrar tu dirección en el código. Ahí también puedes añadir tu LinkedIn.

Si el envío falla, el formulario muestra tu email como alternativa para escribir directamente.

## Vista previa local

`python3 -m http.server 8000` desde esta carpeta y abre http://localhost:8000.

## GitHub y Vercel

1. Sube los archivos de esta carpeta a la raíz del repositorio, sustituyendo los anteriores. Son solo cuatro: `index.html`, `styles.css`, `script.js` e `ignacio-fuentes.png` (más este README). Si quedaron `i18n.js` o `story.js` de una versión anterior, puedes borrarlos.
   Cada vez que cambies `styles.css` o `script.js`, sube el número `?v=` que aparece en `index.html` para que los navegadores no usen la copia antigua.
2. En Vercel, proyecto estático con el preset Other, sin comando de compilación ni directorio de salida.

## Antes de publicar

- Si puedes divulgar cifras, sustituye los anchos de las barras de la comparativa de canales (`--v` en `index.html`) por los valores reales y añade el periodo.
- En Onboarding Locker, añade el resultado posterior a los cambios cuando lo tengas.
- Los ejemplos de las automatizaciones están en `script.js` (objeto `flujos`); puedes cambiarlos por casos anonimizados reales.
