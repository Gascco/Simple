<div align="center">
  <img src="./Img/LogoN.png" alt="Logotipo de Simple Market Saludable" width="300">

  # Simple — Market Saludable

  **Sistema web de punto de venta (POS), pedidos y cocina (KDS)**

  Proyecto académico de **Interacción Hombre–Máquina** que integra una interfaz diseñada en Figma con un servidor **Node.js + Express** y persistencia en **MySQL**.
</div>

> **Alcance:** este repositorio implementa la operación de una tienda saludable para fines de desarrollo y demostración. Los pedidos etiquetados como WhatsApp y PedidosYa se registran/gestionan dentro de Simple; **no hay una integración automática confirmada con las APIs oficiales de esas plataformas**. Los cobros con tarjeta, Yape y Plin son **simulados**, no transacciones bancarias reales.

## Contenido

1. [Tecnologías y arquitectura](#1-tecnologías-y-arquitectura)
2. [Requisitos previos](#2-requisitos-previos)
3. [Instalación y configuración](#3-instalación-y-configuración)
4. [Usuarios y permisos](#4-usuarios-y-permisos)
5. [Mapa de navegación](#5-mapa-de-navegación)
6. [Manual de uso por módulo](#6-manual-de-uso-por-módulo)
7. [Navegación por teclado y accesibilidad](#7-navegación-por-teclado-y-accesibilidad)
8. [Base de datos](#8-base-de-datos)
9. [API REST](#9-api-rest)
10. [Estructura del proyecto](#10-estructura-del-proyecto)
11. [Comandos y pruebas](#11-comandos-y-pruebas)
12. [Solución de problemas](#12-solución-de-problemas)
13. [Seguridad, límites y estado de mejoras](#13-seguridad-límites-y-estado-de-mejoras)

## 1. Tecnologías y arquitectura

| Capa | Tecnologías | Uso |
| --- | --- | --- |
| Interfaz | HTML5, CSS3, JavaScript | Pantallas, componentes, eventos y navegación |
| Diseño visual | Bootstrap **5.3.2**, Bootstrap Icons, estilos propios | Distribución, modales, formularios y presentación |
| Servidor | **Node.js 20 o superior**, **Express 4** | Páginas protegidas y API REST |
| Persistencia | **MySQL**, **mysql2/promise** | Productos, ingredientes, usuarios, pagos y pedidos |
| Sesiones | express-session, express-mysql-session | Login persistente mediante cookies HTTP |
| Contraseñas | bcryptjs | Almacenamiento con hash, no en texto plano |
| Configuración | dotenv | Variables locales en el archivo .env |
| Versionamiento y pruebas | Git/GitHub, node:test | Control de cambios y pruebas automatizadas |

Los rangos concretos de dependencias se encuentran en [package.json](./package.json). Los estilos se apoyan en el diseño de Figma usado en el proyecto académico.

~~~mermaid
flowchart LR
    A[Usuario en navegador] --> B[HTML / CSS / JavaScript]
    B -->|HTTP y sesiones| C[Node.js + Express]
    C -->|API REST| D[Rutas de negocio]
    D -->|mysql2| E[(Base de datos MySQL)]
    C --> F[Validación de rol]
    F --> C
~~~

## 2. Requisitos previos

- **Node.js 20 o superior** y npm.
- Servidor **MySQL** en ejecución, con un usuario autorizado para crear la base de datos y las tablas durante la primera instalación.
- Git y un navegador actualizado (Chrome o Edge son adecuados para las pruebas de teclado).
- Editor de código, por ejemplo Visual Studio Code.

**Importante:** no basta con abrir los archivos HTML mediante doble clic. Las pantallas consumen rutas de la API del servidor; inicia la aplicación con npm y accede desde el navegador.

## 3. Instalación y configuración

### 3.1 Obtener el código

En PowerShell (Windows):

~~~powershell
git clone https://github.com/Gascco/Simple.git
cd Simple
git switch main
npm install
~~~

Si ya tienes el proyecto:

~~~powershell
git switch main
git pull origin main
npm install
~~~

### 3.2 Crear el archivo .env

Copia la plantilla y completa tus valores locales:

~~~powershell
Copy-Item .env.example .env
~~~

En Linux/macOS puedes usar: <code>cp .env.example .env</code>.

Ejemplo de configuración **sin contraseñas reales**:

~~~dotenv
PORT=3000
DB_HOST=localhost
DB_PORT=3306
DB_NAME=Simple
DB_USER=root
DB_PASSWORD=TU_CLAVE_MYSQL

SESSION_SECRET=REEMPLAZA_CON_UN_SECRETO_ALEATORIO_DE_32_O_MAS_CARACTERES

ADMIN_USER=admin
ADMIN_PASSWORD=CLAVE_PRIVADA_ADMIN
ADMIN_NAME=Administrador Simple

CAJA_USER=caja
CAJA_PASSWORD=CLAVE_PRIVADA_CAJA
CAJA_NAME=Usuario Caja

COCINA_USER=cocina
COCINA_PASSWORD=CLAVE_PRIVADA_COCINA
COCINA_NAME=Usuario Cocina

NODE_ENV=development
~~~

**Reglas importantes:**

- <code>SESSION_SECRET</code> debe tener **al menos 32 caracteres**.
- Cada contraseña de cuenta nueva debe tener **al menos 8 caracteres**.
- Los identificadores <code>ADMIN_USER</code>, <code>CAJA_USER</code> y <code>COCINA_USER</code> deben ser diferentes.
- Usa tus propias claves seguras; los valores anteriores son marcadores, no credenciales listas para usar.
- **Nunca subas .env ni contraseñas a GitHub**. El repositorio lo excluye mediante .gitignore.
- <code>NODE_ENV=development</code> es el entorno previsto para mostrar pagos simulados. Este proyecto no incluye una pasarela bancaria de producción.

### 3.3 Crear la base de datos y las cuentas

Con MySQL iniciado y el archivo .env configurado:

~~~powershell
npm run setup
~~~

Este comando ejecuta [sql/schema.sql](./sql/schema.sql) y [scripts/seed.js](./scripts/seed.js): crea la base de datos <code>Simple</code> si no existe, sus tablas, el catálogo de demostración, ingredientes, banners, pedidos de ejemplo y las cuentas requeridas que todavía no existan.

**No es necesario recrear la base de datos cada vez que inicias el servidor.** Si un usuario ya existe con el rol esperado, el setup **conserva su contraseña**, aunque hayas cambiado la variable correspondiente en .env. Ante un conflicto de roles o un usuario desactivado, el script informa el problema en lugar de reemplazarlo silenciosamente.

### 3.4 Iniciar el servidor

~~~powershell
npm start
~~~

Abre **http://localhost:3000**. Si cambiaste <code>PORT</code>, utiliza ese puerto.

Para desarrollo con reinicio automático al modificar los archivos del servidor:

~~~powershell
npm run dev
~~~

La sesión se inicia en el formulario de Login. Las páginas operativas requieren haber iniciado sesión.

## 4. Usuarios y permisos

El destino tras iniciar sesión depende del rol almacenado en MySQL.

| Cuenta habitual | Rol | Pantalla tras login | Accesos principales |
| --- | --- | --- | --- |
| <code>admin</code> | <code>administrador</code> | Carga → **Selección de área** | Caja, Cocina y funciones administrativas |
| <code>caja</code> | <code>caja</code> | Carga → **Caja** | Caja, pagos, pedidos y disponibilidad de banners |
| <code>cocina</code> | <code>cocina</code> | Carga → **Cocina** | Pedidos de cocina, recetas y estados de preparación |

Los nombres son configurables mediante .env. **No se publican contraseñas predeterminadas.**

- Solo **administrador** puede abrir <code>/roles.html</code>, escoger entre Caja y Cocina y cambiar de área.
- **Caja** no puede entrar a la pantalla de Cocina ni a la selección de roles.
- **Cocina** no puede entrar a Caja, Pago o la selección de roles.
- Estas restricciones se validan en **Express**, no solamente ocultando opciones de interfaz: escribir manualmente una URL no concede permisos.

Para cerrar sesión usa **Cerrar sesión** en la interfaz. La sesión se almacena en MySQL, con cookie HTTP.

## 5. Mapa de navegación

La navegación de Simple depende del rol del usuario y del área de trabajo seleccionada. El recorrido general es el siguiente:

**Inicio de sesión → Pantalla de carga (3 segundos) → Área autorizada.**

| Usuario que inicia sesión | Destino después de la carga | Navegación disponible |
| --- | --- | --- |
| **Administrador** | **Selección de área** | Elegir **Caja** o **Cocina** |
| **Caja** | **Caja** | Tienda, Pago, Pedidos, WhatsApp, PedidosYa y Banners |
| **Cocina** | **Cocina** | Consultar recetas y avanzar la preparación de los pedidos |

### Recorrido desde Caja

- **Caja → Pago → Caja:** después de seleccionar productos, se confirma el pago y se regresa a Caja para iniciar una nueva venta.
- **Caja → Pedidos:** consulta de pedidos activos y del historial.
- **Caja → WhatsApp:** consulta y gestión de pedidos registrados por ese canal.
- **Caja → PedidosYa:** consulta y gestión de pedidos registrados por ese canal.
- **Caja → Banners → Pantalla TV:** actualización y visualización de la disponibilidad de los productos.

### Recorrido desde Cocina

- **Cocina → Pedido → Receta:** consulta del detalle y de los ingredientes.
- **En espera → En preparación → Listo:** seguimiento de las etapas de preparación.
- El administrador puede regresar a la selección de área para cambiar entre Caja y Cocina. Los trabajadores de Caja y Cocina permanecen en su área autorizada.

### Páginas del sistema

| URL | Pantalla | ¿Para qué sirve? | Rol autorizado |
| --- | --- | --- | --- |
| <code>/login.html</code> | Login | Ingresar usuario y contraseña | Sin iniciar sesión |
| <code>/loading.html?dest=...</code> | Carga | Transición visual al destino autorizado | Según sesión |
| <code>/roles.html</code> | Selección de área | Elegir Caja o Cocina | Administrador |
| <code>/caja.html</code> | Punto de venta | Elegir productos y crear una orden | Administrador / Caja |
| <code>/pago.html?pedido=ID</code> | Pago | Revisar boleta y registrar pago | Administrador / Caja |
| <code>/pedidos_caja.html</code> | Pedidos de Caja | Consultar pedidos activos e historial | Administrador / Caja |
| <code>/pedidos_whatsapp.html</code> | WhatsApp | Gestionar pedidos asociados a ese canal | Administrador / Caja |
| <code>/pedidos_pedidosya.html</code> | PedidosYa | Gestionar pedidos asociados a ese canal | Administrador / Caja |
| <code>/banners_caja.html</code> | Disponibilidad | Marcar productos disponibles/agotados | Administrador / Caja |
| <code>/banners_tv.html</code> | Pantalla TV | Mostrar disponibilidad sin controles de edición | Administrador / Caja |
| <code>/cocina.html</code> | Cocina (KDS) | Preparar recetas y actualizar pedidos | Administrador / Cocina |

**Nota:** la pantalla de Pago requiere un pedido válido pendiente de pago. No debe abrirse sin el parámetro <code>pedido</code> ni con un identificador inventado.

## 6. Manual de uso por módulo

### 6.1 Login y selección de área

1. Introduce el usuario y la contraseña que configuraste.
2. Pulsa **Ingresar**. Aparecerá brevemente la pantalla de carga.
3. Si eres administrador, selecciona **Caja** o **Cocina**. Si eres cajero o personal de cocina, se abrirá tu área directamente.
4. Usa el menú de usuario para cerrar sesión cuando termines.

### 6.2 Caja (POS): venta de productos

1. Abre **Tienda/Caja**.
2. Escoge una categoría: **Parfaits & Bowls, Postres Thanisfit, Yogures, Bebidas o Personalizados**.
3. Utiliza **+** y **−** para agregar o disminuir cantidades.
4. Revisa el resumen de boleta, subtotal, IGV y total.
5. Pulsa **Continuar Compra** para crear una orden pendiente de pago y abrir la pantalla de Pago.

### 6.3 Crear un Parfait Personalizado

Desde **Caja → Personalizados**:

1. Selecciona entre **1 y 2 yogures**.
2. Selecciona entre **1 y 2 frutas**.
3. Selecciona hasta **3 toppings** (el flujo de Caja requiere al menos uno para habilitar **Agregar Parfait Personalizado**).
4. Pulsa **Agregar Parfait Personalizado** y revisa la boleta.

Los pasos siguientes se habilitan progresivamente. El sistema muestra avisos **toast** al llegar al límite o al intentar elegir un ingrediente adicional. Puedes desmarcar un ingrediente para reemplazarlo sin perder el resto de la selección.

### 6.4 Pago

**Efectivo**

1. Selecciona **Efectivo**.
2. Introduce el importe recibido con el teclado numérico en pantalla.
3. Comprueba el **vuelto**.
4. Pulsa **Confirmar Orden** cuando el efectivo alcance el total.
5. Tras registrar la operación en MySQL, aparecerá **Orden Confirmada**.

**Tarjeta / Yape / Plin (demostración)**

1. Selecciona **Tarjeta** o **Yape/Plin**.
2. Se abrirá el modal de procesamiento de pago simulado.
3. Tras aproximadamente **10 segundos**, aparecerá **Pago Exitoso**.
4. Pulsa **Aceptar**. En este punto todavía falta confirmar la orden.
5. Pulsa **Confirmar Orden** para registrar el pago y el pedido.
6. Aparecerá **Orden Confirmada**; al aceptarla regresarás a Caja.

Si cancelas la simulación o falla el registro, se muestra un aviso de error. **No se realiza ningún cobro real**, ni se integra un banco, un POS externo o la emisión oficial de comprobantes electrónicos.

### 6.5 Gestión de pedidos de Caja

- Abre **Pedidos** desde el menú superior.
- Revisa **Pedidos Activos** o **Historial de Pedidos**.
- Usa la búsqueda y los filtros para localizar pedidos de tienda, WhatsApp o PedidosYa.
- Abre un pedido para ver sus productos y la receta cuando corresponda.
- Los estados controlan si el pedido está en espera, preparación, listo, despachado o terminado.

### 6.6 WhatsApp y PedidosYa

Las pantallas agrupan los pedidos del canal correspondiente. Permiten consultar detalles, cantidades, notas, productos personalizados y las acciones disponibles según el estado. El botón **Agregar Modificación** abre la edición de ingredientes de un parfait.

**Persistencia y edición:**
- Los pedidos y sus ingredientes están almacenados en MySQL.
- Las modificaciones se pueden realizar mientras el estado del pedido lo permita.
- En el flujo de WhatsApp, los cambios de la orden se envían al confirmar la orden; en PedidosYa, la edición guarda mediante la API al confirmar la modificación.
- Los pedidos externos **pendientes de aceptación** no deben considerarse listos en Cocina.

La carga de pedidos de estas plataformas es **interna/de demostración**, no una sincronización automática con sus servicios reales.

### 6.7 Cocina (KDS)

1. Entra con el rol **Cocina** (o selecciona Cocina como administrador).
2. Revisa las columnas **En Espera**, **En Preparación** y **Listo**.
3. Filtra por canal (Tienda, WhatsApp, PedidosYa) o busca un pedido.
4. Abre la tarjeta para consultar receta, cantidades, ingredientes y notas.
5. Al entrar a la receta de un pedido aceptado, el sistema puede pasarlo automáticamente a **En Preparación**.
6. Utiliza la acción **Listo** cuando hayas terminado de preparar el pedido.

El cambio de estado se registra en MySQL. Los pedidos no aceptados de WhatsApp o PedidosYa no deben aparecer en la preparación como si ya estuvieran aceptados.

### 6.8 Banners / pantalla de TV

1. Desde Caja, abre **Banners**.
2. Selecciona una tarjeta para alternar entre **disponible** y **agotado**.
3. Abre **Ver en pantalla / TV** para presentar esa información en una vista de solo lectura.
4. La pantalla TV actualiza la disponibilidad periódicamente (aproximadamente cada **12 segundos**).

La vista TV es informativa: no permite modificar los productos desde esa pantalla.

## 7. Navegación por teclado y accesibilidad

Simple incorpora navegación por teclado en controles nativos y en tarjetas personalizadas.

| Tecla | Acción |
| --- | --- |
| **Tab** | Avanzar al siguiente elemento interactivo |
| **Shift + Tab** | Volver al elemento anterior |
| **Enter** | Activar botones, enlaces y tarjetas personalizadas |
| **Espacio** | Activar controles compatibles, como tarjetas, botones y casillas |
| **Esc** | Cerrar modales de Bootstrap que permitan el cierre por teclado |

Para probarlo, inicia sesión y recorre **Caja → Personalizados** utilizando solamente Tab + Enter. El foco visible identifica el elemento seleccionado; el resaltado de las tarjetas y los mensajes toast indican el estado de los ingredientes.

Los archivos [js/keyboard-accessibility.js](./js/keyboard-accessibility.js) y [css/keyboard-accessibility.css](./css/keyboard-accessibility.css) complementan las funciones nativas del navegador. También se emplean nombres accesibles y atributos ARIA en varios controles.

**Nota de alcance:** disponer de navegación por teclado y algunas reglas WCAG **no equivale a una certificación de conformidad**. Para la evaluación académica, ejecuta pruebas manuales con teclado y una auditoría de al menos Login, Caja y Cocina mediante **axe DevTools** o WAVE, guardando capturas de las incidencias y sus correcciones.

## 8. Base de datos

El script [sql/schema.sql](./sql/schema.sql) crea la base de datos **Simple** y define las siguientes **10 tablas de negocio**:

| Tabla | Información |
| --- | --- |
| <code>usuarios</code> | Credenciales, rol y estado de las cuentas |
| <code>categorias</code> | Categorías del catálogo |
| <code>productos</code> | Productos, precios, imágenes y disponibilidad |
| <code>ingredientes</code> | Yogures, frutas, toppings y precios extra |
| <code>clientes</code> | Datos relacionados con pedidos |
| <code>pedidos</code> | Cabecera, canal, estado, importes y entrega |
| <code>detalle_pedidos</code> | Productos, cantidades y personalización |
| <code>pagos</code> | Método, importe y referencia de operaciones |
| <code>historial_estados</code> | Cambios de estado y usuario responsable |
| <code>banners</code> | Elementos mostrados y su disponibilidad |

El almacén de sesiones de Express también utiliza una tabla **sesiones**, creada por <code>express-mysql-session</code>. No forma parte de esas diez tablas de negocio.

**Ciclo de vida de pedidos (resumen):**

~~~text
Pedido de tienda: pendiente_pago -> aceptado -> preparando -> listo -> entregado
Pedido por canal: pendiente -> aceptado -> preparando -> listo -> entregado

Pedidos delivery: listo -> despachado -> entregado
Cancelación: permitida solamente desde determinados estados.
~~~

El servidor valida las transiciones autorizadas, por lo que no todas las flechas pueden ejecutarse desde cualquier pantalla o rol.

## 9. API REST

La aplicación expone endpoints bajo el prefijo **/api**. Las solicitudes autenticadas utilizan la cookie de sesión.

| Método | Ruta | Función |
| --- | --- | --- |
| POST | <code>/api/auth/login</code> | Iniciar sesión |
| GET | <code>/api/auth/me</code> | Consultar usuario autenticado |
| POST | <code>/api/auth/logout</code> | Cerrar sesión |
| GET | <code>/api/productos</code> | Consultar catálogo |
| GET | <code>/api/ingredientes</code> | Consultar ingredientes |
| GET | <code>/api/pedidos</code> | Listar pedidos (admite filtros) |
| GET | <code>/api/pedidos/:id</code> | Consultar pedido |
| POST | <code>/api/pedidos</code> | Crear pedido |
| PUT | <code>/api/pedidos/:id/items</code> | Actualizar productos de un pedido editable |
| PATCH | <code>/api/pedidos/:id/estado</code> | Cambiar estado válido |
| POST | <code>/api/pedidos/:id/pago</code> | Registrar pago |
| GET | <code>/api/banners</code> | Consultar banners |
| GET / PUT | <code>/api/banners/disponibilidad</code> | Consultar o actualizar disponibilidad |
| POST | <code>/api/banners</code> | Registrar banner (administrador) |
| PATCH | <code>/api/banners/:id</code> | Cambiar estado de banner (administrador) |
| PATCH | <code>/api/productos/:id</code> | Modificar producto (administrador) |
| GET / POST | <code>/api/usuarios</code> | Listar o registrar usuarios (administrador) |

La autorización detallada se encuentra en [src/routes.js](./src/routes.js). No todas las rutas permiten las mismas operaciones para los tres roles.

## 10. Estructura del proyecto

~~~text
Simple/
├── Img/                      # Logos, imágenes de productos e ingredientes
├── css/                      # Estilos por pantalla y accesibilidad
├── html/                     # Pantallas HTML del sistema
│   ├── login.html
│   ├── loading.html
│   ├── roles.html
│   ├── caja.html
│   ├── pago.html
│   ├── cocina.html
│   ├── pedidos_caja.html
│   ├── pedidos_whatsapp.html
│   ├── pedidos_pedidosya.html
│   ├── banners_caja.html
│   └── banners_tv.html
├── js/                       # Lógica de interfaz, pedidos y navegación
│   ├── shared.js
│   ├── payment.js
│   ├── kitchen.js
│   ├── order-components.js
│   ├── keyboard-accessibility.js
│   ├── parfait-alerts.js
│   └── ...
├── src/
│   ├── server.js             # Express, sesión y páginas protegidas
│   ├── routes.js             # API y reglas de negocio
│   ├── access.js             # Destinos y permisos por rol
│   └── db.js                 # Conexión y pool MySQL
├── scripts/
│   ├── setup.js              # Instalación de base de datos
│   └── seed.js               # Cuentas y datos iniciales
├── sql/schema.sql            # Estructura MySQL
├── tests/                    # Pruebas con node:test
├── .env.example              # Plantilla de configuración
├── .gitignore
├── package.json
└── README.md
~~~

## 11. Comandos y pruebas

| Comando | Descripción |
| --- | --- |
| <code>npm install</code> | Instalar dependencias |
| <code>npm run setup</code> | Crear/inicializar la BD y los datos necesarios |
| <code>npm start</code> | Iniciar Express |
| <code>npm run dev</code> | Iniciar con observación de cambios en el servidor |
| <code>npm run check</code> | Revisar sintaxis de archivos principales del backend |
| <code>npm test</code> | Ejecutar pruebas automatizadas de Node.js |

**Prueba mínima sugerida:**

1. Ejecuta <code>npm test</code> y confirma que no haya pruebas fallidas.
2. Entra con <code>admin</code> y verifica que aparezcan **Caja** y **Cocina**.
3. Entra con <code>caja</code> y comprueba que **no** pueda abrir Cocina o Selección de área.
4. Entra con <code>cocina</code> y comprueba que **no** pueda abrir Caja.
5. Crea un parfait usando Tab y Enter; alcanza los límites de ingredientes.
6. Completa un pago simulado con tarjeta/Yape/Plin y confirma la orden.
7. Verifica que el pedido aceptado aparezca en la vista de Cocina.
8. Modifica disponibilidad en Banners y comprueba su reflejo en la TV.
9. Repite una revisión con DevTools (pestañas Elements/Accessibility y axe DevTools).

## 12. Solución de problemas

### Error EADDRINUSE: el puerto 3000 está ocupado

Probablemente tienes otro proceso ejecutando la aplicación. Detén la terminal anterior con **Ctrl + C**. En PowerShell puedes buscar el proceso:

~~~powershell
netstat -ano | findstr :3000
~~~

Identifica su PID y, si corresponde a una instancia tuya, ciérralo. Como alternativa, define otro puerto, por ejemplo <code>PORT=3001</code> en .env, y reinicia.

### No se puede conectar a MySQL

Comprueba que el servicio MySQL esté encendido, que <code>DB_HOST</code>, <code>DB_PORT</code>, <code>DB_USER</code> y <code>DB_PASSWORD</code> correspondan al servidor local y que el usuario tenga permisos de creación cuando ejecutes el setup.

### Falta SESSION_SECRET

Añade a .env un secreto aleatorio con **32 caracteres o más**. No uses el valor ilustrativo de la plantilla en un entorno compartido.

### El setup pide una contraseña o informa un conflicto de rol

Para **cuentas nuevas**, configura <code>ADMIN_PASSWORD</code>, <code>CAJA_PASSWORD</code> y <code>COCINA_PASSWORD</code> en .env. El setup no reescribe la contraseña de cuentas existentes. Si el nombre elegido ya tiene otro rol, selecciona un nombre diferente o revisa manualmente la cuenta con autorización del administrador.

### Acceso denegado (403) / sesión vencida (401)

El usuario puede haber ingresado a una ruta prohibida para su rol, o la sesión puede haber expirado. Regresa al inicio e ingresa con la cuenta adecuada; no basta con escribir otra dirección en la barra del navegador.

### Cambié código pero sigue viéndose la versión anterior

Actualiza el código y limpia la caché de estilos del navegador:

~~~powershell
git switch main
git pull origin main
npm install
npm test
npm start
~~~

En Chrome, utiliza **Ctrl + Shift + R** para una recarga completa.

### Los cambios aparecen en otra rama, pero no en main

Comprueba las ramas y pull requests en [GitHub](https://github.com/Gascco/Simple/pulls). Solo los cambios **fusionados a main** llegarán al ejecutar <code>git pull origin main</code> desde esa rama.

## 13. Seguridad, límites y estado de mejoras

- Las contraseñas de usuarios se guardan como **hash bcrypt** y las claves del entorno no se incluyen en el repositorio.
- El servidor usa sesiones con cookies <code>httpOnly</code>, <code>sameSite=lax</code> y configuración <code>secure</code> en producción.
- Las páginas y operaciones sensibles aplican autenticación y, donde corresponda, verificación de rol.
- **Pagos electrónicos simulados:** no utilizar este flujo como pasarela bancaria real ni como evidencia de emisión de boletas electrónicas oficiales.
- **WhatsApp/PedidosYa:** nombres de canales dentro del sistema; no afirmar integración real con sus API.
- **Accesibilidad:** se han incorporado mejoras de foco, teclado y mensajes; la evaluación completa necesita pruebas manuales y herramientas especializadas.
- **Datos semilla:** los pedidos precargados y las cuentas de demostración son para pruebas; revisa la configuración y los datos antes de cualquier despliegue público.

### Modificaciones en revisión

Al documentar la rama <code>main</code>, la mejora para **precargar y marcar los ingredientes ya seleccionados al pulsar «Agregar Modificación»** sigue en la propuesta de cambio [PR #4](https://github.com/Gascco/Simple/pull/4). Para incorporarla a <code>main</code>, primero debe aprobarse y fusionarse. Después, actualiza tu copia local.

---

**Repositorio:** https://github.com/Gascco/Simple  
**Rama de referencia:** <code>main</code>  
**Proyecto:** Simple — Market Saludable  
**Documento:** Guía de instalación, navegación, uso y mantenimiento técnico.
