import "dotenv/config";
import express from "express";
import cors from "cors";
import { metricsRouter } from "./features/metrics/metrics.router";
import { entriesRouter } from "./features/entries/entries.router";
import { trendsRouter } from "./features/trends/trends.router";
import { errorHandler } from "./lib/errorHandler";

const app = express();

// Unrestricted CORS: single-user local prototype. Production would restrict origins.
app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});
app.use("/metrics", metricsRouter);
app.use("/entries", entriesRouter);
app.use("/trends", trendsRouter);

app.use(errorHandler);

const port = process.env.PORT || 4000;
app.listen(port, () => {
  console.info(`API running on port ${port}`);
});
