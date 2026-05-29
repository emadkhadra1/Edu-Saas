import { Router } from "express";
import {
  teachers,
  getTeacherStats,
  students,
  enrollments,
  getTeacherPublicSite,
} from "../data/demo";

const router = Router();

router.get("/teachers", (req, res) => {
  const { search, subject, status } = req.query as Record<string, string>;
  let result = [...teachers];

  if (search) {
    const q = search.toLowerCase();
    result = result.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.nameAr.includes(q) ||
        t.email.toLowerCase().includes(q) ||
        t.subject.toLowerCase().includes(q)
    );
  }
  if (subject) {
    result = result.filter((t) =>
      t.subject.toLowerCase().includes(subject.toLowerCase())
    );
  }
  if (status) {
    result = result.filter((t) => t.status === status);
  }

  res.json(result);
});

router.post("/teachers", (req, res) => {
  const body = req.body;
  const newTeacher = {
    id: `t${Date.now()}`,
    name: body.name,
    nameAr: body.nameAr || "",
    email: body.email,
    phone: body.phone || "",
    subject: body.subject,
    subjectAr: body.subjectAr || "",
    plan: body.plan || "free",
    status: "pending",
    rating: 0,
    studentsCount: 0,
    monthlyEarnings: 0,
    joinedAt: new Date().toISOString().split("T")[0],
    avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${body.name}`,
    bio: body.bio || "",
    bioAr: "",
    city: body.city || "",
    centerId: body.centerId || "",
    coverImage: body.coverImage || "",
  };
  teachers.push(newTeacher);
  res.status(201).json(newTeacher);
});

router.get("/teachers/:id", (req, res) => {
  const teacher = teachers.find((t) => t.id === req.params.id);
  if (!teacher) {
    res.status(404).json({ error: "Teacher not found" });
    return;
  }
  res.json(teacher);
});

router.put("/teachers/:id", (req, res) => {
  const idx = teachers.findIndex((t) => t.id === req.params.id);
  if (idx === -1) {
    res.status(404).json({ error: "Teacher not found" });
    return;
  }
  const updated = { ...teachers[idx], ...req.body };
  teachers[idx] = updated;
  res.json(updated);
});

router.get("/teachers/:id/public", (req, res) => {
  const site = getTeacherPublicSite(req.params.id);
  if (!site) {
    res.status(404).json({ error: "Teacher not found" });
    return;
  }
  res.json(site);
});

router.get("/teachers/:id/stats", (req, res) => {
  const teacher = teachers.find((t) => t.id === req.params.id);
  if (!teacher) {
    res.status(404).json({ error: "Teacher not found" });
    return;
  }
  res.json(getTeacherStats(req.params.id));
});

router.get("/teachers/:id/students", (req, res) => {
  const studentIds = new Set(
    enrollments
      .filter((e) => e.teacherId === req.params.id && e.status === "active")
      .map((e) => e.studentId),
  );
  const teacherStudents = students.filter((s) => studentIds.has(s.id));
  res.json(teacherStudents);
});

export default router;
