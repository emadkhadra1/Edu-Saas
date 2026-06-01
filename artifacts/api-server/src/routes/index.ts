import { Router, type IRouter } from "express";
import healthRouter from "./health";
import dashboardRouter from "./dashboard";
import teachersRouter from "./teachers";
import studentsRouter from "./students";
import centersRouter from "./centers";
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

const router: IRouter = Router();

router.use(healthRouter);
router.use(dashboardRouter);
router.use(teachersRouter);
router.use(studentsRouter);
router.use(centersRouter);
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

export default router;
