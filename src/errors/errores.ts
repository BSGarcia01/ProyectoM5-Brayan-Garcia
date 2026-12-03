import { ZodError } from "zod";

export class ValidationError extends Error {
  name = "ValidationError";
}

export class AuthenticationError extends Error {
  name = "AuthenticationError";
}

export class GitHubAPIError extends Error {
  name = "GitHubAPIError";
}

export class NetworkError extends Error {
  name = "NetworkError";
}

export function transformarError(
  error: unknown,
  repositorio?: string
): Error {
  if (
    error instanceof ValidationError ||
    error instanceof AuthenticationError ||
    error instanceof GitHubAPIError ||
    error instanceof NetworkError
  ) {
    return error;
  }

  if (error instanceof ZodError) {
    const mensajes = error.issues.map((problema) => problema.message);
    return new ValidationError(mensajes.join(" "));
  }

  const estado =
    error !== null && typeof error === "object" && "status" in error
      ? error.status
      : undefined;

  if (estado === 401) {
    return new AuthenticationError(
      "El token de GitHub es inválido o venció. Revisa GITHUB_TOKEN."
    );
  }

  if (estado === 429) {
    return new GitHubAPIError(
      "GitHub limitó temporalmente las solicitudes. Espera antes de intentar nuevamente."
    );
  }

  if (estado === 403) {
    return new GitHubAPIError(
      "GitHub rechazó la operación. Revisa los permisos del token y los límites de solicitudes."
    );
  }

  if (estado === 404) {
    const recurso = repositorio ?? "indicado";

    return new GitHubAPIError(
      `El repositorio ${recurso} no fue encontrado. Verifica el nombre e intenta de nuevo. Si existe, comprueba que el token tenga acceso.`
    );
  }

  if (estado === 409) {
    return new GitHubAPIError(
      "GitHub detectó un conflicto. Comprueba el estado actual del repositorio o archivo antes de repetir la operación."
    );
  }

  if (estado === 422) {
    return new GitHubAPIError(
      "GitHub rechazó los datos. Comprueba si el nombre ya existe y si los valores cumplen las reglas de la operación."
    );
  }

  if (
    error instanceof TypeError &&
    /fetch|network|connect|socket/i.test(error.message)
  ) {
    return new NetworkError(
      "No se pudo establecer la conexión con GitHub. Revisa tu conexión e intenta nuevamente."
    );
  }

  return new GitHubAPIError(
    "No se pudo completar la operación. Revisa la configuración y el estado de GitHub."
  );
}