import { Router } from "express";
import { centers, getCenterPublicSite } from "../data/demo";

const router = Router();

router.get("/centers", (req, res) => {
  const { search } = req.query as Record<string, string>;
  let result = [...centers];

  if (search) {
    const q = search.toLowerCase();
    result = result.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.nameAr.includes(q) ||
        c.city.toLowerCase().includes(q)
    );
  }

  res.json(result);
});

router.post("/centers", (req, res) => {
  const body = req.body;
  const newCenter = {
    id: `c${Date.now()}`,
    name: body.name,
    nameAr: body.nameAr || "",
    email: body.email,
    phone: body.phone || "",
    city: body.city,
    cityAr: "",
    plan: body.plan || "starter",
    status: "pending",
    studentsCount: 0,
    teachersCount: 0,
    branchesCount: 1,
    monthlyRevenue: 0,
    joinedAt: new Date().toISOString().split("T")[0],
    logo: `https://api.dicebear.com/7.x/initials/svg?seed=${body.name}`,
    description: body.description || "",
  };
  centers.push(newCenter);
  res.status(201).json(newCenter);
});

router.get("/centers/:id/public", (req, res) => {
  const site = getCenterPublicSite(req.params.id);
  if (!site) {
    res.status(404).json({ error: "Center not found" });
    return;
  }
  res.json(site);
});

router.get("/centers/:id", (req, res) => {
  const center = centers.find((c) => c.id === req.params.id);
  if (!center) {
    res.status(404).json({ error: "Center not found" });
    return;
  }
  res.json(center);
});

export default router;
