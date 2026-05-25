import { Router, type Request, type Response, type NextFunction } from "express";
import { z } from "zod";
import { requireAuth } from "../auth/auth.middleware";
import * as availabilityService from "./availability.service";
import type { AvailabilityStatus, ShiftType } from "../../generated/prisma/client";

export const availabilityRouter = Router();

const setSchema = z.object({
  date: z.string().datetime(),
  shiftType: z.enum(["MORNING", "MIDDAY", "EVENING"]),
  status: z.enum(["AVAILABLE", "UNAVAILABLE", "PREFERRED", "ON_LEAVE"]),
  note: z.string().nullable().optional(),
});

// GET /availability?userId=&dateFrom=&dateTo=
availabilityRouter.get(
  "/",
  requireAuth,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.query.userId as string | undefined;
      const dateFromStr = req.query.dateFrom as string | undefined;
      const dateToStr = req.query.dateTo as string | undefined;
      const entries = await availabilityService.listAvailability(
        req.user!.id,
        req.user!.role,
        {
          userId,
          dateFrom: dateFromStr ? new Date(dateFromStr) : undefined,
          dateTo: dateToStr ? new Date(dateToStr) : undefined,
        },
      );
      res.json(entries);
    } catch (err) {
      next(err);
    }
  },
);

// POST /availability
availabilityRouter.post(
  "/",
  requireAuth,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = setSchema.parse(req.body);
      // Non-admins can only set their own; admins can pass userId in body
      const userId =
        req.user!.role === "ADMIN" && req.body.userId ? req.body.userId : req.user!.id;
      const entry = await availabilityService.setAvailability(userId, {
        date: new Date(data.date),
        shiftType: data.shiftType as ShiftType,
        status: data.status as AvailabilityStatus,
        note: data.note,
      });
      res.status(201).json(entry);
    } catch (err) {
      next(err);
    }
  },
);

// DELETE /availability/:id
availabilityRouter.delete(
  "/:id",
  requireAuth,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = req.params["id"] as string;
      await availabilityService.deleteAvailability(req.user!.id, req.user!.role, id);
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  },
);
