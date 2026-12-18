const noAnim = typeof window !== 'undefined' && window.location.pathname.endsWith('/allslides');
const ai = (i: number) => noAnim ? {} : { animation: `slideInLeft 0.5s ease-out ${0.25 + i * 0.1}s both` };

const BG = () => (
  <>
    <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)", backgroundSize: "2vw 2vh" }} />
    <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)", backgroundSize: "10vw 10vh" }} />
    <div style={{ position: "absolute", top: "3vh", left: "3vw", right: "3vw", bottom: "3vh", border: "1px solid rgba(255,255,255,0.2)" }} />
    <div style={{ position: "absolute", top: "5vh", left: "5vw", right: "5vw", bottom: "5vh", border: "0.5px solid rgba(255,255,255,0.1)" }} />
  </>
);

const caps = [
  { code: "SW-01", text: "Service Worker caches critical app shell on first load" },
  { code: "SW-02", text: "Blood type compatibility guide available fully offline" },
  { code: "SW-03", text: "Hospital directory cached for offline access" },
  { code: "SW-04", text: "Medicine reminder data persisted locally" },
  { code: "SW-05", text: "Installable on Android and iOS home screens — no app store needed" },
  { code: "SW-06", text: "Offline-first design: core features survive zero connectivity" },
  { code: "SW-07", text: "Background sync queues actions until connection returns" },
];

