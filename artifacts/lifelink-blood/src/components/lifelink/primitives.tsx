import type { LucideIcon } from 'lucide-react';
import { ArrowUpRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'wouter';

export function BloodMark({ group, size = 'md' }: { group: string; size?: 'sm' | 'md' | 'lg' }) {
  const sizes = { sm: 'h-9 w-9 text-sm', md: 'h-14 w-14 text-lg', lg: 'h-20 w-20 text-2xl' };
  return (
    <div className={`${sizes[size]} flex shrink-0 items-center justify-center rounded-[1.15rem] border border-primary/25 bg-primary/10 font-bold text-primary`} data-testid={`blood-mark-${group}`}>
      {group}
    </div>
  );
}

export function StatusPill({ children, tone = 'neutral' }: { children: ReactNode; tone?: 'critical' | 'warning' | 'ready' | 'neutral' | 'teal' }) {
  const styles = {
    critical: 'border-primary/25 bg-primary/10 text-primary',
    warning: 'border-accent/50 bg-accent/20 text-foreground',
    ready: 'border-secondary/25 bg-secondary/10 text-secondary',
    teal: 'border-secondary/25 bg-secondary/10 text-secondary',
    neutral: 'border-border bg-muted text-muted-foreground',
  };
  return <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[0.68rem] font-semibold uppercase tracking-[0.08em] ${styles[tone]}`}>{children}</span>;
}

export function PageIntro({ eyebrow, title, description, action }: { eyebrow: string; title: string; description: string; action?: React.ReactNode }) {
  return (
    <div className="mb-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
      <div className="max-w-2xl">
        <p className="eyebrow mb-3 text-primary">{eyebrow}</p>
        <h1 className="display text-4xl font-semibold leading-[0.98] text-foreground sm:text-5xl">{title}</h1>
        <p className="mt-4 max-w-xl text-base leading-7 text-muted-foreground">{description}</p>
      </div>
      {action}
    </div>
  );
}

export function MetricTile({ icon: Icon, label, value, note, tone = 'primary' }: { icon: LucideIcon; label: string; value: string | number; note?: string; tone?: 'primary' | 'teal' | 'accent' | 'ink' }) {
  const iconStyle = { primary: 'bg-primary/10 text-primary', teal: 'bg-secondary/10 text-secondary', accent: 'bg-accent/30 text-foreground', ink: 'bg-foreground/10 text-foreground' };
  return (
    <div className="surface surface-hover p-5" data-testid={`metric-${label.toLowerCase().replaceAll(' ', '-')}`}>
      <div className="mb-6 flex items-start justify-between gap-3">
        <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${iconStyle[tone]}`}><Icon className="h-4 w-4" /></span>
        <span className="eyebrow text-muted-foreground">Live</span>
      </div>
      <p className="text-sm font-medium text-muted-foreground">{label}</p>
      <p className="mono-data mt-1 text-3xl font-medium tracking-tight">{value}</p>
      {note && <p className="mt-2 text-xs text-muted-foreground">{note}</p>}
    </div>
  );
}

export function ActionLink({ href, children, tone = 'primary', testId }: { href: string; children: ReactNode; tone?: 'primary' | 'outline'; testId: string }) {
  return (
    <Link href={href} data-testid={testId} className={tone === 'primary'
      ? 'inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground transition-transform hover:-translate-y-0.5'
      : 'inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-background/20 bg-transparent px-5 text-sm font-semibold text-background transition-colors hover:border-background/50'}>
      {children}<ArrowUpRight className="h-4 w-4" />
    </Link>
  );
}

export function LoadingRows({ count = 3 }: { count?: number }) {
  return <div className="space-y-3" aria-label="Loading">
    {Array.from({ length: count }).map((_, index) => <div key={index} className="surface h-24 animate-pulse bg-muted/70" />)}
  </div>;
}