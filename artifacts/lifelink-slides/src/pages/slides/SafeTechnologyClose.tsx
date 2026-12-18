export default function SafeTechnologyClose() {
  return (
    <div className="relative flex h-screen w-screen flex-col overflow-hidden bg-primary text-bg">
      <div className="absolute right-[6vw] top-[9vh] h-[26vw] w-[26vw] rounded-full border border-bg/15" />
      <div className="absolute right-[9vw] top-[12vh] h-[20vw] w-[20vw] rounded-full border border-bg/10" />
      <header className="relative z-10 flex items-center justify-between px-[6vw] pt-[5.4vh]">
        <div className="flex items-center gap-[1vw]"><div className="flex h-[2.25vw] w-[2.25vw] items-center justify-center rounded-full border-[0.12vw] border-accent"><span className="h-[0.72vw] w-[0.72vw] rounded-full bg-accent" /></div><span className="font-body text-[1.18vw] font-semibold uppercase tracking-[0.1em]">LifeLink Pakistan</span></div>
        <span className="font-body text-[1vw] font-medium uppercase tracking-[0.08em] text-accent">Safe technology · shared care</span>
      </header>
      <div className="mx-[6vw] mt-[2vh] h-px bg-bg/25" />
      <main className="relative z-10 flex flex-1 flex-col justify-center px-[10vw]">
        <p className="mb-[2vh] font-body text-[1.08vw] font-semibold uppercase tracking-[0.15em] text-accent">Saving lives with safe technology</p>
        <h2 className="max-w-[76vw] font-display text-[5.35vw] font-normal leading-[1.05]">A trusted network. A clearer next step.</h2>
        <div className="mt-[5vh] grid max-w-[72vw] grid-cols-2 gap-x-[5vw] gap-y-[2.3vh]">
          <p className="border-t border-bg/30 pt-[1.6vh] font-body text-[1.52vw] leading-[1.4] text-bg/90">Authoritative rule-based matching + secure OIDC authentication + PostgreSQL reliability</p>
          <p className="border-t border-bg/30 pt-[1.6vh] font-body text-[1.52vw] leading-[1.4] text-bg/90">Privacy-first donor coordination paired with practical, multimodal Health AI</p>
          <p className="border-t border-bg/30 pt-[1.6vh] font-body text-[1.52vw] leading-[1.4] text-bg/90">Ready to empower donors, patients, hospitals, and families across Pakistan</p>
        </div>
        <div className="mt-[4vh] flex items-center gap-[2vw]">
          <span className="font-body text-[1.05vw] font-semibold uppercase tracking-[0.12em] text-accent">Join the LifeLink network</span>
          <span className="h-px w-[8vw] bg-accent" />
          <p className="font-body text-[1.42vw] leading-[1.4] text-bg">Register as a donor or explore Health AI today</p>
        </div>
      </main>
      <footer className="relative z-10 flex items-center gap-[1.8vw] px-[6vw] pb-[4.8vh]">
        <span className="h-px flex-1 bg-bg/25" />
        <span className="font-body text-[0.9vw] uppercase tracking-[0.11em] text-bg/60">LifeLink Pakistan · 2026</span>
        <span className="h-px flex-1 bg-bg/25" />
      </footer>
    </div>
  );
}
