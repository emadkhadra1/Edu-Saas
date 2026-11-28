export default function Slide04HowItWorks() {
  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#0b0e1f]" dir="rtl">
      {/* Accent top line */}
      <div className="absolute top-0 left-0 w-full h-[0.15vh] bg-gradient-to-r from-transparent via-primary/50 to-transparent" />

      {/* Background glow */}
      <div className="absolute top-[30vh] left-[30vw] w-[40vw] h-[40vh] bg-primary/10 blur-[8vw] rounded-full" />

      {/* Section label */}
      <div className="absolute top-[5vh] left-[6vw]">
        <span className="font-body text-primary uppercase tracking-widest" style={{ fontSize: "1vw" }}>إزاي بتشتغل</span>
      </div>

      {/* Headline */}
      <div className="absolute top-[10vh] left-[6vw] right-[6vw]">
        <h2 className="font-display font-bold text-text" style={{ fontSize: "4.2vw", letterSpacing: "-0.02em" }}>
          ثلاثة أنواع مستخدمين. منصة واحدة متكاملة.
        </h2>
      </div>

      {/* Three role cards */}
      <div className="absolute top-[28vh] left-[5vw] right-[5vw] flex gap-[3vw]">
        {/* Admin */}
        <div className="flex-1 rounded-[1.2vw] border border-amber/20 bg-amber/5 overflow-hidden">
          <div className="px-[2.5vw] py-[2vh] border-b border-amber/15 flex items-center gap-[1vw]">
            <div className="w-[3vw] h-[3vw] rounded-[0.6vw] bg-amber/20 flex items-center justify-center">
              <span style={{ fontSize: "1.5vw" }}>🏫</span>
            </div>
            <div>
              <div className="font-display font-bold text-text" style={{ fontSize: "1.5vw" }}>المدير العام</div>
              <div className="font-body text-amber/70" style={{ fontSize: "1vw" }}>مالك المنصة / مدير المركز</div>
            </div>
          </div>
          <div className="px-[2.5vw] py-[2vh] flex flex-col gap-[1.5vh]">
            <div className="flex items-start gap-[0.8vw]">
              <div className="mt-[0.4vh] w-[0.5vw] h-[0.5vw] rounded-full bg-amber shrink-0" />
              <span className="font-body text-muted" style={{ fontSize: "1.2vw", lineHeight: 1.5 }}>إدارة كل المعلمين والطلاب والمراكز</span>
            </div>
            <div className="flex items-start gap-[0.8vw]">
              <div className="mt-[0.4vh] w-[0.5vw] h-[0.5vw] rounded-full bg-amber shrink-0" />
              <span className="font-body text-muted" style={{ fontSize: "1.2vw", lineHeight: 1.5 }}>تحليلات كاملة للإيرادات والاشتراكات</span>
            </div>
            <div className="flex items-start gap-[0.8vw]">
              <div className="mt-[0.4vh] w-[0.5vw] h-[0.5vw] rounded-full bg-amber shrink-0" />
              <span className="font-body text-muted" style={{ fontSize: "1.2vw", lineHeight: 1.5 }}>توزيع رصيد الذكاء الاصطناعي وإدارة الباقات</span>
            </div>
          </div>
        </div>

        {/* Teacher */}
        <div className="flex-1 rounded-[1.2vw] border border-accent/20 bg-accent/5 overflow-hidden">
          <div className="px-[2.5vw] py-[2vh] border-b border-accent/15 flex items-center gap-[1vw]">
            <div className="w-[3vw] h-[3vw] rounded-[0.6vw] bg-accent/20 flex items-center justify-center">
              <span style={{ fontSize: "1.5vw" }}>👩‍🏫</span>
            </div>
            <div>
              <div className="font-display font-bold text-text" style={{ fontSize: "1.5vw" }}>المعلم</div>
              <div className="font-body text-accent/70" style={{ fontSize: "1vw" }}>مدرس خصوصي / معلم مدرسة</div>
            </div>
          </div>
          <div className="px-[2.5vw] py-[2vh] flex flex-col gap-[1.5vh]">
            <div className="flex items-start gap-[0.8vw]">
              <div className="mt-[0.4vh] w-[0.5vw] h-[0.5vw] rounded-full bg-accent shrink-0" />
              <span className="font-body text-muted" style={{ fontSize: "1.2vw", lineHeight: 1.5 }}>إدارة الطلاب والدروس والحصص المباشرة</span>
            </div>
            <div className="flex items-start gap-[0.8vw]">
              <div className="mt-[0.4vh] w-[0.5vw] h-[0.5vw] rounded-full bg-accent shrink-0" />
              <span className="font-body text-muted" style={{ fontSize: "1.2vw", lineHeight: 1.5 }}>إنشاء امتحانات وواجبات بالذكاء الاصطناعي فورًا</span>
            </div>
            <div className="flex items-start gap-[0.8vw]">
              <div className="mt-[0.4vh] w-[0.5vw] h-[0.5vw] rounded-full bg-accent shrink-0" />
              <span className="font-body text-muted" style={{ fontSize: "1.2vw", lineHeight: 1.5 }}>متابعة الإيرادات ورسوم بيانية لأداء الطلاب</span>
            </div>
          </div>
        </div>

        {/* Student */}
        <div className="flex-1 rounded-[1.2vw] border border-primary/20 bg-primary/5 overflow-hidden">
          <div className="px-[2.5vw] py-[2vh] border-b border-primary/15 flex items-center gap-[1vw]">
            <div className="w-[3vw] h-[3vw] rounded-[0.6vw] bg-primary/20 flex items-center justify-center">
              <span style={{ fontSize: "1.5vw" }}>🎓</span>
            </div>
            <div>
              <div className="font-display font-bold text-text" style={{ fontSize: "1.5vw" }}>الطالب</div>
              <div className="font-body text-primary/70" style={{ fontSize: "1vw" }}>ابتدائي وثانوي، جامعي، تعليم الكبار</div>
            </div>
          </div>
          <div className="px-[2.5vw] py-[2vh] flex flex-col gap-[1.5vh]">
            <div className="flex items-start gap-[0.8vw]">
              <div className="mt-[0.4vh] w-[0.5vw] h-[0.5vw] rounded-full bg-primary shrink-0" />
              <span className="font-body text-muted" style={{ fontSize: "1.2vw", lineHeight: 1.5 }}>الوصول للدروس والامتحانات والواجبات</span>
            </div>
            <div className="flex items-start gap-[0.8vw]">
              <div className="mt-[0.4vh] w-[0.5vw] h-[0.5vw] rounded-full bg-primary shrink-0" />
              <span className="font-body text-muted" style={{ fontSize: "1.2vw", lineHeight: 1.5 }}>متابعة التقدم بشكل ممتع مع شارات ومكافآت</span>
            </div>
            <div className="flex items-start gap-[0.8vw]">
              <div className="mt-[0.4vh] w-[0.5vw] h-[0.5vw] rounded-full bg-primary shrink-0" />
              <span className="font-body text-muted" style={{ fontSize: "1.2vw", lineHeight: 1.5 }}>حضور الحصص المباشرة والمحافظة على الانتظام</span>
            </div>
          </div>
        </div>
      </div>

      {/* Connecting arrows hint */}
      <div className="absolute bottom-[8vh] left-0 right-0 flex justify-center">
        <div className="px-[2vw] py-[0.8vh] rounded-full bg-white/5 border border-white/10">
          <span className="font-body text-muted" style={{ fontSize: "1.1vw" }}>كل الأدوار مترابطة في مساحة عمل واحدة بالعربية بالكامل</span>
        </div>
      </div>
    </div>
  );
}
