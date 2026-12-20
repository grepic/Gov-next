/**
 * Languages and interface texts. English is the default; Spanish is the
 * second language most US city tenders ask for. Content comes translated from
 * the CMS (gov_multilingual in Drupal, Polylang or WPML in WordPress).
 */

export const KNOWN = ['en', 'es'] as const;
export type Lang = (typeof KNOWN)[number];

export const LANG_NAMES: Record<Lang, string> = { en: 'English', es: 'Español' };
export const LOCALES: Record<Lang, string> = { en: 'en-US', es: 'es-US' };

export function isLang(v: unknown): v is Lang {
  return typeof v === 'string' && (KNOWN as readonly string[]).includes(v);
}

/** Languages the site offers, from GOV_LANGUAGES ("en,es"); the first is the default. */
export function languages(env: Record<string, string | undefined> = process.env): Lang[] {
  const list = (env.GOV_LANGUAGES ?? 'en').split(',').map((s) => s.trim()).filter(isLang);
  return list.length ? [...new Set(list)] : ['en'];
}

/** Splits "/es/events" into the language and the path the app routes. */
export function stripLang(pathname: string, langs: Lang[]): { lang: Lang; path: string; redirect: boolean } {
  const m = pathname.match(/^\/([a-z]{2})(?=\/|$)(.*)$/);
  if (m && isLang(m[1]) && langs.includes(m[1])) {
    // The default language has no prefix: /en/events goes to /events.
    return { lang: m[1], path: m[2] || '/', redirect: m[1] === langs[0] };
  }
  return { lang: langs[0], path: pathname, redirect: false };
}

