import { transformarError } from "./errores.js";

export function responderError(
  error: unknown,
  repositorio?: string
): {
  isError: true;
  content: { type: "text"; text: string }[];
} {
  const errorControlado = transformarError(error, repositorio);

  console.error(
    JSON.stringify({
      nivel: "error",
      tipo: errorControlado.name,
      repositorio,
    })
  );

  return {
    isError: true,
    content: [
      {
        type: "text",
        text: errorControlado.message,
      },
    ],
  };
}