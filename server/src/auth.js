import bcrypt from "bcrypt";
import { Router } from "express";
import { z } from "zod";
import { toPublicUser } from "./database.js";

const credentialsSchema = z.object({
  email: z.string().trim().email("Enter a valid email address.").max(255),
  password: z.string().min(8, "Password must be at least 8 characters.")
});

function sendValidationError(res, error) {
  const firstIssue = error.issues?.[0];
  return res.status(400).json({
    message: firstIssue?.message ?? "Check the form and try again."
  });
}

export function createAuthRouter(db) {
  const router = Router();

  const findUserByEmail = db.prepare("SELECT * FROM users WHERE email = ?");
  const findUserById = db.prepare("SELECT * FROM users WHERE id = ?");
  const createUser = db.prepare(
    "INSERT INTO users (email, password_hash) VALUES (?, ?)"
  );

  router.post("/register", async (req, res) => {
    const parsed = credentialsSchema.safeParse(req.body);
    if (!parsed.success) {
      return sendValidationError(res, parsed.error);
    }

    const email = parsed.data.email.toLowerCase();
    const existingUser = findUserByEmail.get(email);
    if (existingUser) {
      return res.status(409).json({ message: "An account with this email already exists." });
    }

    const passwordHash = await bcrypt.hash(parsed.data.password, 12);
    const result = createUser.run(email, passwordHash);
    const user = findUserById.get(result.lastInsertRowid);

    req.session.userId = user.id;
    return res.status(201).json({ user: toPublicUser(user) });
  });

  router.post("/login", async (req, res) => {
    const parsed = credentialsSchema.safeParse(req.body);
    if (!parsed.success) {
      return sendValidationError(res, parsed.error);
    }

    const email = parsed.data.email.toLowerCase();
    const user = findUserByEmail.get(email);
    const passwordMatches = user
      ? await bcrypt.compare(parsed.data.password, user.password_hash)
      : false;

    if (!user || !passwordMatches) {
      return res.status(401).json({ message: "Email or password is incorrect." });
    }

    req.session.userId = user.id;
    return res.json({ user: toPublicUser(user) });
  });

  router.post("/logout", (req, res) => {
    req.session.destroy((error) => {
      if (error) {
        return res.status(500).json({ message: "Unable to log out. Try again." });
      }

      res.clearCookie("connect.sid");
      return res.status(204).send();
    });
  });

  router.get("/me", (req, res) => {
    if (!req.session.userId) {
      return res.status(401).json({ message: "You are not logged in." });
    }

    const user = findUserById.get(req.session.userId);
    if (!user) {
      req.session.destroy(() => {});
      return res.status(401).json({ message: "You are not logged in." });
    }

    return res.json({ user: toPublicUser(user) });
  });

  return router;
}
