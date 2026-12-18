const noAnim = typeof window !== 'undefined' && window.location.pathname.endsWith('/allslides');
const ai = (i: number) => noAnim ? {} : { animation: `scaleIn 0.45s ease-out ${0.15 + i * 0.08}s both` };

const BG = () => (
  <>
    <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)", backgroundSize: "2vw 2vh" }} />
    <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)", backgroundSize: "10vw 10vh" }} />
    <div style={{ position: "absolute", top: "3vh", left: "3vw", right: "3vw", bottom: "3vh", border: "1px solid rgba(255,255,255,0.2)" }} />
    <div style={{ position: "absolute", top: "5vh", left: "5vw", right: "5vw", bottom: "5vh", border: "0.5px solid rgba(255,255,255,0.1)" }} />
  </>
);

const features = [
  { code: "FEAT-01", tag: "BLOOD", label: "Donor Registration", detail: "Profile with blood group, city, age, availability" },
  { code: "FEAT-02", tag: "SOS", label: "Blood Request System", detail: "Unique request codes, compatible-donor alerts" },
  { code: "FEAT-03", tag: "CHAT", label: "Match Room Chat", detail: "Private real-time messaging between matched pairs" },
  { code: "FEAT-04", tag: "GPS", label: "Family SOS Alert", detail: "One tap sends GPS coordinates to all family" },
  { code: "FEAT-05", tag: "MEDS", label: "Elder Care", detail: "Medicine reminders, dose tracking, daily logs" },
  { code: "FEAT-06", tag: "HOSP", label: "Hospital Directory", detail: "Live bed capacity and oxygen status updates" },
  { code: "FEAT-07", tag: "AI", label: "AI Health Assistant", detail: "Groq Llama — 500+ tok/sec, 24/7 guidance" },
  { code: "FEAT-08", tag: "NOTIF", label: "Alerts & Notifications", detail: "Blood requests, matches, system alerts" },
  { code: "FEAT-09", tag: "I18N", label: "7 Languages + PWA", detail: "Urdu, Punjabi, Pashto, Sindhi, Balochi, CN" },
];

export default function Slide4Features() {
  return (
    <div style={{ width: "100vw", height: "100vh", overflow: "hidden", background: "#1B3A5C", fontFamily: "'Inter', sans-serif", position: "relative", color: "#FFFFFF" }}>
      <BG />
      <div style={{ padding: "7vh 7vw", display: "flex", flexDirection: "column", height: "100%", justifyContent: "space-between", position: "relative", boxSizing: "border-box" }}>
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", ...(noAnim ? {} : { animation: "fadeIn 0.5s ease-out 0s both" }) }}>
          <div>
            <div style={{ fontSize: "0.7vw", textTransform: "uppercase", letterSpacing: "0.2em", opacity: 0.45 }}>Section 03</div>
            <div style={{ fontSize: "1vw", fontWeight: 600, fontFamily: "'Courier New', monospace" }}>FEATURE SPECIFICATIONS</div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: "0.7vw", textTransform: "uppercase", letterSpacing: "0.2em", opacity: 0.45 }}>Ref No.</div>
            <div style={{ fontSize: "1vw", fontFamily: "'Courier New', monospace" }}>LL-FTR-004</div>
          </div>
        </div>

        {/* Grid */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", marginTop: "1.5vh", marginBottom: "1.5vh" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gridTemplateRows: "1fr 1fr 1fr", gap: "1vh 1.2vw", height: "68vh" }}>
            {features.map((f, i) => (
              <div key={f.code} style={{ border: "1px solid rgba(255,255,255,0.15)", padding: "1.5vh 1.4vw", background: "rgba(255,255,255,0.025)", display: "flex", flexDirection: "column", justifyContent: "space-between", ...ai(i) }}>
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1vh" }}>
                    <span style={{ fontSize: "0.65vw", fontFamily: "'Courier New', monospace", color: "#BAE6FD", letterSpacing: "0.1em" }}>{f.code}</span>
                    <span style={{ fontSize: "0.6vw", fontFamily: "'Courier New', monospace", color: "#C91544", border: "1px solid rgba(201,21,68,0.4)", padding: "0.2vh 0.5vw", letterSpacing: "0.08em" }}>{f.tag}</span>
                  </div>
                  <div style={{ fontSize: "1.15vw", fontWeight: 600, lineHeight: 1.25, marginBottom: "0.7vh" }}>{f.label}</div>
                  <div style={{ fontSize: "0.9vw", opacity: 0.55, lineHeight: 1.45, fontWeight: 300 }}>{f.detail}</div>
                </div>
                <div style={{ width: "100%", height: "1px", background: "rgba(255,255,255,0.08)", marginTop: "1vh" }} />
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div style={{ display: "flex", justifyContent: "space-between", borderTop: "0.5px solid rgba(255,255,255,0.2)", paddingTop: "1.5vh", ...(noAnim ? {} : { animation: "fadeIn 0.5s ease-out 1s both" }) }}>
          <div><div style={{ fontSize: "0.6vw", textTransform: "uppercase", letterSpacing: "0.15em", opacity: 0.4 }}>Features</div><div style={{ fontSize: "0.9vw", fontFamily: "'Courier New', monospace" }}>9 MODULES</div></div>
          <div><div style={{ fontSize: "0.6vw", textTransform: "uppercase", letterSpacing: "0.15em", opacity: 0.4 }}>Revision</div><div style={{ fontSize: "0.9vw", fontFamily: "'Courier New', monospace" }}>V1.0</div></div>
          <div><div style={{ fontSize: "0.6vw", textTransform: "uppercase", letterSpacing: "0.15em", opacity: 0.4 }}>Page</div><div style={{ fontSize: "0.9vw", fontFamily: "'Courier New', monospace" }}>04</div></div>
        </div>
      </div>
    </div>
  );
}
