import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

const simulacion = vi.hoisted(() => {
  const registrarOpciones = vi.fn();

  class ClienteConLimites {
    constructor(opciones: unknown) {
      registrarOpciones(opciones);
    }
  }

  class OctokitBase {
    static plugin = vi.fn(() => ClienteConLimites);
  }

  return {
    registrarOpciones,
    ClienteConLimites,
    OctokitBase,
  };
});

vi.mock("@octokit/rest", () => ({
  Octokit: simulacion.OctokitBase,
}));

import {
  crearClienteGitHub,
  decidirReintento,
} from "../src/github/client.js";
import { AuthenticationError } from "../src/errors/errores.js";

beforeEach(() => {
  simulacion.registrarOpciones.mockClear();
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("Configuración del cliente de GitHub", () => {
  it("clasifica un token ausente como AuthenticationError", () => {
    vi.stubEnv("GITHUB_TOKEN", "");

    expect(() => crearClienteGitHub())
      .toThrow(AuthenticationError);

    expect(() => crearClienteGitHub())
      .toThrow("Falta configurar GITHUB_TOKEN.");

    expect(simulacion.registrarOpciones).not.toHaveBeenCalled();
  });

  it("instancia el cliente con límites y configura sus callbacks", () => {
    vi.stubEnv("GITHUB_TOKEN", "token-simulado-para-pruebas");

    const cliente = crearClienteGitHub();

    expect(cliente).toBeInstanceOf(simulacion.ClienteConLimites);

    expect(simulacion.registrarOpciones).toHaveBeenCalledWith({
      auth: "token-simulado-para-pruebas",
      throttle: {
        onRateLimit: decidirReintento,
        onSecondaryRateLimit: decidirReintento,
      },
    });
  });
});
