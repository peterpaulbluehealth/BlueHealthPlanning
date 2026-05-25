import { Router, type Request, type Response, type NextFunction } from "express";
import { z } from "zod";
import { requireAdmin } from "../auth/auth.middleware";
import * as autoSchedulerService from "./auto-scheduler.service";

export const autoSchedulerRouter = Router();

const buildSchema = z.object({
  scheduleId: z.string().min(1),
});

const applySchema = z.object({
  scheduleId: z.string().min(1),
  assignments: z.array(
    z.object({
      shiftInstanceId: z.string().min(1),
      userId: z.string().min(1),
      hours: z.number().positive(),
      role: z.string(),
      isBackup: z.boolean().optional().default(false),
    }),
  ),
});

// POST /auto-scheduler/build
autoSchedulerRouter.post(
  "/build",
  requireAdmin,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { scheduleId } = buildSchema.parse(req.body);
      const suggestions = await autoSchedulerService.buildSchedule(scheduleId);
      res.json({ suggestions });
    } catch (err) {
      next(err);
    }
  },
);

// POST /auto-scheduler/apply
autoSchedulerRouter.post(
  "/apply",
  requireAdmin,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { scheduleId, assignments } = applySchema.parse(req.body);
      await autoSchedulerService.applySchedule(scheduleId, assignments);
      res.json({ message: "Assignments applied successfully", count: assignments.length });
    } catch (err) {
      next(err);
    }
  },
);
