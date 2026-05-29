export default function Slide05AIFeatures() {
  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#080c1a]">
      {/* AI gradient background */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-accent/10" />
      <div className="absolute top-[20vh] right-[-5vw] w-[40vw] h-[60vh] rounded-full bg-primary/15 blur-[8vw]" />

      {/* Section label */}
      <div className="absolute top-[5vh] left-[6vw]">
        <span className="font-body text-primary uppercase tracking-widest" style={{ fontSize: "1vw" }}>AI Features</span>
      </div>

      {/* Left: headline + description */}
      <div className="absolute top-[10vh] left-[6vw] w-[40vw]">
        <h2 className="font-display font-bold text-text" style={{ fontSize: "4.5vw", letterSpacing: "-0.02em", textWrap: "balance", lineHeight: 1.1 }}>
          AI that saves teachers
          <span className="text-primary"> 10+ hours</span>
          <br />per week
        </h2>
        <p className="mt-[2.5vh] font-body text-muted" style={{ fontSize: "1.6vw", lineHeight: 1.6, textWrap: "pretty" }}>
          Built-in AI credits let teachers generate complete exams, assignments, lesson outlines, and quizzes in seconds — in Arabic or English.
        </p>

        {/* Credit system */}
        <div className="mt-[3vh] rounded-[1vw] bg-primary/10 border border-primary/20 px-[2vw] py-[1.5vh]">
          <div className="font-body text-primary/80 mb-[0.8vh]" style={{ fontSize: "1.1vw" }}>Monthly AI Credits by Plan</div>
          <div className="flex gap-[3vw]">
            <div>
              <div className="font-display font-bold text-text" style={{ fontSize: "2vw" }}>500</div>
              <div className="font-body text-muted" style={{ fontSize: "1vw" }}>Starter</div>
            </div>
            <div>
              <div className="font-display font-bold text-accent" style={{ fontSize: "2vw" }}>2,000</div>
              <div className="font-body text-muted" style={{ fontSize: "1vw" }}>Professional</div>
            </div>
            <div>
              <div className="font-display font-bold text-amber" style={{ fontSize: "2vw" }}>Unlimited</div>
              <div className="font-body text-muted" style={{ fontSize: "1vw" }}>Enterprise</div>
            </div>
          </div>
        </div>
      </div>

      {/* Right: AI capabilities */}
      <div className="absolute top-[8vh] right-[5vw] w-[48vw] flex flex-col gap-[2vh]">
        <div className="rounded-[1vw] bg-white/[0.05] border border-white/10 p-[2vw] flex gap-[2vw] items-start">
          <div className="w-[3.5vw] h-[3.5vw] rounded-[0.7vw] bg-accent/15 border border-accent/25 flex items-center justify-center shrink-0">
            <span style={{ fontSize: "1.8vw" }}>📝</span>
          </div>
          <div>
            <div className="font-display font-semibold text-text" style={{ fontSize: "1.4vw" }}>Exam Generation</div>
            <div className="font-body text-muted mt-[0.5vh]" style={{ fontSize: "1.15vw", lineHeight: 1.5 }}>
              Generate MCQ, essay, or mixed exams on any topic, subject, and difficulty. Full answer keys included.
            </div>
            <div className="mt-[0.8vh] font-body text-accent/60" style={{ fontSize: "1vw" }} dir="rtl">إنشاء اختبارات بالذكاء الاصطناعي</div>
          </div>
        </div>

        <div className="rounded-[1vw] bg-white/[0.05] border border-white/10 p-[2vw] flex gap-[2vw] items-start">
          <div className="w-[3.5vw] h-[3.5vw] rounded-[0.7vw] bg-primary/15 border border-primary/25 flex items-center justify-center shrink-0">
            <span style={{ fontSize: "1.8vw" }}>🤖</span>
          </div>
          <div>
            <div className="font-display font-semibold text-text" style={{ fontSize: "1.4vw" }}>AI Study Assistant</div>
            <div className="font-body text-muted mt-[0.5vh]" style={{ fontSize: "1.15vw", lineHeight: 1.5 }}>
              Students get an AI tutor that answers questions, explains concepts, and generates practice problems on demand.
            </div>
          </div>
        </div>

        <div className="rounded-[1vw] bg-white/[0.05] border border-white/10 p-[2vw] flex gap-[2vw] items-start">
          <div className="w-[3.5vw] h-[3.5vw] rounded-[0.7vw] bg-amber/10 border border-amber/20 flex items-center justify-center shrink-0">
            <span style={{ fontSize: "1.8vw" }}>📊</span>
          </div>
          <div>
            <div className="font-display font-semibold text-text" style={{ fontSize: "1.4vw" }}>Progress Insights</div>
            <div className="font-body text-muted mt-[0.5vh]" style={{ fontSize: "1.15vw", lineHeight: 1.5 }}>
              AI analyzes student performance patterns and flags at-risk students before they drop out.
            </div>
          </div>
        </div>

        <div className="rounded-[1vw] bg-white/[0.05] border border-white/10 p-[2vw] flex gap-[2vw] items-start">
          <div className="w-[3.5vw] h-[3.5vw] rounded-[0.7vw] bg-white/5 border border-white/10 flex items-center justify-center shrink-0">
            <span style={{ fontSize: "1.8vw" }}>✍️</span>
          </div>
          <div>
            <div className="font-display font-semibold text-text" style={{ fontSize: "1.4vw" }}>Lesson Outlines</div>
            <div className="font-body text-muted mt-[0.5vh]" style={{ fontSize: "1.15vw", lineHeight: 1.5 }}>
              Instantly generate structured lesson plans from a topic, grade level, and learning objective.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
