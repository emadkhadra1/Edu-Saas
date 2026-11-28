import { Router } from "express";
import {
  liveSessions,
  contentGroups,
  withGroup,
  enrolledGroupIds,
} from "../data/demo";

const router = Router();

router.get("/live-sessions", (req, res) => {
  const { teacherId, studentId, groupId, status } = req.query as Record<
    string,
    string
  >;
  let result = [...liveSessions];

  if (teacherId) result = result.filter((s) => s.teacherId === teacherId);
  if (groupId) result = result.filter((s) => contentGroups[s.id] === groupId);
  if (studentId) {
    const ids = enrolledGroupIds(studentId);
    result = result.filter((s) => ids.has(contentGroups[s.id]));
  }
  if (status) result = result.filter((s) => s.status === status);

  res.json(result.map(withGroup));
});

router.post("/live-sessions", (req, res) => {
  const body = req.body;
  const newSession = {
    id: `ls${Date.now()}`,
    title: body.title,
    titleAr: body.titleAr || "",
    teacherId: body.teacherId,
    teacherName: body.teacherName || "",
    subject: body.subject,
    status: "scheduled",
    scheduledAt: body.scheduledAt,
    duration: body.duration || 60,
    attendeesCount: 0,
    maxAttendees: body.maxAttendees || 50,
    platform: body.platform || "zoom",
    meetingUrl: null,
    recordingUrl: null,
  };
  liveSessions.push(newSession);
  res.status(201).json(newSession);
});

export default router;
