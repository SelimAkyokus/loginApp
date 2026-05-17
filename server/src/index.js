import { createApp } from "./app.js";
import { config } from "./config.js";
import { createDatabase } from "./database.js";

const db = createDatabase(config.databasePath);
const app = createApp(db);

app.listen(config.port, () => {
  console.log(`API running at http://localhost:${config.port}`);
});
