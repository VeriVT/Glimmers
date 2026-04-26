import { createReadStream, existsSync, statSync } from "node:fs";
import { extname, join, normalize } from "node:path";
import http from "node:http";

const root = join(process.cwd(), "out");
const port = Number(process.env.PORT ?? 3000);

const mimeTypeMap = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".ico": "image/x-icon",
  ".txt": "text/plain; charset=utf-8",
  ".woff": "font/woff",
  ".woff2": "font/woff2"
};

const server = http.createServer((request, response) => {
  const rawPath = request.url?.split("?")[0] ?? "/";
  const normalizedPath = normalize(rawPath).replace(/^(\.\.[/\\])+/, "");
  let filePath = join(root, normalizedPath);

  if (rawPath.endsWith("/")) {
    filePath = join(root, rawPath, "index.html");
  } else if (existsSync(filePath) && statSync(filePath).isDirectory()) {
    filePath = join(filePath, "index.html");
  } else if (!extname(filePath)) {
    filePath = join(root, normalizedPath, "index.html");
  }

  if (!existsSync(filePath)) {
    response.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
    response.end("Not found");
    return;
  }

  const extension = extname(filePath).toLowerCase();
  response.writeHead(200, {
    "content-type": mimeTypeMap[extension] ?? "application/octet-stream",
    "cache-control": "no-cache"
  });

  createReadStream(filePath).pipe(response);
});

server.listen(port, () => {
  console.log(`Serving exported Twitch extension at http://localhost:${port}`);
});
