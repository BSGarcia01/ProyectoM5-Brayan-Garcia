import { describe, expect, it } from "vitest";
import {
  AuthenticationError,
  GitHubAPIError,
  NetworkError,
  transformarError,
} from "../src/errors/errores.js";

describe("Transformación de errores", () => {
  it("clasifica las credenciales inválidas como AuthenticationError", () => {
    const resultado = transformarError({ status: 401 });

    expect(resultado).toBeInstanceOf(AuthenticationError);
    expect(resultado.message).toContain("inválido o venció");
  });

  it("explica qué repositorio no fue encontrado", () => {
    const resultado = transformarError(
      { status: 404 },
      "BSGarcia01/inexistente"
    );

    expect(resultado).toBeInstanceOf(GitHubAPIError);
    expect(resultado.message).toContain(
      "El repositorio BSGarcia01/inexistente no fue encontrado."
    );
  });

  it("clasifica un fallo de conexión como NetworkError", () => {
    const resultado = transformarError(
      new TypeError("fetch failed")
    );

    expect(resultado).toBeInstanceOf(NetworkError);
    expect(resultado.message).toContain("Revisa tu conexión");
  });
});
