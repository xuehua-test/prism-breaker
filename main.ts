// PRISM BREAKER — entrypoint for make.fun "Make the best arcade game".
// Node 22+ (also runs on Node 24), zero dependencies.
// Serves the static game in game/ over HTTP, registers its port with the
// make.fun harness when MAKEFUN_ENV_URL is set, answers /healthz, and
// long-polls the harness "done" endpoint so the process stays alive
// exactly as long as the grading run needs it.
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { readFile } from "node:fs/promises";
import { join, extname, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(fileURLToPath(new URL(".", import.meta.url)), "game");
const MIME: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
};

async function serve(req: IncomingMessage, res: ServerResponse): Promise<void> {
  const url = new URL(req.url ?? "/", "http://localhost");
  if (url.pathname === "/healthz") {
    res.writeHead(200, { "content-type": "text/plain" });
    res.end("ok");
    return;
  }
  let rel = url.pathname === "/" ? "index.html" : url.pathname.slice(1);
  rel = normalize(rel).replace(/^(\.\.[/\\])+/, "");
  const file = join(ROOT, rel);
  if (!file.startsWith(ROOT)) {
    res.writeHead(403);
    res.end("forbidden");
    return;
  }
  try {
    const data = await readFile(file);
    res.writeHead(200, { "content-type": MIME[extname(file)] ?? "application/octet-stream" });
    res.end(data);
  } catch {
    res.writeHead(404);
    res.end("not found");
  }
}

const server = createServer((req, res) => {
  serve(req, res).catch(() => {
    if (!res.headersSent) res.writeHead(500);
    res.end("error");
  });
});

const envUrl = process.env.MAKEFUN_ENV_URL;
server.listen(0, "127.0.0.1", async () => {
  const addr = server.address();
  const port = typeof addr === "object" && addr ? addr.port : 0;
  console.log(`prism-breaker listening on 127.0.0.1:${port}`);
  if (!envUrl) return;
  try {
    const r = await fetch(`${envUrl}/register`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ port }),
    });
    console.log(`registered with harness: HTTP ${r.status}`);
  } catch (err) {
    console.error("register failed:", err);
  }
  // Long-poll the harness "done" signal; exit when it tells us to.
  try {
    const done = await fetch(`${envUrl}/done`);
    console.log(`harness done: HTTP ${done.status}`);
  } catch {
    // No done endpoint / harness gone: keep serving until killed.
  }
});
