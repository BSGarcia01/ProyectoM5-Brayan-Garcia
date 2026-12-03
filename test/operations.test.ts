import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  crearIssue,
  crearRepositorio,
  listarRepositorios,
} from "../src/github/operations.js";

const clienteSimulado = vi.hoisted(() => ({
  paginate: vi.fn(),
  repos: {
    listForAuthenticatedUser: vi.fn(),
    createForAuthenticatedUser: vi.fn(),
  },
  issues: {
    create: vi.fn(),
  },
}));

vi.mock("../src/github/client.js", () => ({
  crearClienteGitHub: () => clienteSimulado,
}));

beforeEach(() => {
  vi.resetAllMocks();
});

describe("Operaciones de GitHub con cliente simulado", () => {
  it("devuelve nombre, descripción y enlace de los repositorios", async () => {
    clienteSimulado.paginate.mockResolvedValue([
      {
        full_name: "BSGarcia01/demo",
        description: "Prueba",
        html_url: "https://github.com/BSGarcia01/demo",
      },
    ]);

    const resultado = await listarRepositorios();

    expect(resultado).toEqual([
      {
        nombre: "BSGarcia01/demo",
        descripcion: "Prueba",
        url: "https://github.com/BSGarcia01/demo",
      },
    ]);

    expect(clienteSimulado.paginate).toHaveBeenCalledWith(
      clienteSimulado.repos.listForAuthenticatedUser,
      {
        affiliation: "owner",
        sort: "updated",
        per_page: 100,
      }
    );
  });

  it("solicita crear un repositorio público inicializado", async () => {
    clienteSimulado.repos.createForAuthenticatedUser.mockResolvedValue({
      data: {
        full_name: "BSGarcia01/demo",
        description: "Prueba",
        html_url: "https://github.com/BSGarcia01/demo",
      },
    });

    const resultado = await crearRepositorio({
      name: "demo",
      description: "Prueba",
    });

    expect(
      clienteSimulado.repos.createForAuthenticatedUser
    ).toHaveBeenCalledWith({
      name: "demo",
      description: "Prueba",
      private: false,
      auto_init: true,
    });

    expect(resultado.url).toBe(
      "https://github.com/BSGarcia01/demo"
    );
  });

  it("propaga un error de autenticación al crear un issue", async () => {
    clienteSimulado.issues.create.mockRejectedValue({
      status: 401,
    });

    await expect(
      crearIssue({
        owner: "BSGarcia01",
        repo: "demo",
        title: "Revisar permisos",
        body: "Comprobar el acceso.",
      })
    ).rejects.toMatchObject({
      status: 401,
    });
  });
});