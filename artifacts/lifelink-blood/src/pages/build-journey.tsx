import { useEffect, useRef, useState } from 'react';
import { Link } from 'wouter';
import type { LucideIcon } from 'lucide-react';
import {
  ArrowDownRight,
  ArrowRight,
  Bot,
  Braces,
  Check,
  CheckCircle2,
  ChevronRight,
  CircleDot,
  ClipboardCheck,
  Code2,
  Database,
  GitBranch,
  HeartPulse,
  LockKeyhole,
  Network,
  Play,
  Radio,
  RefreshCw,
  Server,
  ShieldCheck,
  Sparkles,
  Terminal,
  TestTube2,
  Workflow,
  X,
} from 'lucide-react';

type StageMeta = {
  id: string;
  number: string;
  label: string;
  title: string;
  icon: LucideIcon;
};

const stages: StageMeta[] = [
  { id: 'working-product', number: '01', label: 'Working product', title: 'Turn an urgent ask into a next step', icon: Play },
  { id: 'feature-evolution', number: '02', label: 'Feature evolution', title: 'Make the response path clearer', icon: Sparkles },
  { id: 'architecture', number: '03', label: 'Architecture', title: 'Keep the system legible under pressure', icon: Network },
  { id: 'code-review', number: '04', label: 'Code review', title: 'Let the sharp edges show', icon: ClipboardCheck },
  { id: 'service-boundaries', number: '05', label: 'Service boundaries', title: 'Name the seams before splitting them', icon: GitBranch },
  { id: 'quality-gates', number: '06', label: 'Quality gates', title: 'Ship only what can be checked', icon: TestTube2 },
];

const responseSteps = [
  { label: 'Request', detail: 'Need, group, city', icon: HeartPulse, tone: 'bg-primary text-primary-foreground' },
  { label: 'Match', detail: 'Rules, not guesses', icon: Workflow, tone: 'bg-secondary text-secondary-foreground' },
  { label: 'Connect', detail: 'Masked public contact', icon: LockKeyhole, tone: 'bg-accent text-accent-foreground' },
  { label: 'Follow through', detail: 'A human handoff', icon: CheckCircle2, tone: 'bg-foreground text-background' },
];

function SectionMarker({ number, label, light = false }: { number: string; label: string; light?: boolean }) {
  return (
    <div className={`flex items-center gap-3 ${light ? 'text-background/55' : 'text-muted-foreground'}`}>
      <span className="eyebrow flex h-7 min-w-7 items-center justify-center rounded-full border border-current px-2 text-[0.58rem]">{number}</span>
      <span className="eyebrow text-[0.6rem]">{label}</span>
    </div>
  );
}

