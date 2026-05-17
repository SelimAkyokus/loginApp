import Database from "better-sqlite3";
import request from "supertest";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createApp } from "./app.js";

function createMemoryDatabase() {
  const db = new Database(":memory:");
  db.exec(`
    CREATE TABLE users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
  `);
  return db;
}

describe("auth routes", () => {
  let db;
  let agent;

  beforeEach(() => {
    db = createMemoryDatabase();
    agent = request.agent(createApp(db));
  });

  afterEach(() => {
    db.close();
  });

  it("registers a user and returns the current session user", async () => {
    const registerResponse = await agent
      .post("/api/auth/register")
      .send({ email: "person@example.com", password: "password123" })
      .expect(201);

    expect(registerResponse.body.user.email).toBe("person@example.com");
    expect(registerResponse.body.user.password_hash).toBeUndefined();

    const meResponse = await agent.get("/api/auth/me").expect(200);
    expect(meResponse.body.user.email).toBe("person@example.com");
  });

  it("rejects duplicate registrations", async () => {
    await agent
      .post("/api/auth/register")
      .send({ email: "person@example.com", password: "password123" })
      .expect(201);

    const response = await agent
      .post("/api/auth/register")
      .send({ email: "person@example.com", password: "password123" })
      .expect(409);

    expect(response.body.message).toMatch(/already exists/i);
  });

  it("logs in and logs out", async () => {
    await agent
      .post("/api/auth/register")
      .send({ email: "person@example.com", password: "password123" })
      .expect(201);
    await agent.post("/api/auth/logout").expect(204);
    await agent.get("/api/auth/me").expect(401);

    await agent
      .post("/api/auth/login")
      .send({ email: "person@example.com", password: "password123" })
      .expect(200);
    await agent.get("/api/auth/me").expect(200);
  });

  it("rejects invalid credentials", async () => {
    await agent
      .post("/api/auth/register")
      .send({ email: "person@example.com", password: "password123" })
      .expect(201);
    await agent.post("/api/auth/logout").expect(204);

    const response = await agent
      .post("/api/auth/login")
      .send({ email: "person@example.com", password: "wrongpass" })
      .expect(401);

    expect(response.body.message).toMatch(/incorrect/i);
  });
});
