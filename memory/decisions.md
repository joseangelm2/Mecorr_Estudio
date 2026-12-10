# decisions — Decisiones de arquitectura (ADRs)

> Escrito por el orquestador. Solo agregar o marcar CONFLICTO, nunca sobrescribir. Ver también [[context]] y [[code-notes]].

---

### [2026-06-24] [orquestador] — Templates cargados con `next/dynamic` para code splitting
**Contexto:** El proyecto tiene 11 templates con CSS y lógica propios. Importar todos en un solo bundle encarece la carga de cada invitación que solo usa uno de ellos.
**Decisión:** `TemplateRenderer.tsx` usa `next/dynamic()` para cada template en un `Record<TemplateId, Component>`. Solo descarga el chunk del template que corresponde al proyecto del usuario.
**Por qué:** Code splitting automático — los otros 10 templates no se descargan ni ejecutan. Agregar un template nuevo es una sola línea en el map.
**Alternativas descartadas:** Switch/if estático (frágil, no hace code splitting). Importar todos estáticamente (bundle inicial enorme, impacta LCP). Webpack config manual (complejidad sin beneficio extra).
**Referencia:** `src/components/templates/TemplateRenderer.tsx`

---

### [2026-06-24] [orquestador] — Slugs generados con normalización Unicode
**Contexto:** Los nombres de quinceañeras mexicanas contienen tildes, ñ y otros caracteres Unicode. `encodeURIComponent` los transforma en `%XX`, generando URLs ilegibles para compartir.
**Decisión:** `slug.ts` normaliza con `.normalize('NFD')`, elimina diacríticos con regex, filtra solo `[a-z0-9-]` y reemplaza espacios con guiones. La BD valida `UNIQUE` en `slug` para prevenir colisiones.
**Por qué:** "Valeria López" → `valeria-lopez` (legible, shareable, SEO-friendly). Implementación en ~8 líneas sin dependencias externas.
**Alternativas descartadas:** `encodeURIComponent` (URLs tipo `valeria-l%C3%B3pez`, ilegibles). Librería externa de slugify (dependencia para 8 líneas de código). Simple `toLowerCase()` (no maneja acentos, genera slugs con ñ).
**Referencia:** `src/lib/slug.ts`

---

### [2026-06-24] [orquestador] — Invitación pública como Server Component con `status` validado en servidor
**Contexto:** Las invitaciones `draft` no deben ser accesibles públicamente. Los crawlers de SEO necesitan HTML pre-renderizado con los metadatos de la invitación.
**Decisión:** `/i/[slug]/page.tsx` es un Server Component async que hace fetch `WHERE slug = :slug AND status = 'published'` directamente a Supabase. Si no encuentra resultado, llama `notFound()` → 404.
**Por qué:** La validación de `status` ocurre en servidor — el cliente no puede manipularla. HTML pre-renderizado con nombre de la quinceañera y fecha beneficia el SEO y la vista previa al compartir en WhatsApp.
**Alternativas descartadas:** Client Component con `useEffect` (flash de contenido antes de validar, sin SEO, invitación visible como loading). Ruta API REST separada (redirección innecesaria). No validar `status` en el query (drafts visibles públicamente).
**Referencia:** `src/app/i/[slug]/page.tsx`

---

### [2026-06-24] [orquestador] — Auth middleware en `proxy.ts` con patrón `setAll` obligatorio
**Contexto:** Next.js 16 deprecó `src/middleware.ts` y lo renombró a `src/proxy.ts`. El refresco de tokens de Supabase SSR requiere propagar cookies entre request y response en un orden específico; el patrón antiguo causaba que el admin redirigiera falsamente a `/admin/login`.
**Decisión:** `src/proxy.ts` usa `createServerClient` con callback `setAll` que ejecuta en orden invariable: (1) setea cookies en el objeto `request`, (2) crea nuevo `NextResponse.next({ request })`, (3) setea cookies en la response con sus opciones originales.
**Por qué:** Sin este orden el token expira entre requests y el admin redirige al login aunque el usuario esté autenticado. Usar `middleware.ts` genera deprecation warning y puede ser ignorado por Next.js 16.
**Alternativas descartadas:** `middleware.ts` (deprecated en Next.js 16). Patrón sin `setAll` (no propaga refresh del token; problema real encontrado en producción). Sesiones de larga duración sin middleware (sin control server-side del estado de auth).
**Referencia:** `src/proxy.ts:13-40`

---