/** A site path in a language: /events, /es/events. */
export function localPath(lang: Lang, path: string, langs: Lang[] = languages()): string {
  if (!/^\//.test(path) || lang === langs[0]) return path;
  return path === '/' ? `/${lang}` : `/${lang}${path}`;
}

type Entry = readonly [string, string];

const T = {
  skip: ['Skip to main content', 'Saltar al contenido principal'],
  home: ['Home', 'Inicio'],
  mainNav: ['Main', 'Principal'],
  language: ['Language', 'Idioma'],
  search: ['Search', 'Buscar'],
  searchSite: ['Search the site', 'Buscar en el sitio'],
  searchPlaceholder: ['What are you looking for?', '¿Qué está buscando?'],
  searchThingsToDo: ['Search things to do', 'Buscar qué hacer'],
  results: ['{x} results for', '{x} resultados para'],
  result: ['1 result for', '1 resultado para'],
  accessibility: ['Accessibility', 'Accesibilidad'],
  designs: ['Designs', 'Diseños'],
  breadcrumb: ['Breadcrumb', 'Ruta de navegación'],
  topics: ['Topics', 'Temas'],
  filterTopic: ['Filter by topic', 'Filtrar por tema'],
  all: ['All', 'Todo'],
  allOf: ['All {x}', 'Ver todo: {x}'],
  nothingYet: ['Nothing here yet.', 'Todavía no hay nada aquí.'],
  showUpcoming: ['Show upcoming', 'Mostrar próximos'],
  showPast: ['Show past items too', 'Mostrar también los anteriores'],
  openLink: ['Open link', 'Abrir enlace'],
  download: ['Download', 'Descargar'],
  yes: ['Yes', 'Sí'],
  no: ['No', 'No'],
  notFound: ['Page not found', 'Página no encontrada'],
  notFoundText: ['The page may have moved. Try the search or go to the home page.', 'Es posible que la página se haya movido. Use la búsqueda o vaya a la página de inicio.'],
  discover: ['Discover {x}', 'Descubra {x}'],
  comingUp: ['Coming up', 'Próximamente'],
  thingsToDo: ['Things to do', 'Qué hacer'],
  stories: ['Stories', 'Historias'],
  grow: ['Grow your business in {x}', 'Haga crecer su negocio en {x}'],
  seeSites: ['See available sites', 'Ver terrenos y edificios disponibles'],
  statSites: ['sites and buildings listed', 'terrenos y edificios publicados'],
  statEvents: ['upcoming business events', 'próximos eventos para empresas'],
  statContact: ['to reach a staff contact', 'para hablar con una persona del equipo'],
  oneDay: ['1 day', '1 día'],
  availableSites: ['Available sites', 'Terrenos disponibles'],
  businessNews: ['Business news', 'Noticias para empresas'],
  ourWork: ['Our work', 'Nuestro trabajo'],
  clientsSay: ['What clients say', 'Lo que dicen nuestros clientes'],
  howDoI: ['How do I…', '¿Cómo puedo…?'],
  recommended: ['Recommended', 'Recomendado'],
  getInTouch: ['Get in touch', 'Contáctenos'],
  newsletter: ['Get email updates', 'Reciba noticias por correo'],
  email: ['Email', 'Correo electrónico'],
  signUp: ['Sign up', 'Suscribirse'],
  newsletterConsent: ['Send me news by email. I can unsubscribe with one click.', 'Envíenme noticias por correo. Puedo darme de baja con un clic.'],
  subscribed: ['Thank you. Check your inbox and confirm your email to start getting updates.', 'Gracias. Revise su correo y confirme su dirección para empezar a recibir noticias.'],
  'err.email': ['Enter an email address like name@example.com.', 'Escriba un correo como nombre@ejemplo.com.'],
  'err.consent': ['Please tick the box so we can send you updates.', 'Marque la casilla para que podamos enviarle noticias.'],
  'err.lists': ['Choose at least one topic.', 'Elija al menos un tema.'],
  'err.too_many': ['Too many sign-ups from here. Please try again in an hour.', 'Demasiadas solicitudes. Inténtelo de nuevo en una hora.'],
  'err.failed': ['We could not sign you up. Please try again.', 'No pudimos suscribirle. Inténtelo de nuevo.'],
  a11yP1: ['{x} wants everyone to be able to use this website. We aim to meet the Web Content Accessibility Guidelines (WCAG) 2.1 at level AA.', '{x} quiere que todas las personas puedan usar este sitio. Buscamos cumplir las Pautas de Accesibilidad para el Contenido Web (WCAG) 2.1, nivel AA.'],
  a11yP2: ['Pages work without JavaScript, can be used with a keyboard and screen reader, and keep their meaning when text is enlarged to 200%.', 'Las páginas funcionan sin JavaScript, se pueden usar con teclado y lector de pantalla y se entienden al ampliar el texto al 200 %.'],
  a11yP3: ['If something on this site is hard to use, please contact us and tell us the page address and the problem. We will reply and offer the information in another format.', 'Si algo del sitio le resulta difícil de usar, escríbanos con la dirección de la página y el problema. Le responderemos y le ofreceremos la información en otro formato.'],
  required: ['required', 'obligatorio'],
  choose: ['Choose…', 'Elija…'],
  send: ['Send', 'Enviar'],
  form: ['Request form', 'Formulario de solicitud'],
  formThanks: ['Thank you. We have received your form.', 'Gracias. Hemos recibido su formulario.'],
  formFull: ['Sorry, there are no places left.', 'Lo sentimos, ya no quedan lugares.'],
  formFix: ['Please check the fields marked below.', 'Revise los campos marcados abajo.'],
  'err.not_found': ['This form is no longer available.', 'Este formulario ya no está disponible.'],
  raised: ['Raised so far', 'Recaudado hasta ahora'],
  raisedOf: ['{x} raised of the goal', '{x} recaudado de la meta'],
  donate: ['Donate', 'Donar'],
  mapOf: ['Map: {x}', 'Mapa: {x}'],
  openMap: ['Open a larger map', 'Abrir un mapa más grande'],
  recentMeetings: ['Recent meetings', 'Reuniones recientes'],
  addToCalendar: ['Add to my calendar', 'Agregar a mi calendario'],
  share: ['Share this page', 'Compartir esta página'],
  rss: ['RSS feed', 'Fuente RSS'],
  followUs: ['Follow us', 'Síganos'],
  translate: ['Translate', 'Traducir'],
  translateNote: ['Machine translation by Google may contain errors.', 'La traducción automática de Google puede contener errores.'],
  cookieMessage: ['We would like to count visits with Google Analytics to improve this site. No advertising cookies are used.', 'Queremos contar las visitas con Google Analytics para mejorar este sitio. No usamos cookies de publicidad.'],
  accept: ['Accept', 'Aceptar'],
  decline: ['No, thanks', 'No, gracias'],
  highlights: ['Highlights', 'Destacados'],
  learnMore: ['Learn more', 'Más información'],
  previous: ['Previous', 'Anterior'],
  next: ['Next', 'Siguiente'],
  pause: ['Pause', 'Pausa'],
  play: ['Play', 'Reproducir'],
  'section.facilities': ['Parks & facilities', 'Parques e instalaciones'],
  'section.programs': ['Classes & programs', 'Clases y programas'],
  'section.boards': ['Boards & commissions', 'Juntas y comisiones'],
  'section.give': ['Ways to give', 'Cómo donar'],
  'section.history': ['History', 'Historia'],
  'intro.facilities': ['Parks, halls and rooms you can visit or rent.', 'Parques, salones y salas que puede visitar o alquilar.'],
  'intro.programs': ['Classes, camps and recreation programs.', 'Clases, campamentos y programas recreativos.'],
  'intro.boards': ['Who serves, when they meet and how to apply.', 'Quiénes participan, cuándo se reúnen y cómo postularse.'],
  'intro.give': ['Support parks, the library and community projects.', 'Apoye los parques, la biblioteca y los proyectos comunitarios.'],
  'intro.history': ['Milestones in the life of our community.', 'Momentos clave de nuestra comunidad.'],
  'field.ages': ['Ages', 'Edades'],
  'field.amenities': ['Amenities', 'Servicios'],
  'field.authority': ['Created by', 'Creado por'],
  'field.capacity': ['Capacity', 'Capacidad'],
  'field.date_label': ['Date', 'Fecha'],
  'field.donate_url': ['Donate', 'Donar'],
  'field.ends': ['Campaign ends', 'La campaña termina'],
  'field.instructor': ['Instructor', 'Instructor(a)'],
  'field.members': ['Members', 'Miembros'],
  'field.rates': ['Rental rates', 'Tarifas de alquiler'],
  'field.schedule': ['When', 'Cuándo'],
  'field.seats': ['Seats', 'Puestos'],
  'field.staff_contact': ['Staff contact', 'Contacto del personal'],
  'field.tax_note': ['Tax note', 'Nota fiscal'],
  'field.vacancies': ['Open seats', 'Puestos vacantes'],
  'section.news': ['News', 'Noticias'],
  'section.events': ['Events', 'Eventos'],
  'section.services': ['Services', 'Servicios'],
  'section.departments': ['Departments', 'Departamentos'],
  'section.directory': ['Directory', 'Directorio'],
  'section.meetings': ['Meetings', 'Reuniones'],
  'section.documents': ['Documents', 'Documentos'],
  'section.bids': ['Bids & RFPs', 'Licitaciones'],
  'section.jobs': ['Jobs', 'Empleos'],
  'section.faq': ['FAQ', 'Preguntas frecuentes'],
  'section.places': ['Things to do', 'Qué hacer'],
  'section.sites': ['Sites & buildings', 'Terrenos y edificios'],
  'section.projects': ['Projects', 'Proyectos'],
  'section.testimonials': ['Testimonials', 'Testimonios'],
  'section.pricing': ['Pricing', 'Precios'],
  'intro.news': ['Announcements and updates.', 'Anuncios y novedades.'],
  'intro.events': ['What is happening around town.', 'Lo que pasa en la ciudad.'],
  'intro.services': ['Apply, pay, report and request online.', 'Solicite, pague, reporte y pida en línea.'],
  'intro.departments': ['Offices, contacts and opening hours.', 'Oficinas, contactos y horarios.'],
  'intro.directory': ['Elected officials and staff.', 'Funcionarios electos y personal.'],
  'intro.meetings': ['Agendas, minutes and recordings.', 'Agendas, actas y grabaciones.'],
  'intro.documents': ['Plans, reports, forms and ordinances.', 'Planes, informes, formularios y ordenanzas.'],
  'intro.bids': ['Open solicitations and results.', 'Licitaciones abiertas y resultados.'],
  'intro.jobs': ['Work for the community.', 'Trabaje para la comunidad.'],
  'intro.faq': ['Answers to common questions.', 'Respuestas a preguntas frecuentes.'],
  'intro.places': ['Eat, stay and explore.', 'Coma, hospédese y explore.'],
  'intro.sites': ['Available land and buildings for business.', 'Terrenos y edificios disponibles para empresas.'],
  'intro.projects': ['Work we have delivered for our clients.', 'Trabajos que hemos realizado para nuestros clientes.'],
  'intro.testimonials': ['What clients and partners say about working with us.', 'Lo que dicen clientes y socios sobre trabajar con nosotros.'],
  'intro.pricing': ['Plans and prices. Ask us for a quote for anything not listed.', 'Planes y precios. Pídanos una cotización para lo que no aparezca.'],
  'field.accessibility': ['Accessibility', 'Accesibilidad'],
  'field.acreage': ['Acres', 'Acres'],
  'field.address': ['Address', 'Dirección'],
  'field.agenda': ['Agenda', 'Agenda'],
  'field.alternative_format': ['Accessible version', 'Versión accesible'],
  'field.apply_url': ['Apply', 'Postularse'],
  'field.booking_url': ['Book', 'Reservar'],
  'field.client': ['Client', 'Cliente'],
  'field.closing_date': ['Closes', 'Cierra'],
  'field.contact_email': ['Contact', 'Contacto'],
  'field.cost': ['Cost', 'Costo'],
  'field.cta_url': ['Link', 'Enlace'],
  'field.document_number': ['Number', 'Número'],
  'field.due': ['Due', 'Fecha límite'],
  'field.eligibility': ['Who can apply', 'Quién puede solicitar'],
  'field.email': ['Email', 'Correo electrónico'],
  'field.employment_type': ['Type', 'Tipo'],
  'field.end': ['Ends', 'Termina'],
  'field.expires': ['Expires', 'Vence'],
  'field.fee': ['Fee', 'Tarifa'],
  'field.file': ['File', 'Archivo'],
  'field.head': ['Director', 'Director(a)'],
  'field.hours': ['Hours', 'Horario'],
  'field.includes': ['What is included', 'Qué incluye'],
  'field.issued': ['Issued', 'Emitido'],
  'field.job_title': ['Title', 'Cargo'],
  'field.link': ['Link', 'Enlace'],
  'field.location': ['Location', 'Lugar'],
  'field.media_contact': ['Media contact', 'Contacto de prensa'],
  'field.minutes': ['Minutes', 'Actas'],
  'field.number': ['Number', 'Número'],
  'field.offer': ['For', 'Para'],
  'field.office': ['Office', 'Oficina'],
  'field.online_url': ['Online', 'En línea'],
  'field.organization': ['Organization', 'Organización'],
  'field.organizer': ['Organizer', 'Organizador'],
  'field.period': ['Per', 'Por'],
  'field.person': ['Name', 'Nombre'],
  'field.phone': ['Phone', 'Teléfono'],
  'field.portal_url': ['Bid portal', 'Portal de licitaciones'],
  'field.price': ['Price', 'Precio'],
  'field.processing_time': ['Processing time', 'Tiempo de trámite'],
  'field.questions_due': ['Questions due', 'Fecha límite para preguntas'],
  'field.registration_url': ['Register', 'Inscribirse'],
  'field.results': ['Results', 'Resultados'],
  'field.role': ['Role', 'Cargo'],
  'field.salary': ['Salary', 'Salario'],
  'field.source_url': ['Source', 'Fuente'],
  'field.sqft': ['Square feet', 'Pies cuadrados'],
  'field.start': ['Starts', 'Empieza'],
  'field.status': ['Status', 'Estado'],
  'field.url': ['Live site', 'Sitio en línea'],
  'field.video_url': ['Recording', 'Grabación'],
  'field.virtual_url': ['Watch online', 'Ver en línea'],
  'field.website': ['Website', 'Sitio web'],
  'field.year': ['Year', 'Año'],
  'field.zoning': ['Zoning', 'Zonificación'],
} satisfies Record<string, Entry>;

/** An interface text in a language; {x} is replaced by the value. */
export function t(lang: Lang, key: string, x?: string | number): string {
  const entry = (T as Record<string, Entry>)[key];
  const text = entry ? entry[KNOWN.indexOf(lang)] || entry[0] : key;
  return x === undefined ? text : text.replace('{x}', String(x));
}

export function hasText(key: string): boolean {
  return key in T;
}

/** A field's label: the default language keeps the section's own label. */
export function fieldLabel(lang: Lang, key: string, fallback: string): string {
  return lang !== 'en' && hasText(`field.${key}`) ? t(lang, `field.${key}`) : fallback;
}
