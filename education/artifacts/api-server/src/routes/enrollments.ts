import { Router } from "express";
import { enrollments, groups, students } from "../data/demo";

const router = Router();

router.get("/enrollments", (req, res) => {
  const { studentId, groupId, teacherId } = req.query as Record<string, string>;
  let result = enrollments.filter((e) => e.status === "active");

  if (studentId) result = result.filter((e) => e.studentId === studentId);
  if (groupId) result = result.filter((e) => e.groupId === groupId);
  if (teacherId) result = result.filter((e) => e.teacherId === teacherId);

  res.json(result);
});

router.post("/enrollments", (req, res) => {
  const { studentId, groupId } = req.body as {
    studentId: string;
    groupId: string;
  };

  const group = groups.find((g) => g.id === groupId);
  const student = students.find((s) => s.id === studentId);
  if (!group || !student) {
    res.status(404).json({ error: "Student or group not found" });
    return;
  }

  const existing = enrollments.find(
    (e) =>
      e.studentId === studentId &&
      e.groupId === groupId &&
      e.status === "active",
  );
  if (existing) {
    res.status(201).json(existing);
    return;
  }

  const newEnrollment = {
    id: `en${Date.now()}`,
    studentId,
    studentName: student.name,
    groupId,
    groupName: group.nameAr,
    teacherId: group.teacherId,
    teacherName: group.teacherName,
    subject: group.subject,
    status: "active",
    enrolledAt: new Date().toISOString().split("T")[0],
  };
  enrollments.push(newEnrollment);
  group.studentsCount += 1;
  res.status(201).json(newEnrollment);
});

router.delete("/enrollments/:id", (req, res) => {
  const enrollment = enrollments.find((e) => e.id === req.params.id);
  if (!enrollment) {
    res.status(404).json({ error: "Enrollment not found" });
    return;
  }
  if (enrollment.status === "active") {
    enrollment.status = "cancelled";
    const group = groups.find((g) => g.id === enrollment.groupId);
    if (group && group.studentsCount > 0) group.studentsCount -= 1;
  }
  res.status(204).end();
});

export default router;
