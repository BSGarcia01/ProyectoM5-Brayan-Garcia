import { McpServer } from "@modelcontextprotocol/server";
import { crearIssue, listarIssues } from "../github/operations.js";
import {
  crearIssueSchema,
  listarIssuesSchema,
} from "../schemas/issues.js";

export function registrarHerramientasIssues(servidor: McpServer) {
  servidor.registerTool(
    "create_issue",
    {
      description:
        "Crea un issue en un repositorio de GitHub para registrar un problema o una tarea. Requiere propietario, repositorio, título y descripción.",
      inputSchema: crearIssueSchema,
      annotations: {
        readOnlyHint: false,
        idempotentHint: false,
      },
    },
    async (datos) => {
      try {
        const issue = await crearIssue(datos);

        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(issue, null, 2),
            },
          ],
        };
      } catch {
        return {
          isError: true,
          content: [
            {
              type: "text",
              text: "No se pudo crear el issue. Revisa el repositorio, los permisos del token y la conexión.",
            },
          ],
        };
      }
    }
  );

  servidor.registerTool(
    "list_issues",
    {
      description:
        "Lista los issues abiertos de un repositorio de GitHub. Requiere el propietario y el nombre del repositorio.",
      inputSchema: listarIssuesSchema,
      annotations: {
        readOnlyHint: true,
      },
    },
    async (datos) => {
      try {
        const issues = await listarIssues(datos);

        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(issues, null, 2),
            },
          ],
        };
      } catch {
        return {
          isError: true,
          content: [
            {
              type: "text",
              text: "No se pudieron listar los issues. Revisa el repositorio, los permisos del token y la conexión.",
            },
          ],
        };
      }
    }
  );
}