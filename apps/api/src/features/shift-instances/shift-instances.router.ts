import { Router, type Request, type Response, type NextFunction } from "express";
import { z } from "zod";
import { requireAdmin } from "../auth/auth.middleware";
import * as shiftInstancesService from "./shift-instances.service";

export const shiftInstancesRouter = Router();

const createSchema = z.object({
  scheduleId: z.string().min(1),
  shiftTemplateId: z.string().min(1),
  date: z.string().datetime(),
  isOpen: z.boolean().optional(),
  notes: z.string().nullable().optional(),
});

const updateSchema = z.object({
  date: z.string().datetime().optional(),
  isOpen: z.boolean().optional(),
  notes: z.string().nullable().optional(),
});

// POST /shift-instances
shiftInstancesRouter.post(
  "/",
  requireAdmin,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = createSchema.parse(req.body);
      const instance = await shiftInstancesService.createShiftInstance({
        ...data,
        date: new Date(data.date),
      });
      res.status(201).json(instance);
    } catch (err) {
      next(err);
    }
  },
);

// PATCH /shift-instances/:id
shiftInstancesRouter.patch(
  "/:id",
  requireAdmin,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = req.params["id"] as string;
      const data = updateSchema.parse(req.body);
      const instance = await shiftInstancesService.updateShiftInstance(id, {
        ...data,
        date: data.date ? new Date(data.date) : undefined,
      });
      res.json(instance);
    } catch (err) {
      next(err);
    }
  },
);

// DELETE /shift-instances/:id
shiftInstancesRouter.delete(
  "/:id",
  requireAdmin,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = req.params["id"] as string;
      await shiftInstancesService.deleteShiftInstance(id);
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  },
);
