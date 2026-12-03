import { McpServer } from "@modelcontextprotocol/server";
import { crearCommit } from "../github/operations.js";
import { crearCommitSchema } from "../schemas/commits.js";

export function registrarHerramientasCommits(servidor: McpServer) {
  servidor.registerTool(
    "create_commit",
    {
      description:
        "Crea o actualiza un archivo de texto en la rama predeterminada de un repositorio de GitHub. Requiere propietario, repositorio, ruta, contenido completo y mensaje del commit. Al actualizar, reemplaza el contenido anterior.",
      inputSchema: crearCommitSchema,
      annotations: {
        readOnlyHint: false,
        destructiveHint: true,
        idempotentHint: false,
      },
    },
    async (datos) => {
      try {
        const commit = await crearCommit(datos);

        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(commit, null, 2),
            },
          ],
        };
      } catch {
        return {
          isError: true,
          content: [
            {
              type: "text",
              text: "No se pudo guardar el archivo. Revisa el repositorio, la ruta, los permisos y si hubo cambios simultáneos.",
            },
          ],
        };
      }
    }
  );
}