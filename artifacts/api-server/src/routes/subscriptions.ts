import { Router } from "express";
import { subscriptions, subscriptionPlans } from "../data/demo";

const router = Router();

router.get("/subscriptions/plans", (req, res) => {
  res.json(subscriptionPlans);
});

router.get("/subscriptions", (req, res) => {
  const { status, planId } = req.query as Record<string, string>;
  let result = [...subscriptions];

  if (status) result = result.filter((s) => s.status === status);
  if (planId) result = result.filter((s) => s.planId === planId);

  res.json(result);
});

router.post("/subscriptions", (req, res) => {
  const body = req.body;
  const plan = subscriptionPlans.find((p) => p.id === body.planId);
  const newSub = {
    id: `sub${Date.now()}`,
    userId: body.userId,
    userName: body.userName || "Unknown",
    userType: body.userType,
    planId: body.planId,
    planName: plan?.name || "Unknown Plan",
    status: "active",
    startDate: body.startDate,
    endDate: new Date(
      new Date(body.startDate).setFullYear(new Date(body.startDate).getFullYear() + 1)
    )
      .toISOString()
      .split("T")[0],
    amount: plan?.price || 0,
    currency: "SAR",
    autoRenew: body.autoRenew ?? true,
  };
  subscriptions.push(newSub);
  res.status(201).json(newSub);
});

export default router;
