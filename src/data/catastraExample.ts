import { PresentationDeck, ProductBrief, SlideType } from '../types';

export const SLIDE_STRUCTURE_META: Array<{
  order: number;
  type: SlideType;
  label: string;
  purpose: string;
}> = [
  { order: 1, type: 'portada', label: 'Portada', purpose: 'Título de impacto, promesa y 3 pilares de valor' },
  { order: 2, type: 'problema', label: 'El Problema', purpose: 'Dolor cotidiano real del cliente objetivo' },
  { order: 3, type: 'solucion', label: 'La Solución', purpose: 'Qué es, para quién y qué cambia desde el día 1' },
  { order: 4, type: 'demo', label: 'Cómo Se Ve (Demo)', purpose: 'Experiencia real del usuario paso a paso' },
  { order: 5, type: 'roles', label: 'Roles y Usuarios', purpose: 'Qué hace cada perfil y qué beneficio obtiene' },
  { order: 6, type: 'caracteristicas', label: 'Características Clave', purpose: 'Diferenciadores traducidos a resultados comerciales' },
  { order: 7, type: 'competencia', label: 'vs la Competencia', purpose: 'Comparativa honesta frente al proceso actual y otros' },
  { order: 8, type: 'prueba_social', label: 'Prueba Social / Demo', purpose: 'Evidencia tangible, demo en vivo o casos' },
  { order: 9, type: 'inversion', label: 'Inversión / Precio', purpose: 'Transparencia total: qué incluye, qué no y retorno' },
  { order: 10, type: 'objeciones', label: 'Objeciones', purpose: 'Preguntas reales del cliente respondidas directo' },
  { order: 11, type: 'seguridad', label: 'Seguridad y Confianza', purpose: 'Protección de datos y libertad de salida sin candados' },
  { order: 12, type: 'cierre', label: 'Cierre y CTA', purpose: 'Promesa final, riesgo cero y llamado a la acción' },
];

export const CATASTRAVE_BRIEF: ProductBrief = {
  productName: 'CatastraVE',
  description:
    'Plataforma inmobiliaria Marca Blanca Llave en Mano que entrega a cada agencia su propio catálogo web y fichas PDF con su logo, colores y tasa Bs/USD en 48 horas.',
  targetAudience:
    'Brokers y dueños de inmobiliarias en Venezuela, con 3 a 15 asesores, que publican en Facebook Marketplace e Instagram.',
  tone: 'conversacional',
  painPoints: [
    'Publican fotos sueltas por WhatsApp sin control de calidad ni formato profesional.',
    'No saben si la ficha catastral está al día antes de autorizar la venta de un inmueble.',
    'Los compradores llaman directo al propietario y ocurre el puenteo de comisión.',
    'Cada asesor usa su propio criterio en Facebook Marketplace sin supervisión de la agencia.',
  ],
  features: [
    'Catálogo web propio con el logo y los colores de la agencia inmobiliaria.',
    'Fichas PDF corporativas listas para enviar sin exponer datos del propietario.',
    'Auditoría obligatoria del Broker antes de que cualquier propiedad salga publicada.',
    'Asesores ilimitados dentro de la misma oficina sin cobros adicionales por puesto.',
    'Tasa Bs/USD editable en vivo para mantener precios actualizados al instante.',
  ],
  pricing: '$290 USD implementación + $49 USD/mes',
  objections: [
    '¿Mis compradores van a ver el teléfono del propietario?',
    '¿Tengo que pagar por cada asesor que meta?',
    '¿Qué pasa si me quiero ir y llevarme mi cartera?',
    '¿Funciona sin internet?',
  ],
  differentiators: [
    'No es un software genérico, es la oficina digital privada de tu inmobiliaria.',
    'Cero puenteo: el teléfono del propietario nunca se expone al público.',
    'Marca blanca real: tu logo, tus colores y tu tasa Bs/USD propia.',
    '48 horas de activación llave en mano, sin esperar 3 meses de desarrollo.',
  ],
  cta: 'Agenda una demo en vivo de 15 minutos',
  hasLiveDemo: true,
  hasRealScreenshots: true,
  screenshotsDescription: 'Catálogo público, panel de asesor, panel de broker y ficha PDF corporativa',
  allowTechnicalJargon: false,
};

