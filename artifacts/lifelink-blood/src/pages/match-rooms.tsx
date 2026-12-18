import { getListMatchRoomsQueryKey, useListMatchRooms } from '@workspace/api-client-react';
import { AlertCircle, ArrowRight, Clock3, HeartHandshake, MapPin, ShieldCheck, UsersRound } from 'lucide-react';
import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { BloodMark, LoadingRows, PageIntro, StatusPill } from '@/components/lifelink/primitives';

function formatDate(value: string | null) {
  if (!value) return 'No messages yet';
  return new Date(value).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
}

export default function MatchRooms() {
  const { data: rooms, isLoading, isError, refetch } = useListMatchRooms({
    query: { refetchInterval: 12000, queryKey: getListMatchRoomsQueryKey() },
  });

  return (
    <main className="page-wrap max-w-6xl" data-testid="page-match-rooms">
      <PageIntro
        eyebrow="Private coordination"
        title="Match rooms for the handoff."
        description="Every accepted match gets a private place to confirm the plan, share only what is needed, and keep the next step clear."
        action={
          <div className="flex items-center gap-2 rounded-full border border-secondary/25 bg-secondary/10 px-3 py-2 text-xs font-semibold text-secondary">
            <ShieldCheck className="h-4 w-4" /> Private by default
          </div>
        }
      />

      {isLoading ? (
        <LoadingRows count={3} />
      ) : isError ? (
        <section className="surface border-primary/25 p-10 text-center" data-testid="status-match-rooms-error">
          <AlertCircle className="mx-auto h-10 w-10 text-primary" />
          <h2 className="mt-5 text-2xl font-semibold">Your match rooms are taking a moment</h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
            We could not load the private list. Your matches are not affected. Try again when you are ready.
          </p>
          <Button type="button" className="mt-6" data-testid="button-match-rooms-retry" onClick={() => refetch()}>
            Retry rooms
          </Button>
        </section>
      ) : rooms?.length ? (
        <div className="space-y-4" data-testid="list-match-rooms">
          {rooms.map((room) => (
            <Link
              key={room.id}
              href={`/match-rooms/${room.id}`}
              className="surface surface-hover group block overflow-hidden"
              data-testid={`card-match-room-${room.id}`}
            >
              <div className="grid gap-5 p-5 sm:p-7 lg:grid-cols-[1fr_auto] lg:items-center">
                <div className="flex min-w-0 gap-4 sm:gap-5">
                  <BloodMark group={room.bloodGroup} size="md" />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="eyebrow text-primary">Request {room.requestCode}</p>
                      <StatusPill tone={room.status === 'ACTIVE' ? 'ready' : 'neutral'}>{room.status}</StatusPill>
                    </div>
                    <h2 className="mt-2 truncate text-xl font-semibold text-foreground">{room.patientName}</h2>
                    <div className="mt-3 grid gap-2 text-sm text-muted-foreground sm:grid-cols-2">
                      <span className="flex min-w-0 items-center gap-2">
                        <MapPin className="h-4 w-4 shrink-0 text-secondary" />
                        <span className="truncate">{room.hospitalName} · {room.area}, {room.city}</span>
                      </span>
                      <span className="flex items-center gap-2">
                        <UsersRound className="h-4 w-4 shrink-0 text-secondary" />
                        {room.role === 'DONOR' ? 'You are the donor' : 'You are requesting'}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between gap-5 border-t border-border/70 pt-4 lg:min-w-[220px] lg:flex-col lg:items-end lg:border-t-0 lg:pt-0">
                  <div className="text-left lg:text-right">
                    <p className="eyebrow text-muted-foreground">Matched with</p>
                    <p className="mt-1 font-semibold">{room.counterpart.name}</p>
                    <p className="text-xs text-muted-foreground">{room.counterpart.role === 'DONOR' ? 'Donor' : 'Requester'} · {room.counterpart.city}</p>
                    <p className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground lg:justify-end">
                      <Clock3 className="h-3.5 w-3.5" /> {formatDate(room.lastMessageAt)}
                    </p>
                  </div>
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-muted text-foreground transition-colors group-hover:border-primary/40 group-hover:bg-primary/10 group-hover:text-primary" aria-hidden="true">
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2 border-t border-border/70 bg-muted/25 px-5 py-3 text-xs text-muted-foreground sm:px-7">
                <HeartHandshake className="h-4 w-4 text-primary" />
                <span>{room.units} unit{room.units === 1 ? '' : 's'} of {room.bloodGroup} needed by {new Date(room.requiredBy).toLocaleString(undefined, { dateStyle: 'medium' })}</span>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <section className="surface border-dashed p-12 text-center" data-testid="empty-match-rooms">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-secondary/10 text-secondary">
            <HeartHandshake className="h-7 w-7" />
          </div>
          <p className="eyebrow mt-6 text-secondary">No accepted matches yet</p>
          <h2 className="mt-3 text-2xl font-semibold">Your private rooms will appear here.</h2>
          <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-muted-foreground">
            Accept a compatible donor alert or wait for your blood request to be accepted. Until then, there is nothing to coordinate.
          </p>
          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <Button asChild data-testid="button-match-rooms-find">
              <Link href="/find-blood">Find blood <ArrowRight className="h-4 w-4" /></Link>
            </Button>
            <Button asChild variant="outline" data-testid="button-match-rooms-alerts">
              <Link href="/alerts">View alerts</Link>
            </Button>
          </div>
        </section>
      )}
    </main>
  );
}