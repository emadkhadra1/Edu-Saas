export default function Slide02Problem() {
  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#0d0f1a]">
      {/* Background accent */}
      <div className="absolute top-0 right-0 w-[40vw] h-[100vh] bg-gradient-to-l from-red-900/10 to-transparent" />
      <div className="absolute bottom-0 left-0 w-[30vw] h-[40vh] bg-primary/10 blur-[5vw]" />

      {/* Left column: heading */}
      <div className="absolute left-[6vw] top-[10vh] w-[38vw]">
        <div className="mb-[2vh]">
          <span className="font-body text-red-400 uppercase tracking-widest" style={{ fontSize: "1vw" }}>The Problem</span>
        </div>
        <h2 className="font-display font-bold text-text leading-[1.05]" style={{ fontSize: "5vw", textWrap: "balance", letterSpacing: "-0.02em" }}>
          Education is fragmented<br />
          <span className="text-red-400">and costly to manage</span>
        </h2>
        <p className="mt-[3vh] font-body text-muted" style={{ fontSize: "1.7vw", lineHeight: 1.6, textWrap: "pretty" }}>
          Teachers juggle WhatsApp groups, Excel sheets, and multiple apps to run their business. Centers pay for 4–5 separate tools. Students get a disjointed experience.
        </p>

        {/* Arabic mirror */}
        <p className="mt-[2vh] font-body text-text/30 text-right" style={{ fontSize: "1.3vw" }} dir="rtl">
          المعلمون يديرون أعمالهم عبر واتساب وإكسل وتطبيقات متعددة
        </p>
      </div>

      {/* Right column: pain cards */}
      <div className="absolute right-[5vw] top-[8vh] w-[48vw] flex flex-col gap-[2.5vh]">
        <div className="rounded-[1vw] bg-white/[0.04] border border-white/10 p-[2.5vw] flex items-start gap-[2vw]">
          <div className="shrink-0 w-[4vw] h-[4vw] rounded-[0.8vw] bg-red-500/15 border border-red-500/20 flex items-center justify-center">
            <span style={{ fontSize: "2vw" }}>📋</span>
          </div>
          <div>
            <div className="font-display font-semibold text-text" style={{ fontSize: "1.6vw" }}>No Unified Platform</div>
            <div className="font-body text-muted mt-[0.8vh]" style={{ fontSize: "1.25vw", lineHeight: 1.5 }}>
              Average teacher uses 4.2 separate tools: WhatsApp, Excel, Zoom, Google Forms, and a payment gateway.
            </div>
          </div>
        </div>

        <div className="rounded-[1vw] bg-white/[0.04] border border-white/10 p-[2.5vw] flex items-start gap-[2vw]">
          <div className="shrink-0 w-[4vw] h-[4vw] rounded-[0.8vw] bg-amber/10 border border-amber/20 flex items-center justify-center">
            <span style={{ fontSize: "2vw" }}>💸</span>
          </div>
          <div>
            <div className="font-display font-semibold text-text" style={{ fontSize: "1.6vw" }}>Revenue Leakage</div>
            <div className="font-body text-muted mt-[0.8vh]" style={{ fontSize: "1.25vw", lineHeight: 1.5 }}>
              30–40% of potential revenue is lost to manual tracking errors, missed payments, and poor student retention.
            </div>
          </div>
        </div>

        <div className="rounded-[1vw] bg-white/[0.04] border border-white/10 p-[2.5vw] flex items-start gap-[2vw]">
          <div className="shrink-0 w-[4vw] h-[4vw] rounded-[0.8vw] bg-primary/15 border border-primary/20 flex items-center justify-center">
            <span style={{ fontSize: "2vw" }}>🌍</span>
          </div>
          <div>
            <div className="font-display font-semibold text-text" style={{ fontSize: "1.6vw" }}>No Arabic-First Tool</div>
            <div className="font-body text-muted mt-[0.8vh]" style={{ fontSize: "1.25vw", lineHeight: 1.5 }}>
              400M Arabic speakers have no purpose-built, fully bilingual education ERP. Existing tools are poorly localized.
            </div>
          </div>
        </div>

        {/* Stat callout */}
        <div className="rounded-[1vw] bg-red-500/5 border border-red-500/15 px-[2.5vw] py-[1.5vh] flex items-center justify-between">
          <span className="font-body text-muted" style={{ fontSize: "1.2vw" }}>Private tutoring market in MENA</span>
          <span className="font-display font-bold text-red-400" style={{ fontSize: "2.5vw" }}>$8.4B</span>
        </div>
      </div>
    </div>
  );
}
