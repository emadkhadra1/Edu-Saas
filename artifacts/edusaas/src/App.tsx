import { useEffect, useRef } from "react";
import { Switch, Route, Redirect, useLocation, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider, useQueryClient } from "@tanstack/react-query";
import { ClerkProvider, useUser, useClerk } from "@clerk/react";
import { publishableKeyFromHost } from "@clerk/react/internal";
import { shadcn } from "@clerk/themes";
import { arSA } from "@clerk/localizations";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Loader2 } from "lucide-react";

import { RequireAuth } from "@/components/RequireAuth";
import { getRoleFromUser, roleHome, type AppRole } from "@/lib/roles";

import NotFound from "@/pages/not-found";
import Landing from "@/pages/Landing";
import Explore from "@/pages/Explore";
import PublicTeacherSite from "@/pages/PublicTeacherSite";
import PublicCenterSite from "@/pages/PublicCenterSite";
import SignInPage from "@/pages/auth/SignInPage";
import SignUpPage from "@/pages/auth/SignUpPage";
import SelectRole from "@/pages/auth/SelectRole";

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

// REQUIRED — copy verbatim. Resolves the key from window.location.hostname so the
// same build serves multiple Clerk custom domains.
const clerkPubKey = publishableKeyFromHost(
  window.location.hostname,
  import.meta.env.VITE_CLERK_PUBLISHABLE_KEY,
);

// REQUIRED — copy verbatim. Empty in dev, auto-set in prod. Do NOT gate on env.
const clerkProxyUrl = import.meta.env.VITE_CLERK_PROXY_URL;

const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

const localization = {
  ...arSA,
  formFieldInputPlaceholder__emailAddress: "اكتب بريدك الإلكتروني",
  formFieldInputPlaceholder__password: "اكتب كلمة المرور",
  formFieldInputPlaceholder__emailAddress_username: "البريد الإلكتروني أو اسم المستخدم",
  formFieldInputPlaceholder__username: "اسم المستخدم",
  signIn: {
    ...arSA.signIn,
    start: {
      ...arSA.signIn?.start,
      title: "تسجيل الدخول",
      subtitle: "سجّل دخولك للمتابعة إلى EduSaaS",
    },
  },
  signUp: {
    ...arSA.signUp,
    start: {
      ...arSA.signUp?.start,
      title: "إنشاء حساب جديد",
      subtitle: "انضم إلى EduSaaS وابدأ رحلتك التعليمية",
    },
  },
};

function stripBase(path: string): string {
  return basePath && path.startsWith(basePath)
    ? path.slice(basePath.length) || "/"
    : path;
}

if (!clerkPubKey) {
  throw new Error("Missing VITE_CLERK_PUBLISHABLE_KEY in .env file");
}

const clerkAppearance = {
  theme: shadcn,
  cssLayerName: "clerk",
  options: {
    logoPlacement: "inside" as const,
    logoLinkUrl: basePath || "/",
    logoImageUrl: `${window.location.origin}${basePath}/logo.svg`,
  },
  variables: {
    colorPrimary: "#4f46e5",
    colorForeground: "#0f172a",
    colorMutedForeground: "#64748b",
    colorDanger: "#dc2626",
    colorBackground: "#ffffff",
    colorInput: "#ffffff",
    colorInputForeground: "#0f172a",
    colorNeutral: "#e2e8f0",
    fontFamily: "'Cairo', 'Inter', sans-serif",
    borderRadius: "0.75rem",
  },
  elements: {
    rootBox: "w-full flex justify-center",
    cardBox: "bg-white rounded-2xl w-[440px] max-w-full overflow-hidden shadow-xl",
    card: "!shadow-none !border-0 !bg-transparent !rounded-none",
    footer: "!shadow-none !border-0 !bg-transparent !rounded-none",
    headerTitle: "text-slate-900 font-bold",
    headerSubtitle: "text-slate-500",
    socialButtonsBlockButton: "border border-slate-200 hover:bg-slate-50",
    socialButtonsBlockButtonText: "text-slate-700 font-medium",
    formFieldLabel: "text-slate-700 font-medium",
    formFieldInput: "bg-white border border-slate-200 text-slate-900",
    formButtonPrimary: "bg-primary hover:bg-primary/90 text-white font-semibold",
    footerActionLink: "text-primary font-semibold hover:text-primary/80",
    footerActionText: "text-slate-500",
    dividerText: "text-slate-400",
    dividerLine: "bg-slate-200",
    identityPreviewEditButton: "text-primary",
    formFieldSuccessText: "text-emerald-600",
    formFieldErrorText: "text-red-600",
    alertText: "text-slate-700",
    logoBox: "justify-center",
    logoImage: "h-12 w-12",
    otpCodeFieldInput: "border border-slate-200 text-slate-900",
    main: "gap-4",
  },
};

function AppLoading() {
  return (
    <div className="flex min-h-[100dvh] items-center justify-center bg-slate-50 dark:bg-slate-950">
      <Loader2 className="h-8 w-8 animate-spin text-primary" />
    </div>
  );
}

function HomeRedirect() {
  const { isLoaded, isSignedIn, user } = useUser();
  if (!isLoaded) return <AppLoading />;
  if (!isSignedIn) return <Landing />;
  const role = getRoleFromUser(user);
  return <Redirect to={role ? roleHome(role) : "/select-role"} />;
}

