import { useMemo } from 'react';
import { useListBloodRequests, useListDonors } from '@workspace/api-client-react';
import { ArrowRight, Check, Clock3, HeartPulse, MapPin, ShieldCheck, UsersRound } from 'lucide-react';
import { Link } from 'wouter';
import { ActionLink, MetricTile, StatusPill } from '@/components/lifelink/primitives';

export default function Home() {
  const { data: donors, isLoading: donorsLoading, isError: donorsError } = useListDonors({ available: true });
  const { data: requests, isLoading: requestsLoading, isError: requestsError } = useListBloodRequests();
  const isLoading = donorsLoading || requestsLoading;
  const isError = donorsError || requestsError;
  const activeRequests = requests?.filter((request) => !['COMPLETED', 'CANCELLED'].includes(request.status)) ?? [];
  const criticalRequests = activeRequests.filter((request) => request.emergencyLevel === 'CRITICAL');
  const cityCounts = useMemo(() => {
    const counts = new Map<string, number>();
    donors?.forEach((donor) => counts.set(donor.city, (counts.get(donor.city) ?? 0) + 1));
    return Array.from(counts.entries())
      .map(([city, count]) => ({ city, count }))
      .sort((a, b) => b.count - a.count);
  }, [donors]);
  const liveValue = (value: number | undefined) => isLoading ? '…' : value?.toLocaleString() ?? '—';

  return (
    <div className="overflow-hidden">
      <section className="relative isolate border-b border-border/80 bg-foreground text-background">
        <div className="network-grid absolute inset-0 opacity-20" />
        <div className="absolute -right-32 top-0 h-[30rem] w-[30rem] rounded-full bg-primary/20 blur-3xl" />
        <div className="relative mx-auto grid max-w-7xl gap-14 px-4 pb-20 pt-16 sm:px-6 md:pb-28 md:pt-24 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:px-8">
          <div className="stagger-in">
            <div className="mb-7 flex items-center gap-3">
              <span className="pulse-dot" />
              <span className="eyebrow text-background/60">Network live / Pakistan-wide</span>
            </div>
            <h1 className="display max-w-3xl text-6xl font-semibold leading-[0.88] sm:text-7xl lg:text-[6.8rem]">
              In the moment<br /><span className="text-primary">that matters.</span>
            </h1>
            <p className="mt-8 max-w-xl text-lg leading-8 text-background/65">
              LifeLink brings a verified donor response closer to families navigating an emergency — one clear step at a time.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <ActionLink href="/find-blood" testId="home-find-blood">Find blood near you</ActionLink>
              <ActionLink href="/request-blood" tone="outline" testId="home-request-blood"><span className="text-background">Request blood</span></ActionLink>
            </div>
             <Link href="/build-journey" data-testid="home-about-link" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-background/70 transition-colors hover:text-background">About LifeLink <ArrowRight className="h-4 w-4 text-primary" /></Link>
            <div className="mt-10 flex flex-wrap gap-x-7 gap-y-3 text-xs text-background/50">
              <span className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-secondary" /> Verified profiles</span>
              <span className="flex items-center gap-2"><Clock3 className="h-4 w-4 text-accent" /> Built for urgency</span>
              <span className="flex items-center gap-2"><MapPin className="h-4 w-4 text-primary" /> City-level matching</span>
            </div>
          </div>

          <div className="stagger-in stagger-2 relative">
            <div className="absolute -inset-5 rounded-[2rem] border border-background/10" />
            <div className="relative rounded-[1.5rem] border border-background/15 bg-background/[0.07] p-5 backdrop-blur-sm sm:p-7">
              <div className="flex items-start justify-between border-b border-background/10 pb-5">
                <div>
                  <p className="eyebrow text-background/45">Live network pulse</p>
                  <p className="mt-2 text-sm font-medium text-background/80">People ready to respond</p>
                </div>
                <StatusPill tone="ready">Operational</StatusPill>
              </div>
              <div className="mt-8 flex items-end gap-3">
                 <span className="mono-data text-7xl font-medium tracking-[-0.09em] text-background">{liveValue(donors?.length)}</span>
                 <span className="mb-3 text-sm text-background/45">ready<br />donors</span>
              </div>
              <div className="mt-7 h-28 overflow-hidden rounded-xl border border-background/10 bg-background/[0.05]">
                <svg viewBox="0 0 520 112" className="h-full w-full" preserveAspectRatio="none" aria-label="Network activity trend">
                  <path d="M0 84 C32 84 35 64 62 70 S98 92 124 70 S155 31 182 52 S212 84 240 65 S266 20 292 46 S323 73 350 58 S379 27 403 40 S430 69 454 52 S488 24 520 29" fill="none" stroke="hsl(var(--primary))" strokeWidth="3" />
                  <path d="M0 84 C32 84 35 64 62 70 S98 92 124 70 S155 31 182 52 S212 84 240 65 S266 20 292 46 S323 73 350 58 S379 27 403 40 S430 69 454 52 S488 24 520 29 V112 H0 Z" fill="hsl(var(--primary) / .12)" />
                </svg>
              </div>
              <div className="mt-5 grid grid-cols-2 gap-3">
                 <div className="rounded-xl bg-background/[0.07] p-4"><p className="text-xs text-background/45">Open requests</p><p className="mono-data mt-2 text-2xl">{liveValue(activeRequests.length)}</p></div>
                 <div className="rounded-xl bg-primary/15 p-4"><p className="text-xs text-primary/80">Critical requests</p><p className="mono-data mt-2 text-2xl text-primary">{liveValue(criticalRequests.length)}</p></div>
              </div>
              {isError && <p className="mt-4 text-xs text-background/45" data-testid="status-home-network">Live figures unavailable right now. The response network is still open.</p>}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        <div className="grid gap-12 lg:grid-cols-[0.7fr_1.3fr]">
          <div>
            <p className="eyebrow text-primary">A better handoff</p>
            <h2 className="display mt-4 text-4xl font-semibold leading-tight sm:text-5xl">When the room feels loud, the next step should not.</h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            {[
              { icon: HeartPulse, title: 'Tell us what is needed', copy: 'Share the blood group, hospital, and urgency once. Keep the signal clear.', tone: 'primary' },
              { icon: UsersRound, title: 'Reach the right people', copy: 'We surface donors by blood group, availability, and city-level proximity.', tone: 'teal' },
              { icon: Check, title: 'Respond with care', copy: 'A donor can accept or decline directly. No public phone numbers are exposed.', tone: 'accent' },
            ].map((item, index) => (
              <div key={item.title} className={`stagger-in stagger-${index + 2} border-t border-border pt-5`}>
                <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${item.tone === 'primary' ? 'bg-primary/10 text-primary' : item.tone === 'teal' ? 'bg-secondary/10 text-secondary' : 'bg-accent/30 text-foreground'}`}><item.icon className="h-5 w-5" /></span>
                <h3 className="mt-5 text-lg font-semibold">{item.title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{item.copy}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-border/70 bg-muted/50">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 md:grid-cols-[1fr_1.1fr] md:items-center lg:px-8 lg:py-24">
          <div>
            <p className="eyebrow text-secondary">The response map</p>
            <h2 className="display mt-4 text-4xl font-semibold leading-tight">Every city has a first responder.</h2>
            <p className="mt-5 max-w-lg leading-7 text-muted-foreground">From Karachi to Peshawar, a donor profile is a small promise that becomes useful when someone nearby needs it.</p>
            <Link href="/donate-blood" data-testid="home-register-donor" className="mt-7 inline-flex items-center gap-2 text-sm font-bold text-secondary hover:text-primary">Join the response network <ArrowRight className="h-4 w-4" /></Link>
          </div>
          <div className="surface network-grid relative overflow-hidden bg-card p-6 sm:p-8">
            <div className="absolute right-8 top-8 h-24 w-24 rounded-full border border-secondary/20" />
            <div className="absolute right-14 top-14 h-12 w-12 rounded-full border border-secondary/25" />
            <div className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-3">
               {cityCounts.slice(0, 6).map((city) => (
                <div key={city.city} className="bg-card p-4" data-testid={`home-city-${city.city}`}>
                  <p className="text-sm font-semibold">{city.city}</p>
                  <p className="mono-data mt-2 text-xs text-muted-foreground">{city.count.toLocaleString()} <span className="font-sans">donors</span></p>
                </div>
              ))}
               {!cityCounts.length && <div className="col-span-full bg-card p-5 text-sm text-muted-foreground" data-testid="home-city-empty">City coverage figures will appear when the network is available.</div>}
            </div>
            <p className="mt-5 flex items-center gap-2 text-xs text-muted-foreground"><span className="pulse-dot h-2 w-2" /> Coverage updates with the network</p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
        <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div><p className="eyebrow text-primary">The network, in numbers</p><h2 className="display mt-3 text-3xl font-semibold">Trust you can see.</h2></div>
          <p className="max-w-sm text-sm leading-6 text-muted-foreground">Transparent platform totals. No inflated promises, only the current picture.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
           <MetricTile icon={UsersRound} label="Ready donors" value={liveValue(donors?.length)} note="Available for matching" tone="ink" />
           <MetricTile icon={ShieldCheck} label="Open requests" value={liveValue(activeRequests.length)} note={`${liveValue(criticalRequests.length)} marked critical`} tone="teal" />
           <MetricTile icon={HeartPulse} label="Cities covered" value={liveValue(cityCounts.length)} note="With an available donor" tone="primary" />
           <MetricTile icon={Check} label="Response signal" value={isLoading ? '…' : isError ? '—' : 'Live'} note="Public network status" tone="accent" />
        </div>
      </section>
    </div>
  );
}