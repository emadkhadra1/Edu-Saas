export default function Slide03Solution() {
  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#0b0e1f]">
      {/* Background */}
      <div className="absolute top-[10vh] left-[40vw] w-[50vw] h-[70vh] rounded-full bg-accent/8 blur-[8vw]" />
      <div className="absolute top-0 left-0 w-full h-[0.15vh] bg-gradient-to-r from-transparent via-accent/50 to-transparent" />

      {/* Section label */}
      <div className="absolute top-[5vh] left-[6vw]">
        <span className="font-body text-accent uppercase tracking-widest" style={{ fontSize: "1vw" }}>The Solution</span>
      </div>

      {/* Headline */}
      <div className="absolute top-[10vh] left-[6vw] right-[6vw]">
        <h2 className="font-display font-bold text-text" style={{ fontSize: "4.5vw", letterSpacing: "-0.02em", textWrap: "balance" }}>
          One platform. Every tool a teacher needs.
        </h2>
      </div>

      {/* 6-feature grid */}
      <div className="absolute top-[28vh] left-[5vw] right-[5vw] grid grid-cols-3 gap-[2vw]">
        <div className="rounded-[1vw] bg-gradient-to-br from-primary/15 to-primary/5 border border-primary/20 p-[2vw]">
          <div className="font-display font-semibold text-text mb-[1vh]" style={{ fontSize: "1.5vw" }}>Student Management</div>
          <div className="font-body text-muted" style={{ fontSize: "1.15vw", lineHeight: 1.55 }}>
            Enroll, track attendance, monitor progress, and communicate with parents — all in one place.
          </div>
          <div className="mt-[1.5vh] font-body text-primary/60 text-right" style={{ fontSize: "1.1vw" }} dir="rtl">إدارة الطلاب</div>
        </div>

        <div className="rounded-[1vw] bg-gradient-to-br from-accent/15 to-accent/5 border border-accent/20 p-[2vw]">
          <div className="font-display font-semibold text-text mb-[1vh]" style={{ fontSize: "1.5vw" }}>Live Classes</div>
          <div className="font-body text-muted" style={{ fontSize: "1.15vw", lineHeight: 1.55 }}>
            Schedule, host, and record live sessions with built-in attendance and recording management.
          </div>
          <div className="mt-[1.5vh] font-body text-accent/60 text-right" style={{ fontSize: "1.1vw" }} dir="rtl">حصص مباشرة</div>
        </div>

        <div className="rounded-[1vw] bg-gradient-to-br from-amber/15 to-amber/5 border border-amber/20 p-[2vw]">
          <div className="font-display font-semibold text-text mb-[1vh]" style={{ fontSize: "1.5vw" }}>AI Exam Generator</div>
          <div className="font-body text-muted" style={{ fontSize: "1.15vw", lineHeight: 1.55 }}>
            Generate MCQ, essay, and mixed exams from any topic in seconds using built-in AI credits.
          </div>
          <div className="mt-[1.5vh] font-body text-amber/60 text-right" style={{ fontSize: "1.1vw" }} dir="rtl">توليد الاختبارات بالذكاء الاصطناعي</div>
        </div>

        <div className="rounded-[1vw] bg-white/[0.04] border border-white/10 p-[2vw]">
          <div className="font-display font-semibold text-text mb-[1vh]" style={{ fontSize: "1.5vw" }}>Centers ERP</div>
          <div className="font-body text-muted" style={{ fontSize: "1.15vw", lineHeight: 1.55 }}>
            Multi-branch center management: teachers, classrooms, billing, and performance dashboards.
          </div>
          <div className="mt-[1.5vh] font-body text-text/30 text-right" style={{ fontSize: "1.1vw" }} dir="rtl">نظام إدارة المراكز</div>
        </div>

        <div className="rounded-[1vw] bg-white/[0.04] border border-white/10 p-[2vw]">
          <div className="font-display font-semibold text-text mb-[1vh]" style={{ fontSize: "1.5vw" }}>Assignments & Exams</div>
          <div className="font-body text-muted" style={{ fontSize: "1.15vw", lineHeight: 1.55 }}>
            Assign, collect, auto-grade, and publish results with zero manual overhead.
          </div>
          <div className="mt-[1.5vh] font-body text-text/30 text-right" style={{ fontSize: "1.1vw" }} dir="rtl">واجبات واختبارات</div>
        </div>

        <div className="rounded-[1vw] bg-white/[0.04] border border-white/10 p-[2vw]">
          <div className="font-display font-semibold text-text mb-[1vh]" style={{ fontSize: "1.5vw" }}>Revenue Analytics</div>
          <div className="font-body text-muted" style={{ fontSize: "1.15vw", lineHeight: 1.55 }}>
            Real-time MRR, ARR, churn, and subscription insights. Know your business at a glance.
          </div>
          <div className="mt-[1.5vh] font-body text-text/30 text-right" style={{ fontSize: "1.1vw" }} dir="rtl">تحليلات الإيرادات</div>
        </div>
      </div>
    </div>
  );
}
