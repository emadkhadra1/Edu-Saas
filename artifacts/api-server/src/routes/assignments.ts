import { Router } from "express";
import {
  assignments,
  contentGroups,
  withGroup,
  enrolledGroupIds,
} from "../data/demo";

const router = Router();

router.get("/assignments", (req, res) => {
  const { teacherId, studentId, groupId } = req.query as Record<string, string>;
  let result = [...assignments];

  if (teacherId) result = result.filter((a) => a.teacherId === teacherId);
  if (groupId) result = result.filter((a) => contentGroups[a.id] === groupId);

  if (studentId) {
    // A student only sees assignments from the groups they are enrolled in.
    const ids = enrolledGroupIds(studentId);
    result = result.filter((a) => ids.has(contentGroups[a.id]));
  }

  res.json(result.map(withGroup));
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
