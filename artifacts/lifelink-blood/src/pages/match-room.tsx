import {
  MatchContactType,
  type MatchContactShare,
  type MatchLocationShare,
  type MatchRoomDetail,
  getGetMatchRoomQueryKey,
  useGetMatchRoom,
  useRevokeMatchContact,
  useSendMatchMessage,
  useShareMatchContact,
  useShareMatchLocation,
  useStopMatchLocation,
} from '@workspace/api-client-react';
import { useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Link, useParams } from 'wouter';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  Clock3,
  Compass,
  Globe2,
  LockKeyhole,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  StopCircle,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { BloodMark, LoadingRows, StatusPill } from '@/components/lifelink/primitives';

type ConnectionState = 'connecting' | 'connected' | 'fallback';

function dateLabel(value: string) {
  return new Date(value).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
}

function initials(name: string) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase();
}

function isLive(location: MatchLocationShare) {
  return new Date(location.expiresAt).getTime() > Date.now();
}

function updateRoomCache(queryClient: ReturnType<typeof useQueryClient>, roomId: string, updater: (room: MatchRoomDetail) => MatchRoomDetail) {
  queryClient.setQueryData<MatchRoomDetail>(getGetMatchRoomQueryKey(roomId), (current) => current ? updater(current) : current);
}

