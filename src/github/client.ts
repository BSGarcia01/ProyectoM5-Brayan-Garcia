import { Octokit } from "@octokit/rest";
import { throttling } from "@octokit/plugin-throttling";
import { AuthenticationError, GitHubAPIError, } from "../errors/errores.js";

const OctokitConLimites = Octokit.plugin(throttling);

export function decidirReintento(
  segundosEspera: number,
  _opciones: unknown,
  _cliente: unknown,
  numeroReintentos: number
): boolean {
  if (numeroReintentos >= 1) {
    throw new GitHubAPIError(
      "GitHub mantiene el límite de solicitudes después del reintento. Espera antes de volver a ejecutar la herramienta."
    );
  }

  if (!Number.isFinite(segundosEspera) || segundosEspera < 0) {
    throw new GitHubAPIError(
      "GitHub limitó las solicitudes y no se pudo determinar una espera válida."
    );
  }

  if (segundosEspera > 10) {
    throw new GitHubAPIError(
      `GitHub limitó las solicitudes. Espera al menos ${Math.ceil(segundosEspera)} segundos antes de intentarlo nuevamente.`
    );
  }

  console.error(
    JSON.stringify({
      nivel: "warn",
      evento: "reintento_por_limite",
      segundosEspera,
      intento: numeroReintentos + 1,
    })
  );

  return true;
}

export function crearClienteGitHub() {
  const token = process.env.GITHUB_TOKEN?.trim();

  if (!token) {
    throw new AuthenticationError("Falta configurar GITHUB_TOKEN.");
  }

  return new OctokitConLimites({
    auth: token,
    throttle: {
      onRateLimit: decidirReintento,
      onSecondaryRateLimit: decidirReintento,
    },
  });
}