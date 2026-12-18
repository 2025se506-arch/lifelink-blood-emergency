const noAnim = typeof window !== 'undefined' && window.location.pathname.endsWith('/allslides');
const ai = (i: number) => noAnim ? {} : { animation: `slideInLeft 0.5s ease-out ${0.2 + i * 0.09}s both` };

const BG = () => (
  <>
    <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)", backgroundSize: "2vw 2vh" }} />
    <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)", backgroundSize: "10vw 10vh" }} />
    <div style={{ position: "absolute", top: "3vh", left: "3vw", right: "3vw", bottom: "3vh", border: "1px solid rgba(255,255,255,0.2)" }} />
    <div style={{ position: "absolute", top: "5vh", left: "5vw", right: "5vw", bottom: "5vh", border: "0.5px solid rgba(255,255,255,0.1)" }} />
  </>
);

type SpecRowProps = { label: string; value: string; i: number };
const SpecRow = ({ label, value, i }: SpecRowProps) => (
  <div style={{ display: "flex", alignItems: "flex-end", fontSize: "1.3vw", ...ai(i) }}>
    <span style={{ color: "#BAE6FD", whiteSpace: "nowrap", fontFamily: "'Courier New', monospace" }}>{label}</span>
    <div style={{ flexGrow: 1, borderBottom: "0.15vw dotted rgba(255,255,255,0.22)", margin: "0 0.8vw", position: "relative", top: "-0.35vw" }} />
    <span style={{ fontWeight: 700, whiteSpace: "nowrap", fontFamily: "'Courier New', monospace", fontSize: "1.25vw" }}>{value}</span>
  </div>
);

