const noAnim = typeof window !== 'undefined' && window.location.pathname.endsWith('/allslides');
const al = (i: number) => noAnim ? {} : { animation: `slideInLeft 0.5s ease-out ${0.25 + i * 0.1}s both` };
const ar = (i: number) => noAnim ? {} : { animation: `slideInRight 0.5s ease-out ${0.25 + i * 0.1}s both` };

const BG = () => (
  <>
    <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)", backgroundSize: "2vw 2vh" }} />
    <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)", backgroundSize: "10vw 10vh" }} />
    <div style={{ position: "absolute", top: "3vh", left: "3vw", right: "3vw", bottom: "3vh", border: "1px solid rgba(255,255,255,0.2)" }} />
    <div style={{ position: "absolute", top: "5vh", left: "5vw", right: "5vw", bottom: "5vh", border: "0.5px solid rgba(255,255,255,0.1)" }} />
  </>
);

export default function Slide9Admin() {
  return (
    <div style={{ width: "100vw", height: "100vh", overflow: "hidden", background: "#1B3A5C", fontFamily: "'Inter', sans-serif", position: "relative", color: "#FFFFFF" }}>
      <BG />
      <div style={{ padding: "7vh 7vw", display: "flex", flexDirection: "column", height: "100%", justifyContent: "space-between", position: "relative", boxSizing: "border-box" }}>
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", ...(noAnim ? {} : { animation: "fadeIn 0.5s ease-out 0s both" }) }}>
          <div>
            <div style={{ fontSize: "0.7vw", textTransform: "uppercase", letterSpacing: "0.2em", opacity: 0.45 }}>Section 08</div>
            <div style={{ fontSize: "1vw", fontWeight: 600, fontFamily: "'Courier New', monospace" }}>ADMIN AND AI SYSTEMS</div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: "0.7vw", textTransform: "uppercase", letterSpacing: "0.2em", opacity: 0.45 }}>Ref No.</div>
            <div style={{ fontSize: "1vw", fontFamily: "'Courier New', monospace" }}>LL-ADM-009</div>
          </div>
        </div>

        {/* Two-panel content */}
        <div style={{ flex: 1, display: "flex", gap: "2.5vw", marginTop: "1.5vh", marginBottom: "1.5vh" }}>
          {/* Left: Admin Panel */}
          <div style={{ flex: 3, display: "flex", flexDirection: "column" }}>
            <div style={{ border: "1px solid rgba(255,255,255,0.25)", padding: "1.2vh 1.5vw", background: "rgba(255,255,255,0.04)", marginBottom: "1.5vh", ...(noAnim ? {} : { animation: "fadeInUp 0.5s ease-out 0.1s both" }) }}>
              <div style={{ fontSize: "0.7vw", fontFamily: "'Courier New', monospace", color: "#BAE6FD", letterSpacing: "0.12em", marginBottom: "0.3vh" }}>SYS-01 / ADMIN PANEL</div>
              <div style={{ fontSize: "1.8vw", fontWeight: 300, letterSpacing: "0.05em" }}>PLATFORM CONTROL</div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "1vh", flex: 1 }}>
              <div style={{ display: "flex", gap: "1vw", alignItems: "flex-start", border: "1px solid rgba(255,255,255,0.12)", padding: "1.3vh 1.2vw", background: "rgba(255,255,255,0.025)", ...al(0) }}>
                <span style={{ color: "#BAE6FD", fontFamily: "'Courier New', monospace", fontSize: "0.75vw", minWidth: "3.5vw", paddingTop: "0.1vh" }}>ADM-01</span>
                <span style={{ fontSize: "1.05vw", fontWeight: 300, lineHeight: 1.4 }}>Overview: total donors, active requests, successful matches, city-wise stats</span>
              </div>
              <div style={{ display: "flex", gap: "1vw", alignItems: "flex-start", border: "1px solid rgba(255,255,255,0.12)", padding: "1.3vh 1.2vw", background: "rgba(255,255,255,0.025)", ...al(1) }}>
                <span style={{ color: "#BAE6FD", fontFamily: "'Courier New', monospace", fontSize: "0.75vw", minWidth: "3.5vw", paddingTop: "0.1vh" }}>ADM-02</span>
                <span style={{ fontSize: "1.05vw", fontWeight: 300, lineHeight: 1.4 }}>Users: all signed-in users with donor profile status visible</span>
              </div>
              <div style={{ display: "flex", gap: "1vw", alignItems: "flex-start", border: "1px solid rgba(255,255,255,0.12)", padding: "1.3vh 1.2vw", background: "rgba(255,255,255,0.025)", ...al(2) }}>
                <span style={{ color: "#BAE6FD", fontFamily: "'Courier New', monospace", fontSize: "0.75vw", minWidth: "3.5vw", paddingTop: "0.1vh" }}>ADM-03</span>
                <span style={{ fontSize: "1.05vw", fontWeight: 300, lineHeight: 1.4 }}>Hospitals: add, edit, delete records with live availability toggle</span>
              </div>
              <div style={{ display: "flex", gap: "1vw", alignItems: "flex-start", border: "1px solid rgba(255,255,255,0.12)", padding: "1.3vh 1.2vw", background: "rgba(255,255,255,0.025)", ...al(3) }}>
                <span style={{ color: "#BAE6FD", fontFamily: "'Courier New', monospace", fontSize: "0.75vw", minWidth: "3.5vw", paddingTop: "0.1vh" }}>ADM-04</span>
                <span style={{ fontSize: "1.05vw", fontWeight: 300, lineHeight: 1.4 }}>Settings: configure AI model and API key from dashboard</span>
              </div>
              <div style={{ display: "flex", gap: "1vw", alignItems: "flex-start", border: "1px solid rgba(201,21,68,0.35)", padding: "1.3vh 1.2vw", background: "rgba(201,21,68,0.06)", ...al(4) }}>
                <span style={{ color: "#FCA5A5", fontFamily: "'Courier New', monospace", fontSize: "0.75vw", minWidth: "3.5vw", paddingTop: "0.1vh" }}>ADM-05</span>
                <span style={{ fontSize: "1.05vw", fontWeight: 300, lineHeight: 1.4, color: "#FCA5A5" }}>Access: JWT + server-side email whitelist — admin-only enforcement</span>
              </div>
            </div>
          </div>

          {/* Divider */}
          <div style={{ width: "1px", background: "rgba(255,255,255,0.15)", flexShrink: 0, ...(noAnim ? {} : { animation: "fadeIn 0.5s ease-out 0.3s both" }) }} />

          {/* Right: AI Assistant */}
          <div style={{ flex: 2, display: "flex", flexDirection: "column" }}>
            <div style={{ border: "1px solid rgba(253,224,71,0.3)", padding: "1.2vh 1.5vw", background: "rgba(253,224,71,0.04)", marginBottom: "1.5vh", ...(noAnim ? {} : { animation: "fadeInUp 0.5s ease-out 0.1s both" }) }}>
              <div style={{ fontSize: "0.7vw", fontFamily: "'Courier New', monospace", color: "#FDE047", letterSpacing: "0.12em", marginBottom: "0.3vh" }}>SYS-02 / AI MODULE</div>
              <div style={{ fontSize: "1.8vw", fontWeight: 300, letterSpacing: "0.05em" }}>HEALTH ASSISTANT</div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "1vh" }}>
              <div style={{ border: "1px solid rgba(253,224,71,0.2)", padding: "1.3vh 1.2vw", background: "rgba(253,224,71,0.03)", ...ar(0) }}>
                <div style={{ fontSize: "0.7vw", fontFamily: "'Courier New', monospace", color: "#FDE047", marginBottom: "0.5vh" }}>ENGINE</div>
                <div style={{ fontSize: "1.05vw", fontWeight: 300 }}>Groq + Llama / Qwen — 500+ tokens per second inference</div>
              </div>
              <div style={{ border: "1px solid rgba(253,224,71,0.2)", padding: "1.3vh 1.2vw", background: "rgba(253,224,71,0.03)", ...ar(1) }}>
                <div style={{ fontSize: "0.7vw", fontFamily: "'Courier New', monospace", color: "#FDE047", marginBottom: "0.5vh" }}>INTERFACE</div>
                <div style={{ fontSize: "1.05vw", fontWeight: 300 }}>Quick symptom chips: fever, chest pain, blood-related conditions</div>
              </div>
              <div style={{ border: "1px solid rgba(253,224,71,0.2)", padding: "1.3vh 1.2vw", background: "rgba(253,224,71,0.03)", ...ar(2) }}>
                <div style={{ fontSize: "0.7vw", fontFamily: "'Courier New', monospace", color: "#FDE047", marginBottom: "0.5vh" }}>AVAILABILITY</div>
                <div style={{ fontSize: "1.05vw", fontWeight: 300 }}>First-level health guidance, available 24/7, open-source model</div>
              </div>

              {/* Stat box */}
              <div style={{ border: "1px solid rgba(134,239,172,0.3)", padding: "1.5vh 1.2vw", background: "rgba(134,239,172,0.05)", marginTop: "0.5vh", display: "flex", alignItems: "center", gap: "1.5vw", ...ar(3) }}>
                <div style={{ fontSize: "3vw", fontWeight: 700, fontFamily: "'Courier New', monospace", color: "#86EFAC", lineHeight: 1 }}>500+</div>
                <div>
                  <div style={{ fontSize: "0.75vw", color: "#86EFAC", fontFamily: "'Courier New', monospace" }}>TOKENS / SECOND</div>
                  <div style={{ fontSize: "0.9vw", opacity: 0.6, fontWeight: 300 }}>Groq inference speed</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div style={{ display: "flex", justifyContent: "space-between", borderTop: "0.5px solid rgba(255,255,255,0.2)", paddingTop: "1.5vh", ...(noAnim ? {} : { animation: "fadeIn 0.5s ease-out 1.1s both" }) }}>
          <div><div style={{ fontSize: "0.6vw", textTransform: "uppercase", letterSpacing: "0.15em", opacity: 0.4 }}>Systems</div><div style={{ fontSize: "0.9vw", fontFamily: "'Courier New', monospace" }}>2 SUBSYSTEMS</div></div>
          <div><div style={{ fontSize: "0.6vw", textTransform: "uppercase", letterSpacing: "0.15em", opacity: 0.4 }}>AI Model</div><div style={{ fontSize: "0.9vw", fontFamily: "'Courier New', monospace" }}>Groq / Llama</div></div>
          <div><div style={{ fontSize: "0.6vw", textTransform: "uppercase", letterSpacing: "0.15em", opacity: 0.4 }}>Page</div><div style={{ fontSize: "0.9vw", fontFamily: "'Courier New', monospace" }}>09</div></div>
        </div>
      </div>
    </div>
  );
}
