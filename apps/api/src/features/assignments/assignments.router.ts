import { Router, type Request, type Response, type NextFunction } from "express";
import { z } from "zod";
import { requireAuth, requireAdmin } from "../auth/auth.middleware";
import * as assignmentsService from "./assignments.service";

export const assignmentsRouter = Router();

const createSchema = z.object({
  shiftInstanceId: z.string().min(1),
  userId: z.string().min(1),
  isBackup: z.boolean().optional(),
  isTraining: z.boolean().optional(),
  overrideWarning: z.string().nullable().optional(), // reason for override
  hours: z.number().positive(),
});

const updateSchema = z.object({
  isBackup: z.boolean().optional(),
  isTraining: z.boolean().optional(),
  overrideWarning: z.string().nullable().optional(),
  hours: z.number().positive().optional(),
});

// GET /assignments?scheduleId=&userId=&date=
assignmentsRouter.get(
  "/",
  requireAuth,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const scheduleId = req.query.scheduleId as string | undefined;
      const userId = req.query.userId as string | undefined;
      const dateStr = req.query.date as string | undefined;
      const date = dateStr ? new Date(dateStr) : undefined;
      const assignments = await assignmentsService.listAssignments({ scheduleId, userId, date });
      res.json(assignments);
    } catch (err) {
      next(err);
    }
  },
);

// POST /assignments
assignmentsRouter.post(
  "/",
  requireAdmin,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = createSchema.parse(req.body);
      const result = await assignmentsService.createAssignment(data);
      res.status(201).json(result);
    } catch (err) {
      next(err);
    }
  },
);

// PATCH /assignments/:id
assignmentsRouter.patch(
  "/:id",
  requireAdmin,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = req.params["id"] as string;
      const data = updateSchema.parse(req.body);
      const assignment = await assignmentsService.updateAssignment(id, data);
      res.json(assignment);
    } catch (err) {
      next(err);
    }
  },
);

// DELETE /assignments/:id
assignmentsRouter.delete(
  "/:id",
  requireAdmin,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = req.params["id"] as string;
      await assignmentsService.deleteAssignment(id);
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  },
);
