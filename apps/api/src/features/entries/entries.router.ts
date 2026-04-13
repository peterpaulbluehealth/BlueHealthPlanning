import {
  Router,
  type Request,
  type Response,
  type NextFunction,
} from "express";
import type { Entry } from "@bluehealth/shared";
import * as entriesService from "./entries.service";
import { errors } from "../../lib/errors";

export const entriesRouter = Router();

entriesRouter.get(
  "/daily",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const date = req.query.date;
      if (typeof date !== "string" || isNaN(Date.parse(date))) {
        throw errors.badRequest("Invalid or missing date query parameter");
      }
      const entries = await entriesService.getDailyView(date);
      res.json(entries);
    } catch (err) {
      next(err);
    }
  },
);

entriesRouter.post(
  "/",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const entry = await entriesService.create(req.body);
      res.status(201).json(entry);
    } catch (err) {
      next(err);
    }
  },
);

entriesRouter.delete(
  "/:id",
  async (
    req: Request<Pick<Entry, "id">>,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      await entriesService.remove(req.params.id);
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  },
);
