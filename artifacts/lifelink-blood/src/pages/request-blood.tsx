import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { getListMatchRoomsQueryKey, useCreateBloodRequest, useListMatchRooms, EmergencyLevel, type MatchRoom } from '@workspace/api-client-react';
import { AlertCircle, ArrowLeft, ArrowRight, Check, Clock3, HeartPulse, Hospital, MapPin, Phone } from 'lucide-react';
import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { zodV4Resolver } from '@/lib/zod-resolver';
import { StatusPill } from '@/components/lifelink/primitives';
import { ChatInviteDialog } from '@/components/lifelink/chat-invite-dialog';

const schema = z.object({
  patientName: z.string().min(2, 'Enter the patient name'),
  bloodGroup: z.enum(['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']),
  units: z.coerce.number().min(1).max(20),
  hospitalName: z.string().min(3, 'Enter the hospital name'),
  city: z.string().min(2, 'Enter a city'),
  area: z.string().min(2, 'Enter an area'),
  emergencyLevel: z.enum(['CRITICAL', 'URGENT', 'NORMAL']),
  requiredBy: z.string().min(1, 'Select when blood is needed'),
  attendantName: z.string().min(2, 'Enter a contact person'),
  attendantPhone: z.string().min(10, 'Enter a valid phone number'),
  notes: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

export default function RequestBlood() {
  const { toast } = useToast();
  const createRequest = useCreateBloodRequest();
  const [createdRequestId, setCreatedRequestId] = useState<string | null>(null);
  const [createdRequestDatabaseId, setCreatedRequestDatabaseId] = useState<string | null>(null);
  const [createdRequestStatus, setCreatedRequestStatus] = useState<string | null>(null);
  const [createdMatchCount, setCreatedMatchCount] = useState(0);
  const [chatRoom, setChatRoom] = useState<MatchRoom | null>(null);
  const [dismissedChatRequestId, setDismissedChatRequestId] = useState<string | null>(null);
  const { data: matchRooms } = useListMatchRooms({
    query: {
      enabled: Boolean(createdRequestDatabaseId),
      refetchInterval: 10000,
      queryKey: getListMatchRoomsQueryKey(),
    },
  });
  const form = useForm<FormValues>({ resolver: zodV4Resolver(schema), defaultValues: { patientName: '', bloodGroup: 'O+', units: 1, hospitalName: '', city: '', area: '', emergencyLevel: EmergencyLevel.URGENT, requiredBy: new Date(Date.now() + 86400000).toISOString().slice(0, 10), attendantName: '', attendantPhone: '', notes: '' } });
  useEffect(() => {
    if (!createdRequestDatabaseId || dismissedChatRequestId === createdRequestDatabaseId) return;
    const room = matchRooms?.find((candidate) => candidate.requestId === createdRequestDatabaseId);
    if (room) setChatRoom(room);
  }, [createdRequestDatabaseId, dismissedChatRequestId, matchRooms]);

  const onSubmit = (values: FormValues) => {
    createRequest.mutate({ data: { ...values, requiredBy: new Date(values.requiredBy).toISOString(), notes: values.notes || null } }, {
      onSuccess: (request) => {
        setCreatedRequestId(request.requestId);
        setCreatedRequestDatabaseId(request.id);
        setCreatedRequestStatus(request.status);
        setCreatedMatchCount(request.matches.length);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      },
      onError: () => toast({ title: 'Request could not be sent', description: 'Check the details and try again.', variant: 'destructive' }),
    });
  };

  if (createdRequestId) {
    const matchStatus = createdRequestStatus === 'MATCHED' ? 'Matched' : 'Broadcasting';
    return <div className="page-wrap max-w-3xl"><div className="surface overflow-hidden"><div className="bg-secondary p-8 text-secondary-foreground sm:p-12"><StatusPill tone="ready">Request received</StatusPill><h1 className="display mt-6 text-5xl font-semibold leading-none">The signal is out.</h1><p className="mt-4 max-w-xl text-secondary-foreground/75">Matching donors can now see the need in {form.getValues('city')}. Keep your phone close for a response.</p></div><div className="p-8 sm:p-12"><p className="eyebrow text-muted-foreground">Reference code</p><p className="mono-data mt-2 text-2xl font-medium text-primary" data-testid="text-created-request-id">{createdRequestId}</p><div className="mt-8 grid gap-3 sm:grid-cols-2"><div className="rounded-2xl border border-secondary/25 bg-secondary/5 p-4" data-testid="status-created-request"><p className="eyebrow text-secondary">Broadcast status</p><p className="mt-2 text-lg font-semibold">{matchStatus}</p><p className="mt-1 text-xs leading-5 text-muted-foreground">{createdMatchCount ? `${createdMatchCount} eligible donor${createdMatchCount === 1 ? '' : 's'} found in the initial scan.` : 'No eligible donor in the initial scan yet.'}</p></div><div className="rounded-2xl border border-border bg-muted/30 p-4"><p className="eyebrow text-muted-foreground">Response progress</p><p className="mt-2 text-lg font-semibold">Waiting for acceptance</p><p className="mt-1 text-xs leading-5 text-muted-foreground">When a donor accepts, a private chat invite will appear here.</p></div></div><div className="mt-10 grid gap-4 sm:grid-cols-3">{['Matching by group and city', 'Donors receive an alert', 'You receive accepted responses'].map((step, index) => <div key={step} className="border-t border-border pt-4"><span className="mono-data text-xs text-primary">0{index + 1}</span><p className="mt-2 text-sm font-medium leading-5">{step}</p></div>)}</div><div className="mt-10 flex flex-col gap-3 sm:flex-row"><Link href="/find-blood" data-testid="link-success-find-blood" className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-border px-5 text-sm font-semibold hover:border-primary/40 hover:text-primary">View active requests</Link><Button type="button" data-testid="button-create-another-request" onClick={() => { setCreatedRequestId(null); setCreatedRequestDatabaseId(null); setCreatedRequestStatus(null); setCreatedMatchCount(0); setChatRoom(null); setDismissedChatRequestId(null); form.reset(); }}>Create another request</Button></div></div></div><ChatInviteDialog room={chatRoom} onOpenChange={(open) => { if (!open) { setChatRoom(null); setDismissedChatRequestId(createdRequestDatabaseId); } }} /></div>;
  }

  const urgency = form.watch('emergencyLevel');
  return <div className="page-wrap max-w-5xl">
    <div className="mb-10 max-w-2xl"><Link href="/find-blood" data-testid="link-request-back" className="mb-7 inline-flex items-center gap-2 text-xs font-semibold text-muted-foreground hover:text-primary"><ArrowLeft className="h-3.5 w-3.5" /> Back to discovery</Link><p className="eyebrow text-primary">Emergency intake / protected</p><h1 className="display mt-3 text-5xl font-semibold leading-[0.95]">Make the need clear.</h1><p className="mt-5 text-base leading-7 text-muted-foreground">A focused request helps matching donors act with confidence. Please share only verified medical details.</p></div>
    <div className="grid gap-8 lg:grid-cols-[0.72fr_1.28fr] lg:items-start">
      <aside className="space-y-4 lg:sticky lg:top-28"><div className="surface bg-foreground p-6 text-background"><HeartPulse className="h-6 w-6 text-primary" /><h2 className="mt-8 text-xl font-semibold">What happens next</h2><div className="mt-6 space-y-5">{[{ icon: MapPin, label: 'We locate the need', copy: 'Hospital and city guide the first match.' }, { icon: Clock3, label: 'We alert likely donors', copy: 'Eligible, available profiles see the request.' }, { icon: Check, label: 'You receive a response', copy: 'Contact is shared only after acceptance.' }].map((item) => <div key={item.label} className="flex gap-3"><item.icon className="mt-0.5 h-4 w-4 shrink-0 text-secondary" /><div><p className="text-sm font-semibold">{item.label}</p><p className="mt-1 text-xs leading-5 text-background/55">{item.copy}</p></div></div>)}</div></div><div className="rounded-2xl border border-accent/40 bg-accent/15 p-5"><div className="flex gap-3"><AlertCircle className="h-4 w-4 shrink-0 text-foreground" /><p className="text-xs leading-5 text-foreground/75">Only submit a genuine medical requirement verified by a doctor. LifeLink connects people; hospital staff make clinical decisions.</p></div></div></aside>
      <div className="surface p-6 sm:p-9"><Form {...form}><form onSubmit={form.handleSubmit(onSubmit)} className="space-y-9">
        <section><div className="mb-5 flex items-center gap-3 border-b border-border pb-4"><Hospital className="h-5 w-5 text-primary" /><div><p className="eyebrow text-muted-foreground">01 / medical need</p><h2 className="mt-1 text-lg font-semibold">Who needs blood?</h2></div></div><div className="grid gap-4 sm:grid-cols-[1fr_0.7fr]"><FormField control={form.control} name="patientName" render={({ field }) => <FormItem><FormLabel>Patient name</FormLabel><FormControl><Input data-testid="input-patient-name" placeholder="Full name" {...field} /></FormControl><FormMessage /></FormItem>} /><div className="grid grid-cols-2 gap-3"><FormField control={form.control} name="bloodGroup" render={({ field }) => <FormItem><FormLabel>Group</FormLabel><Select value={field.value} onValueChange={field.onChange}><FormControl><SelectTrigger data-testid="select-request-blood-group"><SelectValue /></SelectTrigger></FormControl><SelectContent>{['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((group) => <SelectItem key={group} value={group}>{group}</SelectItem>)}</SelectContent></Select><FormMessage /></FormItem>} /><FormField control={form.control} name="units" render={({ field }) => <FormItem><FormLabel>Units</FormLabel><FormControl><Input data-testid="input-units" type="number" min={1} max={20} {...field} /></FormControl><FormMessage /></FormItem>} /></div></div><div className="mt-4 grid gap-4 sm:grid-cols-2"><FormField control={form.control} name="emergencyLevel" render={({ field }) => <FormItem><FormLabel>Urgency</FormLabel><Select value={field.value} onValueChange={field.onChange}><FormControl><SelectTrigger data-testid="select-emergency-level" className={urgency === 'CRITICAL' ? 'border-primary bg-primary/5 text-primary' : urgency === 'URGENT' ? 'border-accent bg-accent/10' : ''}><SelectValue /></SelectTrigger></FormControl><SelectContent><SelectItem value="CRITICAL">Critical · immediately</SelectItem><SelectItem value="URGENT">Urgent · within 12–24 hours</SelectItem><SelectItem value="NORMAL">Planned · scheduled need</SelectItem></SelectContent></Select><FormMessage /></FormItem>} /><FormField control={form.control} name="requiredBy" render={({ field }) => <FormItem><FormLabel>Required by</FormLabel><FormControl><Input data-testid="input-required-by" type="date" {...field} /></FormControl><FormMessage /></FormItem>} /></div></section>
        <section><div className="mb-5 flex items-center gap-3 border-b border-border pb-4"><MapPin className="h-5 w-5 text-secondary" /><div><p className="eyebrow text-muted-foreground">02 / location</p><h2 className="mt-1 text-lg font-semibold">Where should help go?</h2></div></div><div className="space-y-4"><FormField control={form.control} name="hospitalName" render={({ field }) => <FormItem><FormLabel>Hospital or blood bank</FormLabel><FormControl><Input data-testid="input-hospital-name" placeholder="Hospital name" {...field} /></FormControl><FormMessage /></FormItem>} /><div className="grid gap-4 sm:grid-cols-2"><FormField control={form.control} name="city" render={({ field }) => <FormItem><FormLabel>City</FormLabel><FormControl><Input data-testid="input-request-city" placeholder="Lahore" {...field} /></FormControl><FormMessage /></FormItem>} /><FormField control={form.control} name="area" render={({ field }) => <FormItem><FormLabel>Area</FormLabel><FormControl><Input data-testid="input-request-area" placeholder="Gulberg" {...field} /></FormControl><FormMessage /></FormItem>} /></div></div></section>
        <section><div className="mb-5 flex items-center gap-3 border-b border-border pb-4"><Phone className="h-5 w-5 text-primary" /><div><p className="eyebrow text-muted-foreground">03 / safe contact</p><h2 className="mt-1 text-lg font-semibold">Who can receive the response?</h2></div></div><div className="grid gap-4 sm:grid-cols-2"><FormField control={form.control} name="attendantName" render={({ field }) => <FormItem><FormLabel>Contact person</FormLabel><FormControl><Input data-testid="input-attendant-name" placeholder="Full name" {...field} /></FormControl><FormMessage /></FormItem>} /><FormField control={form.control} name="attendantPhone" render={({ field }) => <FormItem><FormLabel>Phone number</FormLabel><FormControl><Input data-testid="input-attendant-phone" placeholder="03XX XXXXXXX" {...field} /></FormControl><FormMessage /></FormItem>} /></div><FormField control={form.control} name="notes" render={({ field }) => <FormItem className="mt-4"><FormLabel>Additional notes <span className="font-normal text-muted-foreground">(optional)</span></FormLabel><FormControl><Textarea data-testid="input-request-notes" placeholder="Anything the matching donor should know..." {...field} /></FormControl><FormMessage /></FormItem>} /></section>
        <div className="flex flex-col-reverse justify-between gap-4 border-t border-border pt-6 sm:flex-row sm:items-center"><p className="max-w-sm text-xs leading-5 text-muted-foreground">Your contact details are protected and are only shared with an accepting donor.</p><Button type="submit" size="lg" data-testid="button-submit-request" disabled={createRequest.isPending} className="gap-2">{createRequest.isPending ? 'Sending request…' : 'Broadcast request'} {!createRequest.isPending && <ArrowRight className="h-4 w-4" />}</Button></div>
      </form></Form></div>
    </div>
  </div>;
}