import {
  Router,
  type Request,
  type Response,
  type NextFunction,
} from "express";
import type { Metric } from "@bluehealth/shared";
import * as metricsService from "./metrics.service";

export const metricsRouter = Router();

metricsRouter.get(
  "/",
  async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const metrics = await metricsService.getAll();
      res.json(metrics);
    } catch (err) {
      next(err);
    }
  },
);

metricsRouter.get(
  "/:id",
  async (
    req: Request<Pick<Metric, "id">>,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const metric = await metricsService.getById(req.params.id);
      res.json(metric);
    } catch (err) {
      next(err);
    }
  },
);

metricsRouter.post(
  "/",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const metric = await metricsService.create(req.body);
      res.status(201).json(metric);
    } catch (err) {
      next(err);
    }
  },
);

metricsRouter.delete(
  "/:id",
  async (
    req: Request<Pick<Metric, "id">>,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      await metricsService.remove(req.params.id);
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  },
);
