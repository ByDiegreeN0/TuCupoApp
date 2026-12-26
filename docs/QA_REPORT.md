# Reporte de QA

## 1. Resumen

> Este reporte muestra la app como estaba durante la revisión. Lo que se corrigió después está en [PROGRESS.md](PROGRESS.md).

| Casos       | Cantidad |
| ----------- | -------- |
| Aprobados   | 83       |
| Fallidos    | 15       |
| No probados | 1        |
| **Total**   | **99**   |

**Veredicto: Lista con reservas.**

- No hay fallas críticas. En las pruebas nadie pudo ver ni cambiar datos sin permiso, y no se pudieron cruzar citas ni agendar fuera del horario.
- Hay 16 fallas: 2 altas, 5 medias y 9 bajas.
- Antes de publicar conviene corregir al menos las dos altas (F-01 y F-02) y las dos medias que más se notan (F-03 y F-04).
- No se probó en iPhone ni en un teléfono físico.

## 2. Entorno

| Dato              | Valor                                                                                  |
| ----------------- | -------------------------------------------------------------------------------------- |
| Dispositivo       | Emulador de Android propio, 1080 × 2400, densidad 420                                  |
| Otros tamaños     | 720 × 1280 con densidad 320 (360 × 640 dp)                                             |
| Android           | 15 (API 35)                                                                            |
| App               | Expo Go 58.0.7, con servidor propio en el puerto 8091                                  |
| Commit            | `1ae7e49`, rama `master`, **con los cambios sin commit que ya estaban**                |
| Fecha             | 26 de diciembre de 2026                                                                |
| Hora del emulador | Se movió a propósito para probar fechas. Por eso varias capturas dicen 28 de diciembre |

**Comprobaciones automáticas:** `typecheck` y `lint` pasan sin avisos. `npm test` pasa con 29 grupos y 275 pruebas, pero muestra un error suelto (F-16).

**Suposiciones:**

- Cada falla se repitió dos veces o más. Cuando una variante se vio una sola vez, se dice.
- Para la falla de red se usó el botón de la pestaña Cuenta. Para algunos formularios se usó un segundo servidor con 50 % de errores al azar.
- Los toques dobles se enviaron con pausas medidas entre uno y otro, porque la pausa cambia el resultado.

**Archivos del proyecto:** al final se compararon 271 archivos con su estado inicial. El código, las pruebas y la configuración no cambiaron. Durante las pruebas cambiaron `docs/PROGRESS.md` (1:51 a. m.) y `docs/CONNECT_BACKEND.md` (1:55 a. m.), pero no los editó esta revisión.

## 3. Fallas

### F-01. Un precio con decimales se guarda 100 veces mayor

- **Rol y pantalla:** Administrador, Nuevo servicio y Editar servicio
- **Gravedad:** Alta
- **Pasos:**
  1. Entra como administrador y abre Servicios.
  2. Toca «Nuevo servicio» y escribe un nombre.
  3. En Precio escribe `35000.50` o `35.000,00`.
  4. Toca «Crear servicio».
- **Resultado esperado:** Guarda $ 35.000 o avisa que el precio no lleva decimales.
- **Resultado obtenido:** El campo cambia a `3.500.050` (o `3.500.000`) y se guarda así, sin aviso. El cliente vería ese precio. También convierte `-15000` en `15.000`, y recorta `999999999999` a `99.999.999` sin decirlo. El precio cero sí se rechaza.
- **Frecuencia:** Siempre: 3 de 3 al guardar con `35000.50`. Con coma se comprobó el valor del campo, sin guardar.
- **Evidencia:** [captura](qa/QA-precio-decimales.png)
- **Causa:** `src/services/domain/schema.ts:12`. `onlyDigits` borra todo lo que no sea número, incluidos la coma, el punto y el signo.

### F-02. En un teléfono pequeño con la letra al máximo no se ve la flecha del mes siguiente

- **Rol y pantalla:** Cliente en Agendar y administrador en Editar cita
- **Gravedad:** Alta, solo en esa combinación
- **Pasos:**
  1. Usa una pantalla de 360 × 640 dp.
  2. Pon la letra del sistema en 200 %.
  3. Entra como cliente, toca «Agendar cita» y elige un servicio.
  4. Mira el título del calendario.
- **Resultado esperado:** Se ven las dos flechas y se puede cambiar de mes.
- **Resultado obtenido:** El título «Diciembre de 2026» ocupa el espacio de la flecha derecha. Queda una franja de 15 dp, sin dibujo, pegada al borde. A fin de mes el cliente solo ve 4 días para reservar. Las letras de los días (lu, ma, mi) también salen cortadas.
- **Frecuencia:** Siempre: 3 de 3. Con 180 % la flecha queda a medias (34 dp). Con 150 % se ve bien. En la pantalla grande con 200 % la flecha se ve, pero las letras de los días salen cortadas. PROGRESS.md solo dice que se revisó hasta 130 %.
- **Evidencia:** [captura](qa/QA-calendario-sin-flecha.png)
- **Causa:** no confirmada

