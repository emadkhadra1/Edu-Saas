export default function Slide06Analytics() {
  const months = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس"];
  const revenue = [5400, 6600, 6300, 8000, 8700, 9600, 10500, 12000];
  const maxRev = 12000;
  const students = [1200, 1350, 1290, 1500, 1680, 1800, 1950, 2200];
  const maxSt = 2200;

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#0b0e1f]" dir="rtl">
      <div className="absolute top-0 right-0 w-[50vw] h-[40vh] bg-accent/8 blur-[8vw] rounded-full" />

      <div className="absolute top-[5vh] left-[6vw]">
        <span className="font-body text-accent uppercase tracking-widest" style={{ fontSize: "1vw" }}>تحليلات المنصة</span>
      </div>

      <div className="absolute top-[10vh] left-[6vw] right-[6vw]">
        <h2 className="font-display font-bold text-text" style={{ fontSize: "4vw", letterSpacing: "-0.02em" }}>
          رؤى لحظية لكل الأطراف
        </h2>
      </div>

      {/* Top stats */}
      <div className="absolute top-[25vh] left-[5vw] right-[5vw] flex gap-[2vw]">
        <div className="flex-1 rounded-[1vw] bg-white/[0.04] border border-white/10 px-[2vw] py-[1.8vh]">
          <div className="font-body text-muted mb-[0.5vh]" style={{ fontSize: "1.1vw" }}>الإيرادات الشهرية المتكررة</div>
          <div className="font-display font-bold text-accent" style={{ fontSize: "3vw" }}>12 مليون ج.م</div>
          <div className="font-body text-green-400 mt-[0.3vh]" style={{ fontSize: "1vw" }}>+24٪ مقارنة بالشهر اللي فات</div>
        </div>
        <div className="flex-1 rounded-[1vw] bg-white/[0.04] border border-white/10 px-[2vw] py-[1.8vh]">
          <div className="font-body text-muted mb-[0.5vh]" style={{ fontSize: "1.1vw" }}>الطلاب النشطين</div>
          <div className="font-display font-bold text-primary" style={{ fontSize: "3vw" }}>2,200</div>
          <div className="font-body text-green-400 mt-[0.3vh]" style={{ fontSize: "1vw" }}>+13٪ الشهر ده</div>
        </div>
        <div className="flex-1 rounded-[1vw] bg-white/[0.04] border border-white/10 px-[2vw] py-[1.8vh]">
          <div className="font-body text-muted mb-[0.5vh]" style={{ fontSize: "1.1vw" }}>متوسط نسبة الحضور</div>
          <div className="font-display font-bold text-amber" style={{ fontSize: "3vw" }}>87.4٪</div>
          <div className="font-body text-green-400 mt-[0.3vh]" style={{ fontSize: "1vw" }}>+3.2 نقطة مقارنة بالشهر اللي فات</div>
        </div>
        <div className="flex-1 rounded-[1vw] bg-white/[0.04] border border-white/10 px-[2vw] py-[1.8vh]">
          <div className="font-body text-muted mb-[0.5vh]" style={{ fontSize: "1.1vw" }}>المعلمين النشطين</div>
          <div className="font-display font-bold text-text" style={{ fontSize: "3vw" }}>184</div>
          <div className="font-body text-green-400 mt-[0.3vh]" style={{ fontSize: "1vw" }}>+8 الأسبوع ده</div>
        </div>
      </div>

      {/* Revenue chart */}
      <div className="absolute top-[52vh] left-[5vw] w-[56vw] h-[35vh] rounded-[1vw] bg-white/[0.03] border border-white/10 px-[2.5vw] pt-[2vh] pb-[3vh]">
        <div className="font-body text-muted mb-[1.5vh]" style={{ fontSize: "1.1vw" }}>الإيرادات (بالألف ج.م) — تطور 8 شهور</div>
        <div className="flex items-end gap-[1.2vw] h-[22vh]">
          {revenue.map((v, i) => (
            <div key={i} className="flex-1 flex flex-col items-center gap-[0.5vh]">
              <div className="w-full rounded-t-[0.3vw] bg-gradient-to-t from-accent/60 to-accent/30 transition-all"
                style={{ height: `${(v / maxRev) * 100}%` }} />
              <span className="font-body text-muted" style={{ fontSize: "0.85vw" }}>{months[i]}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Student growth chart */}
      <div className="absolute top-[52vh] right-[5vw] w-[32vw] h-[35vh] rounded-[1vw] bg-white/[0.03] border border-white/10 px-[2.5vw] pt-[2vh] pb-[3vh]">
        <div className="font-body text-muted mb-[1.5vh]" style={{ fontSize: "1.1vw" }}>نمو الطلاب</div>
        <div className="flex items-end gap-[1vw] h-[22vh]">
          {students.map((v, i) => (
            <div key={i} className="flex-1 flex flex-col items-center gap-[0.5vh]">
              <div className="w-full rounded-t-[0.3vw] bg-gradient-to-t from-primary/60 to-primary/30"
                style={{ height: `${(v / maxSt) * 100}%` }} />
              <span className="font-body text-muted" style={{ fontSize: "0.8vw" }}>{months[i]}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
