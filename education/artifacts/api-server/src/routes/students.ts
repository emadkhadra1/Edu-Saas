import { Router } from "express";
import { students, getStudentProgress, enrollments } from "../data/demo";

const router = Router();

router.get("/students", (req, res) => {
  const { search, teacherId, centerId, grade } = req.query as Record<string, string>;
  let result = [...students];

  if (search) {
    const q = search.toLowerCase();
    result = result.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.nameAr.includes(q) ||
        s.email.toLowerCase().includes(q)
    );
  }
  if (teacherId) {
    // A teacher's students are those enrolled in any of the teacher's groups.
    const studentIds = new Set(
      enrollments
        .filter((e) => e.teacherId === teacherId && e.status === "active")
        .map((e) => e.studentId),
    );
    result = result.filter((s) => studentIds.has(s.id));
  }
  if (centerId) result = result.filter((s) => s.centerId === centerId);
  if (grade) result = result.filter((s) => s.grade.toLowerCase().includes(grade.toLowerCase()));

  res.json(result);
});

router.post("/students", (req, res) => {
  const body = req.body;
  const newStudent = {
    id: `s${Date.now()}`,
    name: body.name,
    nameAr: body.nameAr || "",
    email: body.email,
    phone: body.phone || "",
    grade: body.grade,
    gradeAr: "",
    status: "active",
    teacherId: body.teacherId || null,
    centerId: body.centerId || null,
    attendanceRate: 0,
    avgScore: 0,
    joinedAt: new Date().toISOString().split("T")[0],
    avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${body.name}`,
    parentName: body.parentName || "",
    parentPhone: body.parentPhone || "",
    city: body.city || "",
  };
  students.push(newStudent);
  res.status(201).json(newStudent);
});

router.get("/students/:id", (req, res) => {
  const student = students.find((s) => s.id === req.params.id);
  if (!student) {
    res.status(404).json({ error: "Student not found" });
    return;
  }
  res.json(student);
});

router.get("/students/:id/progress", (req, res) => {
  const student = students.find((s) => s.id === req.params.id);
  if (!student) {
    res.status(404).json({ error: "Student not found" });
    return;
  }
  res.json(getStudentProgress(req.params.id));
});

export default router;
