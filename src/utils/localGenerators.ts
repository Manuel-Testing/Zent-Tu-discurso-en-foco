import {
  ComparisonRow,
  PresentationDeck,
  PresentationTone,
  ProductBrief,
  TrainingGuideBrief,
} from '../types';
import { truncateWords } from './text';

function cleanList(items: string[]): string[] {
  return items.map((s) => s.trim()).filter(Boolean);
}

export function parseRawBriefText(raw: string): ProductBrief {
  const lines = raw.split('\n');
  const brief: ProductBrief = {
    productName: '',
    description: '',
    targetAudience: '',
    tone: 'conversacional',
    painPoints: [],
    features: [],
    pricing: '',
    objections: [],
    differentiators: [],
    cta: '',
    hasLiveDemo: false,
    hasRealScreenshots: false,
    screenshotsDescription: '',
    allowTechnicalJargon: false,
  };

  let currentSection: 'painPoints' | 'features' | 'objections' | 'differentiators' | null = null;

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    const lower = line.toLowerCase();
    if (lower.startsWith('nombre del producto')) {
      currentSection = null;
      brief.productName = line.split(':').slice(1).join(':').trim();
    } else if (lower.startsWith('descripción')) {
      currentSection = null;
      brief.description = line.split(':').slice(1).join(':').trim();
    } else if (lower.startsWith('audiencia objetivo')) {
      currentSection = null;
      brief.targetAudience = line.split(':').slice(1).join(':').trim();
    } else if (lower.startsWith('tono')) {
      currentSection = null;
      const val = line.split(':').slice(1).join(':').trim().toLowerCase();
      if (val.includes('formal')) brief.tone = 'formal';
      else if (val.includes('técnic') || val.includes('tecnic')) brief.tone = 'técnico';
      else brief.tone = 'conversacional';
    } else if (lower.startsWith('problemas que resuelve')) {
      currentSection = 'painPoints';
    } else if (lower.startsWith('características principales')) {
      currentSection = 'features';
    } else if (lower.startsWith('precio') || lower.startsWith('inversión')) {
      currentSection = null;
      brief.pricing = line.split(':').slice(1).join(':').trim();
    } else if (lower.startsWith('objeciones')) {
      currentSection = 'objections';
    } else if (lower.startsWith('diferenciadores')) {
      currentSection = 'differentiators';
    } else if (lower.startsWith('llamado a la acción') || lower.startsWith('cta')) {
      currentSection = null;
      brief.cta = line.split(':').slice(1).join(':').trim();
    } else if (lower.includes('demo en vivo')) {
      currentSection = null;
      const val = line.split(':').slice(1).join(':').trim().toLowerCase();
      brief.hasLiveDemo = val.startsWith('sí') || val.startsWith('si');
    } else if (lower.includes('capturas de pantalla')) {
      currentSection = null;
      const val = line.split(':').slice(1).join(':').trim();
      brief.hasRealScreenshots =
        val.toLowerCase().startsWith('sí') || val.toLowerCase().startsWith('si');
      const dashParts = val.split('-');
      if (dashParts.length > 1) {
        brief.screenshotsDescription = dashParts.slice(1).join('-').trim();
      }
    } else if (currentSection) {
      const cleaned = line.replace(/^[-•*]\s*/, '').trim();
      if (cleaned) brief[currentSection].push(cleaned);
    }
  }

  if (!brief.productName) brief.productName = 'Producto B2B';
  return brief;
}

/** Celda o frase corta: respeta «Etiqueta: resto» y acota a un tope de palabras. */
const TRAILING_STOP = /(?:\s+(?:y|ni|o|u|de|del|la|el|los|las|un|una|unos|unas|con|en|para|por|sin|sobre|al|a|e))+$/i;

