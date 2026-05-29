import { Router } from "express";
import { groups, teachers, enrolledGroupIds } from "../data/demo";

const router = Router();

router.get("/groups", (req, res) => {
  const { teacherId, studentId, availableForStudentId, grade, subject, status } =
    req.query as Record<string, string>;
  let result = [...groups];

  if (teacherId) result = result.filter((g) => g.teacherId === teacherId);

  if (studentId) {
    const ids = enrolledGroupIds(studentId);
    result = result.filter((g) => ids.has(g.id));
  }

  if (availableForStudentId) {
    const ids = enrolledGroupIds(availableForStudentId);
    result = result.filter((g) => g.status === "active" && !ids.has(g.id));
  }

  if (grade) result = result.filter((g) => g.grade === grade);
  if (subject)
    result = result.filter((g) =>
      g.subject.toLowerCase().includes(subject.toLowerCase()),
    );
  if (status) result = result.filter((g) => g.status === status);

  res.json(result);
});

router.get("/groups/:id", (req, res) => {
  const group = groups.find((g) => g.id === req.params.id);
  if (!group) {
    res.status(404).json({ error: "Group not found" });
    return;
  }
  res.json(group);
});

router.post("/groups", (req, res) => {
  const body = req.body;
  const newGroup = {
    id: `g${Date.now()}`,
    name: body.name,
    nameAr: body.nameAr || body.name,
    teacherId: body.teacherId,
    teacherName:
      teachers.find((t) => t.id === body.teacherId)?.nameAr ??
      body.teacherName ??
      "",
    subject: body.subject,
    grade: body.grade,
    gradeAr: body.grade,
    description: body.description || "",
    price: body.price ?? 0,
    currency: "EGP",
    studentsCount: 0,
    schedule: body.schedule || "",
    status: "active",
    thumbnail:
      "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=400",
    createdAt: new Date().toISOString().split("T")[0],
  };
  groups.push(newGroup);
  res.status(201).json(newGroup);
});

export default router;
