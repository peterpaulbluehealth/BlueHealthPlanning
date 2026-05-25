import "dotenv/config";
import express from "express";
import cors from "cors";
import passport from "passport";

// Staff planning feature routers
import { authRouter } from "./features/auth/auth.router.js";
import { usersRouter } from "./features/users/users.router.js";
import { locationsRouter } from "./features/locations/locations.router.js";
import { shiftTemplatesRouter } from "./features/shift-templates/shift-templates.router.js";
import { schedulesRouter } from "./features/schedules/schedules.router.js";
import { shiftInstancesRouter } from "./features/shift-instances/shift-instances.router.js";
import { assignmentsRouter } from "./features/assignments/assignments.router.js";
import { availabilityRouter } from "./features/availability/availability.router.js";
import { leaveRouter } from "./features/leave/leave.router.js";
import { autoSchedulerRouter } from "./features/auto-scheduler/auto-scheduler.router.js";
import { settingsRouter } from "./features/settings/settings.router.js";

import { errorHandler } from "./lib/errorHandler.js";

const app = express();

const frontendUrl = process.env.FRONTEND_URL ?? "http://localhost:3000";

app.use(
  cors({
    origin: frontendUrl,
    credentials: true,
  }),
);
app.use(express.json());
app.use(passport.initialize());

// Health check
app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

// Staff planning routes
app.use("/auth", authRouter);
app.use("/users", usersRouter);
app.use("/locations", locationsRouter);
app.use("/shift-templates", shiftTemplatesRouter);
app.use("/schedules", schedulesRouter);
app.use("/shift-instances", shiftInstancesRouter);
app.use("/assignments", assignmentsRouter);
app.use("/availability", availabilityRouter);
app.use("/leave", leaveRouter);
app.use("/auto-scheduler", autoSchedulerRouter);
app.use("/settings", settingsRouter);

app.use(errorHandler);

const port = process.env.PORT ?? 4000;
app.listen(port, () => {
  console.info(`Blue Health API running on port ${port}`);
});