### F-03. Un doble toque abre dos veces la misma pantalla

- **Rol y pantalla:** Ambos roles, Inicio, tarjetas de cita, Nuevo servicio y Editar servicio
- **Gravedad:** Media
- **Pasos:**
  1. Entra como cliente.
  2. En Inicio toca dos veces seguidas «Agendar cita».
  3. Presiona atrás una vez.
- **Resultado esperado:** Se abre una sola pantalla y atrás vuelve a Inicio.
- **Resultado obtenido:** Se abren dos copias y hay que presionar atrás dos veces. Si se agenda en la primera copia, «Ir al inicio» lleva al otro agendamiento, vacío: parece que la cita no se guardó.
- **Frecuencia:** «Agendar cita»: 7 de 7, con pausas de 35 a 300 ms. Tarjeta de cita: 3 de 3. Nuevo servicio y Editar servicio: 1 de 1 cada uno. Con un solo toque no ocurre.
- **Evidencia:** [captura](qa/QA-doble-toque-agendar.png)
- **Causa:** no confirmada

### F-04. «Ir al inicio» no lleva a Inicio

- **Rol y pantalla:** Cliente, Cita confirmada
- **Gravedad:** Media
- **Pasos:**
  1. Entra como cliente y abre la pestaña Servicios.
  2. Toca «Agendar» en un servicio y termina la reserva.
  3. En «Cita confirmada» toca «Ir al inicio».
- **Resultado esperado:** Abre Inicio, donde se ve la cita nueva.
- **Resultado obtenido:** Vuelve a la pestaña Servicios.
- **Frecuencia:** Siempre: 2 de 2.
- **Evidencia:** [antes](qa/QA-ir-al-inicio-1.png) y [después](qa/QA-ir-al-inicio-2.png)
- **Causa:** `src/appointments/ui/BookScreen.tsx:48` y `:86`. El botón usa la acción de volver atrás, no la de ir a Inicio.

### F-05. «Última visita» puede mostrar una fecha que no ha llegado

- **Rol y pantalla:** Administrador, Detalle de cliente
- **Gravedad:** Media
- **Pasos:**
  1. Entra como administrador y abre una cita pendiente de un día futuro.
  2. Toca «Cambiar estado» y luego «Marcar como completada».
  3. Abre el cliente de esa cita.
- **Resultado esperado:** La última visita nunca es una fecha futura.
- **Resultado obtenido:** El 28 de diciembre se ve «Última visita: Miércoles 30 de diciembre» y el total de visitas sube. PROGRESS.md permite completar antes de la hora «por si el cliente llega temprano», pero la app lo permite con días de anticipación.
- **Frecuencia:** Siempre: 2 de 2.
- **Evidencia:** [captura](qa/QA-ultima-visita-futura.png)
- **Causa:** `src/mock-server/server.ts:432`. Toma la última cita completada sin comparar con la fecha actual.

### F-06. Un servicio que ya no se ofrece deja avanzar hasta el último paso

- **Rol y pantalla:** Cliente, Agendar
- **Gravedad:** Media
- **Pasos:**
  1. Con el cliente dentro, abre el enlace `/book?serviceId=servicio-4` (un servicio inactivo).
  2. Elige día y hora, y toca «Continuar».
  3. En el resumen toca «Confirmar cita».
- **Resultado esperado:** Avisa desde el principio y ofrece elegir otro servicio.
- **Resultado obtenido:** Muestra días y horas. El resumen dice «No pudimos cargar la información», pero «Confirmar cita» sigue activo. Al tocarlo aparece «Este servicio ya no está disponible» y no ofrece qué hacer. **La cita no se crea.** Por el uso normal el servicio no aparece en la lista.
- **Frecuencia:** Siempre: 2 de 2.
- **Evidencia:** [resumen](qa/QA-servicio-inactivo-resumen.png) y [al confirmar](qa/QA-servicio-inactivo-confirmar.png)
- **Causa:** La consulta de horas en `src/mock-server/server.ts` no revisa si el servicio está activo. La reserva sí lo revisa (línea 183).

### F-07. Dos toques muy rápidos en «Crear servicio» crean dos servicios

- **Rol y pantalla:** Administrador, Nuevo servicio
- **Gravedad:** Media
- **Pasos:**
  1. Abre «Nuevo servicio» y llena nombre y precio.
  2. Toca «Crear servicio» dos veces, lo más rápido posible.
  3. Revisa la lista.
