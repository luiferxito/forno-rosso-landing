import express from "express";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = "0.0.0.0";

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

const staticOptions = {
  maxAge: "1d",
  etag: true
};

app.use("/css", express.static(path.join(__dirname, "css"), staticOptions));
app.use("/js", express.static(path.join(__dirname, "js"), staticOptions));

app.get("/favicon.svg", (_req, res) => {
  res.setHeader("Cache-Control", "public, max-age=86400");
  res.sendFile(path.join(__dirname, "favicon.svg"));
});

app.get(["/", "/index.html"], (_req, res) => {
  res.setHeader("Cache-Control", "no-cache");
  res.sendFile(path.join(__dirname, "index.html"));
});

app.use((_req, res) => {
  res.status(404).type("text/plain").send("Recurso no encontrado");
});

app.listen(PORT, HOST, () => {
  console.log(`Forno Rosso server listening on http://${HOST}:${PORT}`);
});