function JourneyPage() {
  const [activeStage, setActiveStage] = useState('working-product');
  const [showReviewNotes, setShowReviewNotes] = useState(false);
  const stageRefs = useRef<Record<string, HTMLElement | null>>({});

  useEffect(() => {
    const nodes = stages
      .map((stage) => stageRefs.current[stage.id])
      .filter((node): node is HTMLElement => Boolean(node));
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible?.target.id) setActiveStage(visible.target.id);
      },
      { rootMargin: '-16% 0px -62% 0px', threshold: [0.1, 0.35, 0.7] },
    );
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);

  const goToStage = (id: string) => {
    setActiveStage(id);
    stageRefs.current[id]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="min-h-[100dvh] overflow-hidden">
      <section className="relative border-b border-border/70 bg-foreground text-background">
        <div className="pointer-events-none absolute inset-0 opacity-30 [background-image:linear-gradient(hsl(var(--background)/.12)_1px,transparent_1px),linear-gradient(90deg,hsl(var(--background)/.12)_1px,transparent_1px)] [background-size:48px_48px]" />
        <div className="pointer-events-none absolute -right-24 top-20 h-80 w-80 rounded-full border border-primary/30 sm:h-[28rem] sm:w-[28rem]" />
        <div className="pointer-events-none absolute -right-8 top-36 h-52 w-52 rounded-full border border-accent/20 sm:h-80 sm:w-80" />
        <div className="relative mx-auto max-w-7xl px-4 pb-16 pt-12 sm:px-6 sm:pb-24 sm:pt-16 lg:px-8 lg:pb-28 lg:pt-20">
          <div className="flex items-center justify-between gap-6">
             <SectionMarker number="00" label="About LifeLink" light />
            <span className="eyebrow hidden text-background/35 sm:block">Pakistan / response network</span>
          </div>
          <div className="mt-16 grid gap-12 lg:grid-cols-[minmax(0,1fr)_19rem] lg:items-end lg:gap-20">
            <div className="stagger-in max-w-4xl">
              <div className="mb-7 flex items-center gap-3 text-primary">
                <span className="pulse-dot" />
                 <span className="eyebrow text-primary">How LifeLink works, told plainly</span>
              </div>
              <h1 className="display max-w-4xl text-5xl font-semibold leading-[0.93] tracking-[-0.065em] sm:text-7xl lg:text-[6.65rem]">
                From urgent ask
                <br />
                to <span className="text-primary">clear response.</span>
              </h1>
              <p className="mt-8 max-w-2xl text-base leading-7 text-background/65 sm:text-lg sm:leading-8">
                The engineering journey behind LifeLink — a Pakistan-wide blood emergency network built to make the next right action visible when a request is anything but calm.
              </p>
              <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                <Link href="/find-blood" data-testid="link-journey-open-product" className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground transition-transform hover:-translate-y-0.5">
                  Open the live product <ArrowRight className="h-4 w-4" />
                </Link>
                <button type="button" data-testid="button-journey-start" onClick={() => goToStage('working-product')} className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-background/20 px-5 text-sm font-semibold text-background/80 transition-colors hover:border-background/45 hover:text-background">
                  Start with stage 01 <ArrowDownRight className="h-4 w-4" />
                </button>
              </div>
            </div>
            <div className="stagger-in stagger-2 border-l border-background/20 pl-6">
              <p className="eyebrow text-background/40">The premise</p>
              <p className="mt-4 font-serif text-2xl leading-tight text-background/90">“The shortest path is not the fastest code. It is the clearest next step.”</p>
              <p className="mt-5 text-xs leading-5 text-background/40">AI-assisted iteration. Human-reviewed decisions. No mystery layer between a person and help.</p>
            </div>
          </div>
          <div className="mt-16 grid grid-cols-2 border-t border-background/15 pt-6 sm:mt-20 sm:grid-cols-4">
            {[
              ['01', 'working web app'],
              ['04', 'trusted surfaces'],
              ['06', 'build stages'],
              ['1', 'authoritative matcher'],
            ].map(([value, label]) => (
              <div key={label} className="border-r border-background/10 px-3 first:pl-0 last:border-0 sm:px-5">
                <p className="mono-data text-2xl font-medium text-background sm:text-3xl" data-testid={`text-journey-stat-${label.replaceAll(' ', '-')}`}>{value}</p>
                <p className="mt-1 text-xs text-background/45">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-b border-border/70 bg-card">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-[1fr_auto] md:items-center lg:px-8">
          <div className="flex gap-4">
            <div className="mt-1 h-10 w-1 shrink-0 rounded-full bg-primary" />
            <div>
              <p className="eyebrow text-primary">What this page is — and is not</p>
              <p className="mt-3 max-w-3xl text-sm leading-6 text-muted-foreground">
                This is a transparent tour of the current React + Vite web app, Express API server, Clerk cookie sessions, PostgreSQL/Supabase database, deterministic matching, and the checks that protect them. Future architecture is labeled as future. There is no claimed Qoder CLI integration, SMS or WhatsApp delivery, or production microservice split here.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs font-semibold text-foreground/60">
            <ShieldCheck className="h-4 w-4 text-secondary" /> Privacy is part of the path
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <div className="mb-12 max-w-2xl">
          <SectionMarker number="map" label="Six decisions, one response path" />
          <h2 className="display mt-6 text-4xl font-semibold leading-none sm:text-6xl">Read the build like a field notebook.</h2>
          <p className="mt-5 text-base leading-7 text-muted-foreground">Pick a stage, then follow the evidence. The rail stays with you on desktop; on a phone, it becomes a compact chapter index.</p>
        </div>

        <div className="grid items-start gap-10 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-16">
          <aside className="top-28 z-10 lg:sticky">
            <div className="hide-scrollbar flex gap-2 overflow-x-auto pb-2 lg:block lg:space-y-1 lg:overflow-visible lg:pb-0">
              {stages.map((stage) => {
                const isActive = activeStage === stage.id;
                return (
                  <button
                    key={stage.id}
                    type="button"
                    data-testid={`button-journey-stage-${stage.number}`}
                    aria-current={isActive ? 'step' : undefined}
                    onClick={() => goToStage(stage.id)}
                    className={`group flex min-w-[10.5rem] shrink-0 items-center gap-3 rounded-xl border px-3 py-3 text-left transition-all lg:w-full lg:border-0 lg:px-3 ${isActive ? 'border-primary/25 bg-primary/10 text-primary lg:bg-primary/10' : 'border-border/70 bg-card text-muted-foreground hover:border-primary/25 hover:text-primary lg:bg-transparent'}`}
                  >
                    <span className={`mono-data text-xs ${isActive ? 'text-primary' : 'text-muted-foreground/60'}`}>{stage.number}</span>
                    <span className="min-w-0">
                      <span className="block truncate text-xs font-semibold">{stage.label}</span>
                      <span className={`mt-0.5 hidden text-[0.68rem] leading-4 lg:block ${isActive ? 'text-primary/65' : 'text-muted-foreground/60'}`}>{stage.title}</span>
                    </span>
                    <ChevronRight className={`ml-auto hidden h-3.5 w-3.5 lg:block ${isActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-50'}`} />
                  </button>
                );
              })}
            </div>
            <div className="mt-7 hidden border-l border-border pl-4 lg:block">
              <p className="eyebrow text-muted-foreground/60">Notebook note</p>
              <p className="mt-3 text-xs leading-5 text-muted-foreground">Good architecture is not a diagram. It is a set of promises the product can keep.</p>
            </div>
          </aside>

          <div className="min-w-0 space-y-16 sm:space-y-24">
            <article id="working-product" ref={(node) => { stageRefs.current['working-product'] = node; }} className="scroll-mt-28">
              <SectionMarker number="01" label="Working product" />
              <div className="mt-7 grid gap-8 xl:grid-cols-[0.9fr_1.1fr] xl:gap-12">
                <div>
                  <h3 className="display text-4xl font-semibold leading-[0.98] sm:text-5xl">Start where the pressure is.</h3>
                  <p className="mt-5 text-base leading-7 text-muted-foreground">LifeLink is not a concept screen. A requester can find a path to blood, a donor can offer availability, and both sides get a privacy-conscious handoff.</p>
                  <div className="mt-7 flex flex-wrap gap-2">
                    {['React + Vite', 'Express API', 'Clerk sessions', 'PostgreSQL / Supabase'].map((item) => (
                      <span key={item} className="rounded-full border border-border bg-card px-3 py-1.5 text-xs font-semibold text-foreground/65">{item}</span>
                    ))}
                  </div>
                </div>
                <div className="surface overflow-hidden border-foreground/10 bg-foreground text-background">
                  <div className="flex items-center justify-between border-b border-background/10 px-5 py-4">
                    <div className="flex items-center gap-2"><span className="pulse-dot h-2 w-2" /><span className="eyebrow text-[0.58rem] text-background/55">response path / live shape</span></div>
                    <span className="mono-data text-[0.65rem] text-background/35">LL-01</span>
                  </div>
                  <div className="grid gap-0 sm:grid-cols-4">
                    {responseSteps.map((step, index) => (
                      <div key={step.label} className="relative border-b border-background/10 p-5 last:border-b-0 sm:border-b-0 sm:border-r sm:last:border-r-0">
                        <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${step.tone}`}><step.icon className="h-4 w-4" /></div>
                        <p className="mt-5 text-sm font-semibold">{step.label}</p>
                        <p className="mt-1 text-xs leading-5 text-background/45">{step.detail}</p>
                        {index < responseSteps.length - 1 && <ArrowRight className="absolute bottom-5 right-4 hidden h-3.5 w-3.5 text-background/25 sm:block" />}
                      </div>
                    ))}
                  </div>
                  <div className="flex items-center gap-2 border-t border-background/10 px-5 py-4 text-xs text-background/45"><LockKeyhole className="h-3.5 w-3.5 text-secondary" /> Public contact details stay masked until the right handoff.</div>
                </div>
              </div>
              <div className="mt-8 grid gap-3 sm:grid-cols-3">
                {[
                  ['01 / Request', 'Capture the need without making someone navigate a maze.'],
                  ['02 / Match', 'Use blood group, city, and availability as explicit signals.'],
                  ['03 / Connect', 'Expose a usable next step while protecting private contact data.'],
                ].map(([label, copy]) => (
                  <div key={label} className="border-t-2 border-primary/30 pt-3"><p className="eyebrow text-primary">{label}</p><p className="mt-2 text-sm leading-6 text-muted-foreground">{copy}</p></div>
                ))}
              </div>
            </article>

            <article id="feature-evolution" ref={(node) => { stageRefs.current['feature-evolution'] = node; }} className="scroll-mt-28">
              <SectionMarker number="02" label="Feature evolution" />
              <div className="mt-7 grid gap-10 lg:grid-cols-[0.85fr_1.15fr]">
                <div>
                  <h3 className="display text-4xl font-semibold leading-[0.98] sm:text-5xl">Every feature has a reason to exist.</h3>
                  <p className="mt-5 text-base leading-7 text-muted-foreground">The product grew by reducing uncertainty — not by adding a bigger menu. Each pass makes the human decision easier to see.</p>
                  <Link href="/request-blood" data-testid="link-journey-request" className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:gap-3">See the request flow <ArrowRight className="h-4 w-4 transition-all" /></Link>
                </div>
                <div className="relative border-l border-border pl-7 sm:pl-10">
                  {[
                    { marker: 'first pass', title: 'A working request path', copy: 'Get the core emergency coordination loop onto one dependable web surface.', tone: 'bg-primary' },
                    { marker: 'next pass', title: 'More context, less guessing', copy: 'Bring location, blood group, and donor availability into the matching conversation.', tone: 'bg-secondary' },
                    { marker: 'current shape', title: 'Trust at the handoff', copy: 'Make auth, masked public contacts, alerts, and operations views feel like one system.', tone: 'bg-accent' },
                    { marker: 'next step / conceptual', title: 'Measure the response, carefully', copy: 'A future direction: observe response health without collecting more personal data than the mission needs.', tone: 'bg-foreground' },
                  ].map((item, index) => (
                    <div key={item.marker} className="relative pb-8 last:pb-0">
                      <span className={`absolute -left-[2.02rem] top-0 h-3 w-3 rounded-full border-4 border-background sm:-left-[2.65rem] ${item.tone}`} />
                      <p className="eyebrow text-[0.6rem] text-muted-foreground/70">{item.marker}</p>
                      <h4 className="mt-2 text-lg font-semibold">{item.title}</h4>
                      <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">{item.copy}</p>
                      {index < 3 && <div className="absolute bottom-3 left-0 h-4 border-l border-dashed border-border" />}
                    </div>
                  ))}
                </div>
              </div>
            </article>

            <article id="architecture" ref={(node) => { stageRefs.current.architecture = node; }} className="scroll-mt-28">
              <SectionMarker number="03" label="Architecture explanation" />
              <div className="mt-7">
                <div className="max-w-2xl">
                  <h3 className="display text-4xl font-semibold leading-[0.98] sm:text-5xl">Simple enough to explain at the bedside.</h3>
                  <p className="mt-5 text-base leading-7 text-muted-foreground">The current system is a web app and API with a clear trust boundary. The matching rule is authoritative and boring on purpose.</p>
                </div>
                <div className="surface mt-9 overflow-hidden bg-[#f1ece1]">
                  <div className="flex flex-col gap-3 border-b border-foreground/10 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-7">
                    <div className="flex items-center gap-2"><Braces className="h-4 w-4 text-primary" /><span className="eyebrow text-[0.6rem]">current system map</span></div>
                    <span className="rounded-full bg-secondary/10 px-2.5 py-1 text-[0.65rem] font-semibold text-secondary">deployed shape</span>
                  </div>
                  <div className="grid gap-0 lg:grid-cols-[1fr_auto_1fr_auto_1fr] lg:items-center">
                    <div className="p-6 sm:p-8"><Code2 className="h-6 w-6 text-primary" /><p className="mt-5 text-lg font-semibold">React + Vite</p><p className="mt-2 text-sm leading-6 text-muted-foreground">The responsive product surface for requesters, donors, and operations.</p></div>
                    <div className="hidden text-primary lg:block"><ArrowRight className="h-5 w-5" /></div>
                    <div className="border-t border-foreground/10 p-6 sm:p-8 lg:border-x lg:border-t-0"><Server className="h-6 w-6 text-secondary" /><p className="mt-5 text-lg font-semibold">Express API</p><p className="mt-2 text-sm leading-6 text-muted-foreground">The server-side boundary for authenticated actions and coordination data.</p></div>
                    <div className="hidden text-primary lg:block"><ArrowRight className="h-5 w-5" /></div>
                    <div className="border-t border-foreground/10 p-6 sm:p-8 lg:border-t-0"><Database className="h-6 w-6 text-accent-foreground" /><p className="mt-5 text-lg font-semibold">PostgreSQL / Supabase</p><p className="mt-2 text-sm leading-6 text-muted-foreground">Persistent data storage behind the API; not a direct client-side trust boundary.</p></div>
                  </div>
                  <div className="grid gap-3 border-t border-foreground/10 bg-foreground px-5 py-5 text-background sm:grid-cols-3 sm:px-7">
                    {[
                      ['Auth', 'Clerk cookie sessions', LockKeyhole],
                      ['Matching', 'Rule-based + authoritative', Workflow],
                      ['Privacy', 'Masked public contacts', ShieldCheck],
                    ].map(([label, value, Icon]) => (
                      <div key={label as string} className="flex items-start gap-3"><Icon className="mt-0.5 h-4 w-4 shrink-0 text-primary" /><div><p className="eyebrow text-[0.55rem] text-background/40">{label as string}</p><p className="mt-1 text-sm text-background/80">{value as string}</p></div></div>
                    ))}
                  </div>
                </div>
                <div className="mt-5 flex items-start gap-3 rounded-xl border border-accent/40 bg-accent/10 px-4 py-3 text-sm leading-6 text-foreground/70"><CircleDot className="mt-1 h-4 w-4 shrink-0 text-accent-foreground" /><span><strong className="text-foreground">Why rules?</strong> In an emergency, the reason a donor appears should be explainable. AI-assisted development can help us explore; it does not replace the authoritative matching rule.</span></div>
              </div>
            </article>

            <article id="code-review" ref={(node) => { stageRefs.current['code-review'] = node; }} className="scroll-mt-28">
              <SectionMarker number="04" label="Code review and fixes" />
              <div className="mt-7 grid gap-10 xl:grid-cols-[0.8fr_1.2fr]">
                <div>
                  <h3 className="display text-4xl font-semibold leading-[0.98] sm:text-5xl">The review is part of the feature.</h3>
                  <p className="mt-5 text-base leading-7 text-muted-foreground">AI can move quickly through an idea. Review slows the right things down: auth boundaries, privacy, data shape, and what a worried person sees next.</p>
                  <button type="button" data-testid="button-journey-review-notes" onClick={() => setShowReviewNotes((current) => !current)} className="mt-7 inline-flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-3 text-sm font-semibold transition-colors hover:border-primary/40 hover:text-primary">
                    {showReviewNotes ? 'Hide review notes' : 'Show review notes'} <ChevronRight className={`h-4 w-4 transition-transform ${showReviewNotes ? 'rotate-90' : ''}`} />
                  </button>
                  {showReviewNotes && <div className="mt-4 rounded-xl border border-primary/20 bg-primary/5 p-4 text-sm leading-6 text-muted-foreground"><strong className="text-foreground">Human review lens:</strong> every generated suggestion still has to fit the existing API, preserve cookie-session behavior, and avoid turning private contact data into public search results.</div>}
                </div>
                <div className="surface overflow-hidden">
                  <div className="flex items-center justify-between border-b border-border bg-muted/45 px-5 py-4"><div className="flex items-center gap-2"><ClipboardCheck className="h-4 w-4 text-primary" /><span className="eyebrow text-[0.58rem]">review ledger</span></div><span className="mono-data text-[0.65rem] text-muted-foreground">PASS / HUMAN</span></div>
                  <div className="divide-y divide-border">
                    {[
                      ['Auth boundary', 'Clerk cookie session is checked before protected actions.', CheckCircle2, 'checked'],
                      ['Matching logic', 'Rule-based matching remains the source of truth.', CheckCircle2, 'checked'],
                      ['Public contact', 'Masked contact views keep the first connection safer.', CheckCircle2, 'checked'],
                      ['Failure path', 'Loading, error, and empty states stay visible to the user.', RefreshCw, 'reviewed'],
                    ].map(([label, copy, Icon, status]) => (
                      <div key={label as string} className="flex gap-4 px-5 py-4 sm:px-6"><div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-secondary/10 text-secondary"><Icon className="h-4 w-4" /></div><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center justify-between gap-2"><p className="text-sm font-semibold">{label as string}</p><span className="eyebrow text-[0.55rem] text-secondary">{status as string}</span></div><p className="mt-1 text-xs leading-5 text-muted-foreground">{copy as string}</p></div></div>
                    ))}
                  </div>
                  <div className="border-t border-border bg-foreground px-5 py-4 text-xs leading-5 text-background/55 sm:px-6"><Terminal className="mb-2 h-4 w-4 text-primary" />Review output is a decision record, not a claim that AI wrote the system.</div>
                </div>
              </div>
            </article>

            <article id="service-boundaries" ref={(node) => { stageRefs.current['service-boundaries'] = node; }} className="scroll-mt-28">
              <SectionMarker number="05" label="Service boundaries and refactor story" />
              <div className="mt-7">
                <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-end">
                  <div><h3 className="display text-4xl font-semibold leading-[0.98] sm:text-5xl">A seam is not a service.</h3><p className="mt-5 text-base leading-7 text-muted-foreground">Today, LifeLink is intentionally a focused web app plus Express API. We can describe the boundaries without pretending they are already production microservices.</p></div>
                  <div className="rounded-2xl border border-secondary/25 bg-secondary/10 p-5 sm:p-6"><div className="flex items-center gap-2 text-secondary"><GitBranch className="h-4 w-4" /><span className="eyebrow text-[0.58rem]">refactor principle</span></div><p className="mt-4 text-lg font-semibold leading-7 text-foreground">Separate responsibilities first. Separate deployments only when the pressure is real.</p></div>
                </div>
                <div className="mt-9 grid gap-3 md:grid-cols-3">
                  {[
                    { label: 'Now / deployed', title: 'Focused application', copy: 'One coherent experience for auth, requests, donors, matching, and operations.', icon: Server, style: 'border-primary/25 bg-primary/5' },
                     { label: 'Boundary / named', title: 'Coordination domain', copy: 'Accepted matches open a private two-person room for persisted chat, explicit contact sharing, and expiring location snapshots.', icon: Workflow, style: 'border-secondary/25 bg-secondary/5' },
                    { label: 'Next / conceptual', title: 'Independent workers', copy: 'A possible future for notifications or heavier jobs — not deployed, and not promised here.', icon: Bot, style: 'border-accent/50 bg-accent/10' },
                  ].map((item) => (
                    <div key={item.label} className={`rounded-2xl border p-5 sm:p-6 ${item.style}`}><item.icon className="h-5 w-5 text-foreground/65" /><p className="eyebrow mt-7 text-[0.58rem] text-muted-foreground">{item.label}</p><h4 className="mt-2 text-xl font-semibold">{item.title}</h4><p className="mt-3 text-sm leading-6 text-muted-foreground">{item.copy}</p></div>
                  ))}
                </div>
                 <div className="mt-5 grid gap-3 sm:grid-cols-2">
                   <div className="flex items-start gap-3 rounded-xl border border-border bg-card p-4 text-xs leading-5 text-muted-foreground"><Radio className="mt-0.5 h-4 w-4 shrink-0 text-secondary" /><span><strong className="text-foreground">Realtime path:</strong> authenticated room-scoped SSE broadcasts persisted changes; ten-second polling keeps the room usable when a connection drops.</span></div>
                   <div className="flex items-start gap-3 rounded-xl border border-border bg-card p-4 text-xs leading-5 text-muted-foreground"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-secondary" /><span><strong className="text-foreground">Privacy path:</strong> room membership is checked on every request, while contact shares and exact coordinates require separate consent and can be revoked.</span></div>
                 </div>
                 <div className="mt-5 flex items-center gap-3 text-xs text-muted-foreground"><X className="h-4 w-4 text-primary" />No claim of outbound SMS, automated WhatsApp messaging, maps, or a production microservice fleet.</div>
              </div>
            </article>

            <article id="quality-gates" ref={(node) => { stageRefs.current['quality-gates'] = node; }} className="scroll-mt-28">
              <SectionMarker number="06" label="CI/CD quality gates" />
              <div className="mt-7 grid gap-10 lg:grid-cols-[0.78fr_1.22fr]">
                <div><h3 className="display text-4xl font-semibold leading-[0.98] sm:text-5xl">Confidence is a sequence.</h3><p className="mt-5 text-base leading-7 text-muted-foreground">The current project has a small, honest quality bar: the types make sense, the web app builds, and the API can answer its smoke checks.</p><Link href="/" data-testid="link-journey-home" className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:gap-3">Return to LifeLink <ArrowRight className="h-4 w-4 transition-all" /></Link></div>
                <div className="surface overflow-hidden bg-foreground text-background">
                  <div className="flex items-center justify-between border-b border-background/10 px-5 py-4"><div className="flex items-center gap-2"><TestTube2 className="h-4 w-4 text-primary" /><span className="eyebrow text-[0.58rem] text-background/55">quality gate sequence</span></div><span className="rounded-full bg-secondary/15 px-2.5 py-1 text-[0.62rem] font-semibold text-secondary">current checks</span></div>
                  <div className="grid gap-0 sm:grid-cols-3">
                    {[
                      ['01', 'Typecheck', 'Catch invalid shapes before they reach a browser.', 'tsc'],
                      ['02', 'Vite build', 'Prove the production web bundle can be assembled.', 'vite'],
                      ['03', 'API smoke', 'Make sure the Express surface responds as expected.', 'api'],
                    ].map(([number, label, copy, command], index) => (
                      <div key={label} className={`p-5 sm:p-6 ${index > 0 ? 'border-t border-background/10 sm:border-l sm:border-t-0' : ''}`}><div className="flex items-center justify-between"><span className="mono-data text-xs text-primary">{number}</span><Check className="h-4 w-4 text-secondary" /></div><h4 className="mt-8 text-lg font-semibold">{label}</h4><p className="mt-2 text-xs leading-5 text-background/50">{copy}</p><div className="mt-5 rounded-lg bg-background/10 px-2.5 py-2 font-mono text-[0.62rem] text-background/55">$ {command}</div></div>
                    ))}
                  </div>
                  <div className="border-t border-background/10 px-5 py-4 text-xs leading-5 text-background/40 sm:px-6">These are existing checks for this app. A full deployment pipeline is a next step, not a backstage claim.</div>
                </div>
              </div>
            </article>
          </div>
        </div>
      </section>

      <section className="border-t border-border/70 bg-secondary text-secondary-foreground">
        <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-14 sm:px-6 sm:py-20 md:flex-row md:items-end md:justify-between lg:px-8">
          <div className="max-w-2xl"><p className="eyebrow text-secondary-foreground/55">The outcome we keep optimizing for</p><h2 className="display mt-5 text-4xl font-semibold leading-[0.95] sm:text-6xl">A calmer first minute.</h2><p className="mt-5 max-w-xl text-base leading-7 text-secondary-foreground/70">The engineering story matters because someone is waiting. LifeLink keeps the path human, explainable, and ready to move.</p></div>
          <div className="flex flex-col gap-3 sm:flex-row"><Link href="/find-blood" data-testid="link-journey-find-blood" className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-foreground px-5 text-sm font-semibold text-background transition-transform hover:-translate-y-0.5">Find blood <ArrowRight className="h-4 w-4" /></Link><Link href="/donate-blood" data-testid="link-journey-donate" className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-secondary-foreground/25 px-5 text-sm font-semibold text-secondary-foreground transition-colors hover:border-secondary-foreground/60">Offer help <HeartPulse className="h-4 w-4" /></Link></div>
        </div>
      </section>
    </div>
  );
}

export default JourneyPage;