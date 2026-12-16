// Prueba unitaria: extracción de briefs desde documentos en prosa con
// secciones numeradas (tipo "Brief comercial"). Contenido 100% sintético.
// Correr con: bun tests/unit/document-extractor.ts  (o tsx)
import { parseDocumentToBrief } from '../../src/utils/documentTranslator';

let failed = 0;
function check(label: string, cond: boolean) {
  if (cond) console.log(`  ✅ ${label}`);
  else {
    failed++;
    console.error(`  ✗ FALLÓ: ${label}`);
  }
}

const DOC = `Brief comercial — DocSafe

**DocSafe** es una plataforma web de gestión documental para clínicas privadas en Colombia.

1. Tesis de inversión

DocSafe propone una solución vertical para clínicas que necesitan ordenar su información.

Su propuesta de valor combina tres elementos:

- **Marca propia:** cada clínica opera con su nombre e identidad.
- **Operación especializada:** el flujo está diseñado para recepción y médicos.
- **Despliegue dedicado:** cada cliente dispone de una instancia separada.

2. Problema que resuelve

Las clínicas enfrentan procesos fragmentados:

- Historias dispersas entre papel y hojas de cálculo.
- Difícil control sobre documentos privados.

3. Solución ofrecida

Gestión de historias

La clínica obtiene un archivo propio con:

- búsqueda por paciente, fecha y especialidad;
- recetas y órdenes en PDF.

Marca blanca

Cada clínica puede personalizar:

- nombre y logotipo;
- colores principales.

4. Diferenciación comercial

DocSafe no es un gestor genérico. Su valor está en combinar:

Solución vertical Flujo específico para clínicas Marca blanca La clínica conserva su identidad.

5. Tecnología y confiabilidad

DocSafe utiliza React, Express y PostgreSQL con pruebas automatizadas.

6. Riesgos y limitaciones actuales

- el producto es online y no tiene modo offline;
- no incluye IA generativa;
- la exactitud de los datos es responsabilidad de la clínica.

7. Próximas prioridades para maximizar el valor

1. Validar el producto con clínicas piloto.
2. Definir planes de suscripción.

8. Mensaje para inversionistas

DocSafe es una oportunidad para construir una plataforma vertical para clínicas en Colombia.

El siguiente paso estratégico consiste en validar el interés de clínicas piloto.
`;

const ex = parseDocumentToBrief(DOC);
const b = ex.brief;

console.log('PRUEBA: extracción de brief en prosa (document-extractor)');
check('nombre del producto = DocSafe (título "Brief comercial — X")', b.productName === 'DocSafe');
check('descripción detectada', b.description.includes('plataforma web de gestión documental'));
check('audiencia = clínicas privadas en Colombia', b.targetAudience === 'clínicas privadas en Colombia');
check('painPoints desde «Problema que resuelve»', b.painPoints.length >= 2);
check(
  'features desde «Solución ofrecida» (NO se descarta la sección)',
  b.features.length >= 3 && b.features.some((f) => /b[uú]squeda por paciente/i.test(f))
);
check(
  '«Tesis de inversión» NO contamina el precio (falso positivo por «inversión»)',
  !/soluci[oó]n vertical|marca propia/i.test(b.pricing)
);
check('precio queda vacío cuando el documento no trae precios', b.pricing === '');
check(
  'differentiators desde Tesis + Diferenciación comercial',
  b.differentiators.length >= 3 &&
    b.differentiators.some((d) => /marca propia/i.test(d)) &&
    b.differentiators.some((d) => /soluci[oó]n vertical/i.test(d))
);
check(
  'las etiquetas cortas se priorizan sobre la prosa larga (diferenciadores)',
  /marca propia/i.test(b.differentiators[0] ?? '')
);
check(
  'las limitaciones alimentan «lo que NO incluye» (notIncluded)',
  (b.notIncluded?.length ?? 0) >= 2
);
check('objeciones tipo Pregunta → Respuesta desde limitaciones', b.objections.length >= 2);
check('objeciones con formato «→»', b.objections.every((o) => o.includes('→')));
check('cta desde «Próximas prioridades» / «Mensaje para inversionistas»', b.cta.length > 0);
check(
  'la sección de Tecnología no vierte jerga al discurso',
  !/react|express|postgresql/i.test(JSON.stringify(b))
);
check(
  'faltantes: solo Precio / Inversión (el resto cubierto)',
  ex.missingFields.length === 1 && ex.missingFields[0] === 'Precio / Inversión'
);

// Regresión v1.6.8: el nombre sale también de encabezados («# Nombre»
// markdown o «🔥 Nombre» con emoji), no solo de líneas planas o negrita.
const mdTitle = parseDocumentToBrief(
  '# CatastraLite\n\n**CatastraLite** ayuda a ordenar la operación de agencias pequeñas con poco tiempo.\n\n💡 Problema\n\n- información dispersa entre mensajes;\n- precios sin control.'
);
check('título desde encabezado markdown «# Nombre»', mdTitle.brief.productName === 'CatastraLite');
check('«💡 Problema» sigue siendo sección (no se traga como título)', mdTitle.brief.painPoints.length >= 2);
const emojiTitle = parseDocumentToBrief('🔥 Mi Producto\n\n💡 Problema\n\n- un dolor;\n- otro dolor;');
check('título desde encabezado con emoji «🔥 Nombre»', emojiTitle.brief.productName === 'Mi Producto');
const sectionFirst = parseDocumentToBrief('💡 Problema\n\n- dolor uno;\n- dolor dos;');
check('un documento sin título no inventa nombre desde «💡 Problema»', sectionFirst.brief.productName === '');

if (failed) {
  console.error(`\n${failed} comprobación(es) fallaron ❌`);
  process.exit(1);
}
console.log('\nTODO OK ✅');
