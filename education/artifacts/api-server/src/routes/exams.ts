import { Router } from "express";
import {
  exams,
  examResults,
  contentGroups,
  withGroup,
  enrolledGroupIds,
} from "../data/demo";

const router = Router();

router.get("/exams", (req, res) => {
  const { teacherId, studentId, groupId, status } = req.query as Record<
    string,
    string
  >;
  let result = [...exams];

  if (teacherId) result = result.filter((e) => e.teacherId === teacherId);
  if (groupId) result = result.filter((e) => contentGroups[e.id] === groupId);
  if (studentId) {
    const ids = enrolledGroupIds(studentId);
    result = result.filter((e) => ids.has(contentGroups[e.id]));
  }
  if (status) result = result.filter((e) => e.status === status);

  res.json(result.map(withGroup));
});

router.post("/exams", (req, res) => {
  const body = req.body;
  const newExam = {
    id: `e${Date.now()}`,
    title: body.title,
    titleAr: body.titleAr || "",
    subject: body.subject,
    teacherId: body.teacherId,
    teacherName: body.teacherName || "",
    type: body.type || "mcq",
    questionsCount: 0,
    duration: body.duration,
    totalMarks: body.totalMarks,
    status: "draft",
    submissionsCount: 0,
    avgScore: 0,
    createdAt: new Date().toISOString().split("T")[0],
    scheduledAt: body.scheduledAt || null,
  };
  exams.push(newExam);
  res.status(201).json(newExam);
});

router.get("/exams/:id/results", (req, res) => {
  const results = examResults.filter((r) => r.examId === req.params.id);
  res.json(results);
});

export default router;
