import { TrainingGuideBrief } from '../types';

export const CATASTRAVE_GUIDE_BRIEF: TrainingGuideBrief = {
  productName: 'CatastraVE',
  shortDescription:
    'Tu oficina digital privada para ordenar propiedades, revisar documentos antes de publicar y enviar fichas PDF profesionales con tu propio logo y tasa Bs/USD.',
  role1Name: 'Broker (Dueño o Administrador)',
  role1Tasks: [
    'Personalizar el catálogo con el logo, colores y tasa Bs/USD del día',
    'Invitar y organizar a los asesores de la oficina',
    'Revisar la ficha catastral y aprobar propiedades antes de que salgan al catálogo público',
  ],
  role2Name: 'Asesor Inmobiliario',
  role2Tasks: [
    'Cargar una nueva propiedad captada con sus fotos y datos privados del dueño',
    'Enviar la propiedad a revisión del Broker',
    'Descargar y compartir la ficha PDF corporativa por WhatsApp sin exponer al propietario',
  ],
  frictionPoints: [
    'Olvidar la contraseña de ingreso',
    'No saber cómo subir varias fotos desde el teléfono',
    'No ver la propiedad publicada enseguida porque falta aprobación del Broker',
  ],
  systemTerms: [
    'Bóveda Privada',
    'Sello Verificado',
    'Captación',
    'Ficha PDF',
    'Tasa en Vivo',
    'Puenteo',
    'Catálogo Público',
    'Auditoría del Broker',
  ],
  supportChannel: '[PENDIENTE: WhatsApp o correo de soporte de tu agencia]',
  supportResponseTime: '[PENDIENTE: horario de atención]',
};

