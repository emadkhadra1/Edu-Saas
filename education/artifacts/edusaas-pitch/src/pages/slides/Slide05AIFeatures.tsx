export default function Slide05AIFeatures() {
  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#080c1a]" dir="rtl">
      {/* AI gradient background */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-accent/10" />
      <div className="absolute top-[20vh] right-[-5vw] w-[40vw] h-[60vh] rounded-full bg-primary/15 blur-[8vw]" />

      {/* Section label */}
      <div className="absolute top-[5vh] left-[6vw]">
        <span className="font-body text-primary uppercase tracking-widest" style={{ fontSize: "1vw" }}>مزايا الذكاء الاصطناعي</span>
      </div>

      {/* Left: headline + description */}
      <div className="absolute top-[10vh] left-[6vw] w-[40vw]">
        <h2 className="font-display font-bold text-text" style={{ fontSize: "4.5vw", letterSpacing: "-0.02em", textWrap: "balance", lineHeight: 1.1 }}>
          ذكاء اصطناعي بيوفّر للمعلم
          <span className="text-primary"> أكتر من 10 ساعات</span>
          <br />أسبوعيًا
        </h2>
        <p className="mt-[2.5vh] font-body text-muted" style={{ fontSize: "1.6vw", lineHeight: 1.6, textWrap: "pretty" }}>
          رصيد الذكاء الاصطناعي المدمج بيخلي المعلم يولّد امتحانات كاملة وواجبات ومخططات دروس وكويزات في ثواني — بالعربية.
        </p>

        {/* Credit system */}
        <div className="mt-[3vh] rounded-[1vw] bg-primary/10 border border-primary/20 px-[2vw] py-[1.5vh]">
          <div className="font-body text-primary/80 mb-[0.8vh]" style={{ fontSize: "1.1vw" }}>رصيد الذكاء الاصطناعي الشهري حسب الباقة</div>
          <div className="flex gap-[3vw]">
            <div>
              <div className="font-display font-bold text-text" style={{ fontSize: "2vw" }}>500</div>
              <div className="font-body text-muted" style={{ fontSize: "1vw" }}>المبتدئ</div>
            </div>
            <div>
              <div className="font-display font-bold text-accent" style={{ fontSize: "2vw" }}>2,000</div>
              <div className="font-body text-muted" style={{ fontSize: "1vw" }}>الاحترافي</div>
            </div>
            <div>
              <div className="font-display font-bold text-amber" style={{ fontSize: "2vw" }}>بلا حدود</div>
              <div className="font-body text-muted" style={{ fontSize: "1vw" }}>المؤسسات</div>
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
            <div className="font-display font-semibold text-text" style={{ fontSize: "1.4vw" }}>إنشاء الامتحانات</div>
            <div className="font-body text-muted mt-[0.5vh]" style={{ fontSize: "1.15vw", lineHeight: 1.5 }}>
              ولّد امتحانات اختيار من متعدد أو مقالية أو مختلطة لأي موضوع ومادة ودرجة صعوبة. مع نموذج إجابة كامل.
            </div>
            <div className="mt-[0.8vh] font-body text-accent/60" style={{ fontSize: "1vw" }} dir="rtl">إنشاء اختبارات بالذكاء الاصطناعي</div>
          </div>
        </div>

        <div className="rounded-[1vw] bg-white/[0.05] border border-white/10 p-[2vw] flex gap-[2vw] items-start">
          <div className="w-[3.5vw] h-[3.5vw] rounded-[0.7vw] bg-primary/15 border border-primary/25 flex items-center justify-center shrink-0">
            <span style={{ fontSize: "1.8vw" }}>🤖</span>
          </div>
          <div>
            <div className="font-display font-semibold text-text" style={{ fontSize: "1.4vw" }}>المساعد الدراسي الذكي</div>
            <div className="font-body text-muted mt-[0.5vh]" style={{ fontSize: "1.15vw", lineHeight: 1.5 }}>
              الطلاب بيلاقوا مدرس ذكي بيرد على أسئلتهم ويشرح المفاهيم ويولّد تمارين حسب الطلب.
            </div>
          </div>
        </div>

        <div className="rounded-[1vw] bg-white/[0.05] border border-white/10 p-[2vw] flex gap-[2vw] items-start">
          <div className="w-[3.5vw] h-[3.5vw] rounded-[0.7vw] bg-amber/10 border border-amber/20 flex items-center justify-center shrink-0">
            <span style={{ fontSize: "1.8vw" }}>📊</span>
          </div>
          <div>
            <div className="font-display font-semibold text-text" style={{ fontSize: "1.4vw" }}>رؤى التقدم</div>
            <div className="font-body text-muted mt-[0.5vh]" style={{ fontSize: "1.15vw", lineHeight: 1.5 }}>
              الذكاء الاصطناعي بيحلل أنماط أداء الطلاب وبيحدد الطلاب المعرضين للتعثر قبل ما يسيبوا الدراسة.
            </div>
          </div>
        </div>

        <div className="rounded-[1vw] bg-white/[0.05] border border-white/10 p-[2vw] flex gap-[2vw] items-start">
          <div className="w-[3.5vw] h-[3.5vw] rounded-[0.7vw] bg-white/5 border border-white/10 flex items-center justify-center shrink-0">
            <span style={{ fontSize: "1.8vw" }}>✍️</span>
          </div>
          <div>
            <div className="font-display font-semibold text-text" style={{ fontSize: "1.4vw" }}>مخططات الدروس</div>
            <div className="font-body text-muted mt-[0.5vh]" style={{ fontSize: "1.15vw", lineHeight: 1.5 }}>
              أنشئ خطط دروس منظمة فورًا انطلاقًا من الموضوع والمرحلة الدراسية والأهداف التعليمية.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
