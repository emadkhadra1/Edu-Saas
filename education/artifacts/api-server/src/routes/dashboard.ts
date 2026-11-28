import { Router } from "express";
import { dashboardStats } from "../data/demo";

const router = Router();

router.get("/dashboard/stats", (req, res) => {
  res.json(dashboardStats);
});

export default router;
