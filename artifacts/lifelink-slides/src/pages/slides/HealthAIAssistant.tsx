export default function HealthAIAssistant() {
  return (
    <div className="deck-paper relative flex h-screen w-screen flex-col overflow-hidden text-primary">
      <header className="deck-header relative z-10 flex items-center justify-between">
        <div className="flex items-center gap-[1vw]"><div className="deck-brand-mark flex items-center justify-center rounded-full"><span className="h-[0.72vw] w-[0.72vw] rounded-full bg-accent" /></div><span className="font-body text-[1.18vw] font-semibold uppercase tracking-[0.1em]">LifeLink Pakistan</span></div>
        <span className="font-body text-[1vw] font-medium uppercase tracking-[0.08em] text-accent">Multimodal Health AI</span>
      </header>
      <div className="deck-rule mx-[6vw]" />
      <main className="deck-content relative z-10 flex flex-1 items-center gap-[5vw]">
        <section className="w-[43vw]">
          <p className="mb-[2vh] font-body text-[1vw] font-semibold uppercase tracking-[0.14em] text-accent">One workspace for questions and documents</p>
          <h2 className="font-display text-[4.55vw] font-normal leading-[1.06]">Multimodal Health AI Assistant</h2>
          <p className="mt-[3vh] max-w-[39vw] font-body text-[1.72vw] leading-[1.42] text-text">Powered by Gemini multimodal AI inside a dedicated, always-accessible chat workspace</p>
          <div className="mt-[4vh] flex items-center gap-[1vw]">
            <span className="rounded-full bg-primary px-[1.25vw] py-[0.9vh] font-body text-[1.15vw] font-medium text-bg">Text questions</span>
            <span className="rounded-full border border-primary/30 px-[1.25vw] py-[0.9vh] font-body text-[1.15vw] font-medium">Camera images</span>
            <span className="rounded-full border border-primary/30 px-[1.25vw] py-[0.9vh] font-body text-[1.15vw] font-medium">PDF documents</span>
          </div>
        </section>
        <section className="flex flex-1 flex-col">
          <article className="border-t border-primary/25 py-[2.1vh]">
            <p className="font-body text-[1.57vw] leading-[1.4] text-text">Accepts text questions, camera photos/screenshots (JPG, PNG, WebP, GIF), and PDF documents up to 6 MB</p>
          </article>
          <article className="border-t border-primary/25 py-[2.1vh]">
            <p className="font-body text-[1.57vw] leading-[1.4] text-text">Automatically compresses large phone photos and preserves conversation &amp; attachment history across sessions</p>
          </article>
          <article className="border-t border-primary/25 py-[2.1vh]">
            <p className="font-body text-[1.57vw] leading-[1.4] text-text">Safety-first design: provides clear educational guidance without diagnosing and escalates 1122 emergencies immediately</p>
          </article>
          <div className="mt-[1.2vh] flex items-center gap-[1.2vw] rounded-[1.2vw] bg-primary px-[1.65vw] py-[1.7vh] text-bg">
            <span className="flex h-[3.7vw] w-[3.7vw] items-center justify-center rounded-full border border-bg/35 font-display text-[2.15vw]">AI</span>
            <p className="max-w-[29vw] font-body text-[1.3vw] leading-[1.38] text-bg/90">Educational context. Not a diagnosis. Urgent symptoms need emergency care.</p>
          </div>
        </section>
      </main>
      <footer className="deck-footer relative z-10 flex items-center gap-[1.8vw]"><span className="deck-rule flex-1" /><span className="font-body text-[0.9vw] uppercase tracking-[0.11em] text-muted">05</span><span className="deck-rule flex-1" /></footer>
    </div>
  );
}
