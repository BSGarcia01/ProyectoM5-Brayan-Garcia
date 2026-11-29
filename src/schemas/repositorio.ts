import { z } from "zod";

export const nombreRepositorioSchema = z
  .string({ error: "El nombre del repositorio debe ser texto." })
  .min(3, "El nombre debe tener al menos 3 caracteres.")
  .max(100, "El nombre debe tener como máximo 100 caracteres.")
  .regex(
    /^[a-zA-Z0-9-]+$/,
    "El nombre solo puede contener letras, números y guiones."
  )
  .describe(
    "Nombre del repositorio, de 3 a 100 caracteres, con letras, números y guiones."
  );

export const crearRepositorioSchema = z.object({
  name: nombreRepositorioSchema,
  description: z
    .string({ error: "La descripción debe ser texto." })
    .trim()
    .min(1, "La descripción no puede estar vacía.")
    .describe("Descripción del propósito del repositorio que se creará."),
});