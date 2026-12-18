import { ArrowLeft, Compass } from 'lucide-react';
import { Link } from 'wouter';

export default function NotFound() {
  return <div className="page-wrap flex min-h-[60vh] items-center justify-center"><div className="max-w-lg text-center"><div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary"><Compass className="h-8 w-8" /></div><p className="eyebrow mt-7 text-primary">Signal not found / 404</p><h1 className="display mt-3 text-6xl font-semibold">Wrong turn.</h1><p className="mt-4 text-base leading-7 text-muted-foreground">That page is not part of the LifeLink response route. Let’s get you back to a useful place.</p><Link href="/" data-testid="link-not-found-home" className="mt-7 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground"><ArrowLeft className="h-4 w-4" /> Return home</Link></div></div>;
}