export default function MatchRoom() {
  const { roomId } = useParams<{ roomId: string }>();
  const queryClient = useQueryClient();
  const [connection, setConnection] = useState<ConnectionState>('connecting');
  const [now, setNow] = useState(() => Date.now());
  const [messageBody, setMessageBody] = useState('');
  const [messageError, setMessageError] = useState('');
  const [contactType, setContactType] = useState<MatchContactType | null>(null);
  const [revokeTarget, setRevokeTarget] = useState<MatchContactShare | null>(null);
  const [contactError, setContactError] = useState('');
  const [locationConfirmOpen, setLocationConfirmOpen] = useState(false);
  const [locationError, setLocationError] = useState('');
  const [locationActive, setLocationActive] = useState(false);
  const [locationStopping, setLocationStopping] = useState(false);
  const [expiresInMinutes, setExpiresInMinutes] = useState('20');
  const watchId = useRef<number | null>(null);
  const lastLocationSent = useRef(0);
  const locationRequestInFlight = useRef(false);
  const shareLocationMutateRef = useRef<ReturnType<typeof useShareMatchLocation>['mutate'] | null>(null);

  const roomQuery = useGetMatchRoom(roomId ?? '', {
    query: {
      enabled: Boolean(roomId),
      queryKey: getGetMatchRoomQueryKey(roomId ?? ''),
      refetchInterval: 10000,
    },
  });
  const sendMessage = useSendMatchMessage();
  const shareContact = useShareMatchContact();
  const revokeContact = useRevokeMatchContact();
  const shareLocation = useShareMatchLocation();
  const stopLocation = useStopMatchLocation();
  const room = roomQuery.data;

  shareLocationMutateRef.current = shareLocation.mutate;

  const messages = useMemo(() => [...(room?.messages ?? [])].sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()), [room?.messages]);
  const activeLocations = useMemo(() => (room?.locations ?? []).filter((location) => new Date(location.expiresAt).getTime() > now), [room?.locations, now]);
  const ownLocation = room && activeLocations.find((location) => location.sharedByRole === room.role);
  const ownContacts = room?.contacts.filter((contact) => contact.sharedByRole === room.role) ?? [];

  const refetchRef = useRef(roomQuery.refetch);
  refetchRef.current = roomQuery.refetch;
  const refetchRoom = useCallback(() => {
    void refetchRef.current();
  }, []);

  useEffect(() => {
    if (!roomId) return;
    const events = new EventSource(`/api/match-rooms/${roomId}/events`);
    const eventNames = ['message_created', 'contact_shared', 'contact_revoked', 'location_updated', 'location_stopped'] as const;
    setConnection('connecting');
    events.onopen = () => setConnection('connected');
    const handleRoomEvent = () => refetchRoom();
    eventNames.forEach((eventName) => events.addEventListener(eventName, handleRoomEvent));
    events.onerror = () => {
      setConnection('fallback');
      events.close();
    };
    return () => {
      eventNames.forEach((eventName) => events.removeEventListener(eventName, handleRoomEvent));
      events.close();
    };
  }, [roomId, refetchRoom]);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 15000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    return () => {
      if (watchId.current !== null && navigator.geolocation) navigator.geolocation.clearWatch(watchId.current);
    };
  }, []);

  const clearLocationWatch = () => {
    if (watchId.current !== null && navigator.geolocation) {
      navigator.geolocation.clearWatch(watchId.current);
      watchId.current = null;
    }
  };

  const beginLocationWatch = () => {
    if (!roomId) return;
    setLocationError('');
    if (!navigator.geolocation) {
      setLocationError('Exact location sharing is not supported by this browser.');
      return;
    }
    const minutes = Number(expiresInMinutes);
    if (!Number.isFinite(minutes) || minutes < 1 || minutes > 30) {
      setLocationError('Choose an expiry between 1 and 30 minutes.');
      return;
    }
    setLocationConfirmOpen(false);
    setLocationActive(true);
    const onPosition = (position: GeolocationPosition) => {
      if (locationRequestInFlight.current || Date.now() - lastLocationSent.current < 5000) return;
      locationRequestInFlight.current = true;
      lastLocationSent.current = Date.now();
      shareLocationMutateRef.current?.(
        {
          roomId,
          data: {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracy: position.coords.accuracy,
            expiresInMinutes: minutes,
          },
        },
        {
          onSuccess: (location) => {
            locationRequestInFlight.current = false;
            updateRoomCache(queryClient, roomId, (current) => ({
              ...current,
              locations: [...current.locations.filter((item) => item.id !== location.id && item.sharedByRole !== location.sharedByRole), location],
            }));
          },
          onError: () => {
            locationRequestInFlight.current = false;
            setLocationError('Your location could not be updated. We will keep trying while sharing is active.');
          },
        },
      );
    };
    watchId.current = navigator.geolocation.watchPosition(
      onPosition,
      (error) => {
        setLocationActive(false);
        clearLocationWatch();
        if (error.code === error.PERMISSION_DENIED) setLocationError('Location permission was denied. You can enable it in your browser settings and try again.');
        else if (error.code === error.POSITION_UNAVAILABLE) setLocationError('Your device could not determine a location right now.');
        else setLocationError('Location took too long to respond. Check your connection and try again.');
      },
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 15000 },
    );
  };

  const stopLocationSharing = () => {
    if (!roomId) return;
    setLocationStopping(true);
    stopLocation.mutate({ roomId }, {
      onSuccess: () => {
        clearLocationWatch();
        setLocationActive(false);
        setLocationStopping(false);
        updateRoomCache(queryClient, roomId, (current) => ({
          ...current,
          locations: current.locations.filter((location) => location.sharedByRole !== current.role),
        }));
      },
      onError: () => {
        setLocationStopping(false);
        setLocationError('We could not stop location sharing. Please try again.');
      },
    });
  };

  const sendMessageNow = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!roomId || !messageBody.trim() || sendMessage.isPending) return;
    setMessageError('');
    const body = messageBody.trim();
    sendMessage.mutate({ roomId, data: { body } }, {
      onSuccess: (message) => {
        setMessageBody('');
        updateRoomCache(queryClient, roomId, (current) => ({ ...current, messages: [...current.messages, message] }));
      },
      onError: () => setMessageError('Message not sent. Check your connection and try again.'),
    });
  };

  const shareContactNow = () => {
    if (!roomId || !contactType) return;
    setContactError('');
    shareContact.mutate({ roomId, data: { type: contactType } }, {
      onSuccess: (share) => {
        updateRoomCache(queryClient, roomId, (current) => ({
          ...current,
          contacts: [...current.contacts.filter((contact) => contact.type !== share.type || contact.id === share.id), share],
        }));
        setContactType(null);
      },
      onError: () => setContactError('This contact could not be shared. Nothing was revealed. Please try again.'),
    });
  };

  const revokeContactNow = () => {
    if (!roomId || !revokeTarget) return;
    revokeContact.mutate({ roomId, shareId: revokeTarget.id }, {
      onSuccess: () => {
        updateRoomCache(queryClient, roomId, (current) => ({ ...current, contacts: current.contacts.filter((contact) => contact.id !== revokeTarget.id) }));
        setRevokeTarget(null);
      },
      onError: () => setContactError('We could not revoke that contact share. Please try again.'),
    });
  };

  if (roomQuery.isLoading) {
    return <main className="page-wrap max-w-6xl"><LoadingRows count={4} /></main>;
  }

  if (roomQuery.isError || !room) {
    return (
      <main className="page-wrap max-w-3xl">
        <section className="surface border-primary/25 p-10 text-center" data-testid="status-match-room-error">
          <AlertCircle className="mx-auto h-10 w-10 text-primary" />
          <h1 className="mt-5 text-2xl font-semibold">This private room is unavailable</h1>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">The room may have closed, or we could not reach LifeLink. Your private information remains protected.</p>
          <div className="mt-6 flex justify-center gap-3">
            <Button type="button" data-testid="button-match-room-retry" onClick={() => roomQuery.refetch()}>Try again</Button>
            <Button asChild variant="outline" data-testid="button-match-room-back"><Link href="/find-blood">Back to discovery</Link></Button>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="page-wrap max-w-6xl" data-testid={`page-match-room-${room.id}`}>
      <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
        <Link href="/find-blood" className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground transition-colors hover:text-primary" data-testid="link-back-discovery">
          <ArrowLeft className="h-4 w-4" /> Back to discovery
        </Link>
        <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground" data-testid="status-match-room-connection">
          <span className={`h-2 w-2 rounded-full ${connection === 'connected' ? 'bg-secondary' : connection === 'fallback' ? 'bg-accent' : 'animate-pulse bg-muted-foreground'}`} />
          {connection === 'connected' ? 'Live updates connected' : connection === 'fallback' ? 'Polling for updates' : 'Connecting securely'}
        </div>
      </div>

      <section className="surface overflow-hidden border-secondary/25">
        <div className="network-grid border-b border-border/70 bg-secondary/5 p-5 sm:p-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="flex gap-4 sm:gap-5">
              <BloodMark group={room.bloodGroup} size="lg" />
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="eyebrow text-primary">Private match room · {room.requestCode}</p>
                  <StatusPill tone={room.status === 'ACTIVE' ? 'ready' : 'neutral'}>{room.status}</StatusPill>
                </div>
                <h1 className="display mt-3 text-3xl font-semibold sm:text-4xl">Coordinate the next safe step.</h1>
                <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">This room is only visible to you and your matched participant. Keep the handoff focused on the request below.</p>
              </div>
            </div>
            <div className="rounded-xl border border-border/80 bg-card/70 px-4 py-3 text-left lg:min-w-[180px] lg:text-right">
              <p className="eyebrow text-muted-foreground">Needed by</p>
              <p className="mono-data mt-1 text-sm font-medium">{dateLabel(room.requiredBy)}</p>
            </div>
          </div>
        </div>
        <div className="grid divide-y border-b border-border/70 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          <div className="p-5"><p className="eyebrow text-muted-foreground">Patient</p><p className="mt-2 font-semibold">{room.patientName}</p></div>
          <div className="p-5"><p className="eyebrow text-muted-foreground">Hospital</p><p className="mt-2 font-semibold">{room.hospitalName}</p><p className="mt-1 text-xs text-muted-foreground">{room.area}, {room.city}</p></div>
          <div className="p-5"><p className="eyebrow text-muted-foreground">Request</p><p className="mt-2 font-semibold">{room.units} unit{room.units === 1 ? '' : 's'} · {room.emergencyLevel.toLowerCase()}</p><p className="mt-1 text-xs text-muted-foreground">You are the {room.role.toLowerCase()}</p></div>
        </div>
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(300px,0.65fr)]">
        <section className="surface flex min-h-[560px] flex-col overflow-hidden" data-testid="section-match-chat">
          <div className="flex items-center justify-between border-b border-border/70 p-5 sm:p-6">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-foreground text-background"><MessageCircle className="h-5 w-5" /></div>
              <div><h2 className="font-semibold">Private chat</h2><p className="text-xs text-muted-foreground">For this handoff only</p></div>
            </div>
            <LockKeyhole className="h-4 w-4 text-secondary" aria-label="Private chat" />
          </div>
          <div className="flex-1 space-y-4 overflow-y-auto bg-muted/20 p-5 sm:p-6" data-testid="list-match-messages">
            {messages.length ? messages.map((message) => {
              const mine = message.senderRole === room.role;
              return (
                <div key={message.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`} data-testid={`message-match-${message.id}`}>
                  <div className={`max-w-[88%] sm:max-w-[75%] ${mine ? 'items-end' : 'items-start'} flex flex-col`}>
                    <div className={`rounded-2xl px-4 py-3 text-sm leading-6 ${mine ? 'rounded-br-md bg-foreground text-background' : 'rounded-bl-md border border-border bg-card text-foreground'}`}>
                      {message.body}
                    </div>
                    <span className="mt-1.5 px-1 text-[0.68rem] text-muted-foreground">{mine ? 'You' : room.counterpart.name} · {dateLabel(message.createdAt)}</span>
                  </div>
                </div>
              );
            }) : (
              <div className="flex h-full min-h-[300px] flex-col items-center justify-center text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-secondary/10 text-secondary"><MessageCircle className="h-6 w-6" /></div>
                <h3 className="mt-4 font-semibold">Start with the practical details.</h3>
                <p className="mt-2 max-w-xs text-sm leading-6 text-muted-foreground">Confirm when you can reach the hospital and what you need from each other.</p>
              </div>
            )}
          </div>
          <form className="border-t border-border/70 bg-card p-4 sm:p-5" onSubmit={sendMessageNow}>
            {messageError && <p className="mb-3 flex items-center gap-2 text-xs text-primary" data-testid="status-match-message-error"><AlertCircle className="h-3.5 w-3.5" /> {messageError}</p>}
            <div className="flex items-end gap-2">
              <Textarea value={messageBody} onChange={(event) => setMessageBody(event.target.value)} placeholder="Write a clear update..." maxLength={2000} rows={2} className="min-h-[52px] resize-none rounded-xl bg-background" data-testid="input-match-message" />
              <Button type="submit" size="icon" className="h-12 w-12 shrink-0 rounded-xl" disabled={!messageBody.trim() || sendMessage.isPending} data-testid="button-send-match-message">
                <Send className="h-4 w-4" />
                <span className="sr-only">Send message</span>
              </Button>
            </div>
            <p className="mt-2 text-[0.68rem] text-muted-foreground">Do not send medical records, passwords, or payment details.</p>
          </form>
        </section>

        <aside className="space-y-6">
          <section className="surface p-5 sm:p-6" data-testid="section-match-counterpart">
            <div className="flex items-start justify-between gap-3">
              <div><p className="eyebrow text-secondary">Matched participant</p><h2 className="mt-2 text-xl font-semibold">{room.counterpart.name}</h2><p className="mt-1 text-sm text-muted-foreground">{room.counterpart.role === 'DONOR' ? 'Donor' : 'Requester'} · {room.counterpart.city}</p></div>
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 font-semibold text-primary">{initials(room.counterpart.name)}</div>
            </div>
            <div className="mt-5 flex items-start gap-2 rounded-xl border border-secondary/20 bg-secondary/5 p-3 text-xs leading-5 text-muted-foreground"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-secondary" /> You decide what to share. Contact and exact location are never revealed automatically.</div>
          </section>

          <section className="surface p-5 sm:p-6" data-testid="section-match-contacts">
            <div className="flex items-start justify-between gap-3"><div><p className="eyebrow text-primary">Contact sharing</p><h2 className="mt-2 text-xl font-semibold">Reach each other when ready.</h2></div><Phone className="h-5 w-5 text-primary" /></div>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">Share your saved phone or WhatsApp number with this participant. You can revoke your own share at any time.</p>
            {contactError && <p className="mt-3 flex items-center gap-2 text-xs text-primary" data-testid="status-match-contact-error"><AlertCircle className="h-3.5 w-3.5" /> {contactError}</p>}
            <div className="mt-5 space-y-3">
              {[MatchContactType.PHONE, MatchContactType.WHATSAPP].map((type) => {
                const shares = room.contacts.filter((contact) => contact.type === type);
                const ownShare = shares.find((contact) => contact.sharedByRole === room.role);
                return (
                  <div key={type} className="rounded-xl border border-border bg-muted/20 p-3" data-testid={`contact-row-${type.toLowerCase()}`}>
                    <div className="flex items-center justify-between gap-3">
                      <span className="flex items-center gap-2 text-sm font-semibold">{type === MatchContactType.PHONE ? <Phone className="h-4 w-4 text-secondary" /> : <Smartphone className="h-4 w-4 text-secondary" />}{type === MatchContactType.PHONE ? 'Phone' : 'WhatsApp'}</span>
                      {ownShare ? <StatusPill tone="ready"><Check className="h-3 w-3" /> Shared</StatusPill> : <Button type="button" variant="outline" size="sm" data-testid={`button-share-contact-${type.toLowerCase()}`} onClick={() => setContactType(type)}>Share</Button>}
                    </div>
                    {shares.map((share) => <div key={share.id} className="mt-3 flex items-center justify-between gap-2 border-t border-border/70 pt-3 text-sm"><span className="mono-data break-all text-foreground" data-testid={`text-shared-contact-${share.id}`}>{share.value}</span>{share.sharedByRole === room.role ? <Button type="button" variant="ghost" size="sm" className="shrink-0 text-primary" data-testid={`button-revoke-contact-${share.id}`} onClick={() => setRevokeTarget(share)}>Revoke</Button> : <span className="text-[0.68rem] text-muted-foreground">Shared by {room.counterpart.name}</span>}</div>)}
                  </div>
                );
              })}
            </div>
          </section>

          <section className="surface overflow-hidden" data-testid="section-match-location">
            <div className="p-5 sm:p-6">
              <div className="flex items-start justify-between gap-3"><div><p className="eyebrow text-secondary">Exact location</p><h2 className="mt-2 text-xl font-semibold">Make the meeting easier.</h2></div><Compass className="h-5 w-5 text-secondary" /></div>
              <div className="mt-4 flex items-start gap-2 rounded-xl border border-accent/50 bg-accent/15 p-3 text-xs leading-5 text-foreground"><ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" /> Exact coordinates are visible to your matched participant only. Sharing is temporary and always your choice.</div>
              {locationError && <p className="mt-3 flex items-start gap-2 text-xs leading-5 text-primary" data-testid="status-match-location-error"><AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" /> {locationError}</p>}
              {activeLocations.length > 0 && <div className="mt-4 space-y-2">{activeLocations.map((location) => <div key={location.id} className="rounded-xl border border-secondary/25 bg-secondary/5 p-3" data-testid={`location-share-${location.id}`}><div className="flex items-center justify-between gap-2"><span className="flex items-center gap-2 text-xs font-semibold text-secondary"><MapPin className="h-3.5 w-3.5" /> {location.sharedByRole === room.role ? 'Your live location' : `${room.counterpart.name}'s location`}</span>{location.sharedByRole === room.role && <StatusPill tone="ready">Active</StatusPill>}</div><p className="mono-data mt-2 text-xs text-foreground">{location.latitude.toFixed(5)}, {location.longitude.toFixed(5)}</p><p className="mt-1 flex items-center gap-1 text-[0.68rem] text-muted-foreground"><Clock3 className="h-3 w-3" /> Expires {dateLabel(location.expiresAt)}</p></div>)}</div>}
              {locationActive || ownLocation ? <Button type="button" variant="outline" className="mt-5 w-full gap-2 text-primary" disabled={locationStopping} onClick={stopLocationSharing} data-testid="button-stop-match-location"><StopCircle className="h-4 w-4" /> {locationStopping ? 'Stopping location…' : 'Stop sharing location'}</Button> : <Button type="button" variant="secondary" className="mt-5 w-full gap-2" onClick={() => setLocationConfirmOpen(true)} data-testid="button-start-match-location"><MapPin className="h-4 w-4" /> Share exact location</Button>}
            </div>
            <div className="flex items-center gap-2 border-t border-border/70 bg-muted/25 px-5 py-3 text-[0.68rem] leading-5 text-muted-foreground sm:px-6"><Globe2 className="h-3.5 w-3.5 shrink-0" /> Location is sent only while you keep sharing active.</div>
          </section>
        </aside>
      </div>

      <Dialog open={Boolean(contactType)} onOpenChange={(open) => { if (!open) { setContactType(null); setContactError(''); } }}>
        <DialogContent data-testid="dialog-share-contact">
          <DialogHeader><DialogTitle>Share your {contactType === MatchContactType.WHATSAPP ? 'WhatsApp' : 'phone'} number?</DialogTitle><DialogDescription>Only {room.counterpart.name} will receive this saved contact through this private room.</DialogDescription></DialogHeader>
          <div className="flex items-start gap-3 rounded-xl border border-accent/50 bg-accent/15 p-4 text-sm leading-6"><ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-foreground" /><p>Share only when you are comfortable. LifeLink cannot control what happens after a contact is copied or forwarded.</p></div>
          {contactError && <p className="text-xs text-primary">{contactError}</p>}
          <DialogFooter><Button type="button" variant="outline" onClick={() => setContactType(null)} data-testid="button-cancel-share-contact">Not now</Button><Button type="button" disabled={shareContact.isPending} onClick={shareContactNow} data-testid="button-confirm-share-contact">{shareContact.isPending ? 'Sharing…' : 'Share contact'}</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={locationConfirmOpen} onOpenChange={setLocationConfirmOpen}>
        <DialogContent data-testid="dialog-share-location">
          <DialogHeader><DialogTitle>Share exact location temporarily?</DialogTitle><DialogDescription>Your device will send live coordinates to {room.counterpart.name} while sharing is active.</DialogDescription></DialogHeader>
          <div className="space-y-4">
            <div className="flex items-start gap-3 rounded-xl border border-accent/50 bg-accent/15 p-4 text-sm leading-6"><ShieldAlert className="mt-0.5 h-5 w-5 shrink-0" /><p>Exact coordinates can reveal where you are. Share only for the handoff, and stop as soon as you no longer need it. It expires automatically.</p></div>
            <label className="block text-sm font-semibold" htmlFor="location-expiry">Stop sharing after</label>
            <div className="flex items-center gap-2"><Input id="location-expiry" type="number" min={1} max={30} value={expiresInMinutes} onChange={(event) => setExpiresInMinutes(event.target.value)} className="w-28" data-testid="input-location-expiry" /><span className="text-sm text-muted-foreground">minutes (1–30)</span></div>
          </div>
          <DialogFooter><Button type="button" variant="outline" onClick={() => setLocationConfirmOpen(false)} data-testid="button-cancel-share-location">Not now</Button><Button type="button" onClick={beginLocationWatch} data-testid="button-confirm-share-location">Continue to location</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={Boolean(revokeTarget)} onOpenChange={(open) => { if (!open) setRevokeTarget(null); }}>
        <AlertDialogContent data-testid="dialog-revoke-contact">
          <AlertDialogHeader><AlertDialogTitle>Revoke this contact share?</AlertDialogTitle><AlertDialogDescription>The shared value will be removed from this room for the matched participant after the server confirms the change.</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter><AlertDialogCancel data-testid="button-cancel-revoke-contact">Keep shared</AlertDialogCancel><AlertDialogAction onClick={revokeContactNow} disabled={revokeContact.isPending} data-testid="button-confirm-revoke-contact">{revokeContact.isPending ? 'Revoking…' : 'Revoke contact'}</AlertDialogAction></AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </main>
  );
}