import { Router } from "express";
import type { Request, Response } from "express";
import { parents, students, getStudentProgress, enrollments, parentNotifications, studentPayments } from "../data/demo";

const router = Router();

function assertParentAuth(req: Request, res: Response): boolean {
  const headerParentId = req.headers["x-parent-id"];
  if (!headerParentId || headerParentId !== req.params.id) {
    res.status(403).json({ error: "Forbidden" });
    return false;
  }
  return true;
}

router.get("/parents", (req, res): void => {
  const { search } = req.query as Record<string, string>;
  let result = [...parents];
  if (search) {
    const q = search.toLowerCase();
    result = result.filter(
      (p) => p.name.toLowerCase().includes(q) || p.email.toLowerCase().includes(q),
    );
  }
  res.json(result);
});

router.get("/parents/:id", (req, res): void => {
  if (!assertParentAuth(req, res)) return;
  const parent = parents.find((p) => p.id === req.params.id);
  if (!parent) { res.status(404).json({ error: "Parent not found" }); return; }
  res.json(parent);
});

router.get("/parents/:id/children", (req, res): void => {
  if (!assertParentAuth(req, res)) return;
  const parent = parents.find((p) => p.id === req.params.id);
  if (!parent) { res.status(404).json({ error: "Parent not found" }); return; }

  const children = students
    .filter((s) => parent.childrenIds.includes(s.id))
    .map((s) => ({
      id: s.id,
      name: s.nameAr,
      grade: s.gradeAr,
      attendanceRate: s.attendanceRate,
      avgScore: s.avgScore,
      status: s.status,
      avatar: s.avatar,
      city: s.city,
    }));

  res.json(children);
});

router.get("/parents/:id/children/:childId/progress", (req, res): void => {
  if (!assertParentAuth(req, res)) return;
  const parent = parents.find((p) => p.id === req.params.id);
  if (!parent) { res.status(404).json({ error: "Parent not found" }); return; }
  if (!parent.childrenIds.includes(req.params.childId)) {
    res.status(403).json({ error: "Access denied" }); return;
  }
  res.json(getStudentProgress(req.params.childId));
});

router.get("/parents/:id/children/:childId/payments", (req, res): void => {
  if (!assertParentAuth(req, res)) return;
  const parent = parents.find((p) => p.id === req.params.id);
  if (!parent) { res.status(404).json({ error: "Parent not found" }); return; }
  if (!parent.childrenIds.includes(req.params.childId)) {
    res.status(403).json({ error: "Access denied" }); return;
  }
  const payments = studentPayments.filter((pay) => pay.studentId === req.params.childId);
  res.json(payments);
});

router.get("/parents/:id/children/:childId/enrollments", (req, res): void => {
  if (!assertParentAuth(req, res)) return;
  const parent = parents.find((p) => p.id === req.params.id);
  if (!parent) { res.status(404).json({ error: "Parent not found" }); return; }
  if (!parent.childrenIds.includes(req.params.childId)) {
    res.status(403).json({ error: "Access denied" }); return;
  }
  const childEnrollments = enrollments.filter(
    (e) => e.studentId === req.params.childId && e.status === "active",
  );
  res.json(childEnrollments);
});

router.get("/parents/:id/notifications", (req, res): void => {
  if (!assertParentAuth(req, res)) return;
  const parent = parents.find((p) => p.id === req.params.id);
  if (!parent) { res.status(404).json({ error: "Parent not found" }); return; }
  const { unreadOnly } = req.query as Record<string, string>;
  let result = parentNotifications.filter((n) => n.userId === req.params.id);
  if (unreadOnly === "true") result = result.filter((n) => !n.read);
  res.json(result);
});

export default router;
