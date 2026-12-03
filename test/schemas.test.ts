import { describe, expect, it } from "vitest";
import { crearRepositorioSchema } from "../src/schemas/repositorio.js";

describe("Validación de repositorios", () => {
  it("acepta un nombre y una descripción válidos", () => {
    const resultado = crearRepositorioSchema.safeParse({
      name: "practica-segura",
      description: "Repositorio de práctica",
    });

    expect(resultado.success).toBe(true);
  });

  it.each(["ab", "mi proyecto", "proyecto!"])(
    "rechaza el nombre inválido %s",
    (nombre) => {
      const resultado = crearRepositorioSchema.safeParse({
        name: nombre,
        description: "Repositorio de práctica",
      });

      expect(resultado.success).toBe(false);
    }
  );

  it("rechaza una descripción que solo contiene espacios", () => {
    const resultado = crearRepositorioSchema.safeParse({
      name: "practica-segura",
      description: "   ",
    });

    expect(resultado.success).toBe(false);
  });
});