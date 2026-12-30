import { getSetting, setSetting } from "./models/Settings.js";
import { requireAdmin } from "./middleware/auth.js";
import { registerDesignAssetStorageRoutes } from "./mysql/designAssets.js";
import { getAllSettings } from "./models/Settings.js";
import { sendStorefront } from "./storefront.js";
import { listPublicServices } from "./models/Service.js";
import cors from "cors";
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { getHealthPayload } from "./health.js";
import { flushActiveStore, getDataDir, initDatabase, LEGACY_DATA_DIR, UPLOADS_DIR } from "./db/connection.js";
import { seedDatabase } from "./db/seed.js";
import { adminRouter } from "./routes/admin.js";
import { complaintRouter } from "./routes/complaints.js";
import { servicesRouter } from "./routes/services.js";
import { settingsRouter } from "./routes/settings.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 3001;
const HOST = process.env.HOST || "0.0.0.0";

initDatabase();
export const bootReady = seedDatabase().then((result) => {
  console.log(`Admin data directory: ${getDataDir()}`);
  return result;
});

const app = express();
app.set("trust proxy", 1);
app.use(cors({ origin: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/api/health", (_req, res) => {
  res.json(getHealthPayload());
});

app.use("/api/uploads", express.static(UPLOADS_DIR));
app.use("/api/uploads", express.static(path.join(LEGACY_DATA_DIR, "uploads")));
app.use("/api/services", servicesRouter);
app.use("/api/settings", settingsRouter);
app.use("/api/admin", adminRouter);
registerDesignAssetStorageRoutes(app,{read:key=>getSetting(key),write:(key,value)=>{if(!getSetting(key)){setSetting(key,value);flushActiveStore();}}},requireAdmin);
app.use("/api/complaints", complaintRouter);

const clientDist = path.join(__dirname, "..", "..", "client", "dist");
const sendPage = (req, res, next) => {
  sendStorefront(req, res, clientDist, listPublicServices, getAllSettings).catch(next);
};
app.get(["/", "/index.html"], sendPage);
app.use(express.static(clientDist, { index: false }));
app.get("*", (req, res, next) => {
  if (req.path.startsWith("/api")) return next();
  sendPage(req, res, next);
});

export async function startServer() {
  if (process.env.NODE_ENV === "test") return;
  await bootReady;
  if (app.listening || startServer.started) return;
  startServer.started = true;

  const passengerGlobal = typeof globalThis.PhusionPassenger !== "undefined";
  const passengerEnv = Boolean(
    process.env.PASSENGER_APP_ENV || process.env.PASSENGER_SPAWN_WORK_DIR,
  );

  if (passengerGlobal) {
    globalThis.PhusionPassenger.configure({ autoInstall: false });
    app.listen("passenger");
    console.log("Social Store API listening via Phusion Passenger");
    return;
  }

  app.listen(PORT, HOST, () => {
    console.log(
      `Social Store API listening on http://${HOST}:${PORT}${passengerEnv ? " (Passenger env)" : ""}`,
    );
  });
}

const isDirectRun =
  Boolean(process.argv[1]) &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectRun) {
  startServer();
}

export { app };
export default app;
