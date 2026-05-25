import { Router, type Request, type Response, type NextFunction } from "express";
import { z } from "zod";
import { requireAuth, requireAdmin } from "../auth/auth.middleware";
import * as settingsService from "./settings.service";

export const settingsRouter = Router();

// GET /settings
settingsRouter.get(
  "/",
  requireAuth,
  async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const settings = await settingsService.getAllSettings();
      res.json(settings);
    } catch (err) {
      next(err);
    }
  },
);

// PATCH /settings
settingsRouter.patch(
  "/",
  requireAdmin,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const schema = z.record(z.string(), z.string());
      const entries = schema.parse(req.body);
      const settings = await settingsService.updateSettings(entries);
      res.json(settings);
    } catch (err) {
      next(err);
    }
  },
);

// GET /settings/ort-rules
settingsRouter.get(
  "/ort-rules",
  requireAuth,
  async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const rules = await settingsService.listOrtRules();
      res.json(rules);
    } catch (err) {
      next(err);
    }
  },
);

// POST /settings/ort-rules
settingsRouter.post(
  "/ort-rules",
  requireAdmin,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const rule = await settingsService.createOrtRule(req.body);
      res.status(201).json(rule);
    } catch (err) {
      next(err);
    }
  },
);

// PATCH /settings/ort-rules/:id
settingsRouter.patch(
  "/ort-rules/:id",
  requireAdmin,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = req.params["id"] as string;
      const rule = await settingsService.updateOrtRule(id, req.body);
      res.json(rule);
    } catch (err) {
      next(err);
    }
  },
);

// DELETE /settings/ort-rules/:id
settingsRouter.delete(
  "/ort-rules/:id",
  requireAdmin,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = req.params["id"] as string;
      await settingsService.deleteOrtRule(id);
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  },
);

// GET /settings/holiday-accrual-rules
settingsRouter.get(
  "/holiday-accrual-rules",
  requireAuth,
  async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const rules = await settingsService.listHolidayAccrualRules();
      res.json(rules);
    } catch (err) {
      next(err);
    }
  },
);

// POST /settings/holiday-accrual-rules
settingsRouter.post(
  "/holiday-accrual-rules",
  requireAdmin,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const rule = await settingsService.createHolidayAccrualRule(req.body);
      res.status(201).json(rule);
    } catch (err) {
      next(err);
    }
  },
);

// PATCH /settings/holiday-accrual-rules/:id
settingsRouter.patch(
  "/holiday-accrual-rules/:id",
  requireAdmin,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = req.params["id"] as string;
      const rule = await settingsService.updateHolidayAccrualRule(id, req.body);
      res.json(rule);
    } catch (err) {
      next(err);
    }
  },
);

// DELETE /settings/holiday-accrual-rules/:id
settingsRouter.delete(
  "/holiday-accrual-rules/:id",
  requireAdmin,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = req.params["id"] as string;
      await settingsService.deleteHolidayAccrualRule(id);
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  },
);
