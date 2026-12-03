import { z } from "zod";
import { listarIssuesSchema } from "./issues.js";

export const crearCommitSchema = listarIssuesSchema.extend({
  path: z
    .string()
    .min(1, "Debes indicar la ruta del archivo.")
    .refine(
      (ruta) =>
        !ruta.includes("\\") &&
        !ruta.includes("\0") &&
        ruta.split("/").every(
          (parte) => parte !== "" && parte !== "." && parte !== ".."
        ),
      "Usa una ruta relativa como notas.md o docs/notas.md, sin segmentos vacíos, puntos ni barras invertidas."
    )
    .describe("Ruta relativa del archivo de texto dentro del repositorio."),

  content: z
    .string()
    .describe("Contenido completo que tendrá el archivo después del cambio."),

  message: z
    .string()
    .trim()
    .min(1, "El mensaje del commit no puede estar vacío.")
    .describe("Mensaje que explica el cambio realizado."),
});