import { Router, type Request, type Response, type NextFunction } from "express";
import { z } from "zod";
import { requireAuth, requireAdmin } from "../auth/auth.middleware";
import * as usersService from "./users.service";
import { AppError } from "../../lib/errors";
import type { UserRole } from "../../generated/prisma/client";

export const usersRouter = Router();

const roleSchema = z.enum(["ADMIN", "DOCTOR", "NURSE", "FRONT_DESK", "OPS_MANAGER"]);

const profileSchema = z.object({
  contractType: z.enum(["ZERO_HOURS", "FREELANCER", "FIXED_FULL_TIME", "FIXED_PART_TIME", "FLEXIBLE_PART_TIME"]).optional(),
  maxHoursPerWeek: z.number().positive().optional(),
  locationId: z.string().nullable().optional(),
  preferredShifts: z.string().nullable().optional(),
  notes: z.string().nullable().optional(),
  holidayBalance: z.number().optional(),
  holidayAccrued: z.number().optional(),
  startDate: z.string().datetime().nullable().optional(),
});

// GET /users
usersRouter.get(
  "/",
  requireAdmin,
  async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const users = await usersService.listUsers();
      res.json(users);
    } catch (err) {
      next(err);
    }
  },
);

// GET /users/:id
usersRouter.get(
  "/:id",
  requireAuth,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = req.params["id"] as string;
      // Must be admin or self
      if (req.user!.role !== "ADMIN" && req.user!.id !== id) {
        throw new AppError(403, "FORBIDDEN", "Cannot access another user's data");
      }
      const user = await usersService.getUser(id);
      res.json(user);
    } catch (err) {
      next(err);
    }
  },
);

// PATCH /users/:id/role
usersRouter.patch(
  "/:id/role",
  requireAdmin,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = req.params["id"] as string;
      const { role } = z.object({ role: roleSchema }).parse(req.body);
      const user = await usersService.changeRole(req.user!.id, id, role as UserRole);
      res.json(user);
    } catch (err) {
      next(err);
    }
  },
);

// PATCH /users/:id/profile
usersRouter.patch(
  "/:id/profile",
  requireAuth,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = req.params["id"] as string;
      if (req.user!.role !== "ADMIN" && req.user!.id !== id) {
        throw new AppError(403, "FORBIDDEN", "Cannot update another user's profile");
      }
      const data = profileSchema.parse(req.body);
      const profile = await usersService.updateProfile(id, {
        ...data,
        startDate: data.startDate ? new Date(data.startDate) : null,
      });
      res.json(profile);
    } catch (err) {
      next(err);
    }
  },
);

// DELETE /users/:id
usersRouter.delete(
  "/:id",
  requireAdmin,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = req.params["id"] as string;
      const user = await usersService.getUser(id);
      const { deactivate } = await import("./users.repository");
      const deactivated = await deactivate(user.id);
      res.json(deactivated);
    } catch (err) {
      next(err);
    }
  },
);
