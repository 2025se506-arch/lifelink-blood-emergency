const noAnim = typeof window !== 'undefined' && window.location.pathname.endsWith('/allslides');
const al = (i: number) => noAnim ? {} : { animation: `fadeInUp 0.6s ease-out ${0.2 + i * 0.15}s both` };

const BG = () => (
  <>
    <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)", backgroundSize: "2vw 2vh" }} />
    <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)", backgroundSize: "10vw 10vh" }} />
    <div style={{ position: "absolute", top: "3vh", left: "3vw", right: "3vw", bottom: "3vh", border: "1px solid rgba(255,255,255,0.2)" }} />
    <div style={{ position: "absolute", top: "5vh", left: "5vw", right: "5vw", bottom: "5vh", border: "0.5px solid rgba(255,255,255,0.1)" }} />
  </>
);

export default function Slide5Architecture() {
  return (
    <div style={{ width: "100vw", height: "100vh", overflow: "hidden", background: "#1B3A5C", fontFamily: "'Inter', sans-serif", position: "relative", color: "#FFFFFF" }}>
      <BG />
      <div style={{ padding: "7vh 7vw", display: "flex", flexDirection: "column", height: "100%", justifyContent: "space-between", position: "relative", boxSizing: "border-box" }}>
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", ...(noAnim ? {} : { animation: "fadeIn 0.5s ease-out 0s both" }) }}>
          <div>
            <div style={{ fontSize: "0.7vw", textTransform: "uppercase", letterSpacing: "0.2em", opacity: 0.45 }}>Section 04</div>
            <div style={{ fontSize: "1vw", fontWeight: 600, fontFamily: "'Courier New', monospace" }}>SYSTEM ARCHITECTURE</div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: "0.7vw", textTransform: "uppercase", letterSpacing: "0.2em", opacity: 0.45 }}>Ref No.</div>
            <div style={{ fontSize: "1vw", fontFamily: "'Courier New', monospace" }}>LL-ARC-005</div>
          </div>
        </div>

        {/* Architecture diagram */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", gap: "0", marginTop: "1vh", marginBottom: "1vh" }}>

          {/* Layer 1: User */}
          <div style={{ border: "1px solid rgba(186,230,253,0.3)", padding: "1.4vh 1.5vw", background: "rgba(186,230,253,0.05)", display: "flex", alignItems: "center", gap: "2vw", ...al(0) }}>
            <div style={{ fontSize: "0.7vw", fontFamily: "'Courier New', monospace", color: "#BAE6FD", letterSpacing: "0.1em", minWidth: "8vw" }}>LAYER 0 / USER</div>
            <div style={{ flex: 1, display: "flex", gap: "1vw" }}>
              <div style={{ flex: 1, border: "1px solid rgba(186,230,253,0.2)", padding: "0.8vh 1vw", textAlign: "center" }}>
                <div style={{ fontSize: "0.75vw", color: "#BAE6FD", fontFamily: "'Courier New', monospace", marginBottom: "0.3vh" }}>BROWSER / PWA</div>
                <div style={{ fontSize: "1vw", fontWeight: 300 }}>lifelinks.site</div>
              </div>
              <div style={{ flex: 1, border: "1px solid rgba(186,230,253,0.2)", padding: "0.8vh 1vw", textAlign: "center" }}>
                <div style={{ fontSize: "0.75vw", color: "#BAE6FD", fontFamily: "'Courier New', monospace", marginBottom: "0.3vh" }}>MOBILE PWA</div>
                <div style={{ fontSize: "1vw", fontWeight: 300 }}>Install on Home Screen</div>
              </div>
            </div>
          </div>

          {/* Arrow */}
          <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "2.5vh", ...(noAnim ? {} : { animation: "fadeIn 0.4s ease-out 0.5s both" }) }}>
            <div style={{ width: "1px", height: "100%", background: "rgba(255,255,255,0.3)", position: "relative" }}>
              <div style={{ position: "absolute", bottom: -4, left: -4, width: 0, height: 0, borderLeft: "4px solid transparent", borderRight: "4px solid transparent", borderTop: "7px solid rgba(255,255,255,0.5)" }} />
            </div>
          </div>

          {/* Layer 2: Frontend */}
          <div style={{ border: "1px solid rgba(201,21,68,0.4)", padding: "1.4vh 1.5vw", background: "rgba(201,21,68,0.06)", display: "flex", alignItems: "center", gap: "2vw", ...al(1) }}>
            <div style={{ fontSize: "0.7vw", fontFamily: "'Courier New', monospace", color: "#FCA5A5", letterSpacing: "0.1em", minWidth: "8vw" }}>LAYER 1 / FRONTEND</div>
            <div style={{ flex: 1, display: "flex", gap: "1vw" }}>
              <div style={{ flex: 2, border: "1px solid rgba(201,21,68,0.25)", padding: "0.8vh 1vw" }}>
                <div style={{ fontSize: "0.75vw", color: "#FCA5A5", fontFamily: "'Courier New', monospace", marginBottom: "0.3vh" }}>FRAMEWORK</div>
                <div style={{ fontSize: "1vw", fontWeight: 400 }}>Angular 19 + Vite — TypeScript SPA, Standalone Components</div>
              </div>
              <div style={{ flex: 1, border: "1px solid rgba(201,21,68,0.25)", padding: "0.8vh 1vw" }}>
                <div style={{ fontSize: "0.75vw", color: "#FCA5A5", fontFamily: "'Courier New', monospace", marginBottom: "0.3vh" }}>OFFLINE</div>
                <div style={{ fontSize: "1vw", fontWeight: 400 }}>Service Worker / PWA</div>
              </div>
            </div>
          </div>

          {/* Arrow */}
          <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "2.5vh", ...(noAnim ? {} : { animation: "fadeIn 0.4s ease-out 0.65s both" }) }}>
            <div style={{ width: "1px", height: "100%", background: "rgba(255,255,255,0.3)", position: "relative" }}>
              <div style={{ position: "absolute", bottom: -4, left: -4, width: 0, height: 0, borderLeft: "4px solid transparent", borderRight: "4px solid transparent", borderTop: "7px solid rgba(255,255,255,0.5)" }} />
            </div>
          </div>

          {/* Layer 3: Backend */}
          <div style={{ border: "1px solid rgba(255,255,255,0.25)", padding: "1.4vh 1.5vw", background: "rgba(255,255,255,0.04)", display: "flex", alignItems: "center", gap: "2vw", ...al(2) }}>
            <div style={{ fontSize: "0.7vw", fontFamily: "'Courier New', monospace", color: "#FFFFFF", letterSpacing: "0.1em", minWidth: "8vw", opacity: 0.7 }}>LAYER 2 / BACKEND</div>
            <div style={{ flex: 1, display: "flex", gap: "1vw" }}>
              <div style={{ flex: 2, border: "1px solid rgba(255,255,255,0.15)", padding: "0.8vh 1vw" }}>
                <div style={{ fontSize: "0.75vw", color: "#BAE6FD", fontFamily: "'Courier New', monospace", marginBottom: "0.3vh" }}>API SERVER</div>
                <div style={{ fontSize: "1vw", fontWeight: 400 }}>ASP.NET Core 8 (C#) — Minimal APIs, JWT Auth, 30+ Endpoints</div>
              </div>
              <div style={{ flex: 1, border: "1px solid rgba(255,255,255,0.15)", padding: "0.8vh 1vw" }}>
                <div style={{ fontSize: "0.75vw", color: "#BAE6FD", fontFamily: "'Courier New', monospace", marginBottom: "0.3vh" }}>AUTH</div>
                <div style={{ fontSize: "1vw", fontWeight: 400 }}>Google OAuth 2.0 + JWT HttpOnly Cookie</div>
              </div>
            </div>
          </div>

          {/* Arrow */}
          <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "2.5vh", ...(noAnim ? {} : { animation: "fadeIn 0.4s ease-out 0.8s both" }) }}>
            <div style={{ width: "1px", height: "100%", background: "rgba(255,255,255,0.3)", position: "relative" }}>
              <div style={{ position: "absolute", bottom: -4, left: -4, width: 0, height: 0, borderLeft: "4px solid transparent", borderRight: "4px solid transparent", borderTop: "7px solid rgba(255,255,255,0.5)" }} />
            </div>
          </div>

          {/* Layer 4: Data + External */}
          <div style={{ display: "flex", gap: "1vw", ...al(3) }}>
            <div style={{ flex: 2, border: "1px solid rgba(134,239,172,0.35)", padding: "1.4vh 1.5vw", background: "rgba(134,239,172,0.04)" }}>
              <div style={{ fontSize: "0.7vw", fontFamily: "'Courier New', monospace", color: "#86EFAC", letterSpacing: "0.1em", marginBottom: "1vh" }}>LAYER 3 / DATABASE</div>
              <div style={{ display: "flex", gap: "1vw" }}>
                <div style={{ flex: 1, border: "1px solid rgba(134,239,172,0.2)", padding: "0.8vh 0.8vw" }}>
                  <div style={{ fontSize: "0.75vw", color: "#86EFAC", fontFamily: "'Courier New', monospace", marginBottom: "0.3vh" }}>ENGINE</div>
                  <div style={{ fontSize: "0.95vw" }}>PostgreSQL on Supabase</div>
                </div>
                <div style={{ flex: 1, border: "1px solid rgba(134,239,172,0.2)", padding: "0.8vh 0.8vw" }}>
                  <div style={{ fontSize: "0.75vw", color: "#86EFAC", fontFamily: "'Courier New', monospace", marginBottom: "0.3vh" }}>TABLES</div>
                  <div style={{ fontSize: "0.95vw" }}>12 relational tables, ACID</div>
                </div>
              </div>
            </div>
            <div style={{ flex: 1, border: "1px solid rgba(253,224,71,0.3)", padding: "1.4vh 1.5vw", background: "rgba(253,224,71,0.03)" }}>
              <div style={{ fontSize: "0.7vw", fontFamily: "'Courier New', monospace", color: "#FDE047", letterSpacing: "0.1em", marginBottom: "1vh" }}>EXTERNAL APIs</div>
              <div style={{ fontSize: "0.95vw", opacity: 0.75, lineHeight: 1.6 }}>Google OAuth<br/>Groq AI (Llama)<br/>SMTP Email</div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div style={{ display: "flex", justifyContent: "space-between", borderTop: "0.5px solid rgba(255,255,255,0.2)", paddingTop: "1.5vh", ...(noAnim ? {} : { animation: "fadeIn 0.5s ease-out 1.1s both" }) }}>
          <div><div style={{ fontSize: "0.6vw", textTransform: "uppercase", letterSpacing: "0.15em", opacity: 0.4 }}>Layers</div><div style={{ fontSize: "0.9vw", fontFamily: "'Courier New', monospace" }}>4-TIER</div></div>
          <div><div style={{ fontSize: "0.6vw", textTransform: "uppercase", letterSpacing: "0.15em", opacity: 0.4 }}>Host</div><div style={{ fontSize: "0.9vw", fontFamily: "'Courier New', monospace" }}>Replit + Supabase</div></div>
          <div><div style={{ fontSize: "0.6vw", textTransform: "uppercase", letterSpacing: "0.15em", opacity: 0.4 }}>Page</div><div style={{ fontSize: "0.9vw", fontFamily: "'Courier New', monospace" }}>05</div></div>
        </div>
      </div>
    </div>
  );
}
