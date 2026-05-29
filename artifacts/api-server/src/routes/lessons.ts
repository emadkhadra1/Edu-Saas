import { Router } from "express";
import { lessons, contentGroups, withGroup, enrolledGroupIds } from "../data/demo";

const router = Router();

router.get("/lessons", (req, res) => {
  const { teacherId, studentId, groupId, subject, type } = req.query as Record<
    string,
    string
  >;
  let result = [...lessons];

  if (teacherId) result = result.filter((l) => l.teacherId === teacherId);
  if (groupId) result = result.filter((l) => contentGroups[l.id] === groupId);
  if (studentId) {
    const ids = enrolledGroupIds(studentId);
    result = result.filter((l) => ids.has(contentGroups[l.id]));
  }
  if (subject) result = result.filter((l) => l.subject.toLowerCase().includes(subject.toLowerCase()));
  if (type) result = result.filter((l) => l.type === type);

  res.json(result.map(withGroup));
});

router.post("/lessons", (req, res) => {
  const body = req.body;
  const newLesson = {
    id: `l${Date.now()}`,
    title: body.title,
    titleAr: body.titleAr || "",
    subject: body.subject,
    teacherId: body.teacherId,
    teacherName: body.teacherName || "",
    type: body.type || "video",
    duration: body.duration || 0,
    studentsCount: 0,
    status: "draft",
    thumbnail: `https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=400`,
    createdAt: new Date().toISOString().split("T")[0],
    viewsCount: 0,
  };
  lessons.push(newLesson);
  res.status(201).json(newLesson);
});

export default router;
