import { ProductBrief } from '../types';
import { EMPTY_PRODUCT_BRIEF } from '../data/defaults';

/**
 * Plantillas de Brief por industria LATAM. Son puntos de partida editables con
 * contenido genérico de la industria y marcadores [EMPRESA], [PRECIO],
 * [NOMBRE DEL PRODUCTO] y [OBJECION] que el usuario debe revisar y completar:
 * nunca representan datos reales de un cliente.
 */
export interface BriefTemplate {
  id: string;
  label: string;
  description: string;
  brief: ProductBrief;
}

function template(partial: Partial<ProductBrief>): ProductBrief {
  return {
    ...(JSON.parse(JSON.stringify(EMPTY_PRODUCT_BRIEF)) as ProductBrief),
    ...partial,
  };
}

export const BRIEF_TEMPLATES: BriefTemplate[] = [
  {
    id: 'inmobiliaria',
    label: 'Inmobiliaria / PropTech',
    description: 'Captación de interesados, visitas y cierre de operaciones.',
    brief: template({
      productName: '[NOMBRE DEL PRODUCTO]',
      description:
        'Plataforma que digitaliza la captación de interesados, las visitas y el cierre de operaciones inmobiliarias para [EMPRESA].',
      targetAudience: 'Gerentes comerciales y corredores de bienes raíces en LATAM',
      tone: 'conversacional',
      painPoints: [
        'Interesados de portales sin seguimiento ordenado',
        'Visitas, ofertas y documentos gestionados a mano',
        'Poca visibilidad del embudo por asesor y por propiedad',
      ],
      features: [
        'Ficha de propiedad con fotos y disponibilidad al día',
        'Agenda de visitas con recordatorios automáticos',
        'Panel por asesor con operaciones en curso',
      ],
      pricing: '[PRECIO] por usuario al mes (ajusta el precio real de tu oferta)',
      objections: [
        'Mis asesores ya están acostumbrados a sus hojas de cálculo',
        '[OBJECION]',
      ],
      differentiators: [
        'Implementación en días, no en meses',
        'Pensado para el mercado inmobiliario de LATAM',
      ],
      cta: 'Agenda una demo con el equipo de [EMPRESA]',
    }),
  },
  {
    id: 'salud',
    label: 'Salud / Clínicas',
    description: 'Agenda clínica, atención al paciente y facturación.',
    brief: template({
      productName: '[NOMBRE DEL PRODUCTO]',
      description:
        'Software que ordena la agenda clínica, la atención al paciente y la facturación de [EMPRESA].',
      targetAudience: 'Directores de clínicas, consultorios y centros médicos en LATAM',
      tone: 'formal',
      painPoints: [
        'Agenda con huecos, ausencias y llamadas manuales',
        'Historias clínicas en papel o dispersas en varios lugares',
        'Cobros y facturación del día sin control claro',
      ],
      features: [
        'Agenda en línea por médico y especialidad',
        'Ficha del paciente con historial de atención',
        'Cierre de caja y facturación del día',
      ],
      pricing: '[PRECIO] por sucursal al mes (ajusta el precio real de tu oferta)',
      objections: [
        'La información de los pacientes debe quedarse privada y no confío en la nube',
        '[OBJECION]',
      ],
      differentiators: [
        'Roles y permisos por usuario desde el día 1',
        'Puedes exportar tus datos cuando quieras, sin candados',
      ],
      cta: 'Agenda una demo con el equipo de [EMPRESA]',
    }),
  },
  {
    id: 'logistica',
    label: 'Logística / Distribución',
    description: 'Pedidos, inventario y entregas con trazabilidad.',
    brief: template({
      productName: '[NOMBRE DEL PRODUCTO]',
      description:
        'Plataforma que da visibilidad a pedidos, inventario y entregas para [EMPRESA].',
      targetAudience: 'Gerentes de operaciones, bodega y distribución en LATAM',
      tone: 'técnico',
      painPoints: [
        'Pedidos por WhatsApp y llamadas sin trazabilidad',
        'Inventario desincronizado entre bodega y ventas',
        'Entregas atrasadas que nadie ve a tiempo',
      ],
      features: [
        'Tablero de pedidos con estado en tiempo real',
        'Inventario por bodega con alertas de stock',
        'Entregas con confirmación de recepción',
      ],
      pricing: '[PRECIO] por usuario al mes (ajusta el precio real de tu oferta)',
      objections: [
        'Tengo procesos muy particulares y no quiero algo genérico',
        '[OBJECION]',
      ],
      differentiators: [
        'Se adapta a tu forma de trabajar actual',
        'Reportes listos para gerencia sin hojas de cálculo',
      ],
      cta: 'Agenda una demo con el equipo de [EMPRESA]',
    }),
  },
  {
    id: 'servicios-b2b',
    label: 'Servicios B2B',
    description: 'Clientes, cotizaciones y entregas de servicio.',
    brief: template({
      productName: '[NOMBRE DEL PRODUCTO]',
      description:
        'Plataforma para gestionar clientes, cotizaciones y entregas de servicio de [EMPRESA].',
      targetAudience: 'Gerentes comerciales y de operaciones de servicios B2B en LATAM',
      tone: 'conversacional',
      painPoints: [
        'Cotizaciones lentas que se pierden en el correo',
        'Seguimiento de proyectos dependiente de personas clave',
        'Poca visibilidad de la rentabilidad por cliente',
      ],
      features: [
        'Cotizaciones con plantillas y aprobación rápida',
        'Portafolio de proyectos con hitos y entregables',
        'Métricas de rentabilidad por cliente y proyecto',
      ],
      pricing: '[PRECIO] por usuario al mes (ajusta el precio real de tu oferta)',
      objections: [
        'Ya tengo un CRM y no quiero duplicar el trabajo',
        '[OBJECION]',
      ],
      differentiators: [
        'Corta a la mitad el tiempo de cotizar',
        'Un solo lugar para ventas y ejecución',
      ],
      cta: 'Agenda una demo con el equipo de [EMPRESA]',
    }),
  },
];