### [2026-06-24] [orquestador] — Temas de color via CSS variables en `<html>` con cleanup obligatorio
**Contexto:** El template Especial soporta 6+ temas de color configurables. Propagar el tema como props a cada sub-componente requeriría pasar 8 valores a través de todo el árbol.
**Decisión:** `EspecialTemplate.tsx` setea 8 CSS vars (`--inv-primary`, `--inv-primary-dark`, `--inv-filter`, `--inv-seal-filter`, etc.) en `document.documentElement` vía `useEffect`. Los componentes hijos las consumen directamente desde CSS. El cleanup del efecto las remueve todas.
**Por qué:** Los hijos leen el tema desde CSS sin props adicionales — no hay prop drilling. Cambiar el tema es setear 8 propiedades en JS y el CSS se actualiza solo. El cleanup es crítico: sin él las vars del template Especial "contaminan" otros templates al navegar.
**Alternativas descartadas:** Prop drilling del tema (8 props extra que atraviesan cada componente hijo). Clases Tailwind condicionales (requiere definir variantes completas por componente, N×8). Contexto React de tema (boilerplate sin ventaja sobre CSS vars).
**Referencia:** `src/components/templates/EspecialTemplate.tsx:39-56`

---

### [2026-06-24] [orquestador] — Scroll del body bloqueado hasta apertura del sobre
**Contexto:** El template Especial inicia con una pantalla de sobre animado. Si el usuario puede hacer scroll, puede llegar al contenido antes de que el over esté preparado para mostrarse, rompiendo la experiencia narrativa.
**Decisión:** `especial.css` define `html { overflow: hidden }` como estado inicial. `openEnvelope()` agrega la clase `con-scroll` al `<html>` ANTES del `setTimeout` de 3s, siempre acompañado de `window.scrollTo(0, 0)`.
**Por qué:** El usuario vive la experiencia del sobre sin distracciones. El scroll se habilita mientras la animación de cierre ocurre (no después), así el usuario no queda "atrapado" sin scroll durante los 3s.
**Alternativas descartadas:** `body { overflow: hidden }` (produce scrollbar flashing en algunos navegadores). Agregar `.con-scroll` dentro de `onOpen` en EspecialTemplate (race condition: se ejecuta después del desmontaje del sobre). State React para controlar visibilidad (más complejo, sin beneficio sobre el approach de clase CSS).
**Referencia:** `src/app/especial/especial.css:23-30`, `src/components/especial/EspecialEnvelope.tsx:22-24`

---

### [2026-06-24] [orquestador] — Campos de template en `extra_config` JSONB en lugar de columnas dedicadas
**Contexto:** Cada template puede necesitar campos únicos (sello personalizable, sobres, paleta de dress code, etc.). Crear columnas en la tabla `projects` por cada campo de cada template requeriría migraciones frecuentes y un schema inflado con columnas vacías para todos los otros templates.
**Decisión:** `extra_config` es un campo JSONB en `projects` donde cada template almacena sus campos específicos. Al guardar, los valores vacíos se excluyen con spread condicional (`...(val ? { key: val } : {})`). Al leer, se accede con cast TypeScript explícito: `(project.extra_config?.field as string) ?? ''`.
**Por qué:** Agregar un campo al template Especial = cero migraciones de BD. El JSON crece sin versioning de schema. Los strings vacíos no se persisten, evitando basura acumulada en el campo JSONB.
**Alternativas descartadas:** Columnas dedicadas por campo de template (migraciones frecuentes, schema con columnas nulas para otros templates). Serializar todo como un único string JSON (sin indexado de Postgres, búsquedas imposibles). Tabla separada `template_config` (joins en cada lectura de invitación).
**Referencia:** `src/app/admin/actions.ts:132-155`, `src/components/templates/EspecialTemplate.tsx:31-37`

---

### [2026-06-24] [orquestador] — RSVP sin persistencia en base de datos: privacidad por diseño
**Contexto:** Los invitados confirman asistencia con nombre y número de acompañantes. Guardar esos datos en BD requeriría cumplimiento LGPD/GDPR y un dashboard para que el admin visualice las confirmaciones.
**Decisión:** El componente RSVP construye un mensaje de texto (nombre, sí/no, cantidad de personas) y lo envía abriendo WhatsApp (`whatsapp.com/send?...`) o un `mailto:`. Cero datos del invitado se guardan en BD. No existe vista de "confirmaciones recibidas" en el admin.
**Por qué:** MeCorr Estudio prefiere no manejar datos personales de terceros (invitados). El cliente recibe las confirmaciones directamente en su WhatsApp — flujo más natural para el mercado mexicano que un dashboard web.
**Alternativas descartadas:** Tabla `rsvps` con datos del invitado (requiere consentimiento explícito, política de privacidad, LGPD). Dashboard de confirmaciones en admin (datos sin usar extra, carga de desarrollo significativa). Email automático desde servidor (requiere servicio de email transaccional, costo adicional).
**Referencia:** `src/components/especial/EspecialRSVP.tsx:36-63`

