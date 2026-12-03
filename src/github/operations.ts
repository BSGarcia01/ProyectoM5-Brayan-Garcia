import { crearClienteGitHub } from "./client.js";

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