export const CATASTRAVE_GUIDE_MARKDOWN = `# 1. Portada y Bienvenida

# Guía Práctica de CatastraVE: Tu Oficina Inmobiliaria Paso a Paso
**Aprende a organizar tu cartera, aprobar inmuebles y enviar fichas profesionales en pocos minutos, sin complicaciones.**

¡Bienvenido! Esta guía fue escrita pensando en ti, para que puedas usar CatastraVE con total tranquilidad, sin importar si es tu primera vez manejando una herramienta digital. Aquí no encontrarás palabras raras ni pasos enredados: iremos juntos, clic por clic, como si estuviéramos sentados en la misma mesa. Al terminar de leer tu sección, podrás manejar las propiedades de tu inmobiliaria con seguridad, orden y cero estrés.

---

## 3. Roles de Usuario

Antes de empezar, piensa un segundo en cuál es tu trabajo diario dentro de la inmobiliaria. En CatastraVE solo hay dos tipos de personas, para que nadie borre o cambie por accidente lo que hace el otro:

- **¿Eres el Dueño o Broker?** Tú eres quien dirige la oficina, coloca el logo de la empresa, actualiza la tasa del día y da el visto bueno final antes de que una casa o apartamento salga al público.
- **¿Eres Asesor Inmobiliario?** Tú eres quien visita las propiedades, toma las fotos, carga la información en el sistema y envía las fichas bonitas por WhatsApp a tus clientes compradores.

👉 **¿A dónde ir ahora?**
- Si eres **Broker o Dueño**, ve directo a la **Sección A**.
- Si eres **Asesor**, salta a la **Sección B**.

---

## 4. Sección A: Guía del Broker

### Paso 1: Colocar el logo, colores y tasa Bs/USD de tu agencia

🎯 **¿Qué vas a lograr aquí?** Dejar el catálogo web con la imagen de tu inmobiliaria y con el precio del día actualizado para todos tus clientes.

📋 **Pasos:**
1. Abre tu navegador de internet y entra al enlace de tu oficina en CatastraVE.
2. Escribe tu correo y contraseña en los dos cuadros blancos del centro y haz clic en el botón azul **"Entrar"**.
3. En el menú de la izquierda, haz clic en la opción **"Configuración de Agencia"**.
4. Haz clic en el botón **"Subir Logo"** y elige la imagen de tu empresa guardada en tu computadora o teléfono.
5. En el cuadro llamado **"Tasa Bs/USD del día"**, borra el número anterior y escribe la tasa actual (por ejemplo: 45,50).
6. Baja hasta el final de la pantalla y haz clic en el botón verde **"Guardar Cambios"**.

💡 **Consejo:** Cada mañana, mientras te tomas el café, dedica 10 segundos a actualizar la "Tasa Bs/USD del día"; así todas tus propiedades cambiarán su monto automáticamente sin editarlas una por una.

⚠️ **Importante:** No cierres la ventana antes de presionar el botón verde **"Guardar Cambios"**, porque si sales antes se perderá lo que acabas de escribir.

✅ **¿Cómo saber que lo hiciste bien?** Verás un aviso verde en la parte superior que dice **"Datos actualizados"** y tu logo aparecerá en la esquina superior izquierda.

### Paso 2: Invitar a tus asesores sin pagar extra

🎯 **¿Qué vas a lograr aquí?** Darle a cada vendedor de tu equipo su propia llave de entrada para que trabaje ordenado dentro de tu oficina digital.

📋 **Pasos:**
1. En el menú de la izquierda, haz clic en **"Mi Equipo"**.
2. Presiona el botón azul **"Agregar Asesor"** que está arriba a la derecha.
3. Escribe el nombre completo de tu asesor en el primer cuadro y su correo electrónico en el segundo cuadro.
4. Escribe una contraseña temporal sencilla (por ejemplo: \`Casa2026*\`) en el tercer cuadro y anótala para pasársela por WhatsApp.
5. Haz clic en el botón **"Crear Usuario"**.

💡 **Consejo:** Puedes crear tantos asesores como necesites en tu agencia; el sistema funciona como una oficina con escritorios infinitos y nunca te cobrará por sumar a alguien nuevo.

⚠️ **Importante:** Asegúrate de escribir bien el correo de tu asesor sin espacios al final, ya que con ese correo es con el que va a entrar cada día.

✅ **¿Cómo saber que lo hiciste bien?** El nombre de tu nuevo asesor aparecerá enseguida en la lista blanca de **"Mi Equipo"** con la palabra **"Activo"** al lado.

### Paso 3: Auditar y aprobar una propiedad antes de publicarla

🎯 **¿Qué vas a lograr aquí?** Confirmar que la ficha catastral esté al día y que las fotos se vean bien antes de que cualquier comprador vea el inmueble.

📋 **Pasos:**
1. En el menú de la izquierda, haz clic en **"Por Aprobar"**. Verás un número con las propiedades que tus asesores acaban de cargar.
2. Haz clic sobre el nombre de la primera propiedad en la lista para abrir su expediente.
3. Revisa con calma las fotos, el precio y verifica que en la casilla **"Documentos"** diga que la ficha catastral está vigente.
4. Si todo está correcto, haz clic en el botón verde **"Aprobar y Publicar"**.
5. Si falta una foto o hay un error en el precio, haz clic en **"Devolver al Asesor"** y escribe una nota corta explicándole qué corregir.

💡 **Consejo:** Revisa la casilla de documentos antes de aprobar; esa pequeña revisión de un minuto te evita perder tiempo negociando propiedades con papeles vencidos.

⚠️ **Importante:** Nunca apruebes una propiedad si notas que alguien escribió el teléfono del propietario dentro de la descripción pública; bórralo primero para evitar puenteos.

✅ **¿Cómo saber que lo hiciste bien?** La propiedad desaparecerá de la bandeja **"Por Aprobar"** y pasará automáticamente a mostrarse en tu **Catálogo Público**.

---

## 5. Sección B: Guía del Asesor

### Paso 1: Cargar una nueva propiedad captada desde tu teléfono o computadora

🎯 **¿Qué vas a lograr aquí?** Guardar ordenadamente las fotos, el precio y los datos privados del dueño en tu oficina digital en pocos minutos.

📋 **Pasos:**
1. Entra a CatastraVE con el correo y contraseña que te entregó tu Broker y haz clic en **"Entrar"**.
2. Presiona el botón azul grande que dice **"+ Nueva Captación"**.
3. Llena los cuadros básicos: **Título** (ej: *Apartamento luminoso en Chacao*), **Zona**, **Precio en USD** y **Metros cuadrados**.
4. Haz clic en el recuadro punteado **"Subir Fotos"** y selecciona de 4 a 8 fotos claras y horizontales desde tu galería.
5. Baja hasta la caja con ícono de candado llamada **"Bóveda Privada del Propietario"**. Allí escribe el nombre y teléfono del dueño.
6. Presiona el botón azul **"Enviar a Revisión"**.

💡 **Consejo:** Toma primero todas las fotos con buena luz natural antes de sentarte a llenar la ficha; así subes todas juntas de una sola vez en menos de dos minutos.

⚠️ **Importante:** Nunca escribas el teléfono ni la dirección exacta de la casa en el cuadro de "Descripción pública". Los datos del dueño van únicamente dentro de la **Bóveda Privada**, que funciona como el archivador con llave de tu oficina.

✅ **¿Cómo saber que lo hiciste bien?** En la pantalla aparecerá el mensaje **"Enviado al Broker"** y verás tu propiedad en tu lista con la etiqueta **"En revisión"**.

### Paso 2: Descargar y enviar la Ficha PDF por WhatsApp a un cliente

🎯 **¿Qué vas a lograr aquí?** Mandar un documento elegante con el logo de tu agencia y sin datos del dueño en menos de 15 segundos.

📋 **Pasos:**
1. En el menú principal, haz clic en **"Mis Propiedades"** y verifica que el inmueble tenga el aviso **"Publicado"**.
2. Haz clic sobre el título de la propiedad que te pidió tu cliente.
3. Busca el botón llamado **"Descargar Ficha PDF"** en la parte superior derecha y tócalo una vez.
4. Espera 3 segundos a que el archivo se guarde en tu teléfono o computadora.
5. Abre tu WhatsApp, entra al chat de tu cliente, toca el ícono del clip (adjuntar), elige **"Documento"** y selecciona la Ficha PDF recién descargada.

💡 **Consejo:** En vez de reenviar 12 fotos sueltas que desordenan el chat del comprador, manda la Ficha PDF junto con un saludo corto; proyectas mucha más confianza desde el primer mensaje.

⚠️ **Importante:** Si acabas de cargar la propiedad hace un minuto y todavía no ves el botón de catálogo público, espera a que tu Broker apruebe la captación en su panel.

✅ **¿Cómo saber que lo hiciste bien?** Al abrir el PDF en tu teléfono verás las fotos ordenadas, el logo de tu agencia, el precio calculado y **tus datos de contacto como asesor**, sin ningún número del propietario.

---

## 6. Preguntas Frecuentes (FAQ)

**1. ¿Qué hago si olvidé mi contraseña para entrar?**
Haz clic en el enlace pequeño **"¿Olvidaste tu contraseña?"** debajo del botón Entrar o pídele a tu Broker que te asigne una nueva desde su lista de equipo. En menos de un minuto vuelves a estar adentro.

**2. ¿Por qué subí una propiedad y todavía no aparece en la página pública?**
Porque toda propiedad nueva pasa primero por las manos de tu Broker para revisar que la ficha catastral y las fotos estén en orden. Apenas él presione **"Aprobar y Publicar"**, saldrá visible para todo el mundo.

**3. ¿Mis clientes compradores podrán ver el teléfono del propietario en la Ficha PDF?**
No, jamás. La Ficha PDF y el catálogo web bloquean automáticamente la **Bóveda Privada** para que toda llamada y mensaje llegue únicamente a ti y a tu agencia.

**4. ¿Cómo subo varias fotos seguidas desde mi teléfono sin hacerlo una por una?**
Cuando presiones **"Subir Fotos"**, mantén presionado un segundo sobre la primera foto en tu galería hasta que salga un visto bueno, luego toca las demás fotos que quieras y finalmente presiona **"Listo"** o **"Seleccionar"**.

**5. ¿Tengo que editar cada inmueble cuando cambia la tasa Bs/USD?**
No hace falta. Basta con que el Broker actualice la tasa una sola vez en **"Configuración de Agencia"** y todas las fichas mostrarán el cálculo nuevo al instante.

**6. ¿Puedo corregir el precio o cambiar una foto después de haberla enviado?**
Sí, entra a **"Mis Propiedades"**, haz clic en el botón **"Editar"** junto al inmueble, cambia el dato y guarda. Si ya estaba publicada, tu Broker recibirá el aviso para confirmar el cambio.

---

## 7. Glosario Simple

- **Bóveda Privada:** Es como el archivador con llave de tu oficina donde se guarda el nombre y teléfono del propietario para que ningún extraño lo vea.
- **Captación:** Es el registro completo de una casa, apartamento o local que el propietario te autorizó a vender o alquilar.
- **Catálogo Público:** Es la vitrina digital en internet con el logo y los colores de tu agencia donde los compradores ven las propiedades disponibles.
- **Ficha PDF:** Es un folleto digital ordenado de una sola página (o varias) listo para enviarse por WhatsApp con fotos, precio y tu contacto.
- **Auditoría del Broker:** Es la revisión rápida que hace el dueño de la oficina antes de dejar salir un inmueble al público, como revisar una carta antes de enviarla.
- **Sello Verificado:** Es la marca visual que confirma que la propiedad tiene su ficha catastral y documentos revisados por la agencia.
- **Tasa en Vivo:** Es la equivalencia entre bolívares y dólares que el Broker ajusta manualmente según el día para mostrar montos claros.
- **Puenteo:** Es cuando un comprador logra contactar directo al propietario saltándose al asesor y haciéndote perder tu comisión.

---

## 8. Soporte y Contacto

Si en algún momento te trabas en un paso o ves un mensaje que no entiendes, respira tranquilo: siempre habrá alguien para ayudarte.

- **¿Por dónde pedir ayuda?** Escribe directamente a tu Broker o al canal oficial de soporte: [PENDIENTE: WhatsApp o correo de soporte de tu agencia].
- **¿Qué datos tener a la mano antes de escribir?**
  1. Tu nombre completo y el nombre de tu inmobiliaria.
  2. Una foto o captura de pantalla de lo que ves en ese momento.
  3. El nombre de la propiedad en la que estabas trabajando (si aplica).
- **Tiempo de respuesta:** [PENDIENTE: horario de atención y tiempo estimado de respuesta].
`;
