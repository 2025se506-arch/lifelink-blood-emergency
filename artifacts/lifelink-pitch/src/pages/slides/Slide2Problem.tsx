const noAnim = typeof window !== 'undefined' && window.location.pathname.endsWith('/allslides');
const ai = (i: number) => noAnim ? {} : { animation: `slideInLeft 0.6s ease-out ${0.2 + i * 0.12}s both` };

const BG = () => (
  <>
    <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)", backgroundSize: "2vw 2vh" }} />
    <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)", backgroundSize: "10vw 10vh" }} />
    <div style={{ position: "absolute", top: "3vh", left: "3vw", right: "3vw", bottom: "3vh", border: "1px solid rgba(255,255,255,0.2)" }} />
    <div style={{ position: "absolute", top: "5vh", left: "5vw", right: "5vw", bottom: "5vh", border: "0.5px solid rgba(255,255,255,0.1)" }} />
  </>
);

export default function Slide2Problem() {
  return (
    <div style={{ width: "100vw", height: "100vh", overflow: "hidden", background: "#1B3A5C", fontFamily: "'Inter', sans-serif", position: "relative", color: "#FFFFFF" }}>
      <BG />

      {/* Red stamp */}
      <div style={{ position: "absolute", top: "10vh", right: "7vw", border: "0.3vw solid #C91544", padding: "0.8vh 1.2vw", color: "#C91544", fontSize: "1.8vw", fontWeight: 700, transform: "rotate(15deg)", opacity: 0.75, letterSpacing: "0.15vw", fontFamily: "'Courier New', monospace", ...(noAnim ? {} : { animation: "fadeIn 0.8s ease-out 0.8s both" }) }}>
        CRITICAL
      </div>

      <div style={{ padding: "7vh 7vw", display: "flex", flexDirection: "column", height: "100%", justifyContent: "space-between", position: "relative", boxSizing: "border-box" }}>
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", ...(noAnim ? {} : { animation: "fadeIn 0.5s ease-out 0s both" }) }}>
          <div>
            <div style={{ fontSize: "0.7vw", textTransform: "uppercase", letterSpacing: "0.2em", opacity: 0.45 }}>Section 01</div>
            <div style={{ fontSize: "1vw", fontWeight: 600, fontFamily: "'Courier New', monospace" }}>PROBLEM STATEMENT</div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: "0.7vw", textTransform: "uppercase", letterSpacing: "0.2em", opacity: 0.45 }}>Ref No.</div>
            <div style={{ fontSize: "1vw", fontFamily: "'Courier New', monospace" }}>LL-PRB-002</div>
          </div>
        </div>

        {/* Content */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", marginTop: "2vh", marginBottom: "2vh" }}>
          <h2 style={{ fontSize: "3vw", fontWeight: 300, margin: "0 0 0.8vh 0", letterSpacing: "0.05em", ...(noAnim ? {} : { animation: "fadeInUp 0.6s ease-out 0.1s both" }) }}>
            BLOOD SHORTAGE CRISIS
          </h2>
          <div style={{ width: "6vw", height: "2px", background: "#C91544", marginBottom: "3vh", ...(noAnim ? {} : { animation: "fadeIn 0.5s ease-out 0.2s both" }) }} />

          {/* Problem items */}
          <div style={{ display: "flex", flexDirection: "column", gap: "1.2vh" }}>
            <div style={{ display: "flex", gap: "1.5vw", alignItems: "flex-start", border: "1px solid rgba(255,255,255,0.12)", padding: "1.4vh 1.5vw", background: "rgba(255,255,255,0.025)", ...ai(0) }}>
              <span style={{ color: "#C91544", fontFamily: "'Courier New', monospace", fontSize: "0.85vw", fontWeight: 700, minWidth: "3vw", paddingTop: "0.1vh" }}>01 /</span>
              <span style={{ fontSize: "1.2vw", fontWeight: 300, lineHeight: 1.4 }}>Millions of blood transfusions are needed every year across Pakistan and South Asia</span>
            </div>
            <div style={{ display: "flex", gap: "1.5vw", alignItems: "flex-start", border: "1px solid rgba(255,255,255,0.12)", padding: "1.4vh 1.5vw", background: "rgba(255,255,255,0.025)", ...ai(1) }}>
              <span style={{ color: "#C91544", fontFamily: "'Courier New', monospace", fontSize: "0.85vw", fontWeight: 700, minWidth: "3vw", paddingTop: "0.1vh" }}>02 /</span>
              <span style={{ fontSize: "1.2vw", fontWeight: 300, lineHeight: 1.4 }}>Hospital blood banks run dry — no centralised donor registry exists</span>
            </div>
            <div style={{ display: "flex", gap: "1.5vw", alignItems: "flex-start", border: "1px solid rgba(255,255,255,0.12)", padding: "1.4vh 1.5vw", background: "rgba(255,255,255,0.025)", ...ai(2) }}>
              <span style={{ color: "#C91544", fontFamily: "'Courier New', monospace", fontSize: "0.85vw", fontWeight: 700, minWidth: "3vw", paddingTop: "0.1vh" }}>03 /</span>
              <span style={{ fontSize: "1.2vw", fontWeight: 300, lineHeight: 1.4 }}>Families broadcast on WhatsApp during emergencies — no response, wrong blood group</span>
            </div>
            <div style={{ display: "flex", gap: "1.5vw", alignItems: "flex-start", border: "1px solid rgba(201,21,68,0.35)", padding: "1.4vh 1.5vw", background: "rgba(201,21,68,0.08)", ...ai(3) }}>
              <span style={{ color: "#C91544", fontFamily: "'Courier New', monospace", fontSize: "0.85vw", fontWeight: 700, minWidth: "3vw", paddingTop: "0.1vh" }}>04 /</span>
              <span style={{ fontSize: "1.2vw", fontWeight: 400, lineHeight: 1.4, color: "#FCA5A5" }}>Critical minutes lost = lives lost</span>
            </div>
            <div style={{ display: "flex", gap: "1.5vw", alignItems: "flex-start", border: "1px solid rgba(255,255,255,0.12)", padding: "1.4vh 1.5vw", background: "rgba(255,255,255,0.025)", ...ai(4) }}>
              <span style={{ color: "#C91544", fontFamily: "'Courier New', monospace", fontSize: "0.85vw", fontWeight: 700, minWidth: "3vw", paddingTop: "0.1vh" }}>05 /</span>
              <span style={{ fontSize: "1.2vw", fontWeight: 300, lineHeight: 1.4 }}>Rural areas have zero blood bank infrastructure</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div style={{ display: "flex", justifyContent: "space-between", borderTop: "0.5px solid rgba(255,255,255,0.2)", paddingTop: "1.5vh", ...(noAnim ? {} : { animation: "fadeIn 0.5s ease-out 0.9s both" }) }}>
          <div><div style={{ fontSize: "0.6vw", textTransform: "uppercase", letterSpacing: "0.15em", opacity: 0.4 }}>Status</div><div style={{ fontSize: "0.9vw", fontFamily: "'Courier New', monospace", color: "#FCA5A5" }}>UNRESOLVED</div></div>
          <div><div style={{ fontSize: "0.6vw", textTransform: "uppercase", letterSpacing: "0.15em", opacity: 0.4 }}>Impact</div><div style={{ fontSize: "0.9vw", fontFamily: "'Courier New', monospace" }}>230M PEOPLE</div></div>
          <div><div style={{ fontSize: "0.6vw", textTransform: "uppercase", letterSpacing: "0.15em", opacity: 0.4 }}>Page</div><div style={{ fontSize: "0.9vw", fontFamily: "'Courier New', monospace" }}>02</div></div>
        </div>
      </div>
    </div>
  );
}
