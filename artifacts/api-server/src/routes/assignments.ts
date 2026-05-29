import { Router } from "express";
import { assignments } from "../data/demo";

const router = Router();

router.get("/assignments", (req, res) => {
  const { teacherId, studentId } = req.query as Record<string, string>;
  let result = [...assignments];

  if (teacherId) result = result.filter((a) => a.teacherId === teacherId);

  res.json(result);
});

router.post("/assignments", (req, res) => {
  const body = req.body;
  const newAssignment = {
    id: `a${Date.now()}`,
    title: body.title,
    titleAr: body.titleAr || "",
    teacherId: body.teacherId,
    teacherName: body.teacherName || "",
    subject: body.subject,
    description: body.description || "",
    dueDate: body.dueDate,
    status: "active",
    submissionsCount: 0,
    totalStudents: 0,
    maxScore: body.maxScore || 10,
    createdAt: new Date().toISOString().split("T")[0],
  };
  assignments.push(newAssignment);
  res.status(201).json(newAssignment);
});

export default router;
