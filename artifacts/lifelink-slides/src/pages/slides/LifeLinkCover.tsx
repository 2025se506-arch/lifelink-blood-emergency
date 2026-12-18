export default function LifeLinkCover() {
  return (
    <div className="deck-paper relative flex h-screen w-screen flex-col overflow-hidden text-primary">
      <header className="deck-header relative z-10 flex items-center justify-between">
        <div className="flex items-center gap-[1vw]">
          <div className="deck-brand-mark flex items-center justify-center rounded-full">
            <span className="h-[0.72vw] w-[0.72vw] rounded-full bg-accent" />
          </div>
          <span className="font-body text-[1.18vw] font-semibold uppercase tracking-[0.1em]">LifeLink Pakistan</span>
        </div>
        <span className="font-body text-[1vw] font-medium uppercase tracking-[0.08em] text-accent">Blood emergency · 2026</span>
      </header>
      <div className="deck-rule mx-[6vw]" />
      <main className="deck-content relative z-10 flex flex-1 items-center">
        <section className="flex w-[57vw] flex-col justify-center pr-[3vw]">
          <p className="mb-[2.4vh] font-body text-[1.05vw] font-semibold uppercase tracking-[0.15em] text-accent">Privacy-first care coordination</p>
          <h1 className="max-w-[56vw] font-display text-[6.1vw] font-normal leading-[1.04] text-primary">LifeLink Blood Emergency</h1>
          <p className="mt-[3vh] max-w-[46vw] font-body text-[1.65vw] font-light leading-[1.55] text-text">
            Privacy-first emergency blood coordination and multimodal Health AI for Pakistan.
          </p>
          <div className="mt-[4.5vh] max-w-[46vw] space-y-[1.2vh]">
            <p className="flex gap-[0.8vw] font-body text-[1.24vw] leading-[1.4] text-text"><span className="text-accent">—</span><span>Built for rapid donor matching, hospital readiness, family care, and AI-assisted document understanding</span></p>
            <p className="flex gap-[0.8vw] font-body text-[1.24vw] leading-[1.4] text-text"><span className="text-accent">—</span><span>Coverage across all 8 blood groups and major Pakistani cities</span></p>
          </div>
          <div className="mt-[4.3vh] flex items-center gap-[2.3vw]">
            <div>
              <p className="font-body text-[0.9vw] font-medium uppercase tracking-[0.11em] text-muted">Presented by</p>
              <p className="mt-[0.5vh] font-body text-[1.18vw] font-medium text-primary">LifeLink Pakistan</p>
            </div>
            <div className="h-[4vh] w-px bg-primary/20" />
            <div>
              <p className="font-body text-[0.9vw] font-medium uppercase tracking-[0.11em] text-muted">Year</p>
              <p className="mt-[0.5vh] font-body text-[1.18vw] font-medium text-primary">2026</p>
            </div>
          </div>
        </section>
        <aside className="flex flex-1 items-center justify-center">
          <div className="relative flex h-[24vw] w-[24vw] items-center justify-center rounded-full border border-primary/20">
            <div className="flex h-[20.5vw] w-[20.5vw] flex-col items-center justify-center rounded-full bg-primary px-[2.3vw] text-center text-bg">
              <span className="font-display text-[5.1vw] leading-none">8</span>
              <span className="mt-[1.2vh] font-body text-[1.12vw] font-semibold uppercase tracking-[0.08em]">Blood groups</span>
              <span className="my-[1.8vh] h-[2px] w-[3.2vw] bg-accent" />
              <span className="max-w-[14vw] font-body text-[1.02vw] font-light leading-[1.45] text-bg/80">One connected network for donors, patients, hospitals, and families.</span>
            </div>
            <span className="absolute left-[16.4vw] top-[0.2vw] h-[0.65vw] w-[0.65vw] rounded-full bg-accent" />
          </div>
        </aside>
      </main>
      <footer className="deck-footer relative z-10 flex items-center gap-[1.8vw]">
        <span className="deck-rule flex-1" />
        <span className="font-body text-[0.9vw] uppercase tracking-[0.11em] text-muted">A safer path through urgent care</span>
        <span className="deck-rule flex-1" />
      </footer>
    </div>
  );
}
