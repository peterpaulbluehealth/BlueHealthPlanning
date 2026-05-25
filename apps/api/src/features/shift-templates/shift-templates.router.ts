import { Router, type Request, type Response, type NextFunction } from "express";
import { z } from "zod";
import { requireAuth, requireAdmin } from "../auth/auth.middleware";
import * as shiftTemplatesService from "./shift-templates.service";

export const shiftTemplatesRouter = Router();

const shiftTypeEnum = z.enum(["MORNING", "MIDDAY", "EVENING"]);

const createSchema = z.object({
  locationId: z.string().min(1),
  shiftType: shiftTypeEnum,
  startTime: z.string().min(1),
  endTime: z.string().min(1),
  isActive: z.boolean().optional(),
  minDoctors: z.number().int().nonnegative().optional(),
  minNurses: z.number().int().nonnegative().optional(),
  minFrontDesk: z.number().int().nonnegative().optional(),
});

const updateSchema = z.object({
  shiftType: shiftTypeEnum.optional(),
  startTime: z.string().min(1).optional(),
  endTime: z.string().min(1).optional(),
  isActive: z.boolean().optional(),
  minDoctors: z.number().int().nonnegative().optional(),
  minNurses: z.number().int().nonnegative().optional(),
  minFrontDesk: z.number().int().nonnegative().optional(),
});

// GET /shift-templates?locationId=
shiftTemplatesRouter.get(
  "/",
  requireAuth,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const locationId = req.query.locationId as string | undefined;
      const templates = await shiftTemplatesService.listShiftTemplates(locationId);
      res.json(templates);
    } catch (err) {
      next(err);
    }
  },
);

// POST /shift-templates
shiftTemplatesRouter.post(
  "/",
  requireAdmin,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = createSchema.parse(req.body);
      const template = await shiftTemplatesService.createShiftTemplate(data);
      res.status(201).json(template);
    } catch (err) {
      next(err);
    }
  },
);

// PATCH /shift-templates/:id
shiftTemplatesRouter.patch(
  "/:id",
  requireAdmin,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = req.params["id"] as string;
      const data = updateSchema.parse(req.body);
      const template = await shiftTemplatesService.updateShiftTemplate(id, data);
      res.json(template);
    } catch (err) {
      next(err);
    }
  },
);

// DELETE /shift-templates/:id
shiftTemplatesRouter.delete(
  "/:id",
  requireAdmin,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = req.params["id"] as string;
      await shiftTemplatesService.deleteShiftTemplate(id);
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  },
);
