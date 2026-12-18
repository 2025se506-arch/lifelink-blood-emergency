import { Activity, ShieldCheck } from 'lucide-react';
import { Link } from 'wouter';

export function Footer() {
  return (
    <footer className="mt-auto border-t border-border/80 bg-foreground py-12 text-background md:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-[1.4fr_0.8fr_0.8fr_1fr]">
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-primary" />
              <span className="text-xl font-semibold tracking-tight">LifeLink</span>
            </div>
            <p className="mt-2 max-w-xs text-sm leading-6 text-background/60">
              Pakistan's emergency blood response network. A calm place to find help, offer help, and keep moving.
            </p>
          </div>
          
          <div>
            <h3 className="eyebrow mb-4 text-background/50">Services</h3>
            <ul className="flex flex-col gap-3 text-sm text-background/75">
              <li><Link href="/request-blood" data-testid="footer-request" className="hover:text-primary">Request blood</Link></li>
              <li><Link href="/donate-blood" data-testid="footer-donate" className="hover:text-primary">Donate blood</Link></li>
              <li><Link href="/find-blood" data-testid="footer-find" className="hover:text-primary">Find blood</Link></li>
              <li><Link href="/alerts" data-testid="footer-alerts" className="hover:text-primary">Emergency alerts</Link></li>
              <li><Link href="/build-journey" data-testid="footer-about" className="hover:text-primary">About LifeLink</Link></li>
            </ul>
          </div>
          
          <div>
            <h3 className="eyebrow mb-4 text-background/50">Your space</h3>
            <ul className="flex flex-col gap-3 text-sm text-background/75">
              <li><Link href="/profile" data-testid="footer-profile" className="hover:text-primary">My profile</Link></li>
              <li><Link href="/admin" data-testid="footer-admin" className="hover:text-primary">Operations view</Link></li>
            </ul>
          </div>
          
          <div>
            <h3 className="eyebrow mb-4 text-background/50">Safety note</h3>
            <p className="mb-4 text-sm leading-6 text-background/60">
              LifeLink facilitates connections. Medical staff at the donation site make the final screening decision.
            </p>
            <Link href="/request-blood" data-testid="footer-emergency-link" className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:text-primary/80">
              Create an emergency request <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
        
        <div className="mt-12 flex flex-col items-start justify-between gap-5 border-t border-background/15 pt-8 md:flex-row md:items-center">
          <p className="text-xs text-background/45">
            © {new Date().getFullYear()} LifeLink Blood Emergency Network.
          </p>
          <p className="flex max-w-md items-start gap-2 text-xs leading-5 text-background/45 md:text-right">
            <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-secondary" />
            LifeLink does not provide medical advice or guarantee donation eligibility. Final screening happens at the blood bank.
          </p>
        </div>
      </div>
    </footer>
  );
}
