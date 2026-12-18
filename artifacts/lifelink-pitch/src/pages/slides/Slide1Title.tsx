const noAnim = typeof window !== 'undefined' && window.location.pathname.endsWith('/allslides');
const a = (delay: number, dur = 0.7) =>
  noAnim ? {} : { animation: `fadeInUp ${dur}s ease-out ${delay}s both` };

export default function Slide1Title() {
  return (
    <div style={{ width: "100vw", height: "100vh", overflow: "hidden", background: "#1B3A5C", fontFamily: "'Inter', sans-serif", position: "relative", color: "#FFFFFF" }}>
      {/* Fine grid */}
      <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)", backgroundSize: "2vw 2vh" }} />
      {/* Coarse grid */}
      <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)", backgroundSize: "10vw 10vh" }} />
      {/* Outer border */}
      <div style={{ position: "absolute", top: "3vh", left: "3vw", right: "3vw", bottom: "3vh", border: "1px solid rgba(255,255,255,0.2)" }} />
      {/* Inner border */}
      <div style={{ position: "absolute", top: "5vh", left: "5vw", right: "5vw", bottom: "5vh", border: "0.5px solid rgba(255,255,255,0.1)" }} />

      {/* Vertical red separator */}
      <div style={{ position: "absolute", right: "28vw", top: "3vh", bottom: "3vh", width: "1px", background: "rgba(201,21,68,0.3)" }} />

      {/* Blood drop illustration — right panel */}
      <div style={{ position: "absolute", right: "3vw", top: "50%", transform: "translateY(-50%)", width: "23vw", display: "flex", alignItems: "center", justifyContent: "center", ...(noAnim ? {} : { animation: "fadeIn 1.2s ease-out 0.3s both" }) }}>
        <svg width="100%" viewBox="0 0 220 290" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="110" cy="160" r="105" stroke="rgba(201,21,68,0.08)" strokeWidth="0.8" strokeDasharray="6 6" />
          <circle cx="110" cy="160" r="82" stroke="rgba(201,21,68,0.12)" strokeWidth="0.5" strokeDasharray="3 5" />
          <circle cx="110" cy="160" r="60" stroke="rgba(255,255,255,0.05)" strokeWidth="0.5" />
          <path d="M110 18C110 18 35 105 35 160C35 200.87 68.63 234 110 234C151.37 234 185 200.87 185 160C185 105 110 18 110 18Z" fill="rgba(201,21,68,0.18)" stroke="rgba(201,21,68,0.55)" strokeWidth="1.5" />
          <path d="M110 18C110 18 35 105 35 160C35 200.87 68.63 234 110 234C151.37 234 185 200.87 185 160C185 105 110 18 110 18Z" fill="none" stroke="rgba(201,21,68,0.2)" strokeWidth="1" strokeDasharray="5 5" />
          <line x1="110" y1="18" x2="110" y2="234" stroke="rgba(255,255,255,0.06)" strokeWidth="0.8" strokeDasharray="4 4" />
          <line x1="35" y1="160" x2="185" y2="160" stroke="rgba(255,255,255,0.06)" strokeWidth="0.8" strokeDasharray="4 4" />
          <circle cx="110" cy="160" r="6" fill="#C91544" opacity="0.9" />
          <circle cx="110" cy="160" r="12" fill="none" stroke="rgba(201,21,68,0.4)" strokeWidth="0.8" />
          <line x1="35" y1="258" x2="185" y2="258" stroke="rgba(255,255,255,0.2)" strokeWidth="0.5" />
          <line x1="35" y1="253" x2="35" y2="263" stroke="rgba(255,255,255,0.25)" strokeWidth="0.5" />
          <line x1="185" y1="253" x2="185" y2="263" stroke="rgba(255,255,255,0.25)" strokeWidth="0.5" />
          <text x="110" y="275" fill="rgba(255,255,255,0.25)" fontSize="9" textAnchor="middle" fontFamily="Courier New">150mm DIA</text>
          <text x="75" y="155" fill="rgba(201,21,68,0.5)" fontSize="8" fontFamily="Courier New">BLOOD</text>
          <text x="75" y="166" fill="rgba(201,21,68,0.5)" fontSize="8" fontFamily="Courier New">DROP</text>
          <line x1="35" y1="18" x2="35" y2="234" stroke="rgba(255,255,255,0.08)" strokeWidth="0.5" strokeDasharray="2 4" />
          <line x1="185" y1="18" x2="185" y2="234" stroke="rgba(255,255,255,0.08)" strokeWidth="0.5" strokeDasharray="2 4" />
        </svg>
      </div>

      {/* Main layout */}
      <div style={{ padding: "7vh 7vw", display: "flex", flexDirection: "column", height: "100%", justifyContent: "space-between", position: "relative", boxSizing: "border-box" }}>
        {/* Header row */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", ...(noAnim ? {} : { animation: "fadeIn 0.6s ease-out 0.1s both" }) }}>
          <div>
            <div style={{ fontSize: "0.7vw", textTransform: "uppercase", letterSpacing: "0.2em", opacity: 0.45 }}>Drawing No.</div>
            <div style={{ fontSize: "1vw", fontWeight: 600, fontFamily: "'Courier New', monospace" }}>LL-HCK-001</div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5vw" }}>
            <div style={{ width: "0.75vw", height: "0.75vw", background: "#C91544", borderRadius: "50%" }} />
            <span style={{ fontSize: "0.95vw", fontWeight: 700, letterSpacing: "0.15em", color: "#C91544", fontFamily: "'Courier New', monospace" }}>LIFELINK</span>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: "0.7vw", textTransform: "uppercase", letterSpacing: "0.2em", opacity: 0.45 }}>Date</div>
            <div style={{ fontSize: "1vw", fontFamily: "'Courier New', monospace" }}>2026-09-04</div>
          </div>
        </div>

        {/* Title block */}
        <div>
          <div style={{ fontSize: "0.75vw", textTransform: "uppercase", letterSpacing: "0.3em", opacity: 0.45, marginBottom: "1.5vh", ...a(0.15) }}>Project Title</div>
          <h1 style={{ fontSize: "6.5vw", fontWeight: 300, lineHeight: 0.88, margin: 0, letterSpacing: "0.04em", ...a(0.25) }}>LIFELINK</h1>
          <h1 style={{ fontSize: "6.5vw", fontWeight: 300, lineHeight: 0.88, margin: 0, letterSpacing: "0.04em", ...a(0.35) }}>BLOOD</h1>
          <h1 style={{ fontSize: "6.5vw", fontWeight: 300, lineHeight: 0.88, margin: "0 0 2vh", letterSpacing: "0.04em", ...a(0.45) }}>EMERGENCY</h1>
          <div style={{ width: "8vw", height: "2px", background: "#C91544", marginBottom: "2.5vh", ...a(0.55, 0.5) }} />
          <p style={{ fontSize: "1.3vw", opacity: 0.65, maxWidth: "38vw", lineHeight: 1.65, fontWeight: 300, margin: 0, ...a(0.65) }}>
            Real-time blood donation and emergency response platform — connecting donors with patients across Pakistan and South Asia.
          </p>
        </div>

        {/* Footer row */}
        <div style={{ display: "flex", justifyContent: "space-between", borderTop: "0.5px solid rgba(255,255,255,0.2)", paddingTop: "1.5vh", ...(noAnim ? {} : { animation: "fadeIn 0.6s ease-out 0.8s both" }) }}>
          <div>
            <div style={{ fontSize: "0.6vw", textTransform: "uppercase", letterSpacing: "0.15em", opacity: 0.4 }}>Prepared By</div>
            <div style={{ fontSize: "0.9vw", fontFamily: "'Courier New', monospace" }}>Team LifeLink</div>
          </div>
          <div>
            <div style={{ fontSize: "0.6vw", textTransform: "uppercase", letterSpacing: "0.15em", opacity: 0.4 }}>Classification</div>
            <div style={{ fontSize: "0.9vw", fontFamily: "'Courier New', monospace" }}>HACKATHON 2026</div>
          </div>
          <div>
            <div style={{ fontSize: "0.6vw", textTransform: "uppercase", letterSpacing: "0.15em", opacity: 0.4 }}>Site</div>
            <div style={{ fontSize: "0.9vw", fontFamily: "'Courier New', monospace", color: "#BAE6FD" }}>lifelinks.site</div>
          </div>
          <div>
            <div style={{ fontSize: "0.6vw", textTransform: "uppercase", letterSpacing: "0.15em", opacity: 0.4 }}>Scale</div>
            <div style={{ fontSize: "0.9vw", fontFamily: "'Courier New', monospace" }}>1:1</div>
          </div>
        </div>
      </div>
    </div>
  );
}