function shortCell(text: string, maxWords = 10): string {
  const t = text.trim().replace(/[.\s]+$/, '');
  const words = t.split(/\s+/).filter(Boolean);
  if (words.length <= maxWords) return t;
  const cut = (ws: string[]) =>
    ws
      .join(' ')
      .replace(/,+$/, '')
      .replace(TRAILING_STOP, '')
      .trim();
  const m = t.match(/^([^:]{2,40}):\s+(.+)$/);
  const head = m ? m[1].trim().split(/\s+/).filter(Boolean) : [];
  if (m && head.length > 0 && head.length < maxWords) {
    const tail = m[2].replace(/[.\s]+$/, '').split(/\s+/).filter(Boolean).slice(0, maxWords - head.length);
    return `${cut(head)}: ${cut(tail)}…`;
  }
  return `${cut(words.slice(0, maxWords))}…`;
}

/** Quita puntuación/ellipsis finales para componer frases sin doble puntuación. */
function frag(text: string): string {
  return text.trim().replace(/[….,;:]+$/, '').trim();
}

export function generateLocalPresentationDeck(brief: ProductBrief): PresentationDeck {
  const product = brief.productName.trim() || '[PENDIENTE: Nombre del producto]';
  const description = brief.description.trim() || '[PENDIENTE: Descripción del producto]';
  const audience = brief.targetAudience.trim() || '[PENDIENTE: Audiencia objetivo]';
  const tone: PresentationTone = brief.tone || 'conversacional';
  const pricing = brief.pricing.trim() || '[PENDIENTE: Precio / Inversión]';
  const cta = brief.cta.trim() || '[PENDIENTE: Definir llamado a la acción]';

  // Las listas del brief manual pueden venir sin acotar: se limitan aquí para
  // que ninguna slide se desborde (las del documento ya vienen ≤ 22 palabras).
  const pains = cleanList(brief.painPoints).map((p) => truncateWords(p, 22));
  const features = cleanList(brief.features).map((f) => truncateWords(f, 22));
  const diffs = cleanList(brief.differentiators);
  const objections = cleanList(brief.objections);
  const notIncluded = cleanList(brief.notIncluded ?? []);
  const hasPricing = brief.pricing.trim().length > 0;

  const p1 = pains[0] || '[PENDIENTE: Problema principal 1]';
  const p2 = pains[1] || '[PENDIENTE: Problema principal 2]';
  const p3 = pains[2] || '[PENDIENTE: Problema principal 3]';

  const f1 = features[0] || '[PENDIENTE: Característica clave 1]';
  const f2 = features[1] || '[PENDIENTE: Característica clave 2]';
  const f3 = features[2] || '[PENDIENTE: Característica clave 3]';

  const d1 = diffs[0] || f1;
  const d2 = diffs[1] || f2;
  const d3 = diffs[2] || f3;

  // «Etiqueta: resto» con etiqueta corta (≤ 5 palabras) se compone como frase
  // natural; las oraciones largas van acotadas y sin verbo pegado.
  const d1Label = d1.match(/^([^:]{2,40}):\s+(.+)$/);
  const d1IsLabel = Boolean(
    d1Label && d1Label[1].trim().split(/\s+/).length <= 5 && !d1Label[1].startsWith('[PENDIENTE')
  );

  const comparisonRows: ComparisonRow[] = [
    {
      criteria: 'Proceso diario',
      today: shortCell(p1),
      others: 'Herramientas genéricas sin adaptación local',
      product: shortCell(d1),
    },
    {
      criteria: 'Control y supervisión',
      today: shortCell(p2),
      others: 'Flujos complejos difíciles de adoptar',
      product: shortCell(d2),
    },
    {
      criteria: 'Implementación',
      today: 'Trabajo manual disperso',
      others: 'Semanas o meses de configuración',
      product: shortCell(d3),
    },
    {
      criteria: 'Inversión',
      today: 'Costos ocultos por errores o retrasos',
      others: 'Licencias rígidas o cobros por módulo',
      // El precio se marca UNA sola vez en todo el deck (slide 9): aquí solo
      // se señala dónde se detalla, sin un segundo marcador [PENDIENTE]. La
      // celda se acota como las demás para no desbordar la tabla.
      product: hasPricing ? shortCell(pricing) : 'A confirmar en la slide de inversión',
    },
  ];

  const objectionBullets =
    objections.length > 0
      ? objections.slice(0, 4).map((q) => {
          // Si ya viene como "Pregunta → Respuesta", se usa tal cual.
          if (q.includes('→')) return q;
          const cleanQ = q.endsWith('?') ? q : `${q}?`;
          return `${cleanQ} → [PENDIENTE: confirmar respuesta exacta según condiciones comerciales].`;
        })
      : [
          // Sin objeciones en el documento: UN solo marcador consolidado
          // (antes eran 3 preguntas con 3 marcadores, tres veces más ruido).
          'Dudas de siempre: tiempos de implementación, soporte y acompañamiento.',
          '→ [PENDIENTE: redactar aquí tus objeciones y respuestas reales].',
        ];

  const formalPrefix =
    tone === 'formal' ? 'Estimados, ' : tone === 'técnico' ? 'Revisemos en detalle: ' : 'Te cuento directo: ';

  // Resumen único de huecos (v1.6.7): una sola lista, en texto plano y sin
  // marcadores, para cerrar antes de presentar. Va en las notas del cierre.
  const gaps: string[] = [];
  if (!brief.hasRealScreenshots) gaps.push('subir capturas reales');
  if (!hasPricing) gaps.push('definir precio / inversión');
  if (!notIncluded.length) gaps.push('detallar qué NO incluye');
  if (!objections.length) gaps.push('redactar objeciones y respuestas');
  gaps.push('añadir testimonios o métricas de piloto');
  gaps.push('confirmar política de entrega de datos');

  return {
    presentation: {
      title: truncateWords(`${product}: solución práctica para ${audience}`, 8),
      product,
      audience,
      tone,
      total_slides: 12,
      estimated_duration_min: 15,
    },
    slides: [
      {
        order: 1,
        type: 'portada',
        title: truncateWords(`${product} para ${audience}`, 8),
        subtitle: description,
        bullets: [d1, d2, d3],
        presenter_notes: `${formalPrefix}gracias por tu tiempo hoy. En los próximos 15 minutos veremos cómo ${product} ayuda específicamente a ${audience} a resolver sus cuellos de botella diarios sin complicaciones. Vamos directo al punto.`,
        visual_hint: `Logo de ${product} junto a vista previa limpia del producto adaptado al cliente.`,
      },
      {
        order: 2,
        type: 'problema',
        title: 'Lo que hoy frena tus resultados',
        subtitle: `Desafíos frecuentes que enfrentan ${audience} cada semana.`,
        bullets: [p1, p2, p3],
        presenter_notes: `Antes de mostrarte cualquier pantalla, quiero validar si esto te resulta familiar. En la mayoría de las operaciones vemos estos tres frenos todos los días, y cada uno termina costando tiempo, ventas o control.`,
        visual_hint: 'Escenario cotidiano que ilustra el desorden actual y las pérdidas operativas.',
      },
      {
        order: 3,
        type: 'solucion',
        title: truncateWords(`${product}: tu operación bajo control`, 8),
        subtitle: `Diseñado a la medida para ${audience}.`,
        bullets: [
          `Qué es: ${description}`,
          `Para quién: equipos y líderes dentro del perfil ${audience}.`,
          `Qué cambia: pasas de procesos dispersos a una operación ordenada con ${f1}.`,
        ],
        presenter_notes: `Aquí es donde entra ${product}. No buscamos agregar más trabajo a tu equipo, sino simplificar lo que ya hacen todos los días para que tengas visibilidad y control desde el primer momento.`,
        visual_hint: `Vista general de ${product} conectando el trabajo del equipo con el resultado final.`,
      },
      {
        order: 4,
        type: 'demo',
        title: 'Cómo se ve en el día a día',
        subtitle: 'Flujo simple y directo pensado para que cualquier persona lo use.',
        bullets: [
          `Primer paso: ${f1}.`,
          `Segundo paso: ${f2}.`,
          `Resultado inmediato: ${f3}.`,
        ],
        presenter_notes: `Así es la experiencia real cuando tu equipo abre ${product}. Todo está pensado en pasos cortos para que nadie pierda tiempo aprendiendo pantallas complicadas.`,
        visual_hint: brief.hasRealScreenshots
          ? `Capturas reales disponibles: ${brief.screenshotsDescription || 'vistas principales del sistema'}.`
          : '[PENDIENTE: pendiente de tu parte — sube las capturas reales del producto (PNG/JPG/WebP) desde el editor].',
      },
      {
        order: 5,
        type: 'roles',
        title: 'Cada rol con funciones claras',
        subtitle: 'Orden operativo para que el equipo ejecute y la dirección supervise.',
        bullets: [
          `Dirección / Administrador: supervisa avances, mantiene el control y asegura el cumplimiento con ${f2}.`,
          `Equipo operativo: trabaja más rápido en su rutina diaria aprovechando ${f1}.`,
          `Cliente final: recibe una atención más clara, ordenada y profesional.`,
        ],
        presenter_notes: `Cada persona dentro de tu empresa ve exactamente lo que necesita para trabajar sin estorbarse. Así el equipo avanza ágil y tú conservas el control total.`,
        visual_hint: 'Diagrama simple de roles mostrando qué hace y qué gana cada perfil.',
      },
      {
        order: 6,
        type: 'caracteristicas',
        title: truncateWords(`Ventajas clave de ${product}`, 8),
        subtitle: 'Capacidades concretas enfocadas en resultados comerciales.',
        bullets: (features.length > 0 ? features.slice(0, 4) : [f1, f2, f3]).map(
          (feat) => feat
        ),
        presenter_notes: `Estas capacidades son el corazón de ${product}. Cada una responde directamente a los problemas que vimos al inicio, traducidas en ahorro de horas y mejor cierre comercial.`,
        visual_hint: 'Cuatro bloques visuales con íconos claros destacando cada beneficio principal.',
      },
      {
        order: 7,
        type: 'competencia',
        title: 'Por qué elegir esta alternativa',
        subtitle: 'Comparativa transparente frente al método actual y opciones genéricas.',
        bullets: [
          `Frente a lo que haces hoy: eliminas el desgaste de ${frag(shortCell(p1, 8))}.`,
          d1IsLabel && d1Label
            ? `Frente a soluciones genéricas: tienes ${d1Label[1].trim().toLowerCase()}: ${frag(shortCell(d1Label[2], 8))}.`
            : `Frente a soluciones genéricas: ${frag(shortCell(d1, 9))}.`,
          `Enfoque práctico: pensado específicamente para ${audience}.`,
        ],
        comparison_rows: comparisonRows,
        presenter_notes: `Si comparas seguir como hoy, contratar algo genérico o trabajar con ${product}, la diferencia está en la rapidez de adopción y en que está hecho para tu realidad.`,
        visual_hint: `Tabla comparativa de 3 columnas: Lo que haces hoy vs. Otras soluciones vs. ${product}.`,
      },
      {
        order: 8,
        type: 'prueba_social',
        title: brief.hasLiveDemo ? 'Pruébalo funcionando en vivo' : 'Respaldo y validación real',
        subtitle: brief.hasLiveDemo
          ? 'Recorre la plataforma en tiempo real antes de tomar una decisión.'
          : 'Evidencia práctica de funcionamiento para tu operación.',
        bullets: [
          brief.hasLiveDemo
            ? `Demo en vivo disponible: podemos recorrer ${product} paso a paso sobre tu caso concreto.`
            : `Piloto con tu agencia: prueba ${product} en tu operación real antes de escalarlo.`,
          'Onboarding acompañado: configuración de marca, dominio y datos iniciales.',
          'Casos de éxito y testimonios: [PENDIENTE: añade aquí tu primer cliente piloto o métricas reales].',
        ],
        presenter_notes: `No hace falta imaginar cómo funciona. ${
          brief.hasLiveDemo
            ? 'Podemos abrir una demostración en vivo ahora mismo o agendar una sesión corta con tu equipo.'
            : 'Podemos empezar con un piloto acotado en tu agencia y revisar juntos los escenarios reales.'
        } Cuando tengas tu primer cliente piloto o métricas verificables, sustituye esa línea por esas citas reales.`,
        visual_hint: brief.hasRealScreenshots
          ? `Capturas reales de ${brief.screenshotsDescription || product}.`
          : 'Espacio para captura real de demo o logotipo de cliente piloto.',
      },
      {
        order: 9,
        type: 'inversion',
        title: 'Inversión clara y sin sorpresas',
        subtitle: 'Estructura transparente para evaluar tu retorno desde el primer mes.',
        bullets: [
          ...(notIncluded.length
            ? [
                `Qué incluye: ${pricing}, con acceso a ${f1}.`,
                `Qué NO incluye: lo definimos desde el inicio (${truncateWords(notIncluded.join(', '), 14)}), sin sorpresas.`,
              ]
            : hasPricing
              ? [
                  `Qué incluye: ${pricing}, con acceso a ${f1}.`,
                  'Qué NO incluye: [PENDIENTE: detallar exclusiones o servicios fuera de alcance].',
                ]
              : [
                  // Condiciones comerciales ausentes: UN solo marcador para
                  // precio y exclusiones (antes se marcaban dos veces).
                  'Qué incluye y qué NO incluye: [PENDIENTE: define Precio / Inversión y las exclusiones del servicio].',
                ]),
          `Por qué vale la pena: resuelve ${p1} y protege tus resultados comerciales.`,
        ],
        presenter_notes: `Nos gusta hablar de números de frente. ${
          pricing.startsWith('[')
            ? 'El valor exacto queda por confirmar contigo (el documento no incluye precios).'
            : `La inversión planteada es ${pricing}.`
        } Si hay algún alcance adicional o exclusión específica, lo dejamos totalmente claro antes de iniciar.`,
        visual_hint: pricing.startsWith('[')
          ? 'Resumen limpio de inversión destacando el valor a confirmar y los entregables principales.'
          : `Resumen limpio de inversión destacando ${pricing} y los entregables principales.`,
      },
      {
        order: 10,
        type: 'objeciones',
        title: 'Respuestas a dudas frecuentes',
        subtitle: 'Aclaramos las preguntas habituales antes de avanzar.',
        bullets: objectionBullets,
        presenter_notes: `Estas son las preguntas que suelen surgir en la primera conversación. Prefiero ponerlas sobre la mesa desde ya y marcar cualquier punto contractual por confirmar como pendiente.`,
        visual_hint: 'Bloques de pregunta y respuesta con íconos sobrios de diálogo.',
      },
      {
        order: 11,
        type: 'seguridad',
        title: 'Resguardo de tu información',
        subtitle: 'Claridad sobre el cuidado de tus datos y condiciones de salida.',
        bullets: [
          'Control de acceso por perfiles para que cada persona vea solo lo que le corresponde.',
          'Protección de tu información comercial frente a accesos no autorizados.',
          'Condiciones de exportación y salida si decides cancelar: [PENDIENTE: confirmar política de entrega de datos].',
        ],
        presenter_notes: `Tu información es tuya. Mantenemos controles claros por perfil y dejamos anotado como pendiente confirmar por escrito el procedimiento de entrega de datos en caso de retiro.`,
        visual_hint: 'Ícono sobrio de escudo y candado representando resguardo de datos del cliente.',
      },
      {
        order: 12,
        type: 'cierre',
        title: truncateWords(`Da el paso con ${product}`, 5),
        subtitle: `Empieza a ordenar tu operación y resuelve ${p1}.`,
        bullets: [
          `Próximo paso simple: ${cta} para revisar tu caso esta misma semana.`,
          'Cero riesgo: evalúas el encaje real con tu equipo antes de comprometerte.',
        ],
        cta_label: cta,
        presenter_notes: `Para cerrar, si ves sentido en resolver esto para tu equipo, el siguiente paso es muy sencillo: ${cta}. En pocos minutos revisamos tus dudas y definimos cómo arrancar. Checklist antes de presentar: ${gaps.join(', ')}.`,
        visual_hint: `Botón principal destacado con el texto "${cta}" y datos de contacto directo.`,
      },
    ],
  };
}

