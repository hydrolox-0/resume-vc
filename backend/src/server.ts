import "./config/env.js";
import app from "./app.js";
import { env } from "./config/env.js";
import { initDb } from "./database/initDb.js";

async function startServer() {
  await initDb();

  app.listen(env.port, () => {
    console.log(`Server running on port ${env.port}`);
  });
}

startServer();
