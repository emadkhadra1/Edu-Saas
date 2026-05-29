export default function Slide09Traction() {
  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#0b0e1f]">
      <div className="absolute inset-0 bg-gradient-to-tr from-green-900/10 via-transparent to-transparent" />
      <div className="absolute bottom-[10vh] right-[10vw] w-[30vw] h-[30vh] rounded-full bg-accent/10 blur-[6vw]" />

      <div className="absolute top-[5vh] left-[6vw]">
        <span className="font-body text-green-400 uppercase tracking-widest" style={{ fontSize: "1vw" }}>Traction</span>
      </div>

      <div className="absolute top-[10vh] left-[6vw] right-[6vw]">
        <h2 className="font-display font-bold text-text" style={{ fontSize: "4vw", letterSpacing: "-0.02em" }}>
          Growing fast. Profitable unit economics.
        </h2>
      </div>

      {/* Big metrics row */}
      <div className="absolute top-[25vh] left-[5vw] right-[5vw] flex gap-[2vw]">
        <div className="flex-1 rounded-[1vw] bg-gradient-to-b from-green-500/10 to-transparent border border-green-500/20 px-[2vw] py-[2.5vh]">
          <div className="font-body text-muted mb-[0.5vh]" style={{ fontSize: "1.1vw" }}>MRR (Current)</div>
          <div className="font-display font-black text-text" style={{ fontSize: "4.5vw", letterSpacing: "-0.03em" }}>SAR 940K</div>
          <div className="font-body text-green-400 mt-[0.5vh]" style={{ fontSize: "1.1vw" }}>+24% MoM · Started from 0 in Jan 2025</div>
        </div>
        <div className="flex-1 rounded-[1vw] bg-white/[0.04] border border-white/10 px-[2vw] py-[2.5vh]">
          <div className="font-body text-muted mb-[0.5vh]" style={{ fontSize: "1.1vw" }}>Active Teachers</div>
          <div className="font-display font-black text-text" style={{ fontSize: "4.5vw", letterSpacing: "-0.03em" }}>2,184</div>
          <div className="font-body text-green-400 mt-[0.5vh]" style={{ fontSize: "1.1vw" }}>Across KSA, Egypt, UAE, Jordan</div>
        </div>
        <div className="flex-1 rounded-[1vw] bg-white/[0.04] border border-white/10 px-[2vw] py-[2.5vh]">
          <div className="font-body text-muted mb-[0.5vh]" style={{ fontSize: "1.1vw" }}>Gross Margin</div>
          <div className="font-display font-black text-text" style={{ fontSize: "4.5vw", letterSpacing: "-0.03em" }}>78%</div>
          <div className="font-body text-green-400 mt-[0.5vh]" style={{ fontSize: "1.1vw" }}>Software-led, low COGS</div>
        </div>
      </div>

      {/* Milestones */}
      <div className="absolute top-[58vh] left-[5vw] right-[5vw]">
        <div className="font-body text-muted mb-[1.5vh]" style={{ fontSize: "1.1vw" }}>Key Milestones</div>
        <div className="flex gap-[0vw] items-stretch">
          <div className="flex-1 relative">
            <div className="h-[0.2vh] bg-gradient-to-r from-primary to-accent absolute top-[1.2vh] left-0 right-0" />
            <div className="relative z-10 flex flex-col items-center text-center">
              <div className="w-[2vh] h-[2vh] rounded-full bg-primary border-2 border-primary" />
              <div className="font-body text-muted mt-[1vh]" style={{ fontSize: "0.9vw" }}>Jan 2025</div>
              <div className="font-body text-text mt-[0.3vh]" style={{ fontSize: "1vw" }}>MVP Launch</div>
            </div>
          </div>
          <div className="flex-1 relative">
            <div className="h-[0.2vh] bg-accent/40 absolute top-[1.2vh] left-0 right-0" />
            <div className="relative z-10 flex flex-col items-center text-center">
              <div className="w-[2vh] h-[2vh] rounded-full bg-accent border-2 border-accent" />
              <div className="font-body text-muted mt-[1vh]" style={{ fontSize: "0.9vw" }}>Apr 2025</div>
              <div className="font-body text-text mt-[0.3vh]" style={{ fontSize: "1vw" }}>500 Teachers</div>
            </div>
          </div>
          <div className="flex-1 relative">
            <div className="h-[0.2vh] bg-accent/40 absolute top-[1.2vh] left-0 right-0" />
            <div className="relative z-10 flex flex-col items-center text-center">
              <div className="w-[2vh] h-[2vh] rounded-full bg-accent border-2 border-accent" />
              <div className="font-body text-muted mt-[1vh]" style={{ fontSize: "0.9vw" }}>Aug 2025</div>
              <div className="font-body text-text mt-[0.3vh]" style={{ fontSize: "1vw" }}>SAR 1M ARR</div>
            </div>
          </div>
          <div className="flex-1 relative">
            <div className="h-[0.2vh] bg-amber/40 absolute top-[1.2vh] left-0 right-0" />
            <div className="relative z-10 flex flex-col items-center text-center">
              <div className="w-[2vh] h-[2vh] rounded-full bg-amber border-2 border-amber" />
              <div className="font-body text-muted mt-[1vh]" style={{ fontSize: "0.9vw" }}>Dec 2025</div>
              <div className="font-body text-text mt-[0.3vh]" style={{ fontSize: "1vw" }}>AI Launch</div>
            </div>
          </div>
          <div className="flex-1 relative">
            <div className="relative z-10 flex flex-col items-center text-center">
              <div className="w-[2vh] h-[2vh] rounded-full bg-white/20 border-2 border-white/40 border-dashed" />
              <div className="font-body text-muted mt-[1vh]" style={{ fontSize: "0.9vw" }}>Today</div>
              <div className="font-body text-green-400 mt-[0.3vh]" style={{ fontSize: "1vw" }}>2,184 Teachers</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
