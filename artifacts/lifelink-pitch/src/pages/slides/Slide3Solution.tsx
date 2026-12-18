const noAnim = typeof window !== 'undefined' && window.location.pathname.endsWith('/allslides');
const ai = (i: number) => noAnim ? {} : { animation: `scaleIn 0.5s ease-out ${0.25 + i * 0.1}s both` };

const BG = () => (
  <>
    <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)", backgroundSize: "2vw 2vh" }} />
    <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)", backgroundSize: "10vw 10vh" }} />
    <div style={{ position: "absolute", top: "3vh", left: "3vw", right: "3vw", bottom: "3vh", border: "1px solid rgba(255,255,255,0.2)" }} />
    <div style={{ position: "absolute", top: "5vh", left: "5vw", right: "5vw", bottom: "5vh", border: "0.5px solid rgba(255,255,255,0.1)" }} />
  </>
);

type BoxProps = { code: string; title: string; desc: string; i: number; accent?: boolean };
const Box = ({ code, title, desc, i, accent }: BoxProps) => (
  <div style={{ border: accent ? "1px solid rgba(201,21,68,0.5)" : "1px solid rgba(255,255,255,0.15)", padding: "1.5vh 1.4vw", background: accent ? "rgba(201,21,68,0.08)" : "rgba(255,255,255,0.025)", ...ai(i) }}>
    <div style={{ fontSize: "0.7vw", fontFamily: "'Courier New', monospace", color: accent ? "#FCA5A5" : "#BAE6FD", letterSpacing: "0.1em", marginBottom: "0.6vh" }}>{code}</div>
    <div style={{ fontSize: "1.15vw", fontWeight: 600, marginBottom: "0.5vh" }}>{title}</div>
    <div style={{ fontSize: "0.95vw", opacity: 0.6, lineHeight: 1.45, fontWeight: 300 }}>{desc}</div>
  </div>
);

export default function Slide3Solution() {
  return (
    <div style={{ width: "100vw", height: "100vh", overflow: "hidden", background: "#1B3A5C", fontFamily: "'Inter', sans-serif", position: "relative", color: "#FFFFFF" }}>
      <BG />
      <div style={{ padding: "7vh 7vw", display: "flex", flexDirection: "column", height: "100%", justifyContent: "space-between", position: "relative", boxSizing: "border-box" }}>
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", ...(noAnim ? {} : { animation: "fadeIn 0.5s ease-out 0s both" }) }}>
          <div>
            <div style={{ fontSize: "0.7vw", textTransform: "uppercase", letterSpacing: "0.2em", opacity: 0.45 }}>Section 02</div>
            <div style={{ fontSize: "1vw", fontWeight: 600, fontFamily: "'Courier New', monospace" }}>PROPOSED SOLUTION</div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: "0.7vw", textTransform: "uppercase", letterSpacing: "0.2em", opacity: 0.45 }}>Ref No.</div>
            <div style={{ fontSize: "1vw", fontFamily: "'Courier New', monospace" }}>LL-SOL-003</div>
          </div>
        </div>

        {/* Content */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", marginTop: "1.5vh", marginBottom: "1.5vh" }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: "1.5vw", marginBottom: "2.5vh", ...(noAnim ? {} : { animation: "fadeInUp 0.6s ease-out 0.1s both" }) }}>
            <h2 style={{ fontSize: "2.8vw", fontWeight: 300, margin: 0, letterSpacing: "0.05em" }}>LIFELINK PLATFORM</h2>
            <div style={{ height: "1px", flex: 1, background: "rgba(255,255,255,0.15)" }} />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "1.2vh 1.2vw" }}>
            <Box code="> CORE-01" title="Donor Registry" desc="Verified donors searchable by blood group, city, and real-time availability" i={0} accent />
            <Box code="> CORE-02" title="Blood Requests" desc="Emergency requests with unique codes, automatic compatible-donor alerts" i={1} />
            <Box code="> CORE-03" title="Match Room Chat" desc="Private encrypted chat between matched donor and requester" i={2} />
            <Box code="> CORE-04" title="Family SOS" desc="One-tap alert with live GPS coordinates emailed to entire family circle" i={3} accent />
            <Box code="> CORE-05" title="Hospital Directory" desc="Real-time bed and oxygen availability for hospitals across Pakistan" i={4} />
            <Box code="> CORE-06" title="AI Health Assistant" desc="Groq + Llama — 500+ tokens/sec first-level medical guidance, 24/7" i={5} />
            <Box code="> CORE-07" title="7-Language Support" desc="English, Urdu, Punjabi, Pashto, Sindhi, Balochi, Chinese" i={6} />
            <Box code="> CORE-08" title="Elder Care" desc="Medicine reminders, dose logs, and SOS for elderly family members" i={7} />
            <Box code="> CORE-09" title="PWA Offline Mode" desc="Critical features cached via Service Worker — works without internet" i={8} />
          </div>
        </div>

        {/* Footer */}
        <div style={{ display: "flex", justifyContent: "space-between", borderTop: "0.5px solid rgba(255,255,255,0.2)", paddingTop: "1.5vh", ...(noAnim ? {} : { animation: "fadeIn 0.5s ease-out 1s both" }) }}>
          <div><div style={{ fontSize: "0.6vw", textTransform: "uppercase", letterSpacing: "0.15em", opacity: 0.4 }}>Status</div><div style={{ fontSize: "0.9vw", fontFamily: "'Courier New', monospace", color: "#86EFAC" }}>DEPLOYED</div></div>
          <div><div style={{ fontSize: "0.6vw", textTransform: "uppercase", letterSpacing: "0.15em", opacity: 0.4 }}>Modules</div><div style={{ fontSize: "0.9vw", fontFamily: "'Courier New', monospace" }}>9 ACTIVE</div></div>
          <div><div style={{ fontSize: "0.6vw", textTransform: "uppercase", letterSpacing: "0.15em", opacity: 0.4 }}>Page</div><div style={{ fontSize: "0.9vw", fontFamily: "'Courier New', monospace" }}>03</div></div>
        </div>
      </div>
    </div>
  );
}