export const CATASTRAVE_DECK: PresentationDeck = {
  presentation: {
    title: 'Tu oficina inmobiliaria digital sin puenteo en 48 horas',
    product: 'CatastraVE',
    audience: 'Brokers y dueños de inmobiliarias en Venezuela (3 a 15 asesores)',
    tone: 'conversacional',
    total_slides: 12,
    estimated_duration_min: 15,
  },
  slides: [
    {
      order: 1,
      type: 'portada',
      title: 'Tu inmobiliaria propia en 48 horas',
      subtitle: 'Catálogo web, fichas PDF y control total de tu equipo bajo tu propia marca.',
      bullets: [
        'Tu agencia proyecta imagen corporativa real con tu logo, colores y tasa Bs/USD en vivo.',
        'Protege cada comisión ocultando los datos del propietario en todas las publicaciones.',
        'Activa tu oficina digital llave en mano en 48 horas sin esperar meses de desarrollo.',
      ],
      presenter_notes:
        'Buenos días, gracias por el espacio. Hoy no vengo a mostrarte un programa complicado ni un portal donde compites con otras agencias. Vamos a ver cómo tu inmobiliaria puede tener su propio catálogo web y fichas PDF profesionales en 48 horas, manteniendo tus comisiones seguras y a tus asesores ordenados.',
      visual_hint:
        'Logo de CatastraVE junto a mockup de catálogo web inmobiliario personalizado con logo de agencia y vista previa de ficha PDF corporativa.',
    },
    {
      order: 2,
      type: 'problema',
      title: 'El desorden diario te cuesta comisiones',
      subtitle: 'Vender propiedades por chats y redes sin control frena el crecimiento de tu agencia.',
      bullets: [
        'Tus asesores envían fotos sueltas por WhatsApp que hacen lucir informal a tu inmobiliaria.',
        'Cuando autorizas una captación, nadie confirma si la ficha catastral está al día.',
        'Cada asesor publica en Facebook Marketplace a su manera y los compradores terminan puenteando al propietario.',
      ],
      presenter_notes:
        'Seguramente te ha pasado: un asesor manda diez fotos regadas por WhatsApp, otro sube un precio desactualizado a Instagram, y cuando vas a cerrar te das cuenta de que la ficha catastral está vencida. Peor aún, si se filtra el contacto del dueño, pierdes semanas de trabajo por un puenteo de comisión.',
      visual_hint:
        'Escenario comparativo mostrando chats desordenados de WhatsApp con fotos sueltas, publicaciones inconsistentes en redes y alerta de riesgo de puenteo.',
    },
    {
      order: 3,
      type: 'solucion',
      title: 'La oficina digital de tu inmobiliaria',
      subtitle: 'Una plataforma llave en mano hecha para agencias de 3 a 15 asesores en Venezuela.',
      bullets: [
        'Es tu propio catálogo web marca blanca con tu identidad visual, nunca un portal compartido.',
        'Está diseñada para Brokers y dueños de inmobiliarias que necesitan orden antes de publicar.',
        'Cambia el caos por un flujo claro: el asesor carga, el Broker audita y la agencia vende protegida.',
      ],
      presenter_notes:
        'CatastraVE nace exactamente para resolver ese día a día en Venezuela. No es un software genérico que tienes que adivinar cómo usar, sino la oficina digital privada de tu agencia. En lugar de que cada quien publique por su lado, todo pasa primero por tus ojos y sale con la cara de tu empresa.',
      visual_hint:
        'Vista general del ecosistema CatastraVE conectando la carga de inmuebles, la revisión del Broker y el catálogo público final.',
    },
    {
      order: 4,
      type: 'demo',
      title: 'De la captación a la ficha PDF',
      subtitle: 'En pocos clics tu asesor comparte propiedades con acabado profesional.',
      bullets: [
        'El asesor sube fotos, ubicación, estatus catastral y precio en dólares desde su teléfono.',
        'El catálogo público calcula al instante el monto según la tasa Bs/USD que tú configures en vivo.',
        'Con un toque se genera una ficha PDF corporativa lista para reenviar por WhatsApp o Instagram.',
      ],
      presenter_notes:
        'Quiero mostrarte qué tan sencillo es para tu equipo. Tu asesor carga el inmueble en minutos, y tú ajustas la tasa del día cuando cambie el mercado. Cuando un cliente pregunta por WhatsApp, en vez de mandar fotos sueltas, el asesor envía una ficha PDF impecable con tu marca.',
      visual_hint:
        'Capturas reales del catálogo público y ejemplo visual de la ficha PDF corporativa con tasa Bs/USD actualizada.',
    },
    {
      order: 5,
      type: 'roles',
      title: 'Cada quien con su lugar claro',
      subtitle: 'Permisos separados para que el equipo venda rápido y tú mantengas el control.',
      bullets: [
        'Broker o Dueño: auditas documentos y ficha catastral antes de aprobar cualquier publicación visible.',
        'Asesor inmobiliario: cargas tu cartera, generas fichas PDF al instante y atiendes tus prospectos sin fricción.',
        'Comprador final: navegas un catálogo limpio, confiable y siempre dirigido a tu agencia.',
      ],
      presenter_notes:
        'Aquí nadie pisa el terreno del otro. El asesor tiene libertad para captar y enviar fichas bonitas desde la calle, pero ninguna propiedad aparece en el catálogo público hasta que tú como Broker la revisas y la apruebas. Y el comprador solo ve información oficial de tu agencia.',
      visual_hint:
        'Capturas reales lado a lado del Panel de Broker (aprobación y auditoría) y del Panel de Asesor (gestión de cartera y descarga de fichas).',
    },
    {
      order: 6,
      type: 'caracteristicas',
      title: 'Pensado para vender en Venezuela',
      subtitle: 'Herramientas concretas para proteger tu comisión y ahorrar horas operativas.',
      bullets: [
        'Cero puenteo: el teléfono y los datos privados del propietario jamás aparecen al público ni en el PDF.',
        'Auditoría previa del Broker: evitas publicar inmuebles sin ficha catastral al día o sin autorización.',
        'Asesores ilimitados: crece tu equipo de 3 a 15 o más vendedores sin pagar recargos por usuario.',
        'Tasa Bs/USD editable en vivo: actualiza toda tu vitrina en segundos según la referencia que uses.',
      ],
      presenter_notes:
        'Estas cuatro funciones son las que más cuidan tu bolsillo. Primero, el teléfono del propietario queda bajo llave para evitar puenteos. Segundo, metes a todo tu equipo sin pagar por silla. Tercero, revisas antes de publicar, y cuarto, manejas tu tasa Bs/USD en vivo sin editar propiedad por propiedad.',
      visual_hint:
        'Cuatro bloques visuales con iconografía limpia destacando: escudo anti-puenteo, sello de auditoría, equipo ilimitado y conversor Bs/USD en vivo.',
    },
    {
      order: 7,
      type: 'competencia',
      title: 'Por qué superas el método actual',
      subtitle: 'Comparativa directa frente a publicar suelto o contratar un desarrollo a medida.',
      bullets: [
        'Identidad y marca: pasas de fotos informales por WhatsApp a tu propia web y PDFs corporativos.',
        'Protección de comisión: eliminas el riesgo de exponer al dueño frente a compradores curiosos.',
        'Tiempo y costo: activas en 48 horas por una fracción de lo que cuesta programar desde cero.',
      ],
      comparison_rows: [
        {
          criteria: 'Imagen ante clientes',
          today: 'Fotos sueltas por WhatsApp y Marketplace',
          others: 'Portales con logos ajenos o desarrollos lentos',
          product: 'Catálogo web y PDFs con tu logo y colores',
        },
        {
          criteria: 'Protección de comisión',
          today: 'Alto riesgo de puenteo al pasar contactos',
          others: 'Plantillas genéricas sin control de permisos',
          product: 'Teléfono del dueño oculto en todo el sistema',
        },
        {
          criteria: 'Control del Broker',
          today: 'Cada asesor publica sin revisión previa',
          others: 'Sin flujo de auditoría catastral',
          product: 'Aprobación obligatoria antes de publicar',
        },
        {
          criteria: 'Costo por crecimiento',
          today: 'Desorden mayor al sumar asesores',
          others: 'Cobros mensuales por cada usuario extra',
          product: 'Asesores ilimitados incluidos en tu agencia',
        },
        {
          criteria: 'Tiempo de arranque',
          today: 'Inmediato pero totalmente informal',
          others: '3 meses de desarrollo y costos altos',
          product: 'Llave en mano funcionando en 48 horas',
        },
      ],
      presenter_notes:
        'Cuando comparas opciones, la diferencia es clarísima. Seguir con fotos en WhatsApp y Marketplace te cuesta cierres y reputación. Mandar a hacer una página a medida toma tres meses y miles de dólares, y los portales externos te cobran por puesto y muestran otras agencias. Aquí arrancas en 48 horas con tu propia marca.',
      visual_hint:
        'Tabla comparativa clara de 3 columnas: Lo que haces hoy vs. Otras soluciones vs. CatastraVE en 5 criterios clave.',
    },
    {
      order: 8,
      type: 'prueba_social',
      title: 'Pruébalo en vivo hoy mismo',
      subtitle: 'No compres promesas: recorre el sistema funcionando con tus propios ojos.',
      bullets: [
        'Contamos con demo en vivo lista para probar el catálogo público, los paneles y la ficha PDF.',
        'Casos y testimonios de agencias activas: [PENDIENTE] — puedes incluir aquí el caso piloto de tu zona.',
        'En 15 minutos ves exactamente cómo cargaría un inmueble tu equipo mañana mismo.',
      ],
      presenter_notes:
        'No quiero que me creas solo de palabra. Tengo la plataforma lista para abrirla ahora mismo y mostrarte el catálogo público, cómo aprueba el Broker y cómo sale el PDF en segundos. Y sobre métricas de otras agencias, [PENDIENTE] las vamos sumando conforme validemos tu caso piloto.',
      visual_hint:
        'Captura real de la demo en vivo mostrando el catálogo público junto al flujo completo de panel de asesor, panel de broker y ficha PDF.',
    },
    {
      order: 9,
      type: 'inversion',
      title: 'Inversión clara sin cobros sorpresa',
      subtitle: 'Una tarifa fija por agencia para ordenar y profesionalizar toda tu operación.',
      bullets: [
        'Qué incluye: $290 USD de implementación llave en mano en 48 horas y $49 USD/mes con asesores ilimitados.',
        'Qué NO incluye: cobros adicionales por cada asesor nuevo ni comisiones sobre tus ventas cerradas.',
        'Por qué vale la pena: con evitar un solo puenteo o cerrar una operación ordenada, recuperas todo el año.',
      ],
      presenter_notes:
        'Hablemos de números con total transparencia. La implementación llave en mano cuesta $290 dólares una sola vez para dejarte todo montado en 48 horas con tu logo, colores y tasa. Luego pagas $49 dólares al mes por toda la agencia, sin importar si tienes 3 o 15 asesores, y cero comisiones sobre tus ventas.',
      visual_hint:
        'Bloque de inversión limpio destacando $290 USD implementación + $49 USD/mes, asesores ilimitados y $0 comisión por venta.',
    },
    {
      order: 10,
      type: 'objeciones',
      title: 'Dudas frecuentes antes de empezar',
      subtitle: 'Respuestas directas a las cuatro preguntas que todo Broker hace.',
      bullets: [
        '¿Mis compradores van a ver el teléfono del propietario? → Nunca; el contacto del dueño queda privado y toda consulta llega directo a tu agencia.',
        '¿Tengo que pagar por cada asesor que meta? → No; tu mensualidad incluye asesores ilimitados dentro de tu inmobiliaria.',
        '¿Qué pasa si me quiero ir y llevarme mi cartera? → [PENDIENTE: confirmar formato y mecanismo exacto de exportación de cartera al salir].',
        '¿Funciona sin internet? → [PENDIENTE: confirmar si ofrece modo sin conexión o si requiere conexión para catálogo y fichas en vivo].',
      ],
      presenter_notes:
        'Siempre me hacen estas cuatro preguntas y prefiero responderlas de frente. El teléfono del dueño jamás se muestra y nunca pagas extra por sumar asesores. Sobre cómo te llevas tu cartera si decides irte y el uso sin internet, tengo marcados esos dos puntos como [PENDIENTE] para confirmártelos con precisión antes de activar.',
      visual_hint:
        'Cuatro tarjetas tipo pregunta y respuesta con íconos sobrios de diálogo para cada objeción del Broker.',
    },
    {
      order: 11,
      type: 'seguridad',
      title: 'Tu cartera privada bajo llave',
      subtitle: 'Protección real frente al puenteo y control total de lo que ve el público.',
      bullets: [
        'Separación estricta de datos: los teléfonos de propietarios solo son visibles internamente para tu operación autorizada.',
        'Ninguna propiedad sale al catálogo web sin la revisión y aprobación previa del Broker.',
        'Condiciones de portabilidad de datos al cancelar el servicio: [PENDIENTE de definir en contrato].',
      ],
      presenter_notes:
        'En el negocio inmobiliario tu activo más valioso es la confianza del propietario y tu cartera captada. Por eso CatastraVE blinda los datos sensibles y exige tu visto bueno antes de publicar. El detalle contractual de entrega de cartera en caso de retiro queda [PENDIENTE] para dejarlo claro por escrito.',
      visual_hint:
        'Ilustración sobria de escudo y candado protegiendo la ficha del propietario mientras el catálogo público muestra solo los datos comerciales.',
    },
    {
      order: 12,
      type: 'cierre',
      title: 'Tu agencia lista en 48 horas',
      subtitle: 'Da el paso hoy y ordena tus publicaciones antes del próximo cierre.',
      bullets: [
        'Arrancando esta semana, en solo 48 horas tu equipo ya envía fichas PDF con tu propia marca.',
        'Sin compromisos largos ni riesgos ocultos: primero ves la plataforma operando en vivo.',
      ],
      cta_label: 'Agenda una demo en vivo de 15 minutos',
      presenter_notes:
        'Para cerrar, si hoy tus asesores siguen mandando fotos sueltas y arriesgando puenteos, en 48 horas podemos cambiar esa imagen por completo. Agenda una demo en vivo de 15 minutos, revisamos tu caso concreto y ves exactamente cómo quedaría el catálogo de tu inmobiliaria.',
      visual_hint:
        'Botón principal destacado con el llamado a la acción "Agenda una demo en vivo de 15 minutos" y espacio para datos de contacto directo.',
    },
  ],
};
