# Ignacio Fuentes · Portfolio de Growth y Producto

Portfolio estático en español. Cada sección representa visualmente su contenido:

| Sección | Visual |
|---|---|
| Inicio | Trayectoria como curva de crecimiento que termina en el retrato |
| Social media | Estrategia y promoción: funnel visibilidad → interés → captación |
| Del producto a la campaña | Segmentación → email → landing |
| Adquisición | Comparativa cualitativa Meta vs Google (retención y LTV) |
| Onboarding Locker | Móvil con el recorrido, botón Antes / Después |
| App España | Conexión España (Producto y Marketing) ↔ Portugal (IT) |
| Casos | Mini-gráfico por caso: captación, perfiles de riesgo, Seller/Vendor, formatos display |
| Automatizaciones con IA | Demo por pestañas (segmentación, reportes, landings, copies, fichas) con resultados |
| Trayectoria | Cronología tipo Gantt 2023–2026 y herramientas agrupadas |

## Archivos

- `index.html` — contenido
- `styles.css` — estilos (modo claro y oscuro automáticos)
- `script.js` — interacciones y **datos de contacto**
- `ignacio-fuentes.png` — retrato

## Contacto

Abre `script.js` y rellena `CONTACTO.linkedin` y `CONTACTO.email`. La sección "¿Hablamos de crecimiento?" aparece sola cuando hay al menos un dato; si están vacíos, queda oculta.

## Vista previa local

`python3 -m http.server 8000` desde esta carpeta y abre http://localhost:8000.

## GitHub y Vercel

1. Sube los archivos de esta carpeta a la raíz del repositorio.
2. En Vercel, proyecto estático con el preset Other, sin comando de compilación ni directorio de salida.

## Antes de publicar

- Si puedes divulgar cifras, sustituye los anchos de las barras de la comparativa de canales (`--v` en `index.html`) por los valores reales y añade el periodo.
- En Onboarding Locker, añade el resultado posterior a los cambios cuando lo tengas.
- Los ejemplos de las automatizaciones están en `script.js` (objeto `flujos`); puedes cambiarlos por casos anonimizados reales.
