export default function Slide07Pricing() {
  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#0b0e1f]" dir="rtl">
      <div className="absolute inset-0 bg-gradient-to-br from-amber/5 via-transparent to-transparent" />
      <div className="absolute top-[30vh] left-[20vw] w-[60vw] h-[50vh] rounded-full bg-amber/5 blur-[10vw]" />

      <div className="absolute top-[5vh] left-[6vw]">
        <span className="font-body text-amber uppercase tracking-widest" style={{ fontSize: "1vw" }}>الباقات</span>
      </div>

      <div className="absolute top-[10vh] left-[6vw] right-[6vw]">
        <h2 className="font-display font-bold text-text" style={{ fontSize: "4vw", letterSpacing: "-0.02em" }}>
          أسعار شفافة. مصممة للنمو.
        </h2>
        <p className="mt-[1vh] font-body text-muted" style={{ fontSize: "1.5vw" }}>
          اشتراكات حسب الاستخدام، بسعر لكل مقعد أو لكل طالب. كل الباقات متوفرة بالعربية.
        </p>
      </div>

      {/* Pricing cards */}
      <div className="absolute top-[28vh] left-[4vw] right-[4vw] flex gap-[2.5vw]">
        {/* Starter */}
        <div className="flex-1 rounded-[1.2vw] bg-white/[0.04] border border-white/10 px-[2.5vw] py-[3vh] flex flex-col">
          <div className="font-body text-muted uppercase tracking-wider mb-[1vh]" style={{ fontSize: "1vw" }}>المبتدئ</div>
          <div className="font-display font-bold text-text" style={{ fontSize: "4vw", letterSpacing: "-0.02em" }}>1,999 ج.م</div>
          <div className="font-body text-muted mb-[2vh]" style={{ fontSize: "1vw" }}>/شهريًا لكل معلم</div>
          <div className="h-px bg-white/10 mb-[2vh]" />
          <div className="flex flex-col gap-[1.2vh] flex-1">
            <div className="flex items-center gap-[0.8vw]">
              <div className="w-[0.7vw] h-[0.7vw] rounded-full bg-white/30 shrink-0" />
              <span className="font-body text-muted" style={{ fontSize: "1.1vw" }}>حتى 50 طالب</span>
            </div>
            <div className="flex items-center gap-[0.8vw]">
              <div className="w-[0.7vw] h-[0.7vw] rounded-full bg-white/30 shrink-0" />
              <span className="font-body text-muted" style={{ fontSize: "1.1vw" }}>500 رصيد ذكاء اصطناعي / شهر</span>
            </div>
            <div className="flex items-center gap-[0.8vw]">
              <div className="w-[0.7vw] h-[0.7vw] rounded-full bg-white/30 shrink-0" />
              <span className="font-body text-muted" style={{ fontSize: "1.1vw" }}>تحليلات أساسية</span>
            </div>
            <div className="flex items-center gap-[0.8vw]">
              <div className="w-[0.7vw] h-[0.7vw] rounded-full bg-white/30 shrink-0" />
              <span className="font-body text-muted" style={{ fontSize: "1.1vw" }}>حصص مباشرة (حتى 20 طالب)</span>
            </div>
          </div>
        </div>

        {/* Professional — highlighted */}
        <div className="flex-1 rounded-[1.2vw] bg-gradient-to-b from-accent/15 to-accent/5 border border-accent/30 px-[2.5vw] py-[3vh] flex flex-col relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-[0.3vh] bg-gradient-to-r from-transparent via-accent to-transparent" />
          <div className="absolute top-[2vh] right-[1.5vw] px-[0.8vw] py-[0.3vh] rounded-full bg-accent/20 border border-accent/30">
            <span className="font-body text-accent" style={{ fontSize: "0.9vw" }}>الأكثر طلبًا</span>
          </div>
          <div className="font-body text-accent uppercase tracking-wider mb-[1vh]" style={{ fontSize: "1vw" }}>الاحترافي</div>
          <div className="font-display font-bold text-text" style={{ fontSize: "4vw", letterSpacing: "-0.02em" }}>4,999 ج.م</div>
          <div className="font-body text-muted mb-[2vh]" style={{ fontSize: "1vw" }}>/شهريًا لكل معلم</div>
          <div className="h-px bg-accent/20 mb-[2vh]" />
          <div className="flex flex-col gap-[1.2vh] flex-1">
            <div className="flex items-center gap-[0.8vw]">
              <div className="w-[0.7vw] h-[0.7vw] rounded-full bg-accent shrink-0" />
              <span className="font-body text-text" style={{ fontSize: "1.1vw" }}>حتى 500 طالب</span>
            </div>
            <div className="flex items-center gap-[0.8vw]">
              <div className="w-[0.7vw] h-[0.7vw] rounded-full bg-accent shrink-0" />
              <span className="font-body text-text" style={{ fontSize: "1.1vw" }}>2,000 رصيد ذكاء اصطناعي / شهر</span>
            </div>
            <div className="flex items-center gap-[0.8vw]">
              <div className="w-[0.7vw] h-[0.7vw] rounded-full bg-accent shrink-0" />
              <span className="font-body text-text" style={{ fontSize: "1.1vw" }}>لوحة تحليلات كاملة</span>
            </div>
            <div className="flex items-center gap-[0.8vw]">
              <div className="w-[0.7vw] h-[0.7vw] rounded-full bg-accent shrink-0" />
              <span className="font-body text-text" style={{ fontSize: "1.1vw" }}>حصص مباشرة (حتى 100 طالب)</span>
            </div>
            <div className="flex items-center gap-[0.8vw]">
              <div className="w-[0.7vw] h-[0.7vw] rounded-full bg-accent shrink-0" />
              <span className="font-body text-text" style={{ fontSize: "1.1vw" }}>بوابة طلاب باسمك (وايت ليبل)</span>
            </div>
          </div>
        </div>

        {/* Center */}
        <div className="flex-1 rounded-[1.2vw] bg-gradient-to-b from-amber/10 to-amber/3 border border-amber/20 px-[2.5vw] py-[3vh] flex flex-col">
          <div className="font-body text-amber uppercase tracking-wider mb-[1vh]" style={{ fontSize: "1vw" }}>باقة المراكز</div>
          <div className="font-display font-bold text-text" style={{ fontSize: "4vw", letterSpacing: "-0.02em" }}>12,999 ج.م</div>
          <div className="font-body text-muted mb-[2vh]" style={{ fontSize: "1vw" }}>/شهريًا لكل فرع</div>
          <div className="h-px bg-amber/20 mb-[2vh]" />
          <div className="flex flex-col gap-[1.2vh] flex-1">
            <div className="flex items-center gap-[0.8vw]">
              <div className="w-[0.7vw] h-[0.7vw] rounded-full bg-amber shrink-0" />
              <span className="font-body text-text" style={{ fontSize: "1.1vw" }}>معلمين وطلاب بلا حدود</span>
            </div>
            <div className="flex items-center gap-[0.8vw]">
              <div className="w-[0.7vw] h-[0.7vw] rounded-full bg-amber shrink-0" />
              <span className="font-body text-text" style={{ fontSize: "1.1vw" }}>رصيد ذكاء اصطناعي بلا حدود</span>
            </div>
            <div className="flex items-center gap-[0.8vw]">
              <div className="w-[0.7vw] h-[0.7vw] rounded-full bg-amber shrink-0" />
              <span className="font-body text-text" style={{ fontSize: "1.1vw" }}>نظام إدارة متعدد الفروع</span>
            </div>
            <div className="flex items-center gap-[0.8vw]">
              <div className="w-[0.7vw] h-[0.7vw] rounded-full bg-amber shrink-0" />
              <span className="font-body text-text" style={{ fontSize: "1.1vw" }}>تأهيل مخصص واتفاقية مستوى خدمة</span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom note */}
      <div className="absolute bottom-[3vh] left-0 right-0 text-center">
        <span className="font-body text-muted/50" style={{ fontSize: "1.1vw" }}>
          كل الباقات بالجنيه المصري · الاشتراك السنوي عليه خصم 20٪ · تجربة مجانية 14 يوم
        </span>
      </div>
    </div>
  );
}