export default function Slide6TechSpecs() {
  return (
    <div style={{ width: "100vw", height: "100vh", overflow: "hidden", background: "#1B3A5C", fontFamily: "'Inter', sans-serif", position: "relative", color: "#FFFFFF" }}>
      <BG />

      {/* REV Stamp */}
      <div style={{ position: "absolute", top: "10vh", right: "7vw", border: "0.3vw solid #BAE6FD", padding: "0.8vh 1.2vw", color: "#BAE6FD", fontSize: "1.8vw", fontWeight: 700, transform: "rotate(12deg)", opacity: 0.6, letterSpacing: "0.15vw", fontFamily: "'Courier New', monospace", ...(noAnim ? {} : { animation: "fadeIn 0.7s ease-out 0.9s both" }) }}>
        REV 1.0
      </div>

      <div style={{ padding: "7vh 7vw", display: "flex", flexDirection: "column", height: "100%", justifyContent: "space-between", position: "relative", boxSizing: "border-box" }}>
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", ...(noAnim ? {} : { animation: "fadeIn 0.5s ease-out 0s both" }) }}>
          <div>
            <div style={{ fontSize: "0.7vw", textTransform: "uppercase", letterSpacing: "0.2em", opacity: 0.45 }}>Section 05</div>
            <div style={{ fontSize: "1vw", fontWeight: 600, fontFamily: "'Courier New', monospace" }}>TECHNICAL SPECIFICATIONS</div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: "0.7vw", textTransform: "uppercase", letterSpacing: "0.2em", opacity: 0.45 }}>Ref No.</div>
            <div style={{ fontSize: "1vw", fontFamily: "'Courier New', monospace" }}>LL-SPC-006</div>
          </div>
        </div>

        {/* Specs content */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", marginTop: "1vh", marginBottom: "1vh" }}>
          <h2 style={{ fontSize: "3.5vw", fontWeight: "bold", margin: "0 0 0.5vh 0", letterSpacing: "0.1vw", color: "#E0F2FE", ...(noAnim ? {} : { animation: "fadeInUp 0.6s ease-out 0.1s both" }) }}>
            STACK REPORT
          </h2>
          <div style={{ fontSize: "1.2vw", color: "#BAE6FD", marginBottom: "3vh", fontFamily: "'Courier New', monospace", ...(noAnim ? {} : { animation: "fadeIn 0.4s ease-out 0.2s both" }) }}>
            DOCUMENT REF: T-SPEC-006
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "2.5vh 6vw" }}>
            <SpecRow label="Frontend Framework" value="Angular 19.2" i={0} />
            <SpecRow label="Languages Supported" value="7 Locales" i={1} />
            <SpecRow label="Build Tool" value="Vite (ESM)" i={2} />
            <SpecRow label="DB Tables" value="12 Relational" i={3} />
            <SpecRow label="Backend Framework" value="ASP.NET Core 8" i={4} />
            <SpecRow label="API Endpoints" value="30+ Routes" i={5} />
            <SpecRow label="Backend Language" value="C# 12" i={6} />
            <SpecRow label="PWA / Offline" value="Service Worker" i={7} />
            <SpecRow label="Database" value="PostgreSQL" i={8} />
            <SpecRow label="Auth Method" value="Google OAuth + JWT" i={9} />
            <SpecRow label="AI Inference" value="Groq 500+ tok/s" i={10} />
            <SpecRow label="Hosting Platform" value="Replit Cloud" i={11} />
          </div>
        </div>

        {/* Engineering title block (bottom right) */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
          {/* Compass */}
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", width: "5vw", height: "5vw", border: "1px solid rgba(255,255,255,0.35)", borderRadius: "50%", ...(noAnim ? {} : { animation: "fadeIn 0.6s ease-out 1s both" }) }}>
            <div style={{ fontSize: "0.8vw", fontWeight: "bold" }}>N</div>
            <div style={{ width: 0, height: 0, borderLeft: "0.4vw solid transparent", borderRight: "0.4vw solid transparent", borderBottom: "1.6vw solid #FFFFFF", margin: "0.3vh 0" }} />
            <div style={{ width: "1.5vw", height: "1px", background: "rgba(255,255,255,0.4)" }} />
          </div>

          {/* Title block */}
          <div style={{ width: "40vw", border: "2px solid rgba(255,255,255,0.4)", borderRight: "none", borderBottom: "none", display: "flex", flexDirection: "column", ...(noAnim ? {} : { animation: "slideInRight 0.6s ease-out 0.9s both" }) }}>
            <div style={{ display: "flex", borderBottom: "1px solid rgba(255,255,255,0.35)" }}>
              <div style={{ flex: 1, padding: "0.4vh 0.7vw", borderRight: "1px solid rgba(255,255,255,0.35)" }}>
                <div style={{ fontSize: "0.65vw", color: "#BAE6FD" }}>PROJECT:</div>
                <div style={{ fontSize: "1vw", fontWeight: "bold" }}>LIFELINK BLOOD EMERGENCY</div>
              </div>
            </div>
            <div style={{ display: "flex", borderBottom: "1px solid rgba(255,255,255,0.35)" }}>
              <div style={{ flex: 2, padding: "0.4vh 0.7vw", borderRight: "1px solid rgba(255,255,255,0.35)" }}>
                <div style={{ fontSize: "0.65vw", color: "#BAE6FD" }}>BUILT BY:</div>
                <div style={{ fontSize: "0.9vw" }}>Team LifeLink</div>
              </div>
              <div style={{ flex: 1, padding: "0.4vh 0.7vw", borderRight: "1px solid rgba(255,255,255,0.35)" }}>
                <div style={{ fontSize: "0.65vw", color: "#BAE6FD" }}>DATE:</div>
                <div style={{ fontSize: "0.9vw" }}>2026-09-04</div>
              </div>
            </div>
            <div style={{ display: "flex" }}>
              <div style={{ flex: 1, padding: "0.4vh 0.7vw", borderRight: "1px solid rgba(255,255,255,0.35)" }}>
                <div style={{ fontSize: "0.65vw", color: "#BAE6FD" }}>SITE:</div>
                <div style={{ fontSize: "0.9vw", color: "#BAE6FD" }}>lifelinks.site</div>
              </div>
              <div style={{ flex: 1, padding: "0.4vh 0.7vw", borderRight: "1px solid rgba(255,255,255,0.35)" }}>
                <div style={{ fontSize: "0.65vw", color: "#BAE6FD" }}>STATUS:</div>
                <div style={{ fontSize: "0.9vw", color: "#86EFAC" }}>LIVE</div>
              </div>
              <div style={{ flex: 1, padding: "0.4vh 0.7vw", borderRight: "1px solid rgba(255,255,255,0.35)" }}>
                <div style={{ fontSize: "0.65vw", color: "#BAE6FD" }}>PAGE:</div>
                <div style={{ fontSize: "1.1vw", fontWeight: "bold" }}>06</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
