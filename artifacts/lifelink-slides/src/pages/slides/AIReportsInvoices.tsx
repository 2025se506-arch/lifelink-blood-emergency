export default function AIReportsInvoices() {
  return (
    <div className="deck-paper relative flex h-screen w-screen flex-col overflow-hidden text-primary">
      <header className="deck-header relative z-10 flex items-center justify-between">
        <div className="flex items-center gap-[1vw]"><div className="deck-brand-mark flex items-center justify-center rounded-full"><span className="h-[0.72vw] w-[0.72vw] rounded-full bg-accent" /></div><span className="font-body text-[1.18vw] font-semibold uppercase tracking-[0.1em]">LifeLink Pakistan</span></div>
        <span className="font-body text-[1vw] font-medium uppercase tracking-[0.08em] text-accent">AI use cases · documents</span>
      </header>
      <div className="deck-rule mx-[6vw]" />
      <main className="deck-content relative z-10 flex flex-1 flex-col pt-[4.7vh]">
        <div className="flex items-end justify-between">
          <h2 className="font-display text-[4.2vw] font-normal leading-[1.04]">AI Use Cases: Reports &amp; Invoices</h2>
          <span className="mb-[0.7vh] font-display text-[2.25vw] text-accent">01—04</span>
        </div>
        <div className="mt-[4.3vh] grid flex-1 grid-cols-2 grid-rows-2 gap-x-[5vw] gap-y-[3.2vh]">
          <article className="border-t-[0.24vw] border-primary pt-[1.8vh]">
            <div className="flex items-baseline gap-[1.3vw]"><span className="font-display text-[2.2vw] text-accent">01</span><h3 className="font-body text-[1.68vw] font-semibold leading-[1.24]">Medical Invoice &amp; Receipt Breakdown</h3></div>
            <p className="mt-[1.2vh] max-w-[39vw] font-body text-[1.52vw] leading-[1.4] text-text">Summarizes hospital bills, plan charges, billing dates, and payment status from PDFs or photos</p>
          </article>
          <article className="border-t-[0.24vw] border-accent pt-[1.8vh]">
            <div className="flex items-baseline gap-[1.3vw]"><span className="font-display text-[2.2vw] text-accent">02</span><h3 className="font-body text-[1.68vw] font-semibold leading-[1.24]">Lab &amp; Blood Test Summarizer</h3></div>
            <p className="mt-[1.2vh] max-w-[39vw] font-body text-[1.52vw] leading-[1.4] text-text">Reads CBC, sugar, and pathology PDFs to highlight low or out-of-range values in plain language</p>
          </article>
          <article className="border-t-[0.24vw] border-accent pt-[1.8vh]">
            <div className="flex items-baseline gap-[1.3vw]"><span className="font-display text-[2.2vw] text-accent">03</span><h3 className="font-body text-[1.68vw] font-semibold leading-[1.24]">Prescription &amp; Medicine Label Guide</h3></div>
            <p className="mt-[1.2vh] max-w-[39vw] font-body text-[1.52vw] leading-[1.4] text-text">Explains general purpose of prescribed items and suggests smart questions for the doctor</p>
          </article>
          <article className="border-t-[0.24vw] border-primary pt-[1.8vh]">
            <div className="flex items-baseline gap-[1.3vw]"><span className="font-display text-[2.2vw] text-accent">04</span><h3 className="font-body text-[1.68vw] font-semibold leading-[1.24]">Discharge Summary Digest</h3></div>
            <p className="mt-[1.2vh] max-w-[39vw] font-body text-[1.52vw] leading-[1.4] text-text">Turns multi-page hospital discharge PDFs into clear follow-up steps for caregivers</p>
          </article>
        </div>
      </main>
      <footer className="deck-footer relative z-10 flex items-center gap-[1.8vw]"><span className="deck-rule flex-1" /><span className="font-body text-[0.9vw] uppercase tracking-[0.11em] text-muted">06</span><span className="deck-rule flex-1" /></footer>
    </div>
  );
}
