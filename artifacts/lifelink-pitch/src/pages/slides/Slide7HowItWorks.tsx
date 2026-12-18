const noAnim = typeof window !== 'undefined' && window.location.pathname.endsWith('/allslides');
const as = (i: number) => noAnim ? {} : { animation: `slideInLeft 0.55s ease-out ${0.2 + i * 0.13}s both` };

const BG = () => (
  <>
    <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)", backgroundSize: "2vw 2vh" }} />
    <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)", backgroundSize: "10vw 10vh" }} />
    <div style={{ position: "absolute", top: "3vh", left: "3vw", right: "3vw", bottom: "3vh", border: "1px solid rgba(255,255,255,0.2)" }} />
    <div style={{ position: "absolute", top: "5vh", left: "5vw", right: "5vw", bottom: "5vh", border: "0.5px solid rgba(255,255,255,0.1)" }} />
  </>
);

const steps = [
  { n: "01", tag: "REGISTER", title: "Donor signs in with Google", desc: "Creates blood donor profile — blood group, city, area, phone, availability status", accent: false },
  { n: "02", tag: "REQUEST", title: "Patient creates blood request", desc: "System auto-finds compatible donors by blood group and city — alerts them instantly", accent: false },
  { n: "03", tag: "MATCH", title: "Donor accepts the request", desc: "Private match room opens — donor and patient chat directly, coordinate pickup", accent: true },
  { n: "04", tag: "SOS", title: "Family member in danger", desc: "One tap sends GPS email alert to entire family circle — 'Open in Google Maps' included", accent: false },
  { n: "05", tag: "ASSIST", title: "User describes symptoms", desc: "AI health assistant (Groq + Llama) responds in under 1 second — 24/7 guidance", accent: false },
];

export default function Slide7HowItWorks() {
  return (
    <div style={{ width: "100vw", height: "100vh", overflow: "hidden", background: "#1B3A5C", fontFamily: "'Inter', sans-serif", position: "relative", color: "#FFFFFF" }}>
      <BG />
      <div style={{ padding: "7vh 7vw", display: "flex", flexDirection: "column", height: "100%", justifyContent: "space-between", position: "relative", boxSizing: "border-box" }}>
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", ...(noAnim ? {} : { animation: "fadeIn 0.5s ease-out 0s both" }) }}>
          <div>
            <div style={{ fontSize: "0.7vw", textTransform: "uppercase", letterSpacing: "0.2em", opacity: 0.45 }}>Section 06</div>
            <div style={{ fontSize: "1vw", fontWeight: 600, fontFamily: "'Courier New', monospace" }}>OPERATIONAL FLOW</div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: "0.7vw", textTransform: "uppercase", letterSpacing: "0.2em", opacity: 0.45 }}>Ref No.</div>
            <div style={{ fontSize: "1vw", fontFamily: "'Courier New', monospace" }}>LL-OPS-007</div>
          </div>
        </div>

        {/* Content */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", gap: "1.1vh", marginTop: "1vh", marginBottom: "1vh" }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: "1.5vw", marginBottom: "1.5vh", ...(noAnim ? {} : { animation: "fadeInUp 0.5s ease-out 0.1s both" }) }}>
            <h2 style={{ fontSize: "2.6vw", fontWeight: 300, margin: 0, letterSpacing: "0.05em" }}>HOW IT WORKS</h2>
            <div style={{ height: "1px", flex: 1, background: "rgba(255,255,255,0.15)" }} />
          </div>

          {steps.map((step, i) => (
            <div key={step.n} style={{ display: "flex", gap: "0", alignItems: "stretch", border: step.accent ? "1px solid rgba(201,21,68,0.5)" : "1px solid rgba(255,255,255,0.12)", background: step.accent ? "rgba(201,21,68,0.07)" : "rgba(255,255,255,0.025)", ...as(i) }}>
              {/* Step number block */}
              <div style={{ width: "6vw", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", borderRight: step.accent ? "1px solid rgba(201,21,68,0.3)" : "1px solid rgba(255,255,255,0.1)", padding: "1.5vh 0", gap: "0.4vh", flexShrink: 0 }}>
                <span style={{ fontSize: "2vw", fontWeight: 700, fontFamily: "'Courier New', monospace", color: step.accent ? "#FCA5A5" : "#FFFFFF", lineHeight: 1 }}>{step.n}</span>
                <span style={{ fontSize: "0.6vw", fontFamily: "'Courier New', monospace", color: step.accent ? "#FCA5A5" : "#BAE6FD", letterSpacing: "0.12em", opacity: 0.8 }}>{step.tag}</span>
              </div>
              {/* Content */}
              <div style={{ flex: 1, padding: "1.5vh 1.5vw", display: "flex", flexDirection: "column", justifyContent: "center" }}>
                <div style={{ fontSize: "1.2vw", fontWeight: 600, marginBottom: "0.4vh" }}>{step.title}</div>
                <div style={{ fontSize: "1vw", opacity: 0.6, lineHeight: 1.45, fontWeight: 300 }}>{step.desc}</div>
              </div>
              {/* Arrow indicator */}
              {i < steps.length - 1 && (
                <div style={{ width: "3vw", display: "flex", alignItems: "center", justifyContent: "center", opacity: 0.3 }}>
                  <span style={{ fontSize: "1.2vw", fontFamily: "'Courier New', monospace" }}>{">"}</span>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Footer */}
        <div style={{ display: "flex", justifyContent: "space-between", borderTop: "0.5px solid rgba(255,255,255,0.2)", paddingTop: "1.5vh", ...(noAnim ? {} : { animation: "fadeIn 0.5s ease-out 1.1s both" }) }}>
          <div><div style={{ fontSize: "0.6vw", textTransform: "uppercase", letterSpacing: "0.15em", opacity: 0.4 }}>Flow Steps</div><div style={{ fontSize: "0.9vw", fontFamily: "'Courier New', monospace" }}>5 OPERATIONS</div></div>
          <div><div style={{ fontSize: "0.6vw", textTransform: "uppercase", letterSpacing: "0.15em", opacity: 0.4 }}>Site</div><div style={{ fontSize: "0.9vw", fontFamily: "'Courier New', monospace", color: "#BAE6FD" }}>lifelinks.site</div></div>
          <div><div style={{ fontSize: "0.6vw", textTransform: "uppercase", letterSpacing: "0.15em", opacity: 0.4 }}>Page</div><div style={{ fontSize: "0.9vw", fontFamily: "'Courier New', monospace" }}>07</div></div>
        </div>
      </div>
    </div>
  );
}
