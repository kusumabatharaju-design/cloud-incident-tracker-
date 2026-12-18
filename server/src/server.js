import "dotenv/config";
import app from "./app.js";
import { connectToDatabase } from "./config/db.js";

const port = Number(process.env.PORT) || 5000;

try {
  await connectToDatabase();
  app.listen(port, () => {
    console.log(`Cloud Incident Tracker API listening on port ${port}`);
  });
} catch (error) {
  console.error("Failed to start API:", error);
  process.exitCode = 1;
}