- **Resultado esperado:** Se crea un solo servicio.
- **Resultado obtenido:** Quedan dos servicios iguales. Hay que borrar uno a mano.
- **Frecuencia:** 6 de 6 con unos 35 ms entre toques; 0 de 7 con pausas un poco mayores y 0 de 2 con toques simultáneos. Un doble toque normal es más lento, así que será raro. Confirmar cita, cancelar, completar, registrarse y guardar la cuenta no duplican.
- **Evidencia:** [captura](qa/QA-servicio-duplicado.png)
- **Causa:** `src/services/ui/ServiceForm.tsx:45`. La validación termina un instante después del toque, y el botón solo se bloquea cuando empieza el envío.

### F-08. Los nombres de las pestañas salen cortados con la letra grande

- **Rol y pantalla:** Ambos roles, barra inferior
- **Gravedad:** Baja
- **Pasos:**
  1. Pon la letra del sistema en 200 %.
  2. Abre la app y mira la barra inferior.
- **Resultado esperado:** Se leen los nombres completos.
- **Resultado obtenido:** Se lee «Client…», «Servic…» y «Pregu…». El ícono ayuda a reconocerlas.
- **Frecuencia:** Siempre, en las dos pantallas probadas.
- **Evidencia:** [captura](qa/QA-pestanas-cortadas.png)
- **Causa:** `src/shared/ui/useNavigationOptions.ts:29`. Esas etiquetas no pasan por el límite de tamaño que usa el resto de los textos.

### F-09. El calendario marca como «hoy» el día del teléfono y no el de Bogotá

- **Rol y pantalla:** Ambos roles, Agendar y Editar cita
- **Gravedad:** Baja
- **Pasos:**
  1. Pon el teléfono en la zona horaria de Tokio.
  2. Abre la app cuando en Bogotá sea 28 y en Tokio 29.
  3. Abre el calendario de Agendar.
- **Resultado esperado:** El círculo de hoy está en el 28.
- **Resultado obtenido:** El círculo está en el 29. Los días permitidos, las horas y las citas sí salen en hora de Bogotá. Contradice MODELS.md y AGENTS.md, que piden mostrar las fechas en hora de Bogotá.
- **Frecuencia:** Siempre: 2 de 2, reiniciando la app.
- **Evidencia:** [captura](qa/QA-calendario-hoy-otra-zona.png)
- **Causa:** `src/appointments/ui/DayPicker.tsx:66`. El calendario calcula hoy por su cuenta y no se le indica la zona horaria.

### F-10. Al quitar la foto de perfil queda un círculo vacío

- **Rol y pantalla:** Cliente, Cuenta
- **Gravedad:** Baja
- **Pasos:**
  1. Entra a Cuenta, «Editar mis datos», elige una foto y guarda.
  2. Vuelve a «Editar mis datos», toca «Quitar foto» y guarda.
  3. Mira la pestaña Cuenta.
- **Resultado esperado:** Vuelven las iniciales (AM).
- **Resultado obtenido:** El círculo queda vacío, aunque cambies de pestaña. Las iniciales vuelven al entrar otra vez. En la lista de clientes del administrador sí se ven.
- **Frecuencia:** Siempre: 2 de 2.
- **Evidencia:** [captura](qa/QA-avatar-vacio.png)
- **Causa:** no confirmada

### F-11. Un nombre que empieza con emoji daña las iniciales

- **Rol y pantalla:** Ambos roles, Cuenta y Clientes
- **Gravedad:** Baja
- **Pasos:**
  1. En «Editar mis datos» escribe un nombre que empiece con un emoji y guarda.
  2. Mira el círculo de la foto en Cuenta y, como administrador, en Clientes.
- **Resultado esperado:** Muestra el emoji completo o un ícono.
- **Resultado obtenido:** Muestra el símbolo de carácter dañado (�). Además, tres emojis solos se aceptan como nombre completo.
- **Frecuencia:** Siempre: visto en Cuenta y en Clientes.
- **Evidencia:** [captura](qa/QA-emoji-avatar.png)
- **Causa:** `src/shared/utils/text.ts:22`. `charAt(0)` parte el emoji por la mitad.

### F-12. Un nombre demasiado largo recibe un mensaje equivocado

- **Rol y pantalla:** Sin sesión en Registro y ambos en Editar mis datos
- **Gravedad:** Baja
- **Pasos:**
  1. Escribe un nombre de más de 80 letras.
  2. Toca «Crear cuenta» o «Guardar cambios».
- **Resultado esperado:** Un mensaje que explique el límite de 80.
- **Resultado obtenido:** Dice «Escribe tu nombre completo», cuando la persona ya lo escribió.
- **Frecuencia:** Siempre: 2 de 2.
- **Evidencia:** [captura](qa/QA-nombre-largo-mensaje.png)
- **Causa:** `src/shared/domain/validations.ts:8`. El mínimo y el máximo usan el mismo mensaje.

