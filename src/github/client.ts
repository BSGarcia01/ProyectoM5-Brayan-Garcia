import { Octokit } from "@octokit/rest";

export function crearClienteGitHub() {
  const token = process.env.GITHUB_TOKEN?.trim();

  if (!token) {
    throw new Error("Falta configurar GITHUB_TOKEN.");
  }

  return new Octokit({
    auth: token,
  });
}