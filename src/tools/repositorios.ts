import { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";
import {crearRepositorio, listarRepositorios,} from "../github/operations.js";
import { crearRepositorioSchema } from "../schemas/repositorio.js";
import { responderError } from "../errors/respuesta.js";

export function registrarHerramientasRepositorios(servidor: McpServer) {
  servidor.registerTool(
    "list_repositories",
    {
      description:
        "Lista los repositorios accesibles que pertenecen al usuario autenticado en GitHub.",
      inputSchema: z.object({}),
      annotations: {
        readOnlyHint: true,
      },
    },
    async () => {
      try {
        const repositorios = await listarRepositorios();

        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(repositorios, null, 2),
            },
          ],
        };
        } catch (error) {
        return responderError(error);
        }
    }
  );

  servidor.registerTool(
    "create_repository",
    {
      description:
        "Crea un repositorio público en la cuenta del usuario autenticado. Requiere nombre y descripción. Devuelve el enlace del repositorio creado.",
      inputSchema: crearRepositorioSchema,
      annotations: {
        readOnlyHint: false,
        idempotentHint: false,
      },
    },
    async (datos) => {
      try {
        const repositorio = await crearRepositorio(datos);

        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(repositorio, null, 2),
            },
          ],
        };
        } catch (error) {
        return responderError(error);
        }
    }
  );
}