### F-13. El historial de cambios tiene doble punto y usa otra palabra

- **Rol y pantalla:** Ambos roles, Detalle de cita
- **Gravedad:** Baja
- **Pasos:**
  1. Como administrador, edita la hora y el comentario de una cita.
  2. Guarda y mira «Historial de cambios».
- **Resultado esperado:** «Nueva fecha: mié 30 dic, 4:00 p. m. Nuevo comentario».
- **Resultado obtenido:** «Nueva fecha: mié 30 dic, 4:00 p. m.. Nueva descripción». El campo en pantalla se llama «Comentario».
- **Frecuencia:** Siempre: 2 de 2.
- **Evidencia:** [captura](qa/QA-historial-doble-punto.png)
- **Causa:** `src/appointments/domain/rules.ts:102` y `:105`.

### F-14. Un comentario de solo espacios se guarda como si tuviera texto

- **Rol y pantalla:** Administrador, Editar cita
- **Gravedad:** Baja
- **Pasos:**
  1. Edita una cita sin comentario.
  2. En Comentario escribe tres espacios y guarda.
- **Resultado esperado:** Dice «Sin comentario» y no registra un cambio.
- **Resultado obtenido:** El comentario se ve en blanco y el historial dice «Nueva descripción». Al agendar esto no pasa.
- **Frecuencia:** Siempre: 2 de 2.
- **Evidencia:** [captura](qa/QA-comentario-espacios.png)
- **Causa:** `src/appointments/domain/rules.ts:101`. Al editar no se quitan los espacios sobrantes.

### F-15. La lupa se anuncia en inglés al lector de pantalla (descartada)

> **Corrección posterior:** no es una falla. La etiqueta en inglés aparece en el listado técnico de Android, pero la librería la oculta al lector de pantalla. Se comprobó pidiendo solo los elementos que el lector puede anunciar: la lupa no está.

- **Rol y pantalla:** Administrador en Clientes y cliente en Preguntas
- **Gravedad:** Baja
- **Pasos:**
  1. Abre Clientes o Preguntas.
  2. Revisa la etiqueta de accesibilidad de la lupa del buscador.
- **Resultado esperado:** En español o sin anuncio, porque es un adorno.
- **Resultado obtenido:** La etiqueta es «Search icon».
- **Frecuencia:** Siempre, en las dos pantallas.
- **Evidencia:** lectura del árbol de accesibilidad de Android; no se ve en una captura.
- **Causa:** La librería HeroUI Native trae ese texto fijo y `src/shared/ui/SearchInput.tsx` no lo cambia.

### F-16. Las pruebas pasan, pero muestran un error suelto

- **Rol y pantalla:** Proyecto, `npm test`
- **Gravedad:** Baja
- **Pasos:**
  1. Ejecuta `npm test`.
  2. Lee toda la salida.
- **Resultado esperado:** Salida limpia.
- **Resultado obtenido:** Aparece «You are trying to `require` a file after the Jest environment has been torn down», desde `src/dashboard/ui/AppointmentsChart.test.tsx`. Puede ocultar un error real más adelante.
- **Frecuencia:** 2 de 2 corridas.
- **Evidencia:** salida de `npm test`.
- **Causa:** no confirmada

## 4. Mejoras sugeridas

No son fallas. Son cosas confusas o que pueden mejorar.

**Para el cliente**

1. Una respuesta frecuente dice «llámanos y la movemos por ti», pero la app no muestra ningún teléfono.
2. El registro dice que el teléfono sirve para «avisarte de cambios», pero todavía no hay avisos. Si el negocio cancela una cita, el cliente solo lo sabe al abrir la app.
3. Si falla la red al cancelar una cita, la ventana se cierra y hay que abrirla otra vez. El motivo escrito sí se conserva.
4. El calendario no indica qué días están llenos. El cliente entra, ve «No quedan horas» y tiene que volver.
5. El comentario se corta en 300 letras sin aviso ni contador.
6. No hay forma de recuperar la contraseña. Ya está anotado en PROGRESS.md.

**Para el administrador**

7. El panel no tiene buscador ni filtro por estado. En la vista de año la lista supera las 2.000 citas.
8. Al cambiar de periodo con la lista desplazada no se ven los totales.
9. Se pueden crear dos servicios con el mismo nombre.
10. En Editar cita, «Guardar cambios» aparece apagado sin decir que falta elegir la hora.

**Para ambos**

11. Salir de un formulario con cambios los descarta sin preguntar.
12. «Reintentar» aparece aunque el dato ya no exista, y no sirve de nada.
13. El lector de pantalla anuncia los días solo como «1» o «2», sin mes ni día de la semana.
14. Al recorrer listas muy largas, la consola avisa que tardan en actualizarse. No se notó al usarlas.
15. Los festivos se pueden reservar. Falta decidir si el negocio abre esos días.
16. Después de una falla de red, el aviso «No pudimos actualizar» puede salir junto a una acción que sí funcionó y confunde.

