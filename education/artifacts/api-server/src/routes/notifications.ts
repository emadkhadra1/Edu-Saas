import { Router } from "express";
import { notifications } from "../data/demo";

const router = Router();

router.get("/notifications", (req, res) => {
  const { userId, unreadOnly } = req.query as Record<string, string>;
  let result = [...notifications];

  if (userId) result = result.filter((n) => n.userId === userId);
  if (unreadOnly === "true") result = result.filter((n) => !n.read);

  res.json(result);
});

export default router;
