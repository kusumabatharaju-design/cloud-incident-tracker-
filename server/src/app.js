import express from "express";
import incidentRoutes from "./routes/incidents.js";
import serviceRoutes from "./routes/services.js";
import {
  errorHandler,
  notFoundHandler,
} from "./middleware/errorHandler.js";

const app = express();

app.use(express.json({ limit: "100kb" }));
app.get("/api/health", (req, res) => res.json({ status: "ok" }));
app.use("/api/services", serviceRoutes);
app.use("/api/incidents", incidentRoutes);
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
