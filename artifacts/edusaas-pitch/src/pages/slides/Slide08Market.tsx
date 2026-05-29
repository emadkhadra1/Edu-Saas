export default function Slide08Market() {
  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#0b0e1f]">
      <div className="absolute top-[-5vh] right-[-5vw] w-[45vw] h-[50vh] rounded-full bg-primary/10 blur-[8vw]" />
      <div className="absolute bottom-0 left-[-5vw] w-[35vw] h-[35vh] rounded-full bg-accent/8 blur-[7vw]" />

      <div className="absolute top-[5vh] left-[6vw]">
        <span className="font-body text-primary uppercase tracking-widest" style={{ fontSize: "1vw" }}>Market Opportunity</span>
      </div>

      <div className="absolute top-[10vh] left-[6vw] w-[40vw]">
        <h2 className="font-display font-bold text-text" style={{ fontSize: "4.5vw", letterSpacing: "-0.02em", textWrap: "balance", lineHeight: 1.1 }}>
          A massive, underserved market
        </h2>
        <p className="mt-[2vh] font-body text-muted" style={{ fontSize: "1.6vw", lineHeight: 1.6 }}>
          EdTech infrastructure in MENA is 5–10 years behind Western markets. No dominant player has captured the Arabic-first teacher ERP segment.
        </p>
      </div>

      {/* TAM / SAM / SOM circles */}
      <div className="absolute top-[10vh] right-[4vw] w-[46vw] h-[50vh] flex items-center justify-center">
        <div className="relative flex items-center justify-center">
          {/* TAM */}
          <div className="absolute w-[40vw] h-[40vw] rounded-full border border-primary/20 bg-primary/5 flex items-end justify-center pb-[2vh]">
            <div className="text-center">
              <div className="font-display font-bold text-primary" style={{ fontSize: "1.5vw" }}>TAM</div>
              <div className="font-display font-bold text-text" style={{ fontSize: "2.5vw" }}>$42B</div>
              <div className="font-body text-muted" style={{ fontSize: "1vw" }}>Global EdTech ERP</div>
            </div>
          </div>
          {/* SAM */}
          <div className="absolute w-[26vw] h-[26vw] rounded-full border border-accent/25 bg-accent/8 flex items-end justify-center pb-[1.5vh]">
            <div className="text-center">
              <div className="font-display font-bold text-accent" style={{ fontSize: "1.3vw" }}>SAM</div>
              <div className="font-display font-bold text-text" style={{ fontSize: "2.2vw" }}>$8.4B</div>
              <div className="font-body text-muted" style={{ fontSize: "0.9vw" }}>MENA EdTech</div>
            </div>
          </div>
          {/* SOM */}
          <div className="w-[13vw] h-[13vw] rounded-full border border-amber/30 bg-amber/15 flex items-center justify-center">
            <div className="text-center">
              <div className="font-display font-bold text-amber" style={{ fontSize: "1.1vw" }}>SOM</div>
              <div className="font-display font-bold text-text" style={{ fontSize: "1.8vw" }}>$850M</div>
              <div className="font-body text-muted" style={{ fontSize: "0.85vw" }}>Year 3 Target</div>
            </div>
          </div>
        </div>
      </div>

      {/* Key facts bottom */}
      <div className="absolute bottom-[5vh] left-[5vw] right-[5vw] flex gap-[3vw]">
        <div className="flex-1 rounded-[0.8vw] bg-white/[0.03] border border-white/8 px-[2vw] py-[1.5vh]">
          <div className="font-display font-bold text-text" style={{ fontSize: "2.5vw" }}>400M</div>
          <div className="font-body text-muted" style={{ fontSize: "1.1vw" }}>Arabic speakers underserved by existing tools</div>
        </div>
        <div className="flex-1 rounded-[0.8vw] bg-white/[0.03] border border-white/8 px-[2vw] py-[1.5vh]">
          <div className="font-display font-bold text-text" style={{ fontSize: "2.5vw" }}>32%</div>
          <div className="font-body text-muted" style={{ fontSize: "1.1vw" }}>MENA EdTech CAGR through 2028</div>
        </div>
        <div className="flex-1 rounded-[0.8vw] bg-white/[0.03] border border-white/8 px-[2vw] py-[1.5vh]">
          <div className="font-display font-bold text-text" style={{ fontSize: "2.5vw" }}>1.2M</div>
          <div className="font-body text-muted" style={{ fontSize: "1.1vw" }}>Private tutors in KSA and Egypt alone</div>
        </div>
        <div className="flex-1 rounded-[0.8vw] bg-white/[0.03] border border-white/8 px-[2vw] py-[1.5vh]">
          <div className="font-display font-bold text-text" style={{ fontSize: "2.5vw" }}>$0</div>
          <div className="font-body text-muted" style={{ fontSize: "1.1vw" }}>Dominant Arabic-first teacher ERP player</div>
        </div>
      </div>
    </div>
  );
}
