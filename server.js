import express from "express";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number.parseInt(process.env.PORT ?? "", 10) || 3000;
const HOST = "0.0.0.0";

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg"
};

app.disable("x-powered-by");

app.use((_req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=()"
  );
  if (process.env.ENFORCE_FRAME_DENY === "true") {
    res.setHeader("X-Frame-Options", "DENY");
  }
  next();
});

const setAssetHeaders = (res, filePath) => {
  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext];
  if (contentType) {
    res.setHeader("Content-Type", contentType);
  }
};

const staticOptions = {
  dotfiles: "ignore",
  etag: true,
  maxAge: "1d",
  setHeaders: setAssetHeaders
};

app.use("/css", express.static(path.join(__dirname, "css"), staticOptions));
app.use("/js", express.static(path.join(__dirname, "js"), staticOptions));
app.use("/img", express.static(path.join(__dirname, "img"), staticOptions));

app.get("/favicon.svg", (_req, res) => {
  res.setHeader("Content-Type", MIME_TYPES[".svg"]);
  res.setHeader("Cache-Control", "public, max-age=86400");
  res.sendFile(path.join(__dirname, "favicon.svg"));
});

app.get(["/", "/index.html"], (_req, res) => {
  res.setHeader("Content-Type", MIME_TYPES[".html"]);
  res.setHeader("Cache-Control", "no-cache");
  res.sendFile(path.join(__dirname, "index.html"));
});

app.use((_req, res) => {
  res.status(404).type("text/plain; charset=utf-8").send("Recurso no encontrado");
});

const server = app.listen(PORT, HOST, () => {
  console.log(`Forno Rosso server listening on http://${HOST}:${PORT}`);
});

const shutdown = () => {
  server.close(() => {
    process.exit(0);
  });
};

process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
