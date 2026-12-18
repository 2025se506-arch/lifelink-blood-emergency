const noAnim = typeof window !== 'undefined' && window.location.pathname.endsWith('/allslides');
const a = (delay: number) => noAnim ? {} : { animation: `fadeInUp 0.65s ease-out ${delay}s both` };

const BG = () => (
  <>
    <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)", backgroundSize: "2vw 2vh" }} />
    <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)", backgroundSize: "10vw 10vh" }} />
    <div style={{ position: "absolute", top: "3vh", left: "3vw", right: "3vw", bottom: "3vh", border: "1px solid rgba(255,255,255,0.2)" }} />
    <div style={{ position: "absolute", top: "5vh", left: "5vw", right: "5vw", bottom: "5vh", border: "0.5px solid rgba(255,255,255,0.1)" }} />
  </>
);

export default function Slide10Impact() {
  return (
    <div style={{ width: "100vw", height: "100vh", overflow: "hidden", background: "#1B3A5C", fontFamily: "'Inter', sans-serif", position: "relative", color: "#FFFFFF" }}>
      <BG />

      {/* Decorative large circle */}
      <div style={{ position: "absolute", right: "-5vw", top: "50%", transform: "translateY(-50%)", width: "45vw", height: "45vw", borderRadius: "50%", border: "1px solid rgba(201,21,68,0.12)", pointerEvents: "none", ...(noAnim ? {} : { animation: "fadeIn 1.2s ease-out 0.2s both" }) }} />
      <div style={{ position: "absolute", right: "-10vw", top: "50%", transform: "translateY(-50%)", width: "55vw", height: "55vw", borderRadius: "50%", border: "0.5px solid rgba(201,21,68,0.07)", pointerEvents: "none" }} />

      <div style={{ padding: "7vh 7vw", display: "flex", flexDirection: "column", height: "100%", justifyContent: "space-between", position: "relative", boxSizing: "border-box" }}>
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", ...(noAnim ? {} : { animation: "fadeIn 0.5s ease-out 0s both" }) }}>
          <div>
            <div style={{ fontSize: "0.7vw", textTransform: "uppercase", letterSpacing: "0.2em", opacity: 0.45 }}>Section 09</div>
            <div style={{ fontSize: "1vw", fontWeight: 600, fontFamily: "'Courier New', monospace" }}>IMPACT AND MISSION</div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: "0.7vw", textTransform: "uppercase", letterSpacing: "0.2em", opacity: 0.45 }}>Ref No.</div>
            <div style={{ fontSize: "1vw", fontFamily: "'Courier New', monospace" }}>LL-IMP-010</div>
          </div>
        </div>

        {/* Content */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", maxWidth: "60vw" }}>
          {/* Stat grid */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.5vh 2vw", marginBottom: "3.5vh" }}>
            <div style={{ border: "1px solid rgba(201,21,68,0.4)", padding: "1.8vh 1.5vw", background: "rgba(201,21,68,0.07)", ...a(0.15) }}>
              <div style={{ fontSize: "4vw", fontWeight: 700, fontFamily: "'Courier New', monospace", color: "#FCA5A5", lineHeight: 1, marginBottom: "0.5vh" }}>230M</div>
              <div style={{ fontSize: "0.75vw", color: "#FCA5A5", fontFamily: "'Courier New', monospace", letterSpacing: "0.1em" }}>PAKISTAN POPULATION</div>
            </div>
            <div style={{ border: "1px solid rgba(255,255,255,0.15)", padding: "1.8vh 1.5vw", background: "rgba(255,255,255,0.025)", ...a(0.25) }}>
              <div style={{ fontSize: "4vw", fontWeight: 700, fontFamily: "'Courier New', monospace", color: "#BAE6FD", lineHeight: 1, marginBottom: "0.5vh" }}>10 min</div>
              <div style={{ fontSize: "0.75vw", color: "#BAE6FD", fontFamily: "'Courier New', monospace", letterSpacing: "0.1em" }}>TARGET DONOR MATCH TIME</div>
            </div>
            <div style={{ border: "1px solid rgba(255,255,255,0.15)", padding: "1.8vh 1.5vw", background: "rgba(255,255,255,0.025)", ...a(0.35) }}>
              <div style={{ fontSize: "4vw", fontWeight: 700, fontFamily: "'Courier New', monospace", color: "#86EFAC", lineHeight: 1, marginBottom: "0.5vh" }}>7</div>
              <div style={{ fontSize: "0.75vw", color: "#86EFAC", fontFamily: "'Courier New', monospace", letterSpacing: "0.1em" }}>LANGUAGES SUPPORTED</div>
            </div>
            <div style={{ border: "1px solid rgba(255,255,255,0.15)", padding: "1.8vh 1.5vw", background: "rgba(255,255,255,0.025)", ...a(0.45) }}>
              <div style={{ fontSize: "4vw", fontWeight: 700, fontFamily: "'Courier New', monospace", color: "#FDE047", lineHeight: 1, marginBottom: "0.5vh" }}>30+</div>
              <div style={{ fontSize: "0.75vw", color: "#FDE047", fontFamily: "'Courier New', monospace", letterSpacing: "0.1em" }}>REST API ENDPOINTS</div>
            </div>
          </div>

          {/* Mission statement */}
          <div style={{ borderLeft: "3px solid #C91544", paddingLeft: "2vw", marginBottom: "2.5vh", ...a(0.55) }}>
            <div style={{ fontSize: "0.7vw", textTransform: "uppercase", letterSpacing: "0.2em", opacity: 0.5, marginBottom: "0.8vh", fontFamily: "'Courier New', monospace" }}>Mission Statement</div>
            <p style={{ fontSize: "1.8vw", fontWeight: 300, lineHeight: 1.45, margin: 0, letterSpacing: "0.02em" }}>
              When someone needs blood — LifeLink finds the donor.
            </p>
          </div>

          {/* Site + CTA boxes */}
          <div style={{ display: "flex", gap: "1.5vw", ...a(0.65) }}>
            <div style={{ border: "1px solid rgba(255,255,255,0.3)", padding: "1.5vh 2vw", background: "rgba(255,255,255,0.06)", display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
              <div style={{ fontSize: "0.65vw", textTransform: "uppercase", letterSpacing: "0.15em", opacity: 0.45, marginBottom: "0.5vh" }}>Live Site</div>
              <div style={{ fontSize: "1.2vw", fontFamily: "'Courier New', monospace", color: "#BAE6FD", fontWeight: 600 }}>lifelinks.site</div>
            </div>
            <div style={{ border: "1px solid rgba(201,21,68,0.4)", padding: "1.5vh 2vw", background: "rgba(201,21,68,0.1)", display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
              <div style={{ fontSize: "0.65vw", textTransform: "uppercase", letterSpacing: "0.15em", color: "#FCA5A5", opacity: 0.7, marginBottom: "0.5vh" }}>Hackathon 2026</div>
              <div style={{ fontSize: "1.2vw", fontFamily: "'Courier New', monospace", color: "#FCA5A5", fontWeight: 600 }}>Team LifeLink</div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div style={{ display: "flex", justifyContent: "space-between", borderTop: "0.5px solid rgba(255,255,255,0.2)", paddingTop: "1.5vh", ...(noAnim ? {} : { animation: "fadeIn 0.5s ease-out 1s both" }) }}>
          <div><div style={{ fontSize: "0.6vw", textTransform: "uppercase", letterSpacing: "0.15em", opacity: 0.4 }}>Status</div><div style={{ fontSize: "0.9vw", fontFamily: "'Courier New', monospace", color: "#86EFAC" }}>LIVE IN PRODUCTION</div></div>
          <div><div style={{ fontSize: "0.6vw", textTransform: "uppercase", letterSpacing: "0.15em", opacity: 0.4 }}>Site</div><div style={{ fontSize: "0.9vw", fontFamily: "'Courier New', monospace", color: "#BAE6FD" }}>lifelinks.site</div></div>
          <div><div style={{ fontSize: "0.6vw", textTransform: "uppercase", letterSpacing: "0.15em", opacity: 0.4 }}>Page</div><div style={{ fontSize: "0.9vw", fontFamily: "'Courier New', monospace" }}>10</div></div>
        </div>
      </div>
    </div>
  );
}
