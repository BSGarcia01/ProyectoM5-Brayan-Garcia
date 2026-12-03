import { z } from "zod";
import { nombreRepositorioSchema } from "./repositorio.js";

export const listarIssuesSchema = z.object({
  owner: z
    .string()
    .trim()
    .min(1, "Debes indicar el propietario del repositorio.")
    .regex(
      /^[a-zA-Z0-9-]+$/,
      "El propietario solo puede contener letras, números y guiones."
    )
    .describe("Usuario u organización de GitHub que posee el repositorio."),

  repo: nombreRepositorioSchema,
});

export const crearIssueSchema = listarIssuesSchema.extend({
  title: z
    .string()
    .trim()
    .min(1, "El título del issue no puede estar vacío.")
    .describe("Título breve del problema o tarea."),

  body: z
    .string()
    .trim()
    .min(1, "La descripción del issue no puede estar vacía.")
    .describe("Explicación del problema o tarea que se registrará."),
});