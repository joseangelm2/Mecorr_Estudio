# code-notes — Decisiones de código, trampas y patrones

> Escrito por el coder. Solo agregar, nunca borrar. Marcar obsoleto con ~~tachado~~.

---

### [2026-06-24] [coder] — CSS variables dinámicas del sistema de temas
**Decisión de código:** `EspecialTemplate.tsx` setea 8 CSS vars (`--inv-primary`, `--inv-primary-dark`, `--inv-primary-light`, `--inv-border`, `--inv-filter`, `--inv-filter-light`, `--inv-seal-filter`, `--inv-bg-url`) en el elemento `<html>` via `useEffect`. Los componentes hijos las consumen directamente desde CSS sin recibir props de tema.
**Trampa evitada:** El `useEffect` requiere cleanup que remueve todas las vars con `root.style.removeProperty`. Sin cleanup, las vars persisten al navegar entre páginas y "contaminan" otros templates que no esperan esos valores.
**Patrón reusable:** Todas las vars llevan prefijo `--inv-` para evitar colisiones con otras hojas de estilo. Las dependencias del `useEffect` son `[theme, bgUrl, sealFilter]`. Referencia: `src/components/templates/EspecialTemplate.tsx:39-56`.

---

### [2026-06-24] [coder] — Filtro del sello vs filtro del fondo: dos CSS vars separadas
**Decisión de código:** `--inv-seal-filter` controla solo el sello; `--inv-filter` controla decoraciones y fondo. Lógica de fallback: si `extra_config.seal_filter` no está vacío usa ese valor, si está vacío usa `theme.filterValue`. Esto permite override sin romper el tema.
**Trampa evitada:** `hue-rotate()` no afecta imágenes completamente negras o grises (píxeles sin croma). Si el sello base es negro/gris, cualquier `hue-rotate` produce resultado idéntico. **Pendiente** encontrar solución alternativa (feColorMatrix SVG, imagen base coloreada, o `sepia(1)` como paso previo).
**Patrón reusable:** `sealFilter !== '' ? sealFilter : theme.filterValue` en `EspecialTemplate.tsx:47`. En DB: `extra_config.seal_filter: string` — `''` = hereda tema, `'none'` = sin filtro, cualquier string CSS válido = filtro personalizado.

---

### [2026-06-24] [coder] — Timing del sobre: audio antes del desmontaje React
**Decisión de código:** `EspecialEnvelope` recibe dos callbacks separados: `onSealClick` (ejecutado inmediatamente al clic) y `onOpen` (ejecutado tras `setTimeout 3000ms`). No existe un único `handleOpen`.
**Trampa evitada:** Si `onOpen` se llama inmediatamente, React desmonta el componente del sobre antes de que la transición CSS de 3s termine. El usuario ve un salto visual en lugar de la animación fluida del sobre abriéndose.
**Patrón reusable:** `onSealClick` = efectos inmediatos (audio). `onOpen` = cambios de estado React (desmontaje). El timeout de 3000ms coincide exactamente con `transition: all 3s` de las clases `.desaparecer`, `.efecto-derecha`, `.efecto-izquierda` en `src/app/especial/especial.css:200-202`. Referencia: `src/components/especial/EspecialEnvelope.tsx:18-26`.

---

### [2026-06-24] [coder] — Sistema .wow / IntersectionObserver: trampa de elementos dinámicos
**Decisión de código:** `EspecialScrollInit.tsx` registra un `IntersectionObserver` sobre todos los `.wow` presentes en el DOM al montar el componente. Al entrar en viewport dispara `animated` y `visibility: visible`. Con `rootMargin: '0px 0px -100px 0px'` la animación inicia 100px antes de que el elemento sea visible.
**Trampa evitada:** El observer solo observa los elementos que existen en el DOM al momento de montar. Cualquier elemento `.wow` que aparezca después (por `setState`, renderizado condicional) nunca se observa y queda `visibility: hidden` de forma permanente — invisible para siempre. La solución es NO poner `.wow` en elementos que dependan de estado dinámico. Ejemplo de error: las opciones de envío en RSVP tenían `wow fadeInUp` y nunca se mostraban tras el submit.
**Patrón reusable:** Regla: `wow fadeInUp` solo en elementos que siempre están presentes en el primer render. Para elementos condicionales usar clases de CSS con transición normal o `opacity` + `transition`. Referencia: `src/components/especial/EspecialScrollInit.tsx:12-27`.

---

### [2026-06-24] [coder] — Scroll bloqueado hasta apertura del sobre
**Decisión de código:** `html { overflow: hidden }` en `especial.css` es el estado inicial. El scroll se habilita con `document.documentElement.classList.add('con-scroll')` dentro de `openEnvelope()`, inmediatamente antes del `setTimeout`.
**Trampa evitada:** Si `.con-scroll` se agrega después del `setTimeout`, el usuario tiene scroll bloqueado durante los 3s de la animación y no puede hacer nada. Si `.con-scroll` se agrega en `onOpen` (dentro de EspecialTemplate), el estado cambia de React en paralelo con el DOM y puede causar race condition.
**Patrón reusable:** Secuencia obligatoria en `openEnvelope()`: (1) `onSealClick()` (audio), (2) agregar clases CSS de animación, (3) `classList.add('con-scroll')`, (4) `window.scrollTo(0,0)`, (5) `setTimeout(() => onOpen(), 3000)`. Referencia: `src/components/especial/EspecialEnvelope.tsx:22-24`, `src/app/especial/especial.css:24`.

