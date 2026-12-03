import { McpServer } from "@modelcontextprotocol/server";
import { crearCommit } from "../github/operations.js";
import { crearCommitSchema } from "../schemas/commits.js";
import { responderError } from "../errors/respuesta.js";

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
        } catch (error) {
        return responderError(error, `${datos.owner}/${datos.repo}`);
        }
    }
  );
}