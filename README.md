# Servidor MCP para GitHub

Proyecto integrador del módulo 5 de Soy Henry. Servidor MCP desarrollado con Node.js y TypeScript para permitir que un agente de IA ejecute operaciones en GitHub mediante instrucciones en lenguaje natural.

[Repositorio del proyecto](https://github.com/BSGarcia01/ProyectoM5-Brayan-Garcia)

## Qué hace y para qué sirve

El servidor expone cinco herramientas para crear y listar repositorios, crear y listar issues abiertos, y guardar cambios en archivos mediante commits. Puede utilizarse para registrar tareas de un equipo y preparar repositorios de trabajo desde una conversación con Antigravity.

Antigravity interpreta la solicitud mediante su modelo de IA, invoca la herramienta MCP correspondiente y muestra su respuesta. Nuestro servidor valida los argumentos, realiza las solicitudes autenticadas a GitHub con Octokit y devuelve los resultados.

## Estado y comprobaciones realizadas

- Las cinco herramientas se probaron desde MCP Inspector y desde la conversación de Antigravity en VS Code.
- Se comprobó la creación de repositorios e issues y su posterior consulta.
- Se comprobó la creación y la actualización de un archivo mediante `create_commit` en Inspector. Desde Antigravity también se creó un archivo mediante esta herramienta.
- Se comprobó el mensaje de error al consultar un repositorio inexistente.
- Pasaron 19 pruebas unitarias en seis archivos.
- `npm run build` y `npm run typecheck` terminaron sin errores.

La demostración se ejecuta localmente. Antigravity inicia el servidor como un proceso y se comunica mediante `stdio`.

## Tecnologías y requisitos

Entorno utilizado durante las comprobaciones:

| Tecnología | Versión comprobada o uso |
| --- | --- |
| Node.js | 24.18.0 |
| npm | 11.16.0 |
| Git | 2.51.0 |
| TypeScript | 7.0.2 |
| `@types/node` | 24.19.4 |
| `@modelcontextprotocol/server` | 2.4.0 |
| Zod | 4.6.7 |
| `@octokit/rest` | 22.0.1 |
| `@octokit/plugin-throttling` | Control de solicitudes y reintentos. La versión queda registrada en `package-lock.json`. |
| Vitest | 5.1.2 |
| Cliente de IA | Extensión Google Antigravity en Visual Studio Code, con sesión iniciada |

Se requiere conexión a Internet, una cuenta de GitHub y un token con permisos para las operaciones. La configuración descrita se utiliza con repositorios públicos.

## Arquitectura

```mermaid
flowchart TD
    A["Usuario: solicitud en lenguaje natural"] --> B
    subgraph H["Antigravity — Host"]
        B["Modelo de IA: elige herramienta y argumentos"] --> C["Cliente MCP: envía la llamada"]
    end
    C <--> D["Servidor MCP: Zod, herramientas y errores"]
    D <--> E["GitHub API mediante Octokit"]
```

El modelo decide qué herramienta usar a partir de su nombre, descripción y parámetros. El cliente MCP del host gestiona la comunicación con nuestro servidor. La respuesta recorre el camino de regreso hasta la conversación.

## Organización del código

| Ruta | Responsabilidad |
| --- | --- |
| `src/server.ts` | Construir el servidor, registrar las herramientas e iniciar `stdio`. |
| `src/schemas/` | Definir los parámetros y validaciones de Zod. |
| `src/github/client.ts` | Leer el token, configurar Octokit y decidir los reintentos por límites. |
| `src/github/operations.ts` | Ejecutar las operaciones de la API de GitHub. |
| `src/tools/` | Describir y registrar herramientas MCP y devolver resultados o errores. |
| `src/errors/` | Clasificar errores, producir mensajes comprensibles y registrar diagnósticos. |
| `test/` | Pruebas unitarias y configuración de tipos de los tests. |
| `dist/` | JavaScript generado por la compilación. Excluido de Git. |

## Instalación

Usa Node.js 24 y ejecuta los comandos desde la raíz del repositorio:

```bash
git clone https://github.com/BSGarcia01/ProyectoM5-Brayan-Garcia.git
cd ProyectoM5-Brayan-Garcia
npm ci
cp .env.example .env
```

Completa `GITHUB_TOKEN` en `.env` siguiendo la sección siguiente. Después ejecuta:

```bash
npm run build
npm run typecheck
npm run test
```

`npm ci` instala las versiones registradas en `package-lock.json`. El nombre de la carpeta local puede ser diferente del nombre del repositorio. Durante el desarrollo se usó una carpeta llamada `modulo-5`.

## Token y variables de entorno

### Obtener el token utilizado en la demostración

1. Abre GitHub y entra en **Settings → Developer settings → Personal access tokens → Tokens (classic)**.
2. Selecciona **Generate new token → Generate new token (classic)**.
3. Asigna un nombre, por ejemplo `Proyecto M5 MCP`, y una fecha de vencimiento que cubra la demostración.
4. Marca el alcance **`public_repo`** para trabajar con repositorios públicos.
5. Genera el token y cópialo directamente a `.env`.

El archivo debe tener esta estructura:

```dotenv
GITHUB_TOKEN=REEMPLAZAR_POR_EL_TOKEN_REAL
```

El token permite actuar con los permisos de la cuenta que lo generó. El alcance `public_repo` concede acceso de escritura a repositorios públicos donde esa cuenta tiene permisos. La aplicación usa sus herramientas según la solicitud recibida.

### Protección de la credencial

- `.env` está excluido mediante `.gitignore`.
- `.env.example` contiene el nombre de la variable con su valor vacío.
- El token se carga durante la ejecución y permanece fuera del código y de la configuración MCP.
- Si un token se expone, debe revocarse y sustituirse.

Comprueba la exclusión antes de hacer un commit:

```bash
git check-ignore .env
```

El resultado esperado es `.env`. GitHub muestra el valor del token al crearlo. Si se pierde, genera uno nuevo y actualiza el archivo local.

## Compilación y ejecución

```bash
npm run build
```

Este comando comprueba el código de `src` y genera JavaScript en `dist`.

Para iniciar el servidor cargando el token desde la raíz del proyecto:

```bash
node --env-file=.env dist/server.js
```

El proceso queda esperando mensajes MCP por `stdin`. Las respuestas del protocolo se escriben en `stdout` y los diagnósticos en `stderr`. Para detener una ejecución manual, pulsa **Control + C**.

`npm start` ejecuta `node dist/server.js`. Si se utiliza ese comando, `GITHUB_TOKEN` debe estar ya disponible en el entorno. El comando con `--env-file` permite cargarlo explícitamente desde el archivo local.

Después de modificar un archivo TypeScript, ejecuta de nuevo `npm run build` y reinicia el servidor para cargar la nueva versión.

## Configuración en Antigravity

1. Instala la extensión Google Antigravity publicada por Google en VS Code e inicia sesión.
2. Abre la administración de servidores MCP desde el panel de Antigravity. Según la versión, está disponible mediante `/mcp` o **Additional Options (…) → MCP Servers → Manage MCP Servers → View raw config**.
3. Abre el `mcp_config.json` que utiliza la instalación y conserva las entradas existentes.
4. Obtén la ruta de Node.js con `command -v node` y la raíz del proyecto con `pwd` desde su terminal.
5. Agrega la siguiente entrada dentro de `mcpServers`, sustituyendo las tres rutas por las de tu equipo.

```json
{
  "mcpServers": {
    "github-mcp-server": {
      "command": "/RUTA/ABSOLUTA/AL/EJECUTABLE/node",
      "args": [
        "--env-file=/RUTA/ABSOLUTA/DEL/PROYECTO/.env",
        "/RUTA/ABSOLUTA/DEL/PROYECTO/dist/server.js"
      ]
    }
  }
}
```

Por ejemplo, en el equipo de desarrollo el ejecutable fue `/Users/macbookpro/.nvm/versions/node/v24.18.0/bin/node` y el proyecto estuvo en `/Users/macbookpro/Documents/Bootcamp/SoyHenry/modulo-5`.

6. Guarda la configuración, recarga los servidores MCP y abre un nuevo turno o conversación si las herramientas aún no aparecen.
7. Comprueba que el servidor expone las cinco herramientas y envía este prompt:

> Usa la herramienta list_repositories del servidor github-mcp-server para listar mis repositorios. Indica qué herramienta invocaste.

La evidencia de conexión es una llamada a `github-mcp-server/list_repositories` seguida de resultados. La configuración puede mantenerse fuera del repositorio porque las rutas absolutas dependen de cada equipo.

## Comprobación con MCP Inspector

Desde la raíz del proyecto, después de compilar:

```bash
npx @modelcontextprotocol/inspector node --env-file=.env dist/server.js
```

Acepta la instalación de Inspector si npm la solicita. Abre la URL local que imprime la terminal y activa la conexión del servidor STDIO. En la sección **Tools**, selecciona una herramienta, completa sus argumentos y ejecútala. Mantén abierta la terminal durante la prueba.

## Herramientas y ejemplos de uso

Las herramientas de repositorios reciben nombres de 3 a 100 caracteres formados por letras ASCII, números y guiones, siguiendo la restricción de la consigna. Los campos se validan con Zod antes de ejecutar el handler MCP.

### `list_repositories`

Lista los repositorios accesibles que pertenecen a la cuenta autenticada, ordenados por actualización. Reúne todas las páginas y devuelve nombre, descripción y URL.

**Parámetros** — Ninguno. El objeto de entrada es `{}`.

> Usa list_repositories de github-mcp-server para mostrar los repositorios de mi cuenta.

### `create_repository`

Crea un repositorio público en la cuenta autenticada y lo inicializa con un README. Devuelve nombre, descripción y URL.

| Parámetro | Tipo | Regla |
| --- | --- | --- |
| `name` | `string` | Entre 3 y 100 caracteres, letras ASCII, números y guiones. |
| `description` | `string` | Texto obligatorio que conserve contenido al quitar espacios externos. |

> Usa create_repository de github-mcp-server para crear un repositorio llamado mcp-practica-equipo con la descripción “Práctica del equipo”. Ejecuta la creación una sola vez.

Elige un nombre disponible en tu cuenta para repetir la demostración.

### `create_issue`

Abre un issue y devuelve número, título, estado y URL.

| Parámetro | Tipo | Regla |
| --- | --- | --- |
| `owner` | `string` | Propietario obligatorio, con letras ASCII, números y guiones. |
| `repo` | `string` | Nombre del repositorio con las reglas indicadas anteriormente. |
| `title` | `string` | Título obligatorio con contenido. |
| `body` | `string` | Descripción obligatoria con contenido. |

> Usa create_issue de github-mcp-server para crear en BSGarcia01/mcp-demo-brayan-2026 un issue titulado “Revisar permisos” con la descripción “Comprobar el acceso antes de la demo”. Ejecuta la creación una sola vez.

### `list_issues`

Lista los issues abiertos de un repositorio y devuelve número, título, descripción y URL. Excluye pull requests de la respuesta de GitHub y reúne todas las páginas.

| Parámetro | Tipo | Regla |
| --- | --- | --- |
| `owner` | `string` | Propietario del repositorio. |
| `repo` | `string` | Nombre del repositorio. |

> Usa list_issues de github-mcp-server para mostrar los issues abiertos de BSGarcia01/mcp-demo-brayan-2026.

### `create_commit`

Crea o actualiza un archivo de texto en la rama predeterminada del repositorio. Consulta el archivo y, cuando existe, envía su SHA actual al actualizarlo. Codifica el contenido en Base64 para la API. Devuelve ruta, rama, SHA y URL del commit.

| Parámetro | Tipo | Regla |
| --- | --- | --- |
| `owner` | `string` | Propietario del repositorio. |
| `repo` | `string` | Nombre del repositorio. |
| `path` | `string` | Ruta relativa, por ejemplo `docs/notas.md`. Rechaza segmentos vacíos, `.` y `..`, barras invertidas y caracteres nulos. |
| `content` | `string` | Contenido completo del archivo. Puede ser vacío. |
| `message` | `string` | Mensaje obligatorio del commit con contenido. |

> Usa create_commit de github-mcp-server para agregar notas.md en BSGarcia01/mcp-demo-brayan-2026 con el contenido completo “Primera versión de la práctica” y el mensaje “docs: agregar notas”. Ejecuta la operación una sola vez.

Para probar una actualización, usa la misma ruta con un contenido y un mensaje diferentes. La operación reemplaza el contenido completo. La anotación `destructiveHint` comunica esta posibilidad al cliente MCP.

## Validación, errores y reintentos

El SDK valida los argumentos de las herramientas mediante sus schemas de Zod. Los handlers usan `responderError` para convertir los errores de las operaciones en respuestas MCP con `isError: true`.

| Categoría | Tratamiento implementado |
| --- | --- |
| `ValidationError` | Conversión de errores de Zod cuando pasan por `transformarError`. El SDK también valida los argumentos antes del handler. |
| `AuthenticationError` | Token ausente o respuesta HTTP 401. |
| `GitHubAPIError` | Mensajes para HTTP 403, 404, 409, 422 y 429, y para fallos sin clasificación específica. |
| `NetworkError` | Reconocimiento de `TypeError` cuyo mensaje coincide con indicadores de conexión, como `fetch failed`. |

Ejemplo de prueba de error en `list_issues`: usa un repositorio inexistente, como `BSGarcia01/repo-inexistente-prueba-mcp-938472`. La respuesta debe indicar que el repositorio no fue encontrado y sugerir revisar el nombre y el acceso del token.

El complemento oficial `@octokit/plugin-throttling` gestiona las esperas por límites de GitHub. Nuestra función `decidirReintento` permite como máximo un reintento automático cuando la espera indicada es de hasta 10 segundos. Ante esperas mayores, devuelve un mensaje para intentar más tarde. Si el límite persiste tras el reintento, detiene la operación.

Los logs propios usan `console.error` para mantener `stdout` reservado al protocolo. Los errores registran categoría y repositorio. Los reintentos registran el tiempo de espera y el número de intento.

## Pruebas y comprobación de tipos

```bash
npm run test
npm run typecheck
npm run build
```

| Archivo | Casos | Comportamiento comprobado |
| --- | --- | --- |
| `test/schemas.test.ts` | 5 | Datos válidos, nombres cortos o con caracteres inválidos, y descripción vacía. |
| `test/errores.test.ts` | 3 | Credenciales inválidas, repositorio inexistente y fallo de conexión. |
| `test/operations.test.ts` | 3 | Transformación de repositorios, creación pública y propagación de HTTP 401. |
| `test/commits.test.ts` | 3 | Creación de archivo, actualización con SHA y rechazo de una carpeta. |
| `test/reintentos.test.ts` | 3 | Primer reintento permitido, espera larga y límite de reintentos. |
| `test/client.test.ts` | 2 | Token ausente clasificado como AuthenticationError y construcción del cliente con throttling y callbacks. |

Las operaciones usan `vi.mock` para sustituir el cliente de Octokit. Cada prueba controla las respuestas con `mockResolvedValue` o `mockRejectedValue`. Las pruebas de decisiones de reintento comprueban nuestra política; la espera efectiva del complemento se delega a Octokit.

`npm run typecheck` comprueba `src` y las pruebas con `test/tsconfig.json`. `npm run build` compila el código de producción.

## Resolución de problemas

| Síntoma | Comprobación o solución |
| --- | --- |
| `node: .env: not found` | Crea `.env` junto a `package.json`, guárdalo y verifica la ruta del comando. |
| `ERR_MODULE_NOT_FOUND` | Comprueba nombres y rutas, guarda los archivos y vuelve a ejecutar `npm run build`. La carpeta usada es `schemas`. |
| Aparece un mensaje antiguo después de editar | Compila y reinicia el proceso de Inspector o el servidor de Antigravity. |
| HTTP 401 | Comprueba si el token venció, fue revocado o se copió incorrectamente. |
| HTTP 403 | Revisa permisos y posibles límites de solicitudes. |
| HTTP 404 | Revisa propietario, repositorio y acceso del token. |
| HTTP 409 al modificar un archivo | Revisa la versión actual y posibles cambios concurrentes antes de intentar de nuevo. |
| HTTP 422 al crear un repositorio | Comprueba si el nombre ya existe y si los datos cumplen las reglas. |
| Antigravity descubre cero herramientas | Verifica el ejecutable de Node, las rutas absolutas, la compilación y la recarga MCP. Abre una conversación nueva. |
| `Buffer` aparece en rojo en los tests | Comprueba la instalación de `@types/node`, la configuración `test/tsconfig.json` y la importación desde `node:buffer`. Ejecuta `npm run typecheck`. |

## Demostración y defensa

Flujo comprobado desde Antigravity:

1. Invocar `list_repositories` y mostrar los repositorios de la cuenta.
2. Invocar `create_issue` y comprobar su número y enlace en GitHub.
3. Invocar `list_issues` y encontrar el issue anterior.
4. Crear un repositorio público mediante `create_repository`.
5. Crear un archivo mediante `create_commit` y abrir el enlace del commit.
6. Ejecutar las pruebas y explicar un caso de validación, un mock y una decisión de reintento.

Como evidencia de la comprobación se crearon el issue [Prueba desde Antigravity #2](https://github.com/BSGarcia01/mcp-demo-brayan-2026/issues/2) y el [commit de demostracion.md](https://github.com/BSGarcia01/mcp-defensa-brayan-2026/commit/91a61e72830b6e3d366ab3ca039eb5ad65f8cb84).

Las decisiones que se pueden defender incluyen la separación entre cliente, operaciones y herramientas; la validación con Zod; los mensajes controlados de error; el uso de mocks; y la separación entre `stdout` para MCP y `stderr` para diagnósticos.

## Alcance y limitaciones actuales

- `create_repository` crea repositorios públicos. La configuración del token de esta demostración corresponde a ese alcance.
- Los nombres se restringen según la consigna académica. Esa validación es más estrecha que el conjunto de nombres que GitHub puede admitir.
- `create_commit` trabaja con texto y con la rama predeterminada. Al actualizar requiere el SHA leído y puede recibir un conflicto si hubo cambios concurrentes.
- La validación local comprueba estructura y reglas definidas. GitHub determina además disponibilidad de nombres, permisos, ramas protegidas y otras restricciones del repositorio.
- El reconocimiento de fallos de red actual cubre un patrón de `TypeError`. Otros errores de transporte pueden recibir el mensaje general.
- Los 19 tests cubren casos seleccionados. Quedan posibles ampliaciones como probar todas las formas de errores de transporte y la integración del complemento de límites con respuestas HTTP simuladas.
- El servidor depende del equipo local, la conectividad y la vigencia del token.

## Uso de IA durante el desarrollo

Se utilizó ChatGPT para explicar conceptos, preparar bloques de código y revisar errores de integración. Los cambios se ejecutaron y comprobaron localmente mediante compilación, MCP Inspector, pruebas automatizadas y solicitudes desde Antigravity. El trabajo se guardó mediante commits por avance.

## Licencia

Los metadatos de `package.json` declaran ISC. Este README conserva esa declaración. Las dependencias mantienen sus respectivas licencias.

## Referencias

- [SDK oficial MCP para TypeScript](https://ts.sdk.modelcontextprotocol.io/v2/)
- [Documentación de Zod](https://zod.dev/)
- [Cliente REST de Octokit](https://github.com/octokit/rest.js)
- [Complemento de límites de Octokit](https://github.com/octokit/plugin-throttling.js)
- [API REST de GitHub](https://docs.github.com/en/rest)
- [Tokens personales de GitHub](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens)
- [Documentación de Vitest](https://vitest.dev/)
- [Configuración MCP de Antigravity](https://antigravity.google/docs/mcp)
