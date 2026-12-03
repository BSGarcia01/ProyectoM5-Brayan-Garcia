import { crearClienteGitHub } from "./client.js";
import type { z } from "zod";
import { crearIssueSchema, listarIssuesSchema} from "../schemas/issues.js";
import { Buffer } from "node:buffer";
import { crearCommitSchema } from "../schemas/commits.js";


export async function listarRepositorios() {
  const cliente = crearClienteGitHub();

  const repositorios = await cliente.paginate(
    cliente.repos.listForAuthenticatedUser,
    {
      affiliation: "owner",
      sort: "updated",
      per_page: 100,
    }
  );

  return repositorios.map((repositorio) => ({
    nombre: repositorio.full_name,
    descripcion: repositorio.description,
    url: repositorio.html_url,
  }));
}

export async function crearRepositorio(datos: {
  name: string;
  description: string;
}) {
  const cliente = crearClienteGitHub();

  const respuesta = await cliente.repos.createForAuthenticatedUser({
    name: datos.name,
    description: datos.description,
    private: false,
    auto_init: true,
  });

  return {
    nombre: respuesta.data.full_name,
    descripcion: respuesta.data.description,
    url: respuesta.data.html_url,
  };
}

export async function crearIssue(
  datos: z.infer<typeof crearIssueSchema>
) {
  const cliente = crearClienteGitHub();

  const respuesta = await cliente.issues.create(datos);

  return {
    numero: respuesta.data.number,
    titulo: respuesta.data.title,
    estado: respuesta.data.state,
    url: respuesta.data.html_url,
  };
}

export async function listarIssues(
  datos: z.infer<typeof listarIssuesSchema>
) {
  const cliente = crearClienteGitHub();

  const issues = await cliente.paginate(
    cliente.issues.listForRepo,
    {
      owner: datos.owner,
      repo: datos.repo,
      state: "open",
      per_page: 100,
    }
  );

  return issues
    .filter((issue) => !issue.pull_request)
    .map((issue) => ({
      numero: issue.number,
      titulo: issue.title,
      descripcion: issue.body,
      url: issue.html_url,
    }));
}

export async function crearCommit(
  datos: z.infer<typeof crearCommitSchema>
) {
  const cliente = crearClienteGitHub();

  const repositorio = await cliente.repos.get({
    owner: datos.owner,
    repo: datos.repo,
  });

  const rama = repositorio.data.default_branch;
  let sha: string | undefined;

  try {
    const archivo = await cliente.repos.getContent({
      owner: datos.owner,
      repo: datos.repo,
      path: datos.path,
      ref: rama,
    });

    if (Array.isArray(archivo.data) || archivo.data.type !== "file") {
      throw new Error("La ruta debe corresponder a un archivo.");
    }

    sha = archivo.data.sha;
  } catch (error) {
    const archivoNoEncontrado =
      error !== null &&
      typeof error === "object" &&
      "status" in error &&
      error.status === 404;

    if (!archivoNoEncontrado) {
      throw error;
    }
  }

  const respuesta = await cliente.repos.createOrUpdateFileContents({
    owner: datos.owner,
    repo: datos.repo,
    path: datos.path,
    branch: rama,
    message: datos.message,
    content: Buffer.from(datos.content, "utf8").toString("base64"),
    sha,
  });

  return {
    archivo: datos.path,
    rama,
    sha: respuesta.data.commit.sha,
    url: respuesta.data.commit.html_url,
  };
}