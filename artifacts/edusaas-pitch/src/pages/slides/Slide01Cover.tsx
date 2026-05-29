export default function Slide01Cover() {
  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#0b0e1f]" dir="rtl">
      {/* Background gradient blobs */}
      <div className="absolute inset-0">
        <div className="absolute top-[-10vh] left-[-10vw] w-[55vw] h-[55vh] rounded-full bg-primary/20 blur-[8vw]" />
        <div className="absolute bottom-[-8vh] right-[-8vw] w-[45vw] h-[45vh] rounded-full bg-accent/15 blur-[7vw]" />
        <div className="absolute top-[20vh] right-[5vw] w-[25vw] h-[25vh] rounded-full bg-[#f59e0b]/10 blur-[5vw]" />
      </div>

      {/* Grid lines */}
      <div className="absolute inset-0 opacity-[0.04]"
        style={{ backgroundImage: "linear-gradient(#fff 1px,transparent 1px),linear-gradient(90deg,#fff 1px,transparent 1px)", backgroundSize: "6vw 6vw" }} />

      {/* Top bar */}
      <div className="absolute top-[4vh] left-[5vw] right-[5vw] flex items-center justify-between">
        <div className="flex items-center gap-[1vw]">
          <div className="w-[2.2vw] h-[2.2vw] rounded-[0.4vw] bg-gradient-to-br from-primary to-accent flex items-center justify-center">
            <span className="text-white font-display font-bold" style={{ fontSize: "1.1vw" }}>E</span>
          </div>
          <span className="font-display font-semibold text-text/80" style={{ fontSize: "1.2vw" }}>EduSaaS</span>
        </div>
        <div className="flex gap-[0.6vw]">
          <span className="px-[1vw] py-[0.4vh] rounded-full border border-accent/30 text-accent font-body" style={{ fontSize: "0.9vw" }}>2026</span>
          <span className="px-[1vw] py-[0.4vh] rounded-full bg-amber/20 text-amber font-body" style={{ fontSize: "0.9vw" }}>عرض للمستثمرين</span>
        </div>
      </div>

      {/* Main content */}
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-[10vw]">
        <div className="mb-[2vh] px-[1.5vw] py-[0.6vh] rounded-full bg-accent/10 border border-accent/25 inline-flex items-center gap-[0.5vw]">
          <div className="w-[0.5vw] h-[0.5vw] rounded-full bg-accent animate-pulse" />
          <span className="text-accent font-body font-medium" style={{ fontSize: "1.1vw" }}>للمعلم أولاً · بالذكاء الاصطناعي · باللغة العربية</span>
        </div>

        <h1 className="font-display font-extrabold text-text leading-[0.95]" style={{ fontSize: "8vw", textWrap: "balance", letterSpacing: "-0.03em" }}>
          نظام إدارة<br />
          <span className="bg-gradient-to-r from-primary via-accent to-accent bg-clip-text text-transparent">التعليم العصري</span>
        </h1>

        <p className="mt-[3vh] font-body text-muted max-w-[50vw]" style={{ fontSize: "1.8vw", lineHeight: 1.55, textWrap: "pretty" }}>
          EduSaaS بتساعد المعلمين والمراكز والمؤسسات في إدارة الطلاب وتقديم الحصص المباشرة وإنشاء الامتحانات بالذكاء الاصطناعي وتطوير شغلهم — كل ده من منصة واحدة.
        </p>

        {/* Arabic tagline */}
        <p className="mt-[2vh] font-body text-text/40" style={{ fontSize: "1.4vw" }} dir="rtl">
          منصة إدارة التعليم لجيل المستقبل
        </p>

        {/* Stats row */}
        <div className="mt-[5vh] flex gap-[5vw]">
          <div className="text-center">
            <div className="font-display font-bold text-accent" style={{ fontSize: "3.5vw" }}>50K+</div>
            <div className="font-body text-muted mt-[0.5vh]" style={{ fontSize: "1.1vw" }}>طالب نشط</div>
          </div>
          <div className="w-px bg-white/10" />
          <div className="text-center">
            <div className="font-display font-bold text-primary" style={{ fontSize: "3.5vw" }}>2,000+</div>
            <div className="font-body text-muted mt-[0.5vh]" style={{ fontSize: "1.1vw" }}>معلم</div>
          </div>
          <div className="w-px bg-white/10" />
          <div className="text-center">
            <div className="font-display font-bold text-amber" style={{ fontSize: "3.5vw" }}>100 مليون ج.م</div>
            <div className="font-body text-muted mt-[0.5vh]" style={{ fontSize: "1.1vw" }}>حجم تداول شهري</div>
          </div>
        </div>
      </div>

      {/* Bottom URL */}
      <div className="absolute bottom-[3vh] left-0 right-0 text-center">
        <span className="font-body text-muted/50" style={{ fontSize: "1vw" }}>edusaas.app</span>
      </div>
    </div>
  );
}
