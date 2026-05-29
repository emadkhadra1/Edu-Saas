export default function Slide08Market() {
  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#0b0e1f]" dir="rtl">
      <div className="absolute top-[-5vh] right-[-5vw] w-[45vw] h-[50vh] rounded-full bg-primary/10 blur-[8vw]" />
      <div className="absolute bottom-0 left-[-5vw] w-[35vw] h-[35vh] rounded-full bg-accent/8 blur-[7vw]" />

      <div className="absolute top-[5vh] left-[6vw]">
        <span className="font-body text-primary uppercase tracking-widest" style={{ fontSize: "1vw" }}>حجم السوق</span>
      </div>

      <div className="absolute top-[10vh] left-[6vw] w-[40vw]">
        <h2 className="font-display font-bold text-text" style={{ fontSize: "4.5vw", letterSpacing: "-0.02em", textWrap: "balance", lineHeight: 1.1 }}>
          سوق ضخم ومحتاج خدمة
        </h2>
        <p className="mt-[2vh] font-body text-muted" style={{ fontSize: "1.6vw", lineHeight: 1.6 }}>
          البنية التحتية للتعليم الإلكتروني في الشرق الأوسط وشمال أفريقيا متأخرة من 5 لـ 10 سنين عن الأسواق الغربية. ومفيش شركة واحدة سيطرت على قطاع أنظمة إدارة المعلمين بالعربية.
        </p>
      </div>

      {/* TAM / SAM / SOM circles */}
      <div className="absolute top-[10vh] right-[4vw] w-[46vw] h-[50vh] flex items-center justify-center">
        <div className="relative flex items-center justify-center">
          {/* TAM */}
          <div className="absolute w-[40vw] h-[40vw] rounded-full border border-primary/20 bg-primary/5 flex items-end justify-center pb-[2vh]">
            <div className="text-center">
              <div className="font-display font-bold text-primary" style={{ fontSize: "1.5vw" }}>TAM</div>
              <div className="font-display font-bold text-text" style={{ fontSize: "2.5vw" }}>42 مليار دولار</div>
              <div className="font-body text-muted" style={{ fontSize: "1vw" }}>أنظمة إدارة التعليم عالميًا</div>
            </div>
          </div>
          {/* SAM */}
          <div className="absolute w-[26vw] h-[26vw] rounded-full border border-accent/25 bg-accent/8 flex items-end justify-center pb-[1.5vh]">
            <div className="text-center">
              <div className="font-display font-bold text-accent" style={{ fontSize: "1.3vw" }}>SAM</div>
              <div className="font-display font-bold text-text" style={{ fontSize: "2.2vw" }}>8.4 مليار دولار</div>
              <div className="font-body text-muted" style={{ fontSize: "0.9vw" }}>التعليم الإلكتروني في الشرق الأوسط</div>
            </div>
          </div>
          {/* SOM */}
          <div className="w-[13vw] h-[13vw] rounded-full border border-amber/30 bg-amber/15 flex items-center justify-center">
            <div className="text-center">
              <div className="font-display font-bold text-amber" style={{ fontSize: "1.1vw" }}>SOM</div>
              <div className="font-display font-bold text-text" style={{ fontSize: "1.8vw" }}>850 مليون دولار</div>
              <div className="font-body text-muted" style={{ fontSize: "0.85vw" }}>الهدف بعد 3 سنين</div>
            </div>
          </div>
        </div>
      </div>

      {/* Key facts bottom */}
      <div className="absolute bottom-[5vh] left-[5vw] right-[5vw] flex gap-[3vw]">
        <div className="flex-1 rounded-[0.8vw] bg-white/[0.03] border border-white/8 px-[2vw] py-[1.5vh]">
          <div className="font-display font-bold text-text" style={{ fontSize: "2.5vw" }}>400 مليون</div>
          <div className="font-body text-muted" style={{ fontSize: "1.1vw" }}>متحدث بالعربية محرومين من أدوات تناسبهم</div>
        </div>
        <div className="flex-1 rounded-[0.8vw] bg-white/[0.03] border border-white/8 px-[2vw] py-[1.5vh]">
          <div className="font-display font-bold text-text" style={{ fontSize: "2.5vw" }}>32٪</div>
          <div className="font-body text-muted" style={{ fontSize: "1.1vw" }}>معدل نمو سنوي للتعليم الإلكتروني في الشرق الأوسط حتى 2028</div>
        </div>
        <div className="flex-1 rounded-[0.8vw] bg-white/[0.03] border border-white/8 px-[2vw] py-[1.5vh]">
          <div className="font-display font-bold text-text" style={{ fontSize: "2.5vw" }}>1.2 مليون</div>
          <div className="font-body text-muted" style={{ fontSize: "1.1vw" }}>مدرس خصوصي في مصر لوحدها</div>
        </div>
        <div className="flex-1 rounded-[0.8vw] bg-white/[0.03] border border-white/8 px-[2vw] py-[1.5vh]">
          <div className="font-display font-bold text-text" style={{ fontSize: "2.5vw" }}>0</div>
          <div className="font-body text-muted" style={{ fontSize: "1.1vw" }}>منصة إدارة معلمين عربية مهيمنة</div>
        </div>
      </div>
    </div>
  );
}
