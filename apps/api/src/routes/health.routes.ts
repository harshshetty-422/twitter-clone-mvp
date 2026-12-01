import { Router, type Request, type Response } from "express";
import { z } from "zod";
import { validateRequest } from "../middleware/validate.js";
import { getHealthStatus } from "../services/health.service.js";

const healthRouter = Router();

const healthQuerySchema = z.object({}).strict();

healthRouter.get(
  "/",
  validateRequest({ query: healthQuerySchema }),
  (_req: Request, res: Response): void => {
    const health = getHealthStatus();
    res.status(200).json(health);
  }
);

export { healthRouter };
