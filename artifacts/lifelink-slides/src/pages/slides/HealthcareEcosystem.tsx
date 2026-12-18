export default function HealthcareEcosystem() {
  return (
    <div className="deck-paper relative flex h-screen w-screen flex-col overflow-hidden text-primary">
      <header className="deck-header relative z-10 flex items-center justify-between">
        <div className="flex items-center gap-[1vw]"><div className="deck-brand-mark flex items-center justify-center rounded-full"><span className="h-[0.72vw] w-[0.72vw] rounded-full bg-accent" /></div><span className="font-body text-[1.18vw] font-semibold uppercase tracking-[0.1em]">LifeLink Pakistan</span></div>
        <span className="font-body text-[1vw] font-medium uppercase tracking-[0.08em] text-accent">Care, connected</span>
      </header>
      <div className="deck-rule mx-[6vw]" />
      <main className="deck-content relative z-10 flex flex-1 flex-col pt-[5.3vh]">
        <div className="flex items-end justify-between">
          <h2 className="max-w-[62vw] font-display text-[4.45vw] font-normal leading-[1.04]">Complete Healthcare Ecosystem</h2>
          <p className="mb-[0.6vh] max-w-[19vw] font-body text-[1.18vw] leading-[1.45] text-muted">From the first request to everyday family support.</p>
        </div>
        <div className="mt-[5vh] grid flex-1 grid-cols-[1fr_1fr_1fr] gap-x-[3vw]">
          <article className="border-t-[0.28vw] border-accent pt-[2.3vh]">
            <h3 className="font-display text-[2vw] leading-[1.12]">Emergency Blood Requests</h3>
            <p className="mt-[1.4vh] font-body text-[1.48vw] leading-[1.42] text-text">Critical, Urgent, and Normal requests with automated donor alerts and response tracking</p>
          </article>
          <article className="border-t-[0.28vw] border-primary pt-[2.3vh]">
            <h3 className="font-display text-[2vw] leading-[1.12]">Live Hospital Directory</h3>
            <p className="mt-[1.4vh] font-body text-[1.48vw] leading-[1.42] text-text">Emergency desk numbers, bed &amp; oxygen availability, and one-tap directions</p>
          </article>
          <article className="border-t-[0.28vw] border-primary pt-[2.3vh]">
            <h3 className="font-display text-[2vw] leading-[1.12]">Elder Care &amp; Family Modules</h3>
            <p className="mt-[1.4vh] font-body text-[1.48vw] leading-[1.42] text-text">Dedicated tools for family health coordination and caregiver updates</p>
          </article>
          <article className="mt-[4.2vh] border-t border-primary/25 pt-[2vh]">
            <h3 className="font-body text-[1.35vw] font-semibold">Direct Messaging &amp; Match Rooms</h3>
            <p className="mt-[1vh] font-body text-[1.38vw] leading-[1.4] text-text">Structured communication between requesters and matched donors</p>
          </article>
          <article className="mt-[4.2vh] border-t border-primary/25 pt-[2vh]">
            <h3 className="font-body text-[1.35vw] font-semibold">Offline Care Plan &amp; Multilingual UI</h3>
            <p className="mt-[1vh] font-body text-[1.38vw] leading-[1.4] text-text">PWA offline caching with English, Urdu, and Roman Urdu support</p>
          </article>
          <div className="mt-[4.2vh] flex items-end justify-end">
            <p className="max-w-[20vw] border-l-[0.22vw] border-accent pl-[1.3vw] font-display text-[1.75vw] italic leading-[1.25] text-primary">A connected care journey, not a single-purpose tool.</p>
          </div>
        </div>
      </main>
      <footer className="deck-footer relative z-10 flex items-center gap-[1.8vw]"><span className="deck-rule flex-1" /><span className="font-body text-[0.9vw] uppercase tracking-[0.11em] text-muted">04</span><span className="deck-rule flex-1" /></footer>
    </div>
  );
}
