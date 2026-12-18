import { Router, type IRouter } from "express";
import { HealthCheckResponse } from "@workspace/api-zod";
import { databaseProvider, pool } from "@workspace/db";

const router: IRouter = Router();

router.get("/healthz", (_req, res) => {
  const data = HealthCheckResponse.parse({ status: "ok" });
  res.json(data);
});

router.get("/healthz/database", async (_req, res) => {
  try {
    await pool.query("select 1");
    res.json({ status: "ok", provider: databaseProvider });
  } catch {
    res.status(503).json({ status: "error", provider: databaseProvider });
  }
});

export default router;