export function parseRawGuideBriefText(raw: string): TrainingGuideBrief {
  const lines = raw.split('\n');
  const brief: TrainingGuideBrief = {
    productName: '',
    shortDescription: '',
    role1Name: 'Rol 1',
    role1Tasks: [],
    role2Name: 'Rol 2',
    role2Tasks: [],
    frictionPoints: [],
    systemTerms: [],
    supportChannel: '',
    supportResponseTime: '',
  };

  let currentSection: 'role1Tasks' | 'role2Tasks' | 'frictionPoints' | 'systemTerms' | null = null;

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;
    const lower = line.toLowerCase();

    if (lower.startsWith('nombre del producto')) {
      currentSection = null;
      brief.productName = line.split(':').slice(1).join(':').trim();
    } else if (lower.startsWith('descripción breve')) {
      currentSection = null;
      brief.shortDescription = line.split(':').slice(1).join(':').trim();
    } else if (lower.startsWith('roles de usuario')) {
      currentSection = null;
      const val = line.split(':').slice(1).join(':').trim();
      const parts = val.split(/\s+y\s+|,/i).map((s) => s.trim()).filter(Boolean);
      if (parts[0]) brief.role1Name = parts[0];
      if (parts[1]) brief.role2Name = parts[1];
    } else if (lower.startsWith('tareas principales del rol 1') || lower.includes('tareas principales de rol 1')) {
      currentSection = 'role1Tasks';
    } else if (lower.startsWith('tareas principales del rol 2') || lower.includes('tareas principales de rol 2')) {
      currentSection = 'role2Tasks';
    } else if (lower.startsWith('puntos de fricción')) {
      currentSection = 'frictionPoints';
    } else if (lower.startsWith('términos propios') || lower.startsWith('terminos propios')) {
      currentSection = 'systemTerms';
    } else if (currentSection) {
      const cleaned = line.replace(/^[-•*]\s*/, '').trim();
      if (cleaned) brief[currentSection].push(cleaned);
    }
  }

  if (!brief.productName) brief.productName = 'Tu Plataforma';
  return brief;
}