---

### [2026-06-24] [coder] — Scroll restaurado al cargar: history.scrollRestoration manual
**Decisión de código:** `EspecialScrollInit.tsx` setea `history.scrollRestoration = 'manual'` como primera línea del `useEffect`, antes de registrar el observer.
**Trampa evitada:** Sin esto, Next.js y el navegador restauran la posición de scroll guardada en el historial al navegar de vuelta a la invitación. El usuario aparece scrolleado en el contenido pero el sobre ya está desmontado, rompiendo la experiencia.
**Patrón reusable:** Solo aplicar en templates con lógica de "pantalla de inicio" que requieren iniciar siempre en la cima. No aplicar globalmente. Referencia: `src/components/especial/EspecialScrollInit.tsx:5-8`.

---

### [2026-06-24] [coder] — extra_config JSONB: patrón de lectura y escritura sin columnas extra
**Decisión de código:** `extra_config` es un campo JSONB en la tabla `projects`. Todos los campos específicos del template Especial viven aquí en lugar de columnas dedicadas. Esto permite extender el template sin migraciones de schema.
**Trampa evitada:** TypeScript no infiere el tipo del JSONB. Acceder sin cast causa errores o `any` implícito. Patrón correcto: `(project.extra_config?.field as string) ?? ''`. Nunca usar `as any`. En escritura, usar spread condicional para no persistir strings vacíos: `...(data.field ? { db_key: data.field } : {})`.
**Patrón reusable:** En `toFormData()` (acciones → formulario): siempre `?? ''` como fallback. En `formDataToProject()` (formulario → DB): siempre condicional antes de incluir en `extra_config`. Campos actuales del Especial en `extra_config`: `background_url`, `decoration_url`, `seal_url`, `seal_filter`, `envelope_right_url`, `envelope_left_url`, `dress_palette`, `dress_code_image_url`, `show_dress_palette`, `rsvp_phones`, `rsvp_email`. Referencia: `src/app/admin/actions.ts:132-155`, `src/components/templates/EspecialTemplate.tsx:31-37`.

---

### [2026-06-24] [coder] — Proxy Supabase SSR: patrón setAll obligatorio en Next.js 16
**Decisión de código:** `src/proxy.ts` usa `createServerClient` con el callback `setAll` que: (1) setea cookies en el objeto `request`, (2) crea nuevo `NextResponse.next({ request })`, (3) setea cookies en la response con sus opciones originales.
**Trampa evitada:** Sin este patrón, el token de sesión no se refresca. El síntoma es que el admin carga lentamente y luego redirige a `/admin/login` aunque el usuario esté autenticado. Segundo: Next.js 16 usa el archivo `src/proxy.ts`, NO `src/middleware.ts`. Si se crea `middleware.ts`, Next.js lanza deprecation warning y puede ignorarlo.
**Patrón reusable:** El orden del `setAll` es invariable. No llamar `getUser()` antes de completar el setup de cookies — la sesión podría leer un token expirado y no refrescarlo. Referencia: `src/proxy.ts:13-40`.

---

### [2026-06-24] [coder] — RSVP sin persistencia en servidor: diseño por privacidad
**Decisión de código:** `EspecialRSVP.tsx` no persiste datos en base de datos. Al confirmar asistencia construye un mensaje de texto y abre WhatsApp (`whatsapp.com/send?phone=...&text=...`) o un `mailto:` con el mensaje pre-formateado. Los datos del invitado solo existen en ese mensaje.
**Trampa evitada:** No existe una vista en el admin para ver confirmaciones porque no se guardan. Si alguien pide "ver los RSVPs en el admin", no es posible — es diseño intencional para no almacenar datos personales de terceros.
**Patrón reusable:** Teléfonos extra: `extra_config.rsvp_phones` como array de `{ phone: string, label: string }`. Email: `extra_config.rsvp_email`. Teléfono principal: `project.rsvp_phone` (columna directa, no extra_config). El mensaje incluye nombre del invitado, asistencia sí/no, y número de personas. Referencia: `src/components/especial/EspecialRSVP.tsx:36-63`.

---

