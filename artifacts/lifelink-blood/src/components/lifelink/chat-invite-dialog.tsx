import { MessageCircle, MapPin, ShieldCheck } from 'lucide-react';
import { Link } from 'wouter';
import type { MatchRoom } from '@workspace/api-client-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

function initials(name: string) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase();
}

export function ChatInviteDialog({ room, onOpenChange }: { room: MatchRoom | null; onOpenChange: (open: boolean) => void }) {
  return (
    <Dialog open={Boolean(room)} onOpenChange={onOpenChange}>
      <DialogContent data-testid="dialog-chat-invite">
        {room && (
          <>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2"><MessageCircle className="h-5 w-5 text-primary" /> Chat with your match</DialogTitle>
              <DialogDescription>The request has been accepted. Start a private conversation to coordinate the safe handoff.</DialogDescription>
            </DialogHeader>
            <div className="flex items-center gap-4 rounded-2xl border border-border bg-muted/35 p-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary/10 font-semibold text-primary">{initials(room.counterpart.name)}</div>
              <div className="min-w-0">
                <p className="font-semibold">{room.counterpart.name}</p>
                <p className="mt-1 text-sm text-muted-foreground">{room.counterpart.role === 'DONOR' ? 'Donor' : 'Requester'} · {room.counterpart.city}</p>
                <p className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground"><MapPin className="h-3.5 w-3.5 text-secondary" /> {room.hospitalName} · {room.area}</p>
              </div>
            </div>
            <div className="flex items-start gap-2 rounded-xl border border-secondary/20 bg-secondary/5 p-3 text-xs leading-5 text-muted-foreground">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-secondary" />
              Contact details stay private until either person chooses to share them.
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)} data-testid="button-dismiss-chat-invite">Later</Button>
              <Button asChild data-testid="button-open-chat">
                <Link href={`/match-rooms/${room.id}`}><MessageCircle className="h-4 w-4" /> Chat now</Link>
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}