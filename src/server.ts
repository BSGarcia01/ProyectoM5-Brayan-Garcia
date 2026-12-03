import { McpServer } from "@modelcontextprotocol/server";
import { serveStdio } from "@modelcontextprotocol/server/stdio";
import { registrarHerramientasRepositorios } from "./tools/repositorios.js";
import { registrarHerramientasIssues } from "./tools/issues.js";
import { registrarHerramientasCommits } from "./tools/commits.js";

function crearServidor() {
  const servidor = new McpServer({
    name: "github-mcp-server",
    version: "1.0.0",
  });
  registrarHerramientasRepositorios(servidor);
  registrarHerramientasIssues(servidor);
  registrarHerramientasCommits(servidor);
  return servidor;
}

serveStdio(crearServidor);