### [2026-06-27] [coder] — Fotos del álbum: columna vertical + uploader por posición
**Decisión de código:** `EspecialPhotos.tsx` reescrito como columna vertical simple (`flex-direction: column`). Se eliminaron `useState(current)`, `useRef(intervalRef)`, `useEffect` de auto-play, `startAuto()`, `goTo()`, los dots de navegación y el contenedor de `translateX`. `ProjectForm.tsx` (sección Galería de fotos, Tab Media): eliminado el `MediaUploader` genérico que agregaba al final del array; en su lugar, cada entrada del `map` de `form.photos` tiene su propio `MediaUploader` con `label=\`Subir foto ${i+1}\`` y `onUploadComplete={url => setArrayItem('photos', i, url)}`. El `SectionCard` pasó de `description="Mínimo 4 fotos para un buen carrusel"` a `"Las fotos aparecen en la sección Momentos, una debajo de la otra"`. El botón pasó de "Agregar URL manualmente" a "Agregar posición".
**Trampa evitada:** Las clases `.wow fadeInUp` se mantienen SOLO en el encabezado y la decoración (flor), NO en las fotos individuales del `map`. El `IntersectionObserver` de `EspecialScrollInit` solo observa elementos presentes al montar — los hijos del `map` están en el DOM inmediatamente pero si alguna lógica los condicionara quedarían `visibility: hidden` permanentemente. Esto ya estaba documentado en la entrada del 2026-06-24 sobre `.wow`; se refuerza: NUNCA poner `wow fadeInUp` en elementos renderizados dentro de iteraciones que dependan de datos async o estado.
**Patrón reusable:** Para uploader por posición en un array: `onUploadComplete={url => setArrayItem('photos', i, url)}` — usa el `i` del cierre del `map`, sin necesidad de un estado intermedio. El `project?.id` guard se repite dentro de cada tarjeta de posición para no renderizar el uploader si el proyecto aún no fue guardado. Referencia: `src/components/especial/EspecialPhotos.tsx`, `src/components/admin/ProjectForm.tsx` (sección Gallery ~línea 603).

---

### [2026-06-27] [coder] — Templates Sobre y Elegance: video reordenado, foto final independiente, sin fallbacks en Elegance
**Decisión de código:** (1) `SobreTemplate.tsx`: `VideoSection` movido de la posición final a inmediatamente después de `FotosCarousel`, antes de `MesaRegalosSection`. (2) `SobreTemplate.tsx`: `FinalSection` ya no usa siempre `hero_photo_url` — ahora lee `project.extra_config?.final_photo_url` con fallback a `hero_photo_url`, usando el cast `(project.extra_config?.final_photo_url as string) || hero_photo_url || undefined`. (3) `EleganceTemplate.tsx`: eliminados `FALLBACKS`, `getPhotos()` y la variable local `photos`. Todos los `<GalleryPhoto>` ahora son condicionales sobre `project.photos[N]`. `ElegancePhotoGrid` recibe `project.photos` directamente. (4) `ElegancePhotoGrid.tsx`: extrae `p7`, `p8`, `p9` del array; retorna `null` si ninguna existe; renderiza `dos-fotos` solo si alguna de las dos primeras existe; renderiza `full-width` solo si `p9` existe.
**Trampa evitada:** En ElegancePhotoGrid, TypeScript declara `photos: string[]` pero en runtime `photos[7]` puede ser `undefined` si el array tiene menos de 8 elementos. Sin las variables intermedias `p7/p8/p9` y sus guards, el `<img src={undefined}>` renderizaría imágenes rotas (icono de imagen rota en el browser). Los fallbacks anteriores ocultaban este problema usando siempre imágenes de placeholder — ahora el componente es honesto con los datos reales.
**Patrón reusable:** Para leer `extra_config` en cualquier template: `(project.extra_config?.campo as string) || valorFallback || undefined`. El doble `||` en lugar de `??` es intencional: `??` solo descarta `null`/`undefined` pero no strings vacíos `''`; `||` descarta también el string vacío que puede venir de un campo JSONB no completado. Referencia: `src/components/templates/SobreTemplate.tsx:122`, `src/components/templates/EleganceTemplate.tsx`, `src/components/elegance/ElegancePhotoGrid.tsx`.

---

### [2026-06-27] [coder] — Admin: sobre_final_photo_url + labels por posición en galería
**Decisión de código:** (1) `ProjectFormData` tiene nuevo campo `sobre_final_photo_url: string` en `actions.ts`. En `formDataToProject()` se persiste como `extra_config.final_photo_url` usando spread condicional idéntico al patrón de los campos `especial_*`. (2) `toFormData()` en `ProjectForm.tsx` inicializa el campo a `''` en la rama vacía y lo lee como `(project.extra_config?.final_photo_url as string) ?? ''` en la rama con proyecto. (3) Tab 6 "Estilo" tiene un nuevo `SectionCard "Foto de cierre"` renderizado solo cuando `form.template === 'sobre'`, siguiendo el patrón visual exacto de "Foto de portada" (MediaUploader + preview con botón ✕ + input URL). (4) Tab 7 "Media" reemplaza la `description` fija y las etiquetas hardcodeadas del `map` de fotos con lógica condicional: si `form.template === 'elegance'` se mapean 10 posiciones con descripción exacta de dónde aparece cada foto en el template; para otros templates se mantiene el genérico "Posición N en la sección Momentos".
**Trampa evitada:** El campo en `ProjectFormData` se llama `sobre_final_photo_url` (prefijo de template), no `final_photo_url`. Sin el prefijo, un coder futuro podría creer que es un campo compartido entre templates y asignarlo desde otro formulario. La clave DB (`final_photo_url` en `extra_config`) es lo que leen los templates — el nombre del form y el nombre DB son intencionalmente distintos.
**Patrón reusable:** Checklist para agregar cualquier campo `extra_config` nuevo: (a) agregar `prefixTemplate_campo: string` a `ProjectFormData` en `actions.ts`, (b) `''` en la rama vacía de `toFormData`, (c) `(project.extra_config?.db_key as string) ?? ''` en la rama con proyecto, (d) `...(data.prefixTemplate_campo ? { db_key: data.prefixTemplate_campo } : {})` en el objeto `extra_config` de `formDataToProject`. Todos los 4 pasos son obligatorios o TypeScript lanzará error de tipo. Ver `src/app/admin/actions.ts:67` (interfaz) y `src/app/admin/actions.ts:155` (escritura DB).