## 5. Matriz completa

| ID     | Rol           | Pantalla            | Pasos                                                                   | Resultado esperado                                                       | Prioridad | Estado     | Nota                                           |
| ------ | ------------- | ------------------- | ----------------------------------------------------------------------- | ------------------------------------------------------------------------ | --------- | ---------- | ---------------------------------------------- |
| PRE-01 | —             | Proyecto            | npm run typecheck                                                       | Sin errores                                                              | Alta      | Aprobado   |                                                |
| PRE-02 | —             | Proyecto            | npm run lint                                                            | Sin errores ni advertencias                                              | Alta      | Aprobado   |                                                |
| PRE-03 | —             | Proyecto            | npm test                                                                | Todas pasan y sin errores en la salida                                   | Alta      | Fallido    | F-16                                           |
| PRE-04 | Ambos         | Inicio de sesión    | Entrar con los dos usuarios escribiendo sus datos                       | Admin abre Panel; cliente abre Inicio                                    | Alta      | Aprobado   |                                                |
| AUT-01 | Sin sesión    | Inicio de sesión    | Contraseña errada y correo inexistente                                  | Mismo mensaje para ambos, sin revelar cuál falla; no se borra lo escrito | Alta      | Aprobado   |                                                |
| AUT-02 | Sin sesión    | Inicio de sesión    | Enviar con campos vacíos                                                | Un mensaje por campo                                                     | Alta      | Aprobado   |                                                |
| AUT-03 | Sin sesión    | Inicio de sesión    | Correo mal escrito (sin @)                                              | Mensaje de correo no válido                                              | Media     | Aprobado   |                                                |
| AUT-04 | Sin sesión    | Inicio de sesión    | Correo con espacios al inicio y al final, y en mayúsculas               | Entra igual                                                              | Media     | Aprobado   |                                                |
| AUT-05 | Sin sesión    | Registro            | Registro correcto                                                       | Crea la cuenta y abre Inicio vacío                                       | Alta      | Aprobado   |                                                |
| AUT-06 | Sin sesión    | Registro            | Correo ya registrado, también en mayúsculas                             | «Ya hay una cuenta con ese correo»                                       | Alta      | Aprobado   |                                                |
| AUT-07 | Sin sesión    | Registro            | Campos vacíos, teléfono corto, contraseña débil y contraseñas distintas | Un mensaje claro por campo                                               | Alta      | Aprobado   |                                                |
| AUT-08 | Ambos         | Cuenta              | Cerrar sesión y presionar atrás                                         | No vuelve a una pantalla privada                                         | Alta      | Aprobado   |                                                |
| AUT-09 | Ambos         | Cuenta              | Cerrar sesión y entrar con el otro usuario                              | No se ven datos del anterior                                             | Alta      | Aprobado   |                                                |
| CLI-01 | Cliente       | Agendar             | Agendar de principio a fin                                              | Cita confirmada, visible en Inicio                                       | Alta      | Aprobado   |                                                |
| CLI-02 | Cliente       | Agendar             | Atrás de Android en cada paso                                           | Retrocede un paso y conserva lo elegido                                  | Alta      | Aprobado   |                                                |
| CLI-03 | Cliente       | Agendar             | Cambiar de servicio a mitad del proceso                                 | Pide la hora de nuevo; el resumen muestra el servicio nuevo              | Alta      | Aprobado   |                                                |
| CLI-04 | Cliente       | Agendar             | Abandonar en el primer paso                                             | Vuelve a Inicio sin crear nada                                           | Media     | Aprobado   |                                                |
| CLI-05 | Cliente       | Inicio              | Ver próximas citas e historial                                          | Orden correcto y estados visibles                                        | Alta      | Aprobado   |                                                |
| CLI-06 | Cliente       | Detalle de cita     | Abrir y cancelar una cita pendiente                                     | Pide confirmación, cambia a Cancelada y pasa al historial                | Alta      | Aprobado   |                                                |
| CLI-07 | Cliente       | Servicios           | Agendar desde un servicio                                               | Empieza en el día con el servicio elegido                                | Alta      | Aprobado   |                                                |
| CLI-08 | Cliente       | Editar cuenta       | Cambiar nombre, teléfono y nacimiento                                   | Se guarda y se ve en Cuenta e Inicio                                     | Alta      | Aprobado   |                                                |
| CLI-09 | Cliente       | Editar cuenta       | Datos no válidos (31/02, fecha futura, teléfono corto)                  | Mensaje por campo                                                        | Media     | Aprobado   |                                                |
| CLI-10 | Cliente       | Preguntas           | Buscar con y sin tildes, sin resultados y borrar                        | Filtra bien y ofrece salida                                              | Media     | Aprobado   |                                                |
| CLI-11 | Cliente       | Editar cuenta       | Elegir y quitar foto                                                    | Se ve la foto y se puede quitar                                          | Media     | Fallido    | F-10                                           |
| CLI-12 | Cliente       | Agendar             | Agendar desde Servicios y tocar «Ir al inicio»                          | Abre Inicio                                                              | Media     | Fallido    | F-04                                           |
| ADM-01 | Admin         | Panel               | Navegar por día, mes y año                                              | Título y datos del periodo correcto                                      | Alta      | Aprobado   |                                                |
| ADM-02 | Admin         | Panel               | Comparar totales, gráfica y lista                                       | Coinciden                                                                | Alta      | Aprobado   |                                                |
| ADM-03 | Admin         | Clientes            | Buscar con tildes, mayúsculas, teléfono y sin resultados                | Encuentra lo esperado                                                    | Alta      | Aprobado   |                                                |
| ADM-04 | Admin         | Detalle de cliente  | Filtros por estado                                                      | Solo citas de ese estado                                                 | Alta      | Aprobado   |                                                |
| ADM-05 | Admin         | Detalle de cliente  | Total de visitas y última visita                                        | Cuentan solo citas completadas                                           | Alta      | Fallido    | F-05                                           |
| ADM-06 | Admin         | Detalle de cliente  | Buscar controles de edición                                             | Solo lectura                                                             | Media     | Aprobado   |                                                |
| ADM-07 | Admin         | Editar cita         | Cambiar servicio, día, hora y comentario                                | Se guarda y queda en el historial de cambios                             | Alta      | Fallido    | F-13                                           |
| ADM-08 | Admin         | Detalle de cita     | Completar una cita                                                      | Pasa a Completada y no deja modificarla                                  | Alta      | Aprobado   |                                                |
| ADM-09 | Admin         | Detalle de cita     | Cancelar una cita con motivo                                            | Pasa a Cancelada con su motivo                                           | Alta      | Aprobado   |                                                |
| ADM-10 | Admin         | Servicios           | Crear un servicio                                                       | Aparece en la lista                                                      | Alta      | Aprobado   |                                                |
| ADM-11 | Admin         | Servicios           | Editar un servicio                                                      | Se ve el cambio                                                          | Alta      | Aprobado   |                                                |
| ADM-12 | Admin         | Servicios           | Subir y quitar imagen                                                   | Se ve en la lista                                                        | Media     | Aprobado   |                                                |
| ADM-13 | Admin         | Servicios           | Eliminar un servicio sin citas                                          | Desaparece                                                               | Alta      | Aprobado   |                                                |
| ADM-14 | Admin         | Servicios           | Eliminar un servicio con citas                                          | Queda Inactivo y avisa por qué                                           | Alta      | Aprobado   |                                                |
| REG-01 | Cliente       | Agendar             | Buscar horas pasadas hoy y días pasados                                 | No se ofrecen                                                            | Alta      | Aprobado   |                                                |
| REG-02 | Cliente       | Agendar             | Reservar sobre una cita existente                                       | No se ofrece esa hora                                                    | Alta      | Aprobado   |                                                |
| REG-03 | Cliente       | Agendar             | Citas consecutivas exactas                                              | Se permiten                                                              | Alta      | Aprobado   |                                                |
| REG-04 | Cliente       | Agendar             | Domingo                                                                 | Día deshabilitado                                                        | Alta      | Aprobado   |                                                |
| REG-05 | Cliente       | Agendar             | Última hora con un servicio de 90 min                                   | La última es 4:30 p. m.                                                  | Alta      | Aprobado   |                                                |
| REG-06 | Cliente       | Agendar             | Más de 90 días                                                          | Días deshabilitados y sin pasar de ese mes                               | Alta      | Aprobado   |                                                |
| REG-07 | Admin         | Editar cita         | Abrir la edición de una cita cerrada por enlace directo                 | No deja editar                                                           | Alta      | Aprobado   |                                                |
| REG-08 | Ambos         | Detalle de cita     | Completar, editar o cancelar una cita cerrada                           | No hay botones                                                           | Alta      | Aprobado   |                                                |
| REG-09 | Ambos         | Servicios y citas   | Cambiar el precio de un servicio con citas                              | Las citas conservan su precio                                            | Alta      | Aprobado   |                                                |
| REG-10 | Ambos         | Servicios y Agendar | Desactivar un servicio                                                  | No aparece ni se puede reservar                                          | Alta      | Aprobado   | Por el uso normal; por enlace, ver F-06        |
| REG-11 | Cliente       | Agendar             | Reservar un servicio inactivo por enlace directo                        | Se rechaza desde el inicio con un mensaje claro                          | Alta      | Fallido    | F-06                                           |
| REG-12 | Ambos         | Varias              | Cambios de un rol vistos por el otro sin recargar                       | Se ven                                                                   | Alta      | Aprobado   |                                                |
| REG-13 | Ambos         | Varias              | Dispositivo en otra zona horaria (Tokio)                                | Horas y días en hora de Bogotá                                           | Alta      | Fallido    | F-09                                           |
| REG-14 | Admin         | Panel               | Cambio de mes y de año                                                  | Periodos y totales correctos                                             | Alta      | Aprobado   |                                                |
| REG-15 | Cliente       | Agendar             | Calendario de diciembre a enero                                         | Días y nombres correctos                                                 | Media     | Aprobado   |                                                |
| REG-16 | Cliente       | Agendar             | La hora elegida pasa antes de confirmar                                 | Se rechaza y se pide otra hora                                           | Media     | Aprobado   |                                                |
| REG-17 | Cliente       | Agendar             | Cancelar y volver a mirar esa hora                                      | La hora queda libre                                                      | Alta      | Aprobado   |                                                |
| PER-01 | Cliente       | Enlaces             | Abrir /dashboard, /clients y /clients/client-2                          | No se abren                                                              | Alta      | Aprobado   |                                                |
| PER-02 | Cliente       | Enlaces             | Abrir /services/new y /services/service-1                               | No se abren                                                              | Alta      | Aprobado   |                                                |
| PER-03 | Cliente       | Enlaces             | Abrir /appointments/[id]/edit de su cita                                | No se abre                                                               | Alta      | Aprobado   |                                                |
| PER-04 | Cliente       | Enlaces             | Abrir la cita de otro cliente                                           | «Ya no existe o no está disponible», sin datos                           | Alta      | Aprobado   |                                                |
| PER-05 | Admin         | Enlaces             | Abrir /home, /book y /questions                                         | No se abren                                                              | Alta      | Aprobado   |                                                |
| PER-06 | Sin sesión    | Enlaces             | Abrir rutas privadas                                                    | Lleva a iniciar sesión                                                   | Alta      | Aprobado   |                                                |
| PER-07 | Ambos         | Enlaces             | Identificadores inexistentes de cita, cliente y servicio                | Mensaje claro y forma de volver                                          | Media     | Aprobado   |                                                |
| PER-08 | Ambos         | Enlaces             | Ruta que no existe                                                      | Pantalla «no disponible» con salida                                      | Media     | Aprobado   |                                                |
| PER-09 | Ambos         | Todas               | Pestañas y botones según permisos                                       | Nada sin permiso                                                         | Alta      | Aprobado   |                                                |
| PER-10 | Cliente       | Detalle de cita     | Notas internas del negocio                                              | El cliente nunca las ve                                                  | Alta      | Aprobado   |                                                |
| ROB-01 | Ambos         | Todas con datos     | Estado de carga                                                         | Esqueleto visible                                                        | Media     | Aprobado   |                                                |
| ROB-02 | Cliente nuevo | Inicio              | Estado vacío                                                            | Mensaje y acción para agendar                                            | Media     | Aprobado   |                                                |
| ROB-03 | Ambos         | Todas con datos     | Error al cargar y reintentar                                            | Mensaje, reintento y recuperación                                        | Alta      | Aprobado   |                                                |
| ROB-04 | Cliente       | Agendar             | Falla de red al confirmar                                               | No pierde lo elegido y permite reintentar                                | Alta      | Aprobado   |                                                |
| ROB-05 | Admin         | Nuevo servicio      | Falla de red al guardar                                                 | No pierde lo escrito                                                     | Alta      | Aprobado   |                                                |
| ROB-06 | Ambos         | Cancelar cita       | Falla de red al cancelar con motivo                                     | No pierde el motivo                                                      | Media     | Aprobado   |                                                |
| ROB-07 | Cliente       | Editar cuenta       | Falla de red al guardar                                                 | No pierde lo escrito                                                     | Alta      | Aprobado   |                                                |
| ROB-08 | Cliente       | Agendar             | Doble toque en Confirmar                                                | Una sola cita                                                            | Alta      | Aprobado   |                                                |
| ROB-09 | Admin         | Nuevo servicio      | Doble toque en Crear                                                    | Un solo servicio                                                         | Alta      | Fallido    | F-07                                           |
| ROB-10 | Ambos         | Cancelar cita       | Doble toque en Sí, cancelar                                             | Una sola acción y sin error                                              | Alta      | Aprobado   | También se probó en Completar                  |
| ROB-11 | Ambos         | Listas              | Doble toque en una tarjeta o en Agendar                                 | Abre una sola pantalla                                                   | Media     | Fallido    | F-03                                           |
| ROB-12 | Ambos         | Formularios         | Nombre muy largo                                                        | Mensaje que explica el límite o campo limitado                           | Media     | Fallido    | F-12                                           |
| ROB-13 | Cliente       | Editar cuenta       | Emojis en el nombre                                                     | Se muestra bien, también en el avatar                                    | Baja      | Fallido    | F-11                                           |
| ROB-14 | Admin         | Editar cita         | Comentario de solo espacios                                             | Se trata como vacío                                                      | Baja      | Fallido    | F-14                                           |
| ROB-15 | Admin         | Nuevo servicio      | Precio cero, negativo, con decimales y enorme                           | Se rechaza o se interpreta bien                                          | Alta      | Fallido    | F-01                                           |
| ROB-16 | Admin         | Nuevo servicio      | Nombre de solo espacios                                                 | Se rechaza                                                               | Media     | Aprobado   |                                                |
| ROB-17 | Ambos         | Todas               | Botón atrás de Android                                                  | Lleva a donde se espera                                                  | Alta      | Aprobado   |                                                |
| ROB-18 | Ambos         | Formularios         | Teclado abierto                                                         | No tapa el campo ni el botón                                             | Alta      | Aprobado   |                                                |
| ROB-19 | Ambos         | Formularios         | Enviar la app a segundo plano y volver                                  | Conserva la pantalla y lo escrito                                        | Alta      | Aprobado   |                                                |
| ROB-20 | Ambos         | Todas               | Rotar el dispositivo                                                    | Queda en vertical                                                        | Baja      | Aprobado   | La app está fija en vertical                   |
| ROB-21 | Ambos         | Todas               | Pantalla pequeña (360×640 dp)                                           | Nada cortado ni inaccesible                                              | Alta      | Aprobado   |                                                |
| ROB-22 | Ambos         | Todas               | Letra del sistema al máximo (200 %)                                     | Nada cortado ni inaccesible                                              | Alta      | Fallido    | F-02 y F-08                                    |
| ROB-23 | Ambos         | Todas               | Áreas táctiles                                                          | 44 px o más                                                              | Media     | Aprobado   | El interruptor mide 24, pero responde en 44    |
| ROB-24 | Ambos         | Todas               | Etiquetas de accesibilidad                                              | Todo control tiene nombre                                                | Alta      | Aprobado   | Los nombres existen; uno está en inglés (F-15) |
| ROB-25 | Ambos         | Todas               | Contraste de textos                                                     | 4,5 o más                                                                | Media     | Aprobado   | Mínimo medido: 4,6                             |
| ROB-26 | Ambos         | Todas               | Reducir movimiento                                                      | Sin animaciones y todo funciona                                          | Media     | Aprobado   |                                                |
| ROB-27 | Ambos         | Varias              | TalkBack                                                                | Se puede recorrer y activar                                              | Media     | No probado | ver sección 6                                  |
| ROB-28 | Ambos         | Todas               | Ortografía y textos en inglés                                           | Todo en español correcto                                                 | Media     | Fallido    | F-15                                           |
| ROB-29 | Ambos         | Varias              | Formato de pesos                                                        | $ 35.000                                                                 | Media     | Aprobado   |                                                |
| ROB-30 | Ambos         | Todas               | Consola durante el recorrido                                            | Sin errores ni advertencias                                              | Media     | Aprobado   | Un aviso de rendimiento, ver mejora 14         |
| EXP-01 | Cliente       | Libre               | Persona con prisa                                                       | Agenda sin tropiezos                                                     | Media     | Aprobado   | Agenda en 6 toques; le afecta F-03             |
| EXP-02 | Cliente       | Libre               | Persona que no entiende de tecnología                                   | Entiende qué hacer en cada pantalla                                      | Media     | Aprobado   | Ver mejoras 1 a 6                              |
| EXP-03 | Admin         | Libre               | Negocio lleno                                                           | Encuentra y atiende citas rápido                                         | Media     | Aprobado   | Ver mejoras 7 a 10                             |

## 6. Lo que no se probó y por qué

- **iPhone:** no había uno disponible, y su simulador necesita un Mac.
- **Teléfono Android físico:** solo se usó un emulador. Faltan rendimiento, cámara y gestos reales.
- **TalkBack completo (ROB-27):** se encendió y leyó títulos, «Volver» y los campos. La herramienta de prueba no puede hacer el gesto de deslizar para avanzar, así que no se recorrió la app entera. Falta hacerlo a mano.
- **App instalada fuera de Expo Go:** se probó solo dentro de Expo Go. El interruptor se anuncia como «on/off», pero el emulador está en inglés y no se pudo saber si es de la app.
- **Emojis en el comentario de una cita:** se probaron en el nombre, no en el comentario.
- **Otras versiones de Android y tabletas:** solo Android 15.
- **Servidor real:** no existe todavía. Los permisos y las reglas se probaron contra los datos simulados.
