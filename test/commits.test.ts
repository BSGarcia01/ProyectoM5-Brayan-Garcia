import { beforeEach, describe, expect, it, vi } from "vitest";
import { crearCommit } from "../src/github/operations.js";
import { Buffer } from "node:buffer";

const clienteSimulado = vi.hoisted(() => ({
  repos: {
    get: vi.fn(),
    getContent: vi.fn(),
    createOrUpdateFileContents: vi.fn(),
  },
}));

vi.mock("../src/github/client.js", () => ({
  crearClienteGitHub: () => clienteSimulado,
}));

const datos = {
  owner: "BSGarcia01",
  repo: "demo",
  path: "notas.md",
  content: "Contenido de práctica",
  message: "docs: guardar notas",
};

beforeEach(() => {
  vi.resetAllMocks();

  clienteSimulado.repos.get.mockResolvedValue({
    data: {
      default_branch: "main",
    },
  });

  clienteSimulado.repos.createOrUpdateFileContents.mockResolvedValue({
    data: {
      commit: {
        sha: "commit-nuevo",
        html_url: "https://github.com/BSGarcia01/demo/commit/commit-nuevo",
      },
    },
  });
});

describe("Creación y actualización de archivos", () => {
  it("crea un archivo cuando GitHub indica que no existe", async () => {
    clienteSimulado.repos.getContent.mockRejectedValue({
      status: 404,
    });

    const resultado = await crearCommit(datos);

    expect(
      clienteSimulado.repos.createOrUpdateFileContents
    ).toHaveBeenCalledWith({
      owner: datos.owner,
      repo: datos.repo,
      path: datos.path,
      branch: "main",
      message: datos.message,
      content: Buffer.from(datos.content, "utf8").toString("base64"),
      sha: undefined,
    });

    expect(resultado.sha).toBe("commit-nuevo");
  });

  it("incluye el sha anterior al actualizar un archivo existente", async () => {
    clienteSimulado.repos.getContent.mockResolvedValue({
      data: {
        type: "file",
        sha: "version-anterior",
      },
    });

    await crearCommit(datos);

    expect(clienteSimulado.repos.getContent).toHaveBeenCalledWith({
      owner: datos.owner,
      repo: datos.repo,
      path: datos.path,
      ref: "main",
    });

    expect(
      clienteSimulado.repos.createOrUpdateFileContents
    ).toHaveBeenCalledWith(
      expect.objectContaining({
        sha: "version-anterior",
        branch: "main",
      })
    );
  });

  it("rechaza una ruta que corresponde a una carpeta", async () => {
    clienteSimulado.repos.getContent.mockResolvedValue({
      data: [],
    });

    await expect(crearCommit(datos))
      .rejects.toThrow("La ruta debe corresponder a un archivo.");

    expect(
      clienteSimulado.repos.createOrUpdateFileContents
    ).not.toHaveBeenCalled();
  });
});