---

### [2026-06-24] [coder] — MediaUploader: dos buckets, sin deduplicación de archivos
**Decisión de código:** `MediaUploader` sube a Supabase Storage. Bucket `invitation-media` para imágenes y video; bucket `invitation-audio` para audio. La ruta de almacenamiento es `${projectId}/${Date.now()}.${ext}`.
**Trampa evitada:** Cada upload genera un archivo nuevo aunque sea el mismo contenido (el timestamp garantiza nombre único). Los URLs anteriores siguen siendo válidos y ocupando espacio. No hay limpieza automática de archivos huérfanos al cambiar la URL en el formulario.
**Patrón reusable:** Props del componente: `bucket` (`'invitation-media'` | `'invitation-audio'`), `projectId`, `onUploadComplete: (url: string) => void`, `accept` (default: `'image/*'`). El callback retorna la URL pública completa lista para guardar en DB. Referencia: `src/components/admin/MediaUploader.tsx:35,39-52`.

---

### [2026-11-13] [coder] — Reset global `*{margin:0;padding:0}` anula las utilidades de Tailwind
`src/app/globals.css` (desde el commit inicial) tenía un reset sin capa; en la cascada gana a `@layer utilities`, así que `p-*`, `m-*`, etc. no se aplican en ningún lado (el admin se ve compacto por eso). Para `/registro` se excluye el subárbol `.rg-root` con `:where(*:not(.rg-root, .rg-root *))` (especificidad 0, sin cambios en el resto). Además `globals.css` define `header {position:fixed; …}` para cualquier `<header>`: en `/registro` se usan `<div>`, no `<header>`/`<footer>`.

### [2026-11-13] [coder] — `/registro`: guardado por sección y lectura/escritura de `extra_config`
`saveSection(token, section, data)` valida con `SECTION_SCHEMAS[section]` (Zod, claves desconocidas se descartan) y `buildUpdate()` (`src/lib/registro/apply.ts`) arma solo las columnas/claves de esa sección; `extra_config` se fusiona con el existente y las claves vacías se eliminan (mismo criterio que `formDataToProject`). `initialData()` hace el camino inverso para reeditar. Itinerario: en bodas el ícono sale del tipo de evento (`/images/<plantilla>/<archivo>.svg`); en otras plantillas se conserva el ícono que el admin ya puso. Hora: el admin guarda texto libre ("5:00 PM"); el form usa `<input type="time">` y convierte con `to12h/to24h`. Fotos: solo URLs del storage propio o `/images/…`; enlaces: solo `http(s)`.

### [2026-11-13] [coder] — PDF de preguntas y respuestas al enviar el formulario del cliente
`submitForReview` cierra el link y llama `generateAndStoreClientPdf` (`src/lib/registro/pdf-store.ts`): `initialData(project)` → `buildQA()` (`qa.ts`, etiquetas duplicadas de `RegistroForm.tsx`: si cambias una, cámbiala en ambos) → `renderQAPdf()` (`pdf.tsx`, `@react-pdf/renderer`, Helvetica). Se guarda en el bucket **privado** `client-forms/<project_id>/respuestas.pdf` (migración 0015, sin políticas: solo service role) y la ruta en `project_client_links.pdf_path`. El cliente lo descarga en la pantalla de éxito (la acción devuelve base64; el link ya está cerrado, no hay ruta pública). El admin lo baja por `/admin/projects/[id]/respuestas-pdf` (verifica sesión). Si el PDF falla, el envío no se revierte (`pdf: null`). Trampa: Helvetica solo tiene Latin-1, `clean()` pasa guiones/comillas tipográficas a ASCII y quita emojis. Trampa 2: Supabase local impide borrar filas de `storage.objects` por SQL (`storage.protect_delete`).
Actualización PDF (mismo día): membrete oscuro con logo blanco + `www.mecorr.com.mx` / correo en cada página, recuadro "Formulario finalizado" con `submitted_at` en hora del centro de México y pie con "Página X de Y". El logo va embebido en `src/lib/registro/logo-data.ts` (base64) porque en Vercel las funciones no pueden leer `public/` con `fs`; regenerarlo si cambia `public/promo/logo_mecorr.png`.
Ajuste (mismo día): el PDF ya no viaja en base64; la pantalla final (`RegistroDone`) enlaza a `/registro/<token>/pdf`, que sirve el PDF con solo el token (abierto o cerrado, si hubo envío; `findSubmittedLink`). Un link cerrado tras enviar muestra esa pantalla en vez de "no disponible". Sin botón de editar: si el admin reabre el link, el cliente ve el formulario desde el paso 1.

### [2026-12-02] orquestador — Boda Sobre: frase y figura de anillos editables
- `extra_config.mis_xv_text` ahora alimenta el sobre y el título interior (vacío = "¡Nos Casamos!" / "Nos casamos").
- Nuevo `extra_config.anillos_url` (admin `boda_anillos_url`); vacío = `/images/bodasobre/anillos.png`.

### [2026-12-03] orquestador — Elegance: fecha límite de confirmación
- La línea "Favor de Confirmar antes del …" usa el mismo `h3` que la frase de confirmación.
- La sección no tenía tamaños de escritorio (h3 a 10vw = 128px); se añadieron en el media query de `elegance.css`.
- Sin frase de confirmación, el título de Elegance es "RSVP".
- Fecha límite de confirmación: usar `formatRsvpDate` (src/lib/rsvp.ts); formatea en UTC para no restar un día (Elegance, Esmeralda, Especial).

### [2026-12-04] orquestador — Boda Sobre: letra más grande en familias
- `.bs-familias-frase` y `.bs-familia-titulo` en `bodasobre.css`. Ojo: Turbopack sirvió CSS viejo hasta borrar `.next/dev`.

### [2026-12-07] orquestador — Magical: hero, información importante, íconos
- "Información Importante" usa `important_info_text` (ya no `dress_code.notes`).
- `.foto` centrada con margin auto. Pendiente: faltan `luna.png`, `separador.png`, `destello.png` en public/images/magical (404).
- Magical: el logo de la mesa de regalos sigue `gift_registry.giftStore` (logos oscuros sobre fondo blanco, `.logo-tienda`).
- Magical: el pie "MeCorr Estudio" ya no lleva el ícono de Facebook; enlaza a https://www.invitaxv.lol.

### [2026-12-07] orquestador — Pie "MeCorr Estudio" común
- `src/components/MecorrFooter.tsx`: enlaza a https://www.invitaxv.lol, sin ícono; recibe la variable de color del tema y calcula texto blanco/negro. Toda plantilla nueva debe incluirlo.
- Estilos en línea a propósito: los resets de cada plantilla anulan las utilidades de Tailwind.

### [2026-12-07] orquestador — Magical: frase centrada y scroll al inicio
- `.mensaje` con margin-inline auto. Al recargar y al abrir el sello se vuelve arriba (MagicalScrollInit, MagicalEnvelope).
- Imágenes inexistentes (nunca en git): `luna.png`, `destello.png` (MagicalDecorations), `separador.png` (MagicalParents).
- Resuelto: `luna.png` (194×208) y `destello.png` (239×244) creadas; el separador usa `9_separador.png`.

### [2026-12-07] orquestador — Boda Sobre: nombres de familias más grandes
- `.bs-familia-nombre`: clamp(13.5px, 4vw, 17px), peso 500.

### [2026-12-08] orquestador — Magical: paleta y personalización desde el admin
- `src/lib/magical-themes.ts`: 6 paletas + color personalizado + ajustes sueltos. Variables `--mg-*` (con respaldo = diseño original) que consume magical.css.
- extra_config: custom_color, titulos_color, texto_color, fondo_color, boton_color, boton_texto_color, background_url, bg_opacity.
- Los números/etiquetas de la cuenta regresiva quedan fijos: van sobre el listón crema.

### [2026-12-08] [coder] — Buzón de deseos: toggle + selector de WhatsApp
- `extra_config.show_buzon` (solo se guarda si es `false`); `showWishBox(project)` en src/lib/rsvp.ts = toggle activo Y hay al menos un teléfono (`getAllRsvpContacts`: principal + adicionales).
- `src/components/WishSendButton.tsx`: 1 contacto → abre WhatsApp directo; >1 → selector "Elige a quién enviar" + "Volver" (igual que confirmación). Aplicado en Magical, Esmeralda, Zafiro, Pink, Love, RosaGold, Elegance (prefijo "52" se conserva por plantilla).
- Trampa: al envolver secciones con `{cond && (...)}` en JSX, si hay `<CutLine />` + `<section>` hermanos hace falta fragmento.

### [2026-12-09] [coder] — Enlaces protegidos (módulo independiente)
- Migración `0016_protected_links.sql` (aplicar en Supabase producción; sin ella `isProtected` devuelve false). Sin grants a anon/authenticated; cupo atómico con `claim_invitation_device`.
- Admin activa en la ficha del proyecto (`ProtectedLinksPanel`); el cliente administra en `/enlaces/<token>`. Invitado entra por `/i/<slug>?p=<token>`; cookie httpOnly `inv_dev`.
- El bloqueo está en el server (`checkAccess`), antes de renderizar la plantilla. Admin con sesión siempre ve. No combina con Lista de invitados.
- Pendiente (fase 2): los proyectos publicados siguen legibles con la anon key.
- ~~Probado con PostgREST simulado; SQL sin probar.~~ Probado en Supabase local: permisos, 25 aperturas simultáneas (cupo respetado) y E2E con admin.

### [2026-12-10] [coder] — Magical: sin fallback en fotos de lugar y saltos de línea
- Ceremonia/recepción sin `photoUrl` no muestran imagen; `#ubicaciones` necesita `width:100%` o el bloque se encoge.
- Frase principal (`invitation_text`) con `white-space: pre-line`.
- Nombre de iglesia/salón: textarea en admin y /registro; `pre-line` solo en Magical (otras plantillas muestran el salto como espacio).
- Magical muestra el nombre completo (antes solo la primera palabra); la letra se ajusta con `--name-length`.

### [2026-12-10] [coder] — Boleto PDF: sin segunda página
- `BoletoPDF.tsx`: `Page` solo con ancho (`size={{ width: 300 }}`); el alto sigue al contenido. Con alto fijo (420) la tarjeta se partía en dos páginas.
- El PIN de lista solo autoriza su evento: toda consulta por `id` en `/i/[slug]/...` debe filtrar también por `project_id`.
- El título del boleto es "Nuestra Boda" si `isBoda(template)`, si no "XV Años".

### [2026-12-10] [coder] — Boleto PDF con el diseño de cada invitación
- `lib/lista/boleto-theme.ts`: colores, fondo y decoraciones por plantilla. Al crear una plantilla nueva hay que agregar su caso.
- `lib/lista/boleto-assets.ts`: convierte con sharp (react-pdf no lee webp/svg); solo descarga del propio origen o de Supabase.
- La foto va completa sobre copia difuminada: recortar dejaba fuera la cara.
- `public/images/pink/452.png` y `453.png` están dañados (son HTML).

### [2026-12-15] [coder] — Enlace de boletos (1 a 6 asientos), independiente de la Lista
- Migración `0018_ticket_links.sql`: `project_ticket_links` (solo service role). Aplicar en producción antes de usar el panel.
- `ensureTicketLink` (lib/boletos/server.ts) se llama al publicar (`togglePublish`, crear/actualizar con status published) solo si quien publica es admin; nunca lanza.
- Público: `/boletos/<token>` y `/boletos/<token>/pdf?n=1..6` (sin `n`, los 6). Solo proyectos publicados. Boletos con `titular` vacío → línea para escribir el nombre.
- `lib/lista/boleto-render.ts` unifica la generación del PDF para la Lista y para este enlace.

### [2026-12-15] coder — Página pública de boletos con formulario y PNG
- /boletos/[token] ya no ofrece PDF (se borró /pdf): formulario (nombre, teléfono, asientos 1–6, mensaje) + vista previa del PNG, con fondo/colores de la invitación.
- /boletos/[token]/png?n=&name= usa next/og (Satori: todo div con >1 hijo necesita display:flex; alto fijo estimado según contenido; solo fuente regular).
- actions.ts `prepareTicketMessage`: token = credencial. Lista activa → invitado (grupo "Boletos") + `/invitacion?token=`; protección activa → invitation_links + `/i/slug?p=`; ambos → gana el protegido (la invitación protegida no usa GuestProvider). Reutiliza por teléfono. Teléfono de 10 dígitos → +52. Confirmación = rsvp_phone.
- Los PDFs de la Lista de invitados (admin) siguen igual.

### [2026-12-15] coder — Boletos de la Lista de invitados en PNG
- Render único `renderBoletoImage` (src/lib/boletos/render-png.tsx) para la página pública y la Lista. Se borraron BoletoPDF.tsx y boleto-render.ts.
- ya no hay ZIP ni "Todos": solo el PNG individual (/i/[slug]/admin/boletos/[id]).
- El boleto lleva "Pase digital para N persona(s)". Asientos = num_invitados (mín. 1, sin tope de 6 en la Lista).

### [2026-12-16] coder — Boleto: QR a la recepción + banner MeCorr
- "Lugar" y QR salen de la recepción (sin recepción no hay Lugar ni QR). QR usa reception.mapsUrl (fallback mapLink), sin caer a la ceremonia; sin dato de recepción no hay QR. Banner oscuro al pie con LOGO_DATA_URI; decoraciones inferiores se suben BANNER px.

### [2026-12-16] coder — Boleto como imagen en la vista previa de WhatsApp
- El mensaje lleva /boletos/[token]/pase?n=&name= (página con og:image) en vez del PNG directo; og:image = /preview (JPEG ~50 KB; el PNG pesa ~300 KB y WhatsApp lo degrada). PNG de descarga sigue en /png.
- [2026-12-16] Cambio: /preview (og:image del pase) ahora devuelve la foto hero de la invitación en JPEG 1200 px; sin foto cae al boleto.

### [2026-12-17] coder — Magical: separador entre padres y padrinos
- MagicalParents: el separador ya no va bajo cada título; sale una sola vez entre las secciones (solo si hay padres y padrinos). Clase .parents-divider en magical.css.

### [2026-12-17] coder — Magical: mensaje de confirmación con la festejada
- Mensaje: "Hola, soy X y confirmo mi asistencia a los XV años de <diminutivo>." Diminutivo = extra_config.nickname (campo nuevo en ProjectForm, solo magical, sin migración); vacío → primer nombre de quinceanera_name. Solo MagicalRSVP; las otras plantillas no cambian.

### [2026-12-17] coder — Respetar saltos y espacios en notas importantes
- whitespace-pre-wrap en todos los textos que muestran dress_code.notes ("Notas adicionales") e important_info_text (Información Importante) en 14 plantillas + VestimentaSection. Love ya parte por líneas (items con ❖) y descarta líneas vacías.

### [2026-12-17] coder — Magical: título en Ceremonia/Recepción y hora antes del mapa
- LocationInfo.title (jsonb, sin migración) con campo en ProjectForm (solo magical); por defecto 'La Ceremonia será en:' / 'La Recepción será en:'. Orden de la tarjeta: título, lugar, dirección, hora, botón mapa.

### [2026-12-22] coder — Esmeralda Especial: sin foto de ceremonia/recepción no se muestra imagen
- EsmeraldaLocations es compartido con Esmeralda. Solo si project.template === "esmeralda-especial" se omite el <img> cuando no hay photoUrl; Esmeralda normal conserva sus imágenes de respaldo (/images/esmeralda/iglesia.jpg y evento.jpg).

### [2026-12-22] coder — Plantilla Susurro (clon de un diseño externo)
- Nueva plantilla `susurro` (TemplateId, TemplateRenderer, ProjectForm, nuevo-cliente, client-link-actions, boleto-theme). Componente único `SusurroTemplate.tsx` + `src/app/susurro/susurro.css` (todo escopado a `.t-susurro`; paleta fija rosa/salvia/dorado, sin selector de tema). Imagen de rosas en `public/images/susurro/roses.png`.
- Fuentes: Cormorant (normal+itálica, variable) y Jost en `/i/[slug]/layout.tsx` como `--font-susurro-serif` y `--font-jost`.
- Trampa: `globals.css` tiene `* { font-family: Supreme }`, que rompe la herencia de fuentes. La hoja de Susurro pone `font-family: inherit` en `.t-susurro *`.
- Datos: nombre en portada = primer nombre; un solo lugar = recepción (o ceremonia si no hay) con los dos horarios; si la ceremonia es en otro lugar se agrega una línea con su mapa. Secciones opcionales: itinerario, video, lluvia de sobres, datos bancarios. Campo `nickname` (diminutivo) ahora también para Susurro.
- Invitación personalizada: la tarjeta de pases usa `pases` (nuevo en `GuestContext` y en `/api/verificar-dispositivo`, desde `invitados.num_invitados`). No hay selector de cantidad: `confirm()` solo guarda SI/NO.
- Dev: abrir con `localhost:3111`, no `127.0.0.1` (Next bloquea los recursos de HMR y la página no hidrata).

### [2026-12-22] coder — Susurro: títulos personalizables de ceremonia y recepción
- Mismos campos ceremony_title/reception_title de Magical (jsonb `title`, sin migración), ahora también para Susurro: reemplazan "Ceremonia"/"Recepción" sobre cada horario y en la línea de la ceremonia en otro lugar. Vacío = valores por defecto.

### [2026-12-22] coder — Susurro: la confirmación abre WhatsApp directo
- Contactos = getAllRsvpContacts (principal + adicionales). Con uno solo, el envío abre WhatsApp al confirmar; con varios, o correo, se elige. Mensaje igual que Magical (diminutivo o primer nombre). Teléfonos de 10 dígitos llevan lada 52.

### [2026-12-22] coder — Susurro: ceremonia/recepción con solo título y hora
- actions.ts guardaba ceremony/reception solo con venue o address; en Susurro ahora también con time o title (otras plantillas igual, para no dibujar tarjetas vacías). La plantilla toma como "lugar" el primero con nombre o dirección (recepción, luego ceremonia) y muestra los horarios aunque ninguno tenga lugar.

### [2026-12-23] [coder] — Zafiro: color de títulos y botones en la paleta
- Zafiro lee `extra_config.titulos_color` (mismo campo que Esmeralda Especial) y lo expone como `--zafiro-titulos`. El CSS lo usa en los h3 de sección, `.lugar-titulo` y `.boton`, con respaldo a `--color-principal`.
- ProjectForm: el selector "Títulos y botones" ahora también sale para `zafiro`. `actions.ts` ya guardaba `titulos_color` sin filtrar por plantilla.
- Sin cambio: nombre, "El día", cuenta regresiva, horas e íconos siguen con el color de la paleta; los boletos de Zafiro usan este color en título y acento (heading y accent).
- No probado visualmente: Docker no está disponible en esta sesión. Solo typecheck y eslint.

### [2026-12-23] [coder] — Zafiro: nombre, "Mis XV" y sobre con el color de títulos
- `.nombre-principal` (Mis XV y nombre) usa `--zafiro-titulos`. Con `titulos_color`, `--zafiro-env-accent-rgb` se sustituye, así que el margen del sobre, el aro del sello, el texto "Tienes una invitación", las líneas y la pista "Toca el sello" toman ese color. El fondo, la solapa y el sello siguen con la paleta.
- El apellido (`h1.evento`, #333) no cambia. Sin probar visualmente (sin Docker).

### [2026-12-23] [coder] — Zafiro: se quita la frase fija después del nombre
- `ZafiroHero.tsx` ya no muestra "Porque este día es muy importante para mí…" bajo el nombre. La frase de bienvenida de arriba (`invitation_text`) se queda. `ZafiroContent.tsx` conserva su copia, pero ningún componente lo importa.

### [2026-12-23] [coder] — Zafiro: se quita el apellido del hero
- `ZafiroHero.tsx` solo muestra la primera palabra de `quinceanera_name`; el apellido (`h1.evento`) ya no se pinta. La foto final sigue mostrando el nombre completo.

### [2026-12-23] [coder] — Zafiro: "Álbum de fotos" y "¡Te Esperamos!" con el color de títulos
- `.titulo-seccion` y `.despedida` usan `--zafiro-titulos` con respaldo a `--color-principal`. Sin sobreescribir otros colores. Sin probar visualmente.

### [2026-12-23] [coder] — Zafiro: "XV" del sello con el color de títulos
- `.zafiro-seal-letter` usa `--zafiro-titulos` con respaldo a blanco (sin color elegido se ve como antes). Sin probar visualmente.

### [2026-12-24] [coder] — Zafiro: flores de esquina opcionales, más elementos al color de títulos, sobre completo
- Nuevo `extra_config.show_esquinas` (false = sin flores) y reutiliza `decorativo1_url` (superior) y `decorativo2_url` (inferior) como imágenes propias; sin imagen usa 452.png / 453.png. Sección "Flores de las esquinas" en ProjectForm solo para zafiro.
- Con `titulos_color`: nombre en la despedida (`.foto-final-texto h2`), "Celebremos juntos" (`.frase-titulo`), día/mes/año, barras de la fecha y números de la cuenta regresiva; corona con `--zafiro-titulos-filter` (hexToFilterFrom desde ZAFIRO_ICON_BASE, no toca los otros íconos).
- Sobre: las variables `--zafiro-env-*` se derivan completas del color de títulos (fondo, solapa, cuerpo, sello, acento). El "XV" del sello vuelve a blanco porque con sello del mismo tono quedaba ilegible.
- Sin probar visualmente (sin Docker).

### [2026-12-24] [coder] — Boletos de Zafiro: flores de esquina como en la invitación
- `boletoTheme` (zafiro): `show_esquinas === false` → sin decoraciones; `decorativo1_url`/`decorativo2_url` reemplazan 452/453. Esas imágenes llevan `keepColors` (nuevo en `Decoration`) para que `boleto-assets.ts` no las re-tiña con `decorationFilter`. Sin probar el PNG generado (sin Docker).

### [2026-12-24] [coder] — Zafiro: sección de flores movida a Estilo; fondo del sobre vuelve a la paleta
- "Flores de las esquinas" estaba en la pestaña Especial (oculta para zafiro: solo sale con especial/esmeralda-especial/boda). Ahora está en la pestaña Estilo, al inicio, solo para zafiro.
- Con `titulos_color` el sobre ya no tiñe el fondo de pantalla (`--zafiro-env-bg-1/2` quedan con la paleta); solapa, cuerpo, sello, margen y textos sí. Sin probar visualmente.

### [2026-12-24] [coder] — Zafiro: sobre claro según referencia del cliente
- Pantalla del sobre: degradado blanco → tono suave de la paleta (`shadeHex(primary, 85)`). Solapa y cuerpo en el color de títulos (o `theme.primary` si no hay), sello crema con "XV" y textos ("Tienes una invitación", "Toca el sello…") en ese mismo color vía `--zafiro-env-text`; margen y aro del sello en dorado rosado (`212,165,116`).
- Solo con `titulos_color` (decisión del cliente): `ZafiroEnvelope` recibe `claro` y añade la clase `.claro` con los estilos nuevos. Sin color de títulos el sobre oscuro de la paleta queda como antes (`theme.env*`). Sin probar visualmente.

### [2026-12-24] [coder] — Zafiro: color de la tipografía secundaria
- Nuevo selector "Textos" en la paleta de Zafiro (reutiliza el campo `magical_texto_color` → `extra_config.texto_color`; `actions.ts` lo guarda para magical y zafiro). La plantilla lo expone como `--zafiro-texto` y el CSS lo usa, con respaldo al gris original, en: apellido/"El día" (`.evento`), `.frase`, nombres de familia, `.unidad`, `.lugar`, `.direccion`, `.extra .texto`, nombre del itinerario, `.texto` e `.importante`. Los títulos, horas y botones siguen con su color. Boletos sin cambio. Sin probar visualmente.

### [2026-12-24] [coder] — Zafiro: hora de ceremonia/recepción con el color de Textos
- `.ubicacion .hora` usa `--zafiro-texto` con respaldo a `--color-principal`. La hora del itinerario (`.itinerario .item .hora`) sigue con el color de la paleta. Sin probar visualmente.
