import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import session from "express-session";
import { config } from "./config.js";
import { createAuthRouter } from "./auth.js";

export function createApp(db) {
  const app = express();

  app.use(
    cors({
      origin: config.clientOrigin,
      credentials: true
    })
  );
  app.use(express.json());
  app.use(cookieParser());
  app.use(
    session({
      name: "connect.sid",
      secret: config.sessionSecret,
      resave: false,
      saveUninitialized: false,
      cookie: {
        httpOnly: true,
        sameSite: "lax",
        secure: config.isProduction,
        maxAge: 1000 * 60 * 60 * 24 * 7
      }
    })
  );

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true });
  });

  app.use("/api/auth", createAuthRouter(db));

  app.use((err, _req, res, _next) => {
    console.error(err);
    res.status(500).json({ message: "Something went wrong." });
  });

  return app;
}