export default function Slide8Offline() {
  return (
    <div style={{ width: "100vw", height: "100vh", overflow: "hidden", background: "#1B3A5C", fontFamily: "'Inter', sans-serif", position: "relative", color: "#FFFFFF" }}>
      <BG />
      <div style={{ padding: "7vh 7vw", display: "flex", flexDirection: "column", height: "100%", justifyContent: "space-between", position: "relative", boxSizing: "border-box" }}>
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", ...(noAnim ? {} : { animation: "fadeIn 0.5s ease-out 0s both" }) }}>
          <div>
            <div style={{ fontSize: "0.7vw", textTransform: "uppercase", letterSpacing: "0.2em", opacity: 0.45 }}>Section 07</div>
            <div style={{ fontSize: "1vw", fontWeight: 600, fontFamily: "'Courier New', monospace" }}>OFFLINE CAPABILITIES</div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: "0.7vw", textTransform: "uppercase", letterSpacing: "0.2em", opacity: 0.45 }}>Ref No.</div>
            <div style={{ fontSize: "1vw", fontFamily: "'Courier New', monospace" }}>LL-PWA-008</div>
          </div>
        </div>

        {/* Content */}
        <div style={{ flex: 1, display: "flex", gap: "3vw", marginTop: "1.5vh", marginBottom: "1.5vh" }}>
          {/* Left: capabilities */}
          <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
            <h2 style={{ fontSize: "2.6vw", fontWeight: 300, margin: "0 0 0.6vh 0", letterSpacing: "0.05em", ...(noAnim ? {} : { animation: "fadeInUp 0.6s ease-out 0.1s both" }) }}>
              PWA / OFFLINE-FIRST
            </h2>
            <div style={{ width: "6vw", height: "2px", background: "#C91544", marginBottom: "2.5vh", ...(noAnim ? {} : { animation: "fadeIn 0.4s ease-out 0.2s both" }) }} />
            <div style={{ display: "flex", flexDirection: "column", gap: "1vh" }}>
              {caps.map((c, i) => (
                <div key={c.code} style={{ display: "flex", gap: "1.2vw", alignItems: "flex-start", padding: "1vh 1.2vw", border: "1px solid rgba(255,255,255,0.1)", background: "rgba(255,255,255,0.02)", ...ai(i) }}>
                  <span style={{ fontSize: "0.7vw", fontFamily: "'Courier New', monospace", color: "#BAE6FD", minWidth: "4vw", paddingTop: "0.15vh" }}>{c.code}</span>
                  <span style={{ fontSize: "1.05vw", fontWeight: 300, lineHeight: 1.4 }}>{c.text}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right: blueprint circle diagram */}
          <div style={{ width: "26vw", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, ...(noAnim ? {} : { animation: "fadeIn 0.8s ease-out 0.5s both" }) }}>
            <svg width="100%" viewBox="0 0 260 260" fill="none" xmlns="http://www.w3.org/2000/svg">
              {/* Outer rings */}
              <circle cx="130" cy="130" r="120" stroke="rgba(255,255,255,0.07)" strokeWidth="0.8" strokeDasharray="5 5" />
              <circle cx="130" cy="130" r="100" stroke="rgba(255,255,255,0.1)" strokeWidth="0.5" />
              <circle cx="130" cy="130" r="78" stroke="rgba(186,230,253,0.2)" strokeWidth="1" />
              <circle cx="130" cy="130" r="55" stroke="rgba(186,230,253,0.35)" strokeWidth="1" />
              {/* Cross lines */}
              <line x1="10" y1="130" x2="250" y2="130" stroke="rgba(255,255,255,0.07)" strokeWidth="0.5" strokeDasharray="4 4" />
              <line x1="130" y1="10" x2="130" y2="250" stroke="rgba(255,255,255,0.07)" strokeWidth="0.5" strokeDasharray="4 4" />
              {/* Center */}
              <circle cx="130" cy="130" r="36" fill="rgba(186,230,253,0.06)" stroke="rgba(186,230,253,0.4)" strokeWidth="1.5" />
              <text x="130" y="125" fill="#BAE6FD" fontSize="9" textAnchor="middle" fontFamily="Courier New" fontWeight="bold">SERVICE</text>
              <text x="130" y="137" fill="#BAE6FD" fontSize="9" textAnchor="middle" fontFamily="Courier New" fontWeight="bold">WORKER</text>
              {/* Labels around ring */}
              <text x="130" y="48" fill="rgba(255,255,255,0.45)" fontSize="8" textAnchor="middle" fontFamily="Courier New">CACHE API</text>
              <text x="222" y="133" fill="rgba(255,255,255,0.45)" fontSize="8" textAnchor="start" fontFamily="Courier New">LOCAL DB</text>
              <text x="130" y="220" fill="rgba(255,255,255,0.45)" fontSize="8" textAnchor="middle" fontFamily="Courier New">BG SYNC</text>
              <text x="18" y="133" fill="rgba(255,255,255,0.45)" fontSize="8" textAnchor="start" fontFamily="Courier New">INSTALL</text>
              {/* Dots */}
              <circle cx="130" cy="52" r="3" fill="#BAE6FD" opacity="0.5" />
              <circle cx="208" cy="130" r="3" fill="#BAE6FD" opacity="0.5" />
              <circle cx="130" cy="208" r="3" fill="#BAE6FD" opacity="0.5" />
              <circle cx="52" cy="130" r="3" fill="#BAE6FD" opacity="0.5" />
            </svg>
          </div>
        </div>

        {/* Footer */}
        <div style={{ display: "flex", justifyContent: "space-between", borderTop: "0.5px solid rgba(255,255,255,0.2)", paddingTop: "1.5vh", ...(noAnim ? {} : { animation: "fadeIn 0.5s ease-out 1.1s both" }) }}>
          <div><div style={{ fontSize: "0.6vw", textTransform: "uppercase", letterSpacing: "0.15em", opacity: 0.4 }}>Standard</div><div style={{ fontSize: "0.9vw", fontFamily: "'Courier New', monospace" }}>PWA / SW API</div></div>
          <div><div style={{ fontSize: "0.6vw", textTransform: "uppercase", letterSpacing: "0.15em", opacity: 0.4 }}>Platforms</div><div style={{ fontSize: "0.9vw", fontFamily: "'Courier New', monospace" }}>Android + iOS</div></div>
          <div><div style={{ fontSize: "0.6vw", textTransform: "uppercase", letterSpacing: "0.15em", opacity: 0.4 }}>Page</div><div style={{ fontSize: "0.9vw", fontFamily: "'Courier New', monospace" }}>08</div></div>
        </div>
      </div>
    </div>
  );
}
