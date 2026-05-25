import { Router, type Request, type Response, type NextFunction } from "express";
import { z } from "zod";
import { requireAuth, requireAdmin } from "../auth/auth.middleware";
import * as leaveService from "./leave.service";
import type { LeaveStatus, LeaveType } from "../../generated/prisma/client";

export const leaveRouter = Router();

const submitSchema = z.object({
  startDate: z.string().datetime(),
  endDate: z.string().datetime(),
  type: z.enum(["HOLIDAY", "SICK", "SPECIAL", "UNPAID"]),
  note: z.string().nullable().optional(),
  hours: z.number().positive().optional(),
});

// GET /leave?userId=&status=
leaveRouter.get(
  "/",
  requireAuth,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.query.userId as string | undefined;
      const status = req.query.status as LeaveStatus | undefined;
      const leave = await leaveService.listLeave(req.user!.id, req.user!.role, {
        userId,
        status,
      });
      res.json(leave);
    } catch (err) {
      next(err);
    }
  },
);

// POST /leave
leaveRouter.post(
  "/",
  requireAuth,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const data = submitSchema.parse(req.body);
      const leave = await leaveService.submitLeave(req.user!.id, {
        ...data,
        startDate: new Date(data.startDate),
        endDate: new Date(data.endDate),
        type: data.type as LeaveType,
      });
      res.status(201).json(leave);
    } catch (err) {
      next(err);
    }
  },
);

// PATCH /leave/:id/approve
leaveRouter.patch(
  "/:id/approve",
  requireAdmin,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = req.params["id"] as string;
      const leave = await leaveService.approveLeave(req.user!.id, id);
      res.json(leave);
    } catch (err) {
      next(err);
    }
  },
);

// PATCH /leave/:id/reject
leaveRouter.patch(
  "/:id/reject",
  requireAdmin,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = req.params["id"] as string;
      const leave = await leaveService.rejectLeave(req.user!.id, id);
      res.json(leave);
    } catch (err) {
      next(err);
    }
  },
);

// DELETE /leave/:id
leaveRouter.delete(
  "/:id",
  requireAuth,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = req.params["id"] as string;
      await leaveService.cancelLeave(req.user!.id, id);
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  },
);
