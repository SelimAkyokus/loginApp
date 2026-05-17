# Login Application

A local full-stack login application with React, Express, SQLite, bcrypt password hashing, and HTTP-only cookie sessions.

## Run locally

```bash
npm install
npm run dev
```

The React app runs at `http://localhost:5173` and the API runs at `http://localhost:4000`.

## Available scripts

```bash
npm run dev
npm run build
npm test
```

## Environment

Create `server/.env` if you want to override defaults:

```bash
PORT=4000
CLIENT_ORIGIN=http://localhost:5173
SESSION_SECRET=replace-this-with-a-long-random-secret
```
