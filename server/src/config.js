import dotenv from "dotenv";
import { fileURLToPath } from "node:url";

dotenv.config();

const defaultDatabasePath = fileURLToPath(
  new URL("../database.sqlite", import.meta.url)
);

export const config = {
  port: Number(process.env.PORT ?? 4000),
  clientOrigin: process.env.CLIENT_ORIGIN ?? "http://localhost:5173",
  sessionSecret:
    process.env.SESSION_SECRET ?? "local-development-session-secret-change-me",
  databasePath: process.env.DATABASE_PATH ?? defaultDatabasePath,
  isProduction: process.env.NODE_ENV === "production"
};
