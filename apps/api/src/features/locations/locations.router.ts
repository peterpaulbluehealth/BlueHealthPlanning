import { Router, type Request, type Response, type NextFunction } from "express";
import { z } from "zod";
import { requireAuth, requireAdmin } from "../auth/auth.middleware";
import * as locationsService from "./locations.service";

export const locationsRouter = Router();

const createSchema = z.object({
  name: z.string().min(1),
  address: z.string().nullable().optional(),
  isActive: z.boolean().optional(),
});

const updateSchema = z.object({
  name: z.string().min(1).optional(),
  address: z.string().nullable().optional(),
  isActive: z.boolean().optional(),
});

// GET /locations
locationsRouter.get(
  "/",
  requireAuth,
  async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const locations = await locationsService.listLocations();
      res.json(locations);
    } catch (err) {
      next(err);
    }
  },
);

// POST /locations
locationsRouter.post(
  "/",
  requireAdmin,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = createSchema.parse(req.body);
      const location = await locationsService.createLocation(data);
      res.status(201).json(location);
    } catch (err) {
      next(err);
    }
  },
);

// PATCH /locations/:id
locationsRouter.patch(
  "/:id",
  requireAdmin,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = req.params["id"] as string;
      const data = updateSchema.parse(req.body);
      const location = await locationsService.updateLocation(id, data);
      res.json(location);
    } catch (err) {
      next(err);
    }
  },
);
