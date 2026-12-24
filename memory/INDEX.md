# INDEX — Memory Palace

> Mapa del cuaderno. Toda entrada nueva se referencia aquí en una línea.

## Archivos activos
- [context](context.md) — misión y alcance
- [decisions](decisions.md) — decisiones de arquitectura
- [research](research.md) — investigación en curso
- [code-notes](code-notes.md) — decisiones de código (si aplica)
- [reviews](reviews.md) — hallazgos de revisión (si aplica)
- [blockers](blockers.md) — unknowns activos
- [glossary](glossary.md) — terminología del proyecto

## Últimas entradas
<!-- formato: - [YYYY-MM-DD] [agente] → archivo#anchor — título -->
- [2026-11-13] [orquestador] → decisions.md — Formulario público para el cliente (/registro/<token>): token en tabla aparte, service role, bucket client-uploads
- [2026-11-13] [orquestador] → decisions.md — Fuentes de Google: Albert Sans y Playfair Display sin weight (fix del build de Vercel)
- [2026-11-13] [coder] → code-notes.md — Reset global anula utilidades de Tailwind; /registro y extra_config por sección
- [2026-11-13] [revisor] → reviews.md#revisión-del-formulario-de-cliente-registro — Revisión del formulario de cliente /registro (sin críticos; 2 altos en uploads + 1 alto pre-existente)
- [2026-06-27] [orquestador] → decisions.md — Control granular de fotos en templates Sobre y Elegance
- [2026-06-27] [coder] → code-notes.md — Admin: sobre_final_photo_url + labels por posición en galería
- [2026-06-27] [coder] → code-notes.md — Templates Sobre y Elegance: video reordenado, foto final independiente, sin fallbacks en Elegance
- [2026-06-27] [orquestador] → decisions.md — Fotos del álbum en columna vertical y uploader por posición
- [2026-06-27] [coder] → code-notes.md — Fotos del álbum: columna vertical + uploader por posición
- [2026-06-27] [investigador] → research.md — Mapa exhaustivo de distribución de fotos en Goldrose
- [2026-06-24] [orquestador] → context.md — Misión, alcance, stack, templates, DB y flujos de Goldrose
- [2026-06-24] [orquestador] → decisions.md — 9 ADRs: templates dinámicos, slugs, auth, temas CSS, RSVP, extra_config, storage
- [2026-06-24] [orquestador] → glossary.md — Terminología del dominio, templates, secciones y términos técnicos propios
- [2026-06-24] [revisor] → reviews.md — 10 findings: proxy auth, .wow en condicionales, sobre, scroll, itinerario, sello (1 pendiente)
- [2026-06-24] [coder] → code-notes.md — CSS vars dinámicas del sistema de temas (EspecialTemplate)
- [2026-06-24] [coder] → code-notes.md — Filtro del sello separado de filtro del fondo
- [2026-06-24] [coder] → code-notes.md — Timing del sobre: audio antes del desmontaje React
- [2026-06-24] [coder] → code-notes.md — .wow/IntersectionObserver: trampa de elementos dinámicos
- [2026-06-24] [coder] → code-notes.md — Scroll bloqueado hasta apertura del sobre
- [2026-06-24] [coder] → code-notes.md — history.scrollRestoration manual al cargar
- [2026-06-24] [coder] → code-notes.md — extra_config JSONB: patrón de lectura y escritura
- [2026-06-24] [coder] → code-notes.md — Proxy Supabase SSR: patrón setAll obligatorio
- [2026-06-24] [coder] → code-notes.md — RSVP sin persistencia: diseño por privacidad
- [2026-06-24] [coder] → code-notes.md — MediaUploader: dos buckets, sin deduplicación
- [2026-06-25] [orquestador] → decisions.md — Módulo ListaInvitados: agregar a projects, ruta inteligente, JWT efímero
- [2026-06-25] [coder] → decisions.md — ListaInvitados implementado completo (7 fases) en rama ListaInvitados; npm run check ✅
- [2026-11-13] [coder] → code-notes.md — PDF de preguntas y respuestas del formulario del cliente (bucket privado client-forms, migración 0015)
- [2026-12-02] code-notes: Boda Sobre, frase y anillos editables desde el admin
- [2026-12-03] code-notes: Elegance, formato de la fecha de confirmación y tamaños de escritorio
- [2026-12-04] code-notes: Boda Sobre, tamaños de letra en la sección de familias
- [2026-12-07] code-notes: Magical, hero centrado e información importante separada
- [2026-12-07] code-notes: pie MeCorr Estudio común en todas las invitaciones
- [2026-12-07] code-notes: Magical, frase centrada, scroll al inicio e imágenes faltantes
- [2026-12-07] code-notes: Boda Sobre, nombres de padres y padrinos más grandes
- [2026-12-08] code-notes: Magical, paleta y colores personalizables desde el admin
- [2026-12-08] code-notes: Buzón de deseos con toggle y selector de WhatsApp (todas las plantillas)
- [2026-12-09] code-notes: Enlaces protegidos (/enlaces/<token>, migración 0016)
- [2026-12-09] decisions: admin = app_admins; anon sin acceso a projects (0017, desplegar código antes de migrar)
- [2026-12-10] code-notes: Magical sin imagen fallback de lugares y frase con saltos de línea
- [2026-12-10] code-notes: boleto PDF con alto automático (sin página extra)
- [2026-12-10] code-notes: boleto con fondo, decoraciones y foto de cada invitación
- [2026-12-15] code-notes: enlace público de boletos 1 a 6 asientos (migración 0018)
- [2026-12-15] code-notes — boletos públicos: formulario + PNG + mensaje WhatsApp
- [2026-12-15] code-notes — Lista de invitados: boletos PNG/ZIP, render compartido
- [2026-12-16] code-notes — boleto: QR recepción y banner
- [2026-12-16] code-notes — boleto: vista previa WhatsApp (pase + preview JPEG)
- [2026-12-17] code-notes — Magical: separador entre padres y padrinos
- [2026-12-17] code-notes — Magical: confirmación con nombre de la festejada + campo diminutivo
- [2026-12-17] code-notes — notas importantes respetan saltos y espacios
- [2026-12-17] code-notes — Magical: título de ceremonia/recepción, hora antes del mapa
- [2026-12-22] code-notes — Esmeralda Especial: sin foto de lugar no muestra imagen
- [2026-12-22] code-notes — Plantilla Susurro (nueva) + pases en GuestContext
- [2026-12-22] code-notes — Susurro: títulos de ceremonia/recepción personalizables
- [2026-12-22] code-notes — Susurro: confirmación abre WhatsApp directo
- [2026-12-22] code-notes — Susurro: ceremonia con solo título y hora se guarda y se muestra
- [2026-12-23] Zafiro: color de títulos y botones elegible en la paleta (code-notes.md)
- [2026-12-23] Zafiro: nombre, Mis XV y sobre con el color de títulos (code-notes.md)
- [2026-12-23] Zafiro: quitada la frase fija bajo el nombre (code-notes.md)
- [2026-12-23] Zafiro: quitado el apellido del hero (code-notes.md)
- [2026-12-23] Zafiro: Álbum de fotos y Te Esperamos con color de títulos (code-notes.md)
- [2026-12-23] Zafiro: XV del sello con color de títulos (code-notes.md)
- [2026-12-24] Zafiro: flores de esquina opcionales, más elementos y sobre completo al color de títulos (code-notes.md)
- [2026-12-24] Boletos Zafiro: sin flores o con imágenes propias (code-notes.md)
- [2026-12-24] Zafiro: flores movidas a pestaña Estilo; fondo del sobre con la paleta (code-notes.md)
- [2026-12-24] Zafiro: sobre claro como la referencia del cliente (code-notes.md)
