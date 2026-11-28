import { Router, type IRouter } from "express";
import healthRouter from "./health";
import dashboardRouter from "./dashboard";
import teachersRouter, { protectedTeachersRouter } from "./teachers";
import studentsRouter from "./students";
import centersRouter, { protectedCentersRouter } from "./centers";
import lessonsRouter from "./lessons";
import examsRouter from "./exams";
import subscriptionsRouter from "./subscriptions";
import analyticsRouter from "./analytics";
import notificationsRouter from "./notifications";
import aiRouter from "./ai";
import liveSessionsRouter from "./live-sessions";
import assignmentsRouter from "./assignments";
import groupsRouter from "./groups";
import enrollmentsRouter from "./enrollments";
import parentsRouter from "./parents";
import paymentsRouter from "./payments";
import { requireAuth } from "../middlewares/requireAuth";

const router: IRouter = Router();

// Public routers — health checks and the pages that back the marketing site /
// public teacher & center profiles (Landing, Explore, PublicTeacherSite,
// PublicCenterSite). These only expose read-only listing/profile endpoints and
// must stay reachable without a session.
router.use(healthRouter);
router.use(teachersRouter);
router.use(centersRouter);

// Everything below backs an authenticated dashboard. Require a Clerk session.
// (Level 1: data is still in-memory demo data; per-role authorization is
// deferred to Level 2.) This includes the write/dashboard-only teacher & center
// endpoints (create/edit, stats, students) split out from the public routers.
router.use(requireAuth);
router.use(protectedTeachersRouter);
router.use(protectedCentersRouter);
router.use(dashboardRouter);
router.use(studentsRouter);
router.use(lessonsRouter);
router.use(examsRouter);
router.use(subscriptionsRouter);
router.use(analyticsRouter);
router.use(notificationsRouter);
router.use(aiRouter);
router.use(liveSessionsRouter);
router.use(assignmentsRouter);
router.use(groupsRouter);
router.use(enrollmentsRouter);
router.use(parentsRouter);
router.use(paymentsRouter);

export default router;
