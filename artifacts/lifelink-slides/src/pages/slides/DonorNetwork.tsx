export default function DonorNetwork() {
  return (
    <div className="deck-paper relative flex h-screen w-screen flex-col overflow-hidden text-primary">
      <header className="deck-header relative z-10 flex items-center justify-between">
        <div className="flex items-center gap-[1vw]"><div className="deck-brand-mark flex items-center justify-center rounded-full"><span className="h-[0.72vw] w-[0.72vw] rounded-full bg-accent" /></div><span className="font-body text-[1.18vw] font-semibold uppercase tracking-[0.1em]">LifeLink Pakistan</span></div>
        <span className="font-body text-[1vw] font-medium uppercase tracking-[0.08em] text-accent">Donor network</span>
      </header>
      <div className="deck-rule mx-[6vw]" />
      <main className="deck-content relative z-10 flex flex-1 items-center gap-[5vw]">
        <section className="flex w-[38vw] flex-col justify-center">
          <p className="mb-[2vh] font-body text-[1vw] font-semibold uppercase tracking-[0.14em] text-accent">Find the right match</p>
          <h2 className="font-display text-[4.2vw] font-normal leading-[1.08]">Smart Donor Network &amp; Matching</h2>
          <div className="mt-[4vh] flex items-center gap-[1.8vw]">
            <div className="flex h-[13vw] w-[13vw] flex-col items-center justify-center rounded-full bg-primary text-bg">
              <span className="font-display text-[4vw] leading-none">8</span>
              <span className="mt-[1vh] font-body text-[0.95vw] font-medium uppercase tracking-[0.08em]">Blood groups</span>
            </div>
            <div>
              <p className="font-display text-[2.8vw] leading-none text-accent">11+</p>
              <p className="mt-[0.8vh] max-w-[11vw] font-body text-[1.15vw] leading-[1.35] text-text">Pakistani cities in the donor directory</p>
            </div>
          </div>
          <div className="mt-[3vh] flex max-w-[35vw] flex-wrap gap-[0.55vw]">
            <span className="rounded-full border border-primary/25 px-[0.9vw] py-[0.55vh] font-body text-[1.02vw]">A+</span>
            <span className="rounded-full border border-primary/25 px-[0.9vw] py-[0.55vh] font-body text-[1.02vw]">A-</span>
            <span className="rounded-full border border-primary/25 px-[0.9vw] py-[0.55vh] font-body text-[1.02vw]">B+</span>
            <span className="rounded-full border border-primary/25 px-[0.9vw] py-[0.55vh] font-body text-[1.02vw]">B-</span>
            <span className="rounded-full border border-primary/25 px-[0.9vw] py-[0.55vh] font-body text-[1.02vw]">AB+</span>
            <span className="rounded-full border border-primary/25 px-[0.9vw] py-[0.55vh] font-body text-[1.02vw]">AB-</span>
            <span className="rounded-full border border-primary/25 px-[0.9vw] py-[0.55vh] font-body text-[1.02vw]">O+</span>
            <span className="rounded-full border border-primary/25 px-[0.9vw] py-[0.55vh] font-body text-[1.02vw]">O-</span>
          </div>
        </section>
        <section className="flex flex-1 flex-col justify-center">
          <article className="border-t border-primary/20 py-[2.25vh]">
            <p className="font-body text-[1.65vw] leading-[1.35] text-text">Instant blood-group pill filters and city/area search to locate eligible donors in seconds</p>
          </article>
          <article className="border-t border-primary/20 py-[2.25vh]">
            <p className="font-body text-[1.65vw] leading-[1.35] text-text">Rule-based compatibility engine ranks verified, eligible, and emergency-ready donors</p>
          </article>
          <article className="border-t border-primary/20 py-[2.25vh]">
            <p className="font-body text-[1.65vw] leading-[1.35] text-text">Non-diagnostic eligibility screening tracks donation intervals and health readiness</p>
          </article>
          <article className="border-y border-primary/20 py-[2.25vh]">
            <p className="font-body text-[1.65vw] leading-[1.35] text-text">Privacy-first architecture masks personal contact info until an authorized match room or message opens</p>
          </article>
        </section>
      </main>
      <footer className="deck-footer relative z-10 flex items-center gap-[1.8vw]"><span className="deck-rule flex-1" /><span className="font-body text-[0.9vw] uppercase tracking-[0.11em] text-muted">03</span><span className="deck-rule flex-1" /></footer>
    </div>
  );
}