export function generateLocalTrainingGuide(brief: TrainingGuideBrief): string {
  const product = brief.productName.trim() || '[PENDIENTE: Nombre del producto]';
  const desc =
    brief.shortDescription.trim() ||
    'Una herramienta pensada para ayudarte a trabajar con orden y sin complicaciones.';
  const role1 = brief.role1Name.trim() || 'Administrador';
  const role2 = brief.role2Name.trim() || 'Usuario Operativo';
  const r1Tasks = cleanList(brief.role1Tasks);
  const r2Tasks = cleanList(brief.role2Tasks);
  const frictions = cleanList(brief.frictionPoints);
  const terms = cleanList(brief.systemTerms);
  const supportChannel = brief.supportChannel.trim() || '[PENDIENTE: canal de soporte oficial]';
  const supportTime =
    brief.supportResponseTime.trim() || '[PENDIENTE: horario y tiempo de respuesta]';

  const buildRoleSteps = (tasks: string[], roleLabel: string) => {
    const safeTasks = tasks.length > 0 ? tasks : [`Completar la tarea principal de ${roleLabel}`];
    return safeTasks
      .map(
        (task, idx) => `### Paso ${idx + 1}: ${task}

🎯 **¿Qué vas a lograr aquí?** Completar "${task}" de forma ordenada y sin margen de error.

📋 **Pasos:**
1. Abre tu navegador y entra a **${product}** escribiendo tu usuario y contraseña en los dos cuadros centrales.
2. Haz clic en el botón azul **"Entrar"**.
3. En el menú del lado izquierdo, ubica la opción relacionada con **${task}** y haz clic sobre ella.
4. Llena o revisa cada cuadro con calma y, al terminar, presiona el botón **"Guardar"** o **"Confirmar"**.

💡 **Consejo:** Ten a la mano los datos o imágenes que vas a usar antes de empezar; así completarás este paso en menos de dos minutos.

⚠️ **Importante:** No cierres la pestaña ni retrocedas con la flecha del navegador antes de ver el aviso de confirmación en pantalla.

✅ **¿Cómo saber que lo hiciste bien?** Verás un mensaje claro de confirmación arriba en la pantalla y el registro aparecerá actualizado en tu lista.`
      )
      .join('\n\n');
  };

  const faqItems =
    frictions.length > 0
      ? frictions.map(
          (f, idx) =>
            `**${idx + 1}. ¿Qué hago si tengo problemas con: ${f}?**\nRespira tranquilo: vuelve al menú principal, revisa que todos los campos obligatorios estén llenos sin espacios al final y vuelve a intentarlo. Si persiste, escribe al soporte con una captura de pantalla.`
        )
      : [
          `**1. ¿Qué hago si olvidé mi contraseña?**\nHaz clic en "¿Olvidaste tu contraseña?" debajo del botón Entrar o pídele ayuda al responsable de tu cuenta.`,
        ];

  while (faqItems.length < 5) {
    const n = faqItems.length + 1;
    if (n === 2) {
      faqItems.push(
        `**${n}. ¿Puedo usar ${product} desde mi teléfono y mi computadora?**\nSí, puedes entrar desde el navegador de tu teléfono o desde tu computadora con el mismo usuario y contraseña.`
      );
    } else if (n === 3) {
      faqItems.push(
        `**${n}. ¿Qué pasa si me equivoco al guardar un dato?**\nNo pasa nada grave: entra de nuevo al registro, haz clic en "Editar", corrige el campo y presiona "Guardar".`
      );
    } else if (n === 4) {
      faqItems.push(
        `**${n}. ¿Mis cambios se ven enseguida?**\nSí, apenas presiones el botón de confirmar o guardar, la información queda actualizada para el equipo.`
      );
    } else {
      faqItems.push(
        `**${n}. ¿Necesito conocimientos técnicos para manejar ${product}?**\nPara nada; todo está diseñado con botones claros y mensajes en español cotidiano.`
      );
    }
  }

  const glossaryItems = (
    terms.length > 0
      ? terms
      : ['Panel Principal', 'Perfil de Usuario', 'Registro', 'Borrador', 'Publicado', 'Confirmación']
  ).map(
    (term) =>
      `- **${term}:** Elemento dentro de ${product} que te ayuda a mantener tu trabajo organizado y fácil de encontrar.`
  );

  return `# 1. Portada y Bienvenida

# Guía Práctica de ${product}: Manual Paso a Paso
**Aprende a usar ${product} con tranquilidad, sin palabras complicadas y a tu propio ritmo.**

¡Bienvenido! ${desc} Esta guía está pensada para acompañarte paso a paso como si tuvieras a alguien de confianza sentado a tu lado explicándote cada botón con paciencia. Al terminar tu sección, podrás realizar tus tareas diarias con total seguridad.

---

## 3. Roles de Usuario

Antes de empezar, identifica cuál es tu función diaria dentro de **${product}**:

- **${role1}:** Se encarga de supervisar, configurar y aprobar la información clave.
- **${role2}:** Se encarga de operar el día a día y mantener los registros actualizados.

👉 **¿A dónde ir ahora?**
- Si eres **${role1}**, ve directo a la **Sección A**.
- Si eres **${role2}**, salta a la **Sección B**.

---

## 4. Sección A: Guía del ${role1}

${buildRoleSteps(r1Tasks, role1)}

---

## 5. Sección B: Guía del ${role2}

${buildRoleSteps(r2Tasks, role2)}

---

## 6. Preguntas Frecuentes (FAQ)

${faqItems.join('\n\n')}

---

## 7. Glosario Simple

${glossaryItems.join('\n')}

---

## 8. Soporte y Contacto

Si en algún momento te trabas en un paso, no te preocupes: estamos para ayudarte.

- **¿Por dónde pedir ayuda?** ${supportChannel}
- **¿Qué datos tener a la mano?** Tu nombre completo, una foto o captura de la pantalla donde te detuviste y qué estabas intentando hacer.
- **Tiempo de respuesta:** ${supportTime}
`;
}
