import express from "express";
import { authRouter } from "../features/auth/auth.router";
import { usersRouter } from "../features/users/users.router";
import { schedulesRouter } from "../features/schedules/schedules.router";
import { assignmentsRouter } from "../features/assignments/assignments.router";
import { availabilityRouter } from "../features/availability/availability.router";
import { leaveRouter } from "../features/leave/leave.router";
import { errorHandler } from "./errorHandler";
import { prisma } from "./prisma";

export function createTestApp() {
  const app = express();
  app.use(express.json());
  app.use("/auth", authRouter);
  app.use("/users", usersRouter);
  app.use("/schedules", schedulesRouter);
  app.use("/assignments", assignmentsRouter);
  app.use("/availability", availabilityRouter);
  app.use("/leave", leaveRouter);
  app.use(errorHandler);
  return app;
}

export async function resetDb() {
  await prisma.assignment.deleteMany();
  await prisma.availabilityEntry.deleteMany();
  await prisma.leaveRequest.deleteMany();
  await prisma.shiftInstance.deleteMany();
  await prisma.schedule.deleteMany();
  await prisma.staffProfile.deleteMany();
  await prisma.user.deleteMany();
  await prisma.shiftTemplate.deleteMany();
  await prisma.location.deleteMany();
}

export async function disconnectDb() {
  await prisma.$disconnect();
}
