export default function EmergencyGap() {
  return (
    <div className="deck-paper relative flex h-screen w-screen flex-col overflow-hidden text-primary">
      <header className="deck-header relative z-10 flex items-center justify-between">
        <div className="flex items-center gap-[1vw]"><div className="deck-brand-mark flex items-center justify-center rounded-full"><span className="h-[0.72vw] w-[0.72vw] rounded-full bg-accent" /></div><span className="font-body text-[1.18vw] font-semibold uppercase tracking-[0.1em]">LifeLink Pakistan</span></div>
        <span className="font-body text-[1vw] font-medium uppercase tracking-[0.08em] text-accent">The need</span>
      </header>
      <div className="deck-rule mx-[6vw]" />
      <main className="deck-content relative z-10 flex flex-1 flex-col pt-[5.8vh]">
        <div className="flex items-end justify-between">
          <h2 className="max-w-[63vw] font-display text-[4.5vw] font-normal leading-[1.04]">The Emergency Care Gap</h2>
          <p className="mb-[0.7vh] max-w-[18vw] font-body text-[1.2vw] leading-[1.45] text-muted">When every minute matters, information is scattered.</p>
        </div>
        <div className="mt-[6vh] grid flex-1 grid-cols-2 gap-x-[6vw] gap-y-[4.6vh]">
          <article className="border-t border-primary/20 pt-[2.4vh]">
            <span className="mb-[1.5vh] block h-[0.42vw] w-[3.4vw] bg-accent" />
            <p className="max-w-[39vw] font-body text-[1.72vw] leading-[1.38] text-text">Families lose critical minutes searching unverified social media posts during blood emergencies</p>
          </article>
          <article className="border-t border-primary/20 pt-[2.4vh]">
            <span className="mb-[1.5vh] block h-[0.42vw] w-[3.4vw] bg-primary" />
            <p className="max-w-[39vw] font-body text-[1.72vw] leading-[1.38] text-text">Donor contact numbers are often outdated, unscreened, or exposed without privacy</p>
          </article>
          <article className="border-t border-primary/20 pt-[2.4vh]">
            <span className="mb-[1.5vh] block h-[0.42vw] w-[3.4vw] bg-primary" />
            <p className="max-w-[39vw] font-body text-[1.72vw] leading-[1.38] text-text">Patients and elders struggle to understand dense English lab reports, discharge PDFs, and hospital invoices</p>
          </article>
          <article className="border-t border-primary/20 pt-[2.4vh]">
            <span className="mb-[1.5vh] block h-[0.42vw] w-[3.4vw] bg-accent" />
            <p className="max-w-[39vw] font-body text-[1.72vw] leading-[1.38] text-text">Care coordination breaks down across cities when internet connectivity is unstable</p>
          </article>
        </div>
      </main>
      <footer className="deck-footer relative z-10 flex items-center gap-[1.8vw]"><span className="deck-rule flex-1" /><span className="font-body text-[0.9vw] uppercase tracking-[0.11em] text-muted">02</span><span className="deck-rule flex-1" /></footer>
    </div>
  );
}