---

### [2026-06-24] [orquestador] — Storage en dos buckets separados con nombres por timestamp
**Contexto:** El proyecto sube imágenes, videos y audio a Supabase Storage. Un solo bucket mezclaría tipos de archivo con necesidades de retención y cuotas muy distintas (audio puede ser grande, imágenes son muchas).
**Decisión:** Bucket `invitation-media` para imágenes y video; bucket `invitation-audio` para música de fondo. Ruta de cada archivo: `${projectId}/${Date.now()}.${ext}`. Sin deduplicación de contenido — cada upload crea un objeto nuevo.
**Por qué:** Los buckets pueden tener políticas de retención, cuotas y permisos independientes. El timestamp como nombre garantiza unicidad sin necesitar un índice adicional ni lógica de colisión.
**Alternativas descartadas:** Un solo bucket (políticas de limpieza complejas, mezcla de tipos). Hash del contenido como nombre (deduplicación útil pero requiere calcular hash en cliente, complejidad extra). Nombres humanos/descriptivos (riesgo de colisión, requiere index UNIQUE en Storage).
**Nota:** Sin deduplicación, reemplazar una imagen en el formulario deja el archivo anterior como huérfano en Storage — acumula basura con el tiempo.
**Referencia:** `src/components/admin/MediaUploader.tsx:35,39-52`

---

### [2026-06-25] [orquestador] — Módulo Lista de Invitados: arquitectura de datos y rutas
**Contexto:** Nuevo módulo opcional activado por evento para gestión de invitados con PIN, CRUD, WhatsApp, confirmaciones y boletos PDF. El módulo vive en rama `ListaInvitados` y se fusiona en un solo PR a `master`.
**Decisión 1 — Tabla:** Campos nuevos (`tiene_lista_invitados`, `pin_admin`) se agregan directamente a `projects` vía migración. Sin tabla `eventos` separada. Nuevas tablas `grupos_evento` e `invitados` usan `project_id` como FK. `rsvp_phone` de `projects` actúa como `whatsapp_admin`; `ceremony.mapsUrl` es el `maps_url` del QR del boleto.
**Decisión 2 — Ruta `/i/[slug]`:** Página inteligente: si `tiene_lista_invitados=true` → renderiza `PINLoginScreen`; si false → renderiza `TemplateRenderer` (sin breaking change para invitaciones existentes). Invitación personalizada del guest vive en `/i/[slug]/invitacion?token=[token]`.
**Decisión 3 — Auth admin:** JWT efímero 30 min firmado con `LISTA_JWT_SECRET`. Se guarda en estado React (sin cookie, sin localStorage). PIN validado con bcrypt contra `projects.pin_admin`.
**Por qué:** Sin tabla separada se evitan JOINs en cada lectura del módulo. La página inteligente no rompe links ya compartidos. El JWT en memoria garantiza que la sesión muere al cerrar la pestaña.
**Alternativas descartadas:** Tabla `eventos` separada (JOINs, espejo del slug). Cookie de sesión (persiste más de lo necesario). Token en localStorage (superficie de ataque mayor).
**Referencia:** `docs/ListaInvitados/PROYECTO_LISTA_INVITADOS_v3.md`, `docs/ListaInvitados/HANDOFF_MODULO_LISTA_INVITADOS.md`

---

### [2026-06-25] [coder] — ListaInvitados: implementación completada en rama ListaInvitados
**Contexto:** Las 7 fases del módulo fueron implementadas y commiteadas en la rama `ListaInvitados`. `npm run check` pasa con 0 errores.
**Decisión — Device binding:** JWT efímero + `device_id` UUID generado en cliente la primera vez se guarda en `localStorage` Y en `invitados.device_id`. La API `/verificar-dispositivo` compara: firstTime (sin device_id), allowed (mismo device_id), blocked (device_id distinto).
**Decisión — PDF:** `@react-pdf/renderer` server-side en route handlers. `React.createElement(BoletoPDF, props) as any` necesario por mismatch de tipos entre `ReactElement` y `FunctionComponentElement`.
**Decisión — Lint:** `docs/` excluido de ESLint (archivos de investigación). `react-hooks/set-state-in-effect` suprimido con eslint-disable para `fetchData()` en `AdminShell` (async — todos los setState ocurren después de await). `InvitacionGuest` usa lazy initializer `useState(() => ...)` para evitar setState sincrónico en effect.
**Estado:** Listo para PR a `master`. Pendiente: aplicar migraciones en Supabase producción y agregar `LISTA_JWT_SECRET` a Vercel (Preview + Production).
**Archivos clave:** `src/components/lista/`, `src/app/i/[slug]/admin/`, `src/app/i/[slug]/api/`, `src/lib/lista/`, `supabase/migrations/0004-0006`

