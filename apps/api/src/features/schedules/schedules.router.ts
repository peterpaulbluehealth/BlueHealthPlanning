import { Router, type Request, type Response, type NextFunction } from "express";
import { z } from "zod";
import { requireAuth, requireAdmin } from "../auth/auth.middleware";
import * as schedulesService from "./schedules.service";
import type { ScheduleStatus } from "../../generated/prisma/client";

export const schedulesRouter = Router();

const createSchema = z.object({
  locationId: z.string().min(1),
  name: z.string().min(1),
  startDate: z.string().datetime(),
  endDate: z.string().datetime(),
  notes: z.string().nullable().optional(),
});

const updateSchema = z.object({
  name: z.string().min(1).optional(),
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
  notes: z.string().nullable().optional(),
});

// GET /schedules?locationId=&status=
schedulesRouter.get(
  "/",
  requireAuth,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const locationId = req.query.locationId as string | undefined;
      const status = req.query.status as ScheduleStatus | undefined;
      const schedules = await schedulesService.listSchedules(
        req.user!.id,
        req.user!.role,
        { locationId, status },
      );
      res.json(schedules);
    } catch (err) {
      next(err);
    }
  },
);

// POST /schedules
schedulesRouter.post(
  "/",
  requireAdmin,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = createSchema.parse(req.body);
      const schedule = await schedulesService.createSchedule(req.user!.id, {
        ...data,
        startDate: new Date(data.startDate),
        endDate: new Date(data.endDate),
      });
      res.status(201).json(schedule);
    } catch (err) {
      next(err);
    }
  },
);

// GET /schedules/:id
schedulesRouter.get(
  "/:id",
  requireAuth,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = req.params["id"] as string;
      const schedule = await schedulesService.getSchedule(id, req.user!.id, req.user!.role);
      res.json(schedule);
    } catch (err) {
      next(err);
    }
  },
);

// PATCH /schedules/:id
schedulesRouter.patch(
  "/:id",
  requireAdmin,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = req.params["id"] as string;
      const data = updateSchema.parse(req.body);
      const schedule = await schedulesService.updateSchedule(id, {
        ...data,
        startDate: data.startDate ? new Date(data.startDate) : undefined,
        endDate: data.endDate ? new Date(data.endDate) : undefined,
      });
      res.json(schedule);
    } catch (err) {
      next(err);
    }
  },
);

// POST /schedules/:id/publish
schedulesRouter.post(
  "/:id/publish",
  requireAdmin,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = req.params["id"] as string;
      const schedule = await schedulesService.publishSchedule(id);
      res.json(schedule);
    } catch (err) {
      next(err);
    }
  },
);

// DELETE /schedules/:id
schedulesRouter.delete(
  "/:id",
  requireAdmin,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = req.params["id"] as string;
      await schedulesService.deleteSchedule(id);
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  },
);
