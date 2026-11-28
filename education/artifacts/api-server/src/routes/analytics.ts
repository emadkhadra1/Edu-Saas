import { Router } from "express";
import { revenueAnalytics, studentAnalytics, topTeachers } from "../data/demo";

const router = Router();

router.get("/analytics/revenue", (req, res) => {
  const { period } = req.query as Record<string, string>;
  const multipliers: Record<string, number> = { "7d": 0.25, "30d": 1, "90d": 3, "1y": 12 };
  const m = multipliers[period] ?? 1;

  res.json({
    ...revenueAnalytics,
    period: period || "30d",
    totalRevenue: revenueAnalytics.totalRevenue * m,
    chartData: revenueAnalytics.chartData.slice(0, period === "7d" ? 7 : 30),
  });
});

router.get("/analytics/students", (req, res) => {
  const { period } = req.query as Record<string, string>;
  res.json({
    ...studentAnalytics,
    period: period || "30d",
    chartData: studentAnalytics.chartData.slice(0, period === "7d" ? 7 : 30),
  });
});

router.get("/analytics/top-teachers", (req, res) => {
  res.json(topTeachers);
});

export default router;
