import {
  Router,
  type Request,
  type Response,
  type NextFunction,
} from "express";
import * as trendsService from "./trends.service";
import { errors } from "../../lib/errors";

export const trendsRouter = Router();

trendsRouter.get(
  "/",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const date = req.query.date;
      if (typeof date !== "string" || isNaN(Date.parse(date))) {
        throw errors.badRequest("Invalid or missing date query parameter");
      }
      const trend = await trendsService.getTrend(date);
      res.json(trend);
    } catch (err) {
      next(err);
    }
  },
);
