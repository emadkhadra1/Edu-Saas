export default function Slide10CTA() {
  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#0b0e1f]" dir="rtl">
      {/* Background gradients */}
      <div className="absolute inset-0">
        <div className="absolute top-[-15vh] left-[-15vw] w-[70vw] h-[70vh] rounded-full bg-primary/20 blur-[10vw]" />
        <div className="absolute bottom-[-10vh] right-[-10vw] w-[55vw] h-[55vh] rounded-full bg-accent/15 blur-[9vw]" />
        <div className="absolute top-[30vh] right-[15vw] w-[20vw] h-[20vh] rounded-full bg-amber/10 blur-[5vw]" />
      </div>

      {/* Grid */}
      <div className="absolute inset-0 opacity-[0.03]"
        style={{ backgroundImage: "linear-gradient(#fff 1px,transparent 1px),linear-gradient(90deg,#fff 1px,transparent 1px)", backgroundSize: "6vw 6vw" }} />

      {/* Top logo */}
      <div className="absolute top-[5vh] left-0 right-0 flex justify-center">
        <div className="flex items-center gap-[1vw]">
          <div className="w-[3vw] h-[3vw] rounded-[0.6vw] bg-gradient-to-br from-primary to-accent flex items-center justify-center">
            <span className="text-white font-display font-bold" style={{ fontSize: "1.5vw" }}>E</span>
          </div>
          <span className="font-display font-bold text-text" style={{ fontSize: "1.8vw" }}>EduSaaS</span>
        </div>
      </div>

      {/* Main message */}
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-[12vw]">
        <div className="mb-[2vh] px-[1.5vw] py-[0.6vh] rounded-full bg-green-500/10 border border-green-500/25 inline-block">
          <span className="text-green-400 font-body font-medium" style={{ fontSize: "1.1vw" }}>بنجمع: 200 مليون ج.م جولة Series A</span>
        </div>

        <h1 className="font-display font-extrabold text-text leading-[0.95]" style={{ fontSize: "7vw", letterSpacing: "-0.03em", textWrap: "balance" }}>
          انضموا لنا في بناء<br />
          <span className="bg-gradient-to-r from-primary via-accent to-amber bg-clip-text text-transparent">
            مستقبل التعليم
          </span>
        </h1>

        <p className="mt-[3vh] font-body text-muted max-w-[55vw]" style={{ fontSize: "1.8vw", lineHeight: 1.55, textWrap: "pretty" }}>
          بنجمع 200 مليون ج.م عشان نتوسع في 5 أسواق جديدة في الشرق الأوسط، ونضاعف فريق الهندسة، ونطلق EduSaaS Enterprise لشبكات المدارس والمؤسسات الحكومية.
        </p>

        {/* Arabic CTA */}
        <p className="mt-[1.5vh] font-body text-text/40" style={{ fontSize: "1.4vw" }} dir="rtl">
          ندعوكم للانضمام إلى رحلتنا في بناء مستقبل التعليم
        </p>

        {/* Contact */}
        <div className="mt-[4vh] flex gap-[4vw] items-center">
          <div className="text-center">
            <div className="font-body text-muted" style={{ fontSize: "1vw" }}>البريد الإلكتروني</div>
            <div className="font-body text-accent mt-[0.3vh]" style={{ fontSize: "1.4vw" }}>investors@edusaas.app</div>
          </div>
          <div className="w-px h-[4vh] bg-white/15" />
          <div className="text-center">
            <div className="font-body text-muted" style={{ fontSize: "1vw" }}>الموقع</div>
            <div className="font-body text-text mt-[0.3vh]" style={{ fontSize: "1.4vw" }}>edusaas.app</div>
          </div>
          <div className="w-px h-[4vh] bg-white/15" />
          <div className="text-center">
            <div className="font-body text-muted" style={{ fontSize: "1vw" }}>المقر الرئيسي</div>
            <div className="font-body text-text mt-[0.3vh]" style={{ fontSize: "1.4vw" }}>القاهرة، مصر</div>
          </div>
        </div>
      </div>

      {/* Bottom */}
      <div className="absolute bottom-[3vh] left-0 right-0 text-center">
        <span className="font-body text-muted/40" style={{ fontSize: "0.9vw" }}>
          سرّي · مخصص للمستثمرين فقط · مايو 2026
        </span>
      </div>
    </div>
  );
}