---

### [2026-06-27] [orquestador] — Fotos del álbum en columna vertical y uploader por posición
**Contexto:** El template Especial mostraba las fotos del álbum (`photos[]`) como un carrusel horizontal con auto-play e intervalos. El admin tenía un único MediaUploader genérico que agregaba fotos al final del array sin indicar en qué posición visual aparecerían.
**Decisión:** (1) `EspecialPhotos.tsx` reescrito como columna vertical: todas las fotos se apilan de arriba a abajo sin JavaScript de navegación ni estado de carrusel. (2) `ProjectForm.tsx` tab Media rediseñado: cada posición del array `photos` tiene su propio `MediaUploader` con `onUploadComplete={url => setArrayItem('photos', i, url)}` y etiqueta "Foto N — Posición N en la sección Momentos".
**Por qué:** El carrusel ocultaba fotos que el usuario final nunca veía por completo (avance automático); la columna vertical garantiza que todas las fotos sean vistas con scroll natural, especialmente en mobile. El uploader por posición da al admin control exacto: sabe que "Foto 3" es la tercera que aparece al bajar en la invitación.
**Alternativas descartadas:** Mantener carrusel con flechas (requiere JS, oculta fotos). Uploader único con append (admin no sabe en qué posición cae cada foto). Grid 2 columnas (rompe el diseño de ancho completo del template Especial).
**Trampa activa:** NO poner `.wow fadeInUp` en las fotos del map — el IntersectionObserver de `EspecialScrollInit` solo observa elementos presentes al montar; fotos generadas por iteración quedarían `visibility: hidden` para siempre. El `.wow` solo va en el heading "Momentos".
**Referencia:** `src/components/especial/EspecialPhotos.tsx`, `src/components/admin/ProjectForm.tsx:603-636`

---

### [2026-06-27] [orquestador] — Control granular de fotos en templates Sobre y Elegance
**Contexto:** Ambos templates usaban fotos sin etiquetas claras en el admin, Sobre reutilizaba `hero_photo_url` para la sección final, Elegance tenía 10 fallbacks hardcodeados que enmascaraban fotos no cargadas, y el video de Sobre aparecía al final después del RSVP.
**Decisiones:**
1. **Video en Sobre** movido a justo después de `FotosCarousel` (`SobreTemplate.tsx:96`).
2. **Foto final de Sobre** usa `extra_config.final_photo_url` (campo `sobre_final_photo_url` en el form), con fallback a `hero_photo_url`. Nuevo uploader en Tab 6 "Estilo" solo visible cuando `template === 'sobre'`.
3. **Fallbacks de Elegance** eliminados: `FALLBACKS` y `getPhotos()` removidos. Cada `GalleryPhoto` y `ElegancePhotoGrid` es condicional — solo renderiza si la foto existe.
4. **Labels por posición en admin**: Tab 7 "Media" muestra etiquetas específicas según template: para `elegance` cada posición indica después de qué sección aparece; para `sobre` indica que es el carrusel Momentos.
**Por qué:** El admin debe reflejar exactamente la estructura visual de la invitación — el editor sabe qué foto sube y dónde quedará. Sin fallbacks, Elegance no muestra imágenes vacías confusas.
**Alternativas descartadas:** Tab separado por template para fotos (rompe el constraint "misma sección del admin"). Fallback a placeholder genérico (sigue enmascarando fotos no cargadas). Campo `final_photo_url` como columna nueva en DB (violación del ADR de extra_config).
**Referencia:** `src/components/templates/SobreTemplate.tsx:95-123`, `src/components/templates/EleganceTemplate.tsx:80-103`, `src/components/elegance/ElegancePhotoGrid.tsx`, `src/app/admin/actions.ts:68,156`, `src/components/admin/ProjectForm.tsx:580-645`

---