function guard(Component: React.ComponentType, allow: AppRole[]) {
  return function Guarded() {
    return (
      <RequireAuth allow={allow}>
        <Component />
      </RequireAuth>
    );
  };
}

// Keeps the React Query cache fresh when the signed-in user changes.
function ClerkQueryClientCacheInvalidator() {
  const { addListener } = useClerk();
  const qc = useQueryClient();
  const prevUserIdRef = useRef<string | null | undefined>(undefined);

  useEffect(() => {
    const unsubscribe = addListener(({ user }) => {
      const userId = user?.id ?? null;
      if (
        prevUserIdRef.current !== undefined &&
        prevUserIdRef.current !== userId
      ) {
        qc.clear();
      }
      prevUserIdRef.current = userId;
    });
    return unsubscribe;
  }, [addListener, qc]);

  return null;
}

function Router() {
  return (
    <Switch>
      {/* Public */}
      <Route path="/" component={HomeRedirect} />
      <Route path="/login">{() => <Redirect to="/sign-in" />}</Route>
      <Route path="/explore" component={Explore} />
      <Route path="/teachers/:id" component={PublicTeacherSite} />
      <Route path="/centers/:id" component={PublicCenterSite} />
      <Route path="/sign-in/*?" component={SignInPage} />
      <Route path="/sign-up/*?" component={SignUpPage} />
      <Route path="/select-role" component={SelectRole} />

      {/* Admin */}
      <Route path="/admin" component={guard(AdminDashboard, ["admin"])} />
      <Route path="/admin/teachers" component={guard(AdminTeachers, ["admin"])} />
      <Route path="/admin/students" component={guard(AdminStudents, ["admin"])} />
      <Route path="/admin/centers" component={guard(AdminCenters, ["admin"])} />
      <Route path="/admin/subscriptions" component={guard(AdminSubscriptions, ["admin"])} />
      <Route path="/admin/analytics" component={guard(AdminAnalytics, ["admin"])} />
      <Route path="/admin/settings" component={guard(AdminSettings, ["admin"])} />

      {/* Teacher */}
      <Route path="/teacher" component={guard(TeacherDashboard, ["teacher"])} />
      <Route path="/teacher/students" component={guard(TeacherStudents, ["teacher"])} />
      <Route path="/teacher/lessons" component={guard(TeacherLessons, ["teacher"])} />
      <Route path="/teacher/exams" component={guard(TeacherExams, ["teacher"])} />
      <Route path="/teacher/live" component={guard(TeacherLive, ["teacher"])} />
      <Route path="/teacher/assignments" component={guard(TeacherAssignments, ["teacher"])} />
      <Route path="/teacher/analytics" component={guard(TeacherAnalytics, ["teacher"])} />
      <Route path="/teacher/ai" component={guard(TeacherAI, ["teacher"])} />
      <Route path="/teacher/groups" component={guard(TeacherGroups, ["teacher"])} />
      <Route path="/teacher/earnings" component={guard(TeacherEarnings, ["teacher"])} />

      {/* Student */}
      <Route path="/student" component={guard(StudentDashboard, ["student"])} />
      <Route path="/student/lessons" component={guard(StudentLessons, ["student"])} />
      <Route path="/student/exams" component={guard(StudentExams, ["student"])} />
      <Route path="/student/progress" component={guard(StudentProgress, ["student"])} />
      <Route path="/student/groups" component={guard(StudentGroups, ["student"])} />
      <Route path="/student/payments" component={guard(StudentPayments, ["student"])} />
      <Route path="/student/checkout" component={guard(Checkout, ["student"])} />
      <Route path="/student/receipt/:id" component={guard(Receipt, ["student"])} />

      {/* Parent */}
      <Route path="/parent" component={guard(ParentDashboard, ["parent"])} />
      <Route path="/parent/attendance" component={guard(ParentAttendance, ["parent"])} />
      <Route path="/parent/grades" component={guard(ParentGrades, ["parent"])} />
      <Route path="/parent/payments" component={guard(ParentPayments, ["parent"])} />
      <Route path="/parent/notifications" component={guard(ParentNotifications, ["parent"])} />

      <Route component={NotFound} />
    </Switch>
  );
}

function ClerkProviderWithRoutes() {
  const [, setLocation] = useLocation();

  return (
    <ClerkProvider
      publishableKey={clerkPubKey}
      proxyUrl={clerkProxyUrl}
      appearance={clerkAppearance}
      localization={localization}
      signInUrl={`${basePath}/sign-in`}
      signUpUrl={`${basePath}/sign-up`}
      routerPush={(to) => setLocation(stripBase(to))}
      routerReplace={(to) => setLocation(stripBase(to), { replace: true })}
    >
      <QueryClientProvider client={queryClient}>
        <ClerkQueryClientCacheInvalidator />
        <TooltipProvider>
          <Router />
          <Toaster />
        </TooltipProvider>
      </QueryClientProvider>
    </ClerkProvider>
  );
}

function App() {
  return (
    <WouterRouter base={basePath}>
      <ClerkProviderWithRoutes />
    </WouterRouter>
  );
}

export default App;
