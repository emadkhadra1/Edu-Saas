import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";

import NotFound from "@/pages/not-found";
import Landing from "@/pages/Landing";
import Login from "@/pages/Login";
import Explore from "@/pages/Explore";
import PublicTeacherSite from "@/pages/PublicTeacherSite";
import PublicCenterSite from "@/pages/PublicCenterSite";

// Admin
import AdminDashboard from "@/pages/admin/AdminDashboard";
import AdminTeachers from "@/pages/admin/AdminTeachers";
import AdminStudents from "@/pages/admin/AdminStudents";
import AdminCenters from "@/pages/admin/AdminCenters";
import AdminSubscriptions from "@/pages/admin/AdminSubscriptions";
import AdminAnalytics from "@/pages/admin/AdminAnalytics";
import AdminSettings from "@/pages/admin/AdminSettings";

// Teacher
import TeacherDashboard from "@/pages/teacher/TeacherDashboard";
import TeacherStudents from "@/pages/teacher/TeacherStudents";
import TeacherLessons from "@/pages/teacher/TeacherLessons";
import TeacherExams from "@/pages/teacher/TeacherExams";
import TeacherLive from "@/pages/teacher/TeacherLive";
import TeacherAssignments from "@/pages/teacher/TeacherAssignments";
import TeacherAnalytics from "@/pages/teacher/TeacherAnalytics";
import TeacherAI from "@/pages/teacher/TeacherAI";
import TeacherGroups from "@/pages/teacher/TeacherGroups";
import TeacherEarnings from "@/pages/teacher/TeacherEarnings";

// Student
import StudentDashboard from "@/pages/student/StudentDashboard";
import StudentLessons from "@/pages/student/StudentLessons";
import StudentExams from "@/pages/student/StudentExams";
import StudentProgress from "@/pages/student/StudentProgress";
import StudentGroups from "@/pages/student/StudentGroups";
import StudentPayments from "@/pages/student/StudentPayments";
import Checkout from "@/pages/student/Checkout";
import Receipt from "@/pages/student/Receipt";

// Parent
import ParentDashboard from "@/pages/parent/ParentDashboard";
import ParentAttendance from "@/pages/parent/ParentAttendance";
import ParentGrades from "@/pages/parent/ParentGrades";
import ParentPayments from "@/pages/parent/ParentPayments";
import ParentNotifications from "@/pages/parent/ParentNotifications";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      refetchOnWindowFocus: false,
    },
  },
});

function Router() {
  return (
    <Switch>
      <Route path="/" component={Landing} />
      <Route path="/login" component={Login} />
      <Route path="/explore" component={Explore} />
      <Route path="/teachers/:id" component={PublicTeacherSite} />
      <Route path="/centers/:id" component={PublicCenterSite} />

      {/* Admin Routes */}
      <Route path="/admin" component={AdminDashboard} />
      <Route path="/admin/teachers" component={AdminTeachers} />
      <Route path="/admin/students" component={AdminStudents} />
      <Route path="/admin/centers" component={AdminCenters} />
      <Route path="/admin/subscriptions" component={AdminSubscriptions} />
      <Route path="/admin/analytics" component={AdminAnalytics} />
      <Route path="/admin/settings" component={AdminSettings} />

      {/* Teacher Routes */}
      <Route path="/teacher" component={TeacherDashboard} />
      <Route path="/teacher/students" component={TeacherStudents} />
      <Route path="/teacher/lessons" component={TeacherLessons} />
      <Route path="/teacher/exams" component={TeacherExams} />
      <Route path="/teacher/live" component={TeacherLive} />
      <Route path="/teacher/assignments" component={TeacherAssignments} />
      <Route path="/teacher/analytics" component={TeacherAnalytics} />
      <Route path="/teacher/ai" component={TeacherAI} />
      <Route path="/teacher/groups" component={TeacherGroups} />
      <Route path="/teacher/earnings" component={TeacherEarnings} />

      {/* Student Routes */}
      <Route path="/student" component={StudentDashboard} />
      <Route path="/student/lessons" component={StudentLessons} />
      <Route path="/student/exams" component={StudentExams} />
      <Route path="/student/progress" component={StudentProgress} />
      <Route path="/student/groups" component={StudentGroups} />
      <Route path="/student/payments" component={StudentPayments} />
      <Route path="/student/checkout" component={Checkout} />
      <Route path="/student/receipt/:id" component={Receipt} />

      {/* Parent Routes */}
      <Route path="/parent" component={ParentDashboard} />
      <Route path="/parent/attendance" component={ParentAttendance} />
      <Route path="/parent/grades" component={ParentGrades} />
      <Route path="/parent/payments" component={ParentPayments} />
      <Route path="/parent/notifications" component={ParentNotifications} />

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