### [2026-11-13] [orquestador] — Formulario público para el cliente (`/registro/<token>`)
**Contexto:** Solo el admin capturaba los datos de cada invitación (`ProjectForm.tsx`, 2127 líneas); el cliente mandaba datos y fotos por otros medios. Se pidió una página web compartible con el cliente que cree/llene el proyecto y capture los datos del admin. Rama `feature/registro-cliente`.
**Decisiones:**
1. **Acceso por link único por proyecto:** el admin crea un borrador (`/admin/projects/nuevo-cliente`: plantilla + nombre) y comparte `/registro/<token>`. Token de 32 bytes base64url (43 chars). Nadie sin link puede crear proyectos.
2. **Token en tabla aparte `project_client_links`** (migración `0014`), con RLS solo `authenticated` y sin grant a `anon`. NO como columna de `projects`: esa tabla tiene `GRANT SELECT TO anon` y el token quedaría legible en proyectos publicados.
3. **El formulario público escribe con service role** (`createServiceClient`) desde server actions; validación en servidor con Zod. Los esquemas (`src/lib/registro/schema.ts`) son también la lista blanca: `status`, `template`, `slug`, `color_theme` y todo el diseño NUNCA los puede tocar el cliente.
4. **Resultado:** el proyecto sigue en `draft`; el cliente puede reeditar mientras el link esté abierto (`open=true`); el admin ve la insignia "Cliente envió datos" y cierra/regenera el link.
5. **El cliente NO sube fotos ni audio** (decisión del usuario, 2026-11-13): se eliminaron el uploader, la subida por URL firmada, el bucket `client-uploads` y `uploads_count`. Las fotos las pone el admin; `photoUrl`/`fotoUrl` (lugares, hospedajes) viajan como campos ocultos para no borrar lo del admin al guardar. La música es un paso de texto: canción/artista + enlace opcional de YouTube o Spotify (validado por host), guardado como sugerencia en `extra_config.musica_sugerida` —NO en `music_url`, que es el archivo de audio que reproduce la invitación— y visible para el admin en `ClientLinkPanel`.
6. **Sin columnas nuevas en `projects`:** todo va en columnas existentes o `extra_config`, fusionado con lo que ya puso el admin (ADR de extra_config).
**Alternativas descartadas:** link general abierto (spam, cualquiera crea borradores); tabla de "solicitudes" con conversión manual (doble captura); refactorizar `ProjectForm` para compartir mapeo (riesgo alto en 2127 líneas; se escribió `src/lib/registro/apply.ts` aparte con las mismas claves).
**Pendiente / fuera de v1:** posiciones de foto propias de cada plantilla (`photo_after_*` de Elegance, grids), paleta de vestimenta de `bodasobre` y todo el diseño siguen siendo del admin; sin rate-limit por IP (el token ya acota el abuso a un proyecto). **Antes de desplegar:** aplicar `supabase/migrations/0014_project_client_links.sql` en producción.
**Referencia:** `src/app/registro/[token]/`, `src/lib/registro/`, `src/components/registro/`, `src/app/admin/client-link-actions.ts`, `src/components/admin/ClientLinkPanel.tsx`

---

### [2026-11-13] [orquestador] — Fuentes de Google: Albert Sans y Playfair Display sin `weight`
**Contexto:** `npm run build` (y el deploy de Vercel) fallaba con `Can't resolve '@vercel/turbopack-next/internal/font/google/font'` / `next/font/google queries have exactly one entry`. No era un fallo de red: Google ahora sirve estas familias como fuentes variables y devuelve la MISMA URL de archivo para varios pesos; Turbopack no soporta ese caso.
**Decisión:** declarar `Albert_Sans` (pink, zafiro, elegance, bodasilueta, bodasobre, `i/[slug]`) y `Playfair_Display` (magical) sin `weight` (= fuente variable completa). Los layouts que ya omitían `weight` en Playfair no fallaban.
**Trampa activa:** si otra familia de Google empieza a fallar igual, quitar su `weight` o pasar a `next/font/local`.

### [2026-12-09] [orquestador] — Permisos: admin = fila en `app_admins`; `anon` sin acceso a `projects`
Contexto: las sesiones anónimas del álbum tienen rol `authenticated` y las políticas `auth.role() = 'authenticated'` les daban control total. Decisión (migración 0017): `is_admin()` sobre `app_admins`; páginas públicas leen con service role (`getPublishedProject`, sin `pin_admin`). Nunca usar `auth.role() = 'authenticated'` ni "hay sesión" como sinónimo de admin. Alta de admin: `INSERT INTO app_admins (user_id) SELECT id FROM auth.users WHERE email = '...'`.
