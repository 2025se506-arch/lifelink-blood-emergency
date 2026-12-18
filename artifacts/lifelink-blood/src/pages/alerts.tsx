import { useState } from 'react';
import { listMatchRooms, useListAlerts, useRespondToBloodRequest, type AlertStatus, type MatchRoom } from '@workspace/api-client-react';
import { AlertCircle, Bell, Check, Clock3, MapPin, ShieldCheck, X } from 'lucide-react';
import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { BloodMark, LoadingRows, PageIntro, StatusPill } from '@/components/lifelink/primitives';
import { ChatInviteDialog } from '@/components/lifelink/chat-invite-dialog';

export default function Alerts() {
  const { data: alerts, isLoading, isError, refetch } = useListAlerts();
  const respond = useRespondToBloodRequest();
  const { toast } = useToast();
  const [chatRoom, setChatRoom] = useState<MatchRoom | null>(null);
  const handleRespond = (requestId: string, status: 'ACCEPTED' | 'DECLINED') => respond.mutate({ requestId, data: { status } }, { onSuccess: async () => {
    refetch();
    if (status === 'ACCEPTED') {
      try {
        const rooms = await listMatchRooms();
        const room = rooms.find((candidate) => candidate.requestId === requestId);
        if (room) setChatRoom(room);
        else toast({ title: 'Response sent', description: 'Your accepted request is saved. Open your alert again to continue the chat.' });
      } catch {
        toast({ title: 'Response sent', description: 'Your accepted request is saved. We could not open chat yet.' });
      }
    } else {
      toast({ title: 'Request declined', description: 'The network will continue looking for another donor.' });
    }
  }, onError: () => toast({ title: 'Response not sent', description: 'Please try again.', variant: 'destructive' }) });
  const actionable = (status: AlertStatus) => status === 'SENT' || status === 'VIEWED';
  return <div className="page-wrap max-w-5xl"><PageIntro eyebrow="Donor response queue" title="Alerts with a clear next step." description="These requests are matched to your donor profile. Accept only when you can reach the listed hospital and complete the handoff." action={<div className="flex items-center gap-2 text-xs text-muted-foreground"><span className="pulse-dot h-2 w-2" /> Updates are private</div>} />
    {isLoading ? <LoadingRows count={3} /> : isError ? <div className="surface p-10 text-center" data-testid="status-alerts-error"><AlertCircle className="mx-auto h-10 w-10 text-primary" /><h2 className="mt-5 text-xl font-semibold">We could not load your queue</h2><p className="mt-2 text-sm text-muted-foreground">Your profile is safe. Try again to check for new matches.</p><Button type="button" data-testid="button-alerts-retry" onClick={() => refetch()} className="mt-6">Retry alerts</Button></div> : alerts?.length ? <div className="space-y-4">{alerts.map((alert) => <article key={alert.id} className={`surface overflow-hidden ${actionable(alert.status) && alert.emergencyLevel === 'CRITICAL' ? 'border-primary/35' : ''}`} data-testid={`card-alert-${alert.id}`}>{actionable(alert.status) && alert.emergencyLevel === 'CRITICAL' && <div className="flex items-center gap-2 bg-primary px-5 py-2 text-xs font-semibold uppercase tracking-[0.1em] text-primary-foreground"><AlertCircle className="h-3.5 w-3.5" /> Critical request · respond when ready</div>}<div className="p-5 sm:p-7"><div className="flex flex-col justify-between gap-5 sm:flex-row"><div className="flex gap-4"><BloodMark group={alert.bloodGroup ?? alert.donor.bloodGroup} /><div><div className="flex flex-wrap items-center gap-2"><h2 className="text-xl font-semibold">{alert.title}</h2><StatusPill tone={actionable(alert.status) ? alert.emergencyLevel === 'CRITICAL' ? 'critical' : 'warning' : 'neutral'}>{alert.status}</StatusPill></div><p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">{alert.message}</p></div></div><div className="sm:text-right"><p className="eyebrow text-muted-foreground">Need</p><p className="mono-data mt-1 text-lg">{alert.units ?? 1} unit{(alert.units ?? 1) === 1 ? '' : 's'}</p></div></div><div className="mt-6 grid gap-3 rounded-xl border border-border bg-muted/35 p-4 text-sm sm:grid-cols-2"><p className="flex items-center gap-2"><MapPin className="h-4 w-4 text-secondary" /><span>{alert.hospitalName ?? 'Hospital shared after response'}{alert.city ? ` · ${alert.city}` : ''}</span></p><p className="flex items-center gap-2 text-muted-foreground"><Clock3 className="h-4 w-4" /> Received {new Date(alert.createdAt).toLocaleString()}</p></div>{actionable(alert.status) ? <div className="mt-6 flex flex-col gap-3 sm:flex-row"><Button type="button" data-testid={`button-accept-alert-${alert.id}`} onClick={() => handleRespond(alert.requestId, 'ACCEPTED')} disabled={respond.isPending} className="gap-2 sm:flex-1"><Check className="h-4 w-4" /> Accept request</Button><Button type="button" variant="outline" data-testid={`button-decline-alert-${alert.id}`} onClick={() => handleRespond(alert.requestId, 'DECLINED')} disabled={respond.isPending} className="gap-2 sm:w-48"><X className="h-4 w-4" /> Decline</Button></div> : <div className="mt-5 flex items-center gap-2 text-xs text-muted-foreground"><ShieldCheck className="h-4 w-4 text-secondary" /> This alert is marked {alert.status.toLowerCase()}.</div>}</div></article>)}</div> : <div className="surface border-dashed p-12 text-center" data-testid="empty-alerts"><div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-secondary/10"><Bell className="h-6 w-6 text-secondary" /></div><h2 className="mt-5 text-2xl font-semibold">The queue is quiet.</h2><p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">When a request matches your blood group and area, it will appear here. You can update your standby setting any time.</p><Link href="/profile" data-testid="link-alerts-profile" className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-secondary">Review standby settings <span aria-hidden="true">→</span></Link></div>}
     <ChatInviteDialog room={chatRoom} onOpenChange={(open) => { if (!open) setChatRoom(null); }} />
   </div>;
}