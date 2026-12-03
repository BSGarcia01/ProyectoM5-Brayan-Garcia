import {afterEach,beforeEach,describe,expect,it,vi,} from "vitest";
import { decidirReintento } from "../src/github/client.js";
import { GitHubAPIError } from "../src/errors/errores.js";

beforeEach(() => {
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("Decisiones de reintento", () => {
  it("permite el primer reintento con una espera breve", () => {
    const resultado = decidirReintento(2, {}, {}, 0);

    expect(resultado).toBe(true);
    expect(console.error).toHaveBeenCalledOnce();
  });

  it("rechaza una espera mayor a diez segundos", () => {
    expect(() => decidirReintento(60, {}, {}, 0))
      .toThrow("Espera al menos 60 segundos");
  });

  it("detiene los reintentos después del primero", () => {
    expect(() => decidirReintento(2, {}, {}, 1))
      .toThrow(GitHubAPIError);
  });
});