import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { getGetMyDonorQueryKey, useCheckEligibility, useCreateDonor, useGetMyDonor, type Donor, type EligibilityResult } from '@workspace/api-client-react';
import { useQueryClient } from '@tanstack/react-query';
import { Activity, ArrowRight, Check, HeartHandshake, MapPin, ShieldCheck, UserRound } from 'lucide-react';
import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { zodV4Resolver } from '@/lib/zod-resolver';
import { StatusPill } from '@/components/lifelink/primitives';

const schema = z.object({
  name: z.string().min(2, 'Enter your full name'),
  phone: z.string().min(10, 'Enter a valid phone number'),
  email: z.string().email('Enter a valid email').optional().or(z.literal('')),
  city: z.string().min(2, 'Enter your city'),
  province: z.string().min(2, 'Select your province'),
  area: z.string().min(2, 'Enter your area'),
  bloodGroup: z.enum(['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']),
  gender: z.string().optional(),
  age: z.coerce.number().min(16, 'Must be at least 16').max(80, 'Please check the age entered'),
  lastDonationDate: z.string().optional(),
  preferredContact: z.enum(['Phone', 'SMS', 'WhatsApp', 'Email']),
  availableForEmergency: z.boolean(),
  agreeMedicalDisclaimer: z.boolean().refine((value) => value, 'Please acknowledge the screening note'),
});
type FormValues = z.infer<typeof schema>;

export default function DonateBlood() {
  const { toast } = useToast();
  const { data: existingDonor, isLoading: donorLoading } = useGetMyDonor();
  const createDonor = useCreateDonor();
  const checkEligibility = useCheckEligibility();
  const queryClient = useQueryClient();
  const [registered, setRegistered] = useState(false);
  const [eligibility, setEligibility] = useState<EligibilityResult | null>(null);
  const form = useForm<FormValues>({ resolver: zodV4Resolver(schema), defaultValues: { name: '', phone: '', email: '', city: '', province: '', area: '', bloodGroup: 'O+', gender: '', age: 25, lastDonationDate: '', preferredContact: 'Phone', availableForEmergency: true, agreeMedicalDisclaimer: false } });
  const runEligibilityCheck = () => {
    const result = form.getValues();
    checkEligibility.mutate({ data: { age: Number(result.age), lastDonationDate: result.lastDonationDate || null, gender: result.gender || null } }, { onSuccess: setEligibility, onError: () => toast({ title: 'Eligibility check unavailable', description: 'You can still register and complete screening at the donation site.', variant: 'destructive' }) });
  };
  const onSubmit = (data: FormValues) => {
    const { agreeMedicalDisclaimer: _acknowledged, ...donor } = data;
    createDonor.mutate({ data: { ...donor, email: donor.email || null, gender: donor.gender || null, lastDonationDate: donor.lastDonationDate || null } }, { onSuccess: (created) => { queryClient.setQueryData(getGetMyDonorQueryKey(), created); setRegistered(true); window.scrollTo({ top: 0, behavior: 'smooth' }); }, onError: () => toast({ title: 'Registration could not be completed', description: 'Please check the details and try again.', variant: 'destructive' }) });
  };

  if (registered) return <div className="page-wrap max-w-3xl"><div className="surface overflow-hidden"><div className="bg-secondary p-8 text-secondary-foreground sm:p-12"><StatusPill tone="ready">Profile registered</StatusPill><h1 className="display mt-6 text-5xl font-semibold leading-none">You are on standby.</h1><p className="mt-4 max-w-xl text-secondary-foreground/75">Your donor profile is now part of the LifeLink response network. Final eligibility is always decided by medical staff at the donation site.</p></div><div className="p-8 sm:p-12"><div className="grid gap-4 sm:grid-cols-3">{['Your profile is saved', 'Matching uses your city', 'Alerts stay private'].map((step, index) => <div key={step} className="border-t border-border pt-4"><span className="mono-data text-xs text-secondary">0{index + 1}</span><p className="mt-2 text-sm font-medium">{step}</p></div>)}</div><div className="mt-10 flex flex-col gap-3 sm:flex-row"><Link href="/profile" data-testid="link-donor-profile" className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground">Open profile <ArrowRight className="h-4 w-4" /></Link><Link href="/find-blood" data-testid="link-donor-find-blood" className="inline-flex h-11 items-center justify-center rounded-xl border border-border px-5 text-sm font-semibold">View network</Link></div></div></div></div>;

  if (donorLoading) return <div className="page-wrap max-w-3xl"><div className="h-96 animate-pulse rounded-2xl bg-muted" /></div>;
  if (existingDonor) return <ExistingDonorPanel donor={existingDonor} />;
  return <div className="page-wrap max-w-5xl">
    <div className="mb-10 max-w-2xl"><p className="eyebrow text-secondary">Donor onboarding / protected</p><h1 className="display mt-3 text-5xl font-semibold leading-[0.95]">Make your availability count.</h1><p className="mt-5 text-base leading-7 text-muted-foreground">Set up a clear donor profile so the right request can reach you without putting your personal details on a public feed.</p></div>
    <div className="grid gap-8 lg:grid-cols-[0.72fr_1.28fr] lg:items-start">
      <aside className="space-y-4 lg:sticky lg:top-28"><div className="surface bg-secondary p-6 text-secondary-foreground"><HeartHandshake className="h-6 w-6" /><h2 className="mt-8 text-xl font-semibold">A considered profile</h2><div className="mt-6 space-y-5">{[{ icon: UserRound, title: 'Your identity', copy: 'Tell us how to identify and reach you.' }, { icon: MapPin, title: 'Your coverage', copy: 'City and area help focus matching.' }, { icon: ShieldCheck, title: 'Your control', copy: 'Toggle emergency standby whenever you need.' }].map((item) => <div key={item.title} className="flex gap-3"><item.icon className="mt-0.5 h-4 w-4 shrink-0 text-accent" /><div><p className="text-sm font-semibold">{item.title}</p><p className="mt-1 text-xs leading-5 text-secondary-foreground/65">{item.copy}</p></div></div>)}</div></div><div className="rounded-2xl border border-border bg-card p-5"><p className="eyebrow text-muted-foreground">Before you register</p><p className="mt-3 text-sm leading-6 text-muted-foreground">Use accurate information. The eligibility check is preliminary; medical staff make the final decision before donation.</p></div></aside>
      <div className="surface p-6 sm:p-9"><Form {...form}><form onSubmit={form.handleSubmit(onSubmit)} className="space-y-9">
        <section><div className="mb-5 flex items-center gap-3 border-b border-border pb-4"><UserRound className="h-5 w-5 text-secondary" /><div><p className="eyebrow text-muted-foreground">01 / identity</p><h2 className="mt-1 text-lg font-semibold">Your details</h2></div></div><div className="grid gap-4 sm:grid-cols-2"><FormField control={form.control} name="name" render={({ field }) => <FormItem><FormLabel>Full name</FormLabel><FormControl><Input data-testid="input-donor-name" placeholder="Your name" {...field} /></FormControl><FormMessage /></FormItem>} /><FormField control={form.control} name="age" render={({ field }) => <FormItem><FormLabel>Age</FormLabel><FormControl><Input data-testid="input-donor-age" type="number" min={16} max={80} {...field} /></FormControl><FormMessage /></FormItem>} /></div><div className="mt-4 grid gap-4 sm:grid-cols-2"><FormField control={form.control} name="phone" render={({ field }) => <FormItem><FormLabel>Phone number</FormLabel><FormControl><Input data-testid="input-donor-phone" placeholder="03XX XXXXXXX" {...field} /></FormControl><FormMessage /></FormItem>} /><FormField control={form.control} name="email" render={({ field }) => <FormItem><FormLabel>Email <span className="font-normal text-muted-foreground">(optional)</span></FormLabel><FormControl><Input data-testid="input-donor-email" placeholder="you@example.com" {...field} /></FormControl><FormMessage /></FormItem>} /></div></section>
        <section><div className="mb-5 flex items-center gap-3 border-b border-border pb-4"><Activity className="h-5 w-5 text-primary" /><div><p className="eyebrow text-muted-foreground">02 / blood profile</p><h2 className="mt-1 text-lg font-semibold">Screening details</h2></div></div><div className="grid gap-4 sm:grid-cols-2"><FormField control={form.control} name="bloodGroup" render={({ field }) => <FormItem><FormLabel>Blood group</FormLabel><Select value={field.value} onValueChange={field.onChange}><FormControl><SelectTrigger data-testid="select-donor-blood-group"><SelectValue /></SelectTrigger></FormControl><SelectContent>{['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((group) => <SelectItem key={group} value={group}>{group}</SelectItem>)}</SelectContent></Select><FormMessage /></FormItem>} /><FormField control={form.control} name="gender" render={({ field }) => <FormItem><FormLabel>Gender <span className="font-normal text-muted-foreground">(optional)</span></FormLabel><Select value={field.value} onValueChange={field.onChange}><FormControl><SelectTrigger data-testid="select-donor-gender"><SelectValue placeholder="Select" /></SelectTrigger></FormControl><SelectContent><SelectItem value="Male">Male</SelectItem><SelectItem value="Female">Female</SelectItem><SelectItem value="Other">Other</SelectItem></SelectContent></Select><FormMessage /></FormItem>} /></div><div className="mt-4 grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end"><FormField control={form.control} name="lastDonationDate" render={({ field }) => <FormItem><FormLabel>Last donation date <span className="font-normal text-muted-foreground">(if any)</span></FormLabel><FormControl><Input data-testid="input-last-donation-date" type="date" {...field} /></FormControl><FormMessage /></FormItem>} /><Button type="button" variant="outline" data-testid="button-check-eligibility" onClick={runEligibilityCheck} disabled={checkEligibility.isPending}>{checkEligibility.isPending ? 'Checking…' : 'Check eligibility'}</Button></div>{eligibility && <div className="mt-4 rounded-xl border border-secondary/25 bg-secondary/10 p-4" data-testid="status-eligibility-result"><div className="flex items-center justify-between gap-3"><p className="font-semibold text-secondary">{eligibility.status}</p><Check className="h-5 w-5 text-secondary" /></div><p className="mt-2 text-sm leading-6 text-muted-foreground">{eligibility.reason}</p><p className="mt-3 text-xs leading-5 text-muted-foreground">{eligibility.disclaimer}</p></div>}</section>
        <section><div className="mb-5 flex items-center gap-3 border-b border-border pb-4"><MapPin className="h-5 w-5 text-secondary" /><div><p className="eyebrow text-muted-foreground">03 / coverage</p><h2 className="mt-1 text-lg font-semibold">Where can you respond?</h2></div></div><div className="grid gap-4 sm:grid-cols-2"><FormField control={form.control} name="province" render={({ field }) => <FormItem><FormLabel>Province</FormLabel><Select value={field.value} onValueChange={field.onChange}><FormControl><SelectTrigger data-testid="select-donor-province"><SelectValue placeholder="Select province" /></SelectTrigger></FormControl><SelectContent>{['Punjab', 'Sindh', 'KPK', 'Balochistan', 'Islamabad'].map((province) => <SelectItem key={province} value={province}>{province}</SelectItem>)}</SelectContent></Select><FormMessage /></FormItem>} /><FormField control={form.control} name="city" render={({ field }) => <FormItem><FormLabel>City</FormLabel><FormControl><Input data-testid="input-donor-city" placeholder="Lahore" {...field} /></FormControl><FormMessage /></FormItem>} /></div><div className="mt-4 grid gap-4 sm:grid-cols-2"><FormField control={form.control} name="area" render={({ field }) => <FormItem><FormLabel>Area</FormLabel><FormControl><Input data-testid="input-donor-area" placeholder="Gulberg" {...field} /></FormControl><FormMessage /></FormItem>} /><FormField control={form.control} name="preferredContact" render={({ field }) => <FormItem><FormLabel>Preferred contact</FormLabel><Select value={field.value} onValueChange={field.onChange}><FormControl><SelectTrigger data-testid="select-preferred-contact"><SelectValue /></SelectTrigger></FormControl><SelectContent>{['Phone', 'SMS', 'WhatsApp', 'Email'].map((option) => <SelectItem key={option} value={option}>{option}</SelectItem>)}</SelectContent></Select><FormMessage /></FormItem>} /></div><FormField control={form.control} name="availableForEmergency" render={({ field }) => <FormItem className="mt-5 flex items-start gap-3 rounded-xl border border-border bg-muted/40 p-4"><FormControl><Checkbox data-testid="checkbox-emergency-standby" checked={field.value} onCheckedChange={field.onChange} /></FormControl><div><FormLabel className="font-semibold">Keep me on emergency standby</FormLabel><p className="mt-1 text-xs leading-5 text-muted-foreground">You can change this anytime from your profile.</p></div></FormItem>} /></section>
        <FormField control={form.control} name="agreeMedicalDisclaimer" render={({ field }) => <FormItem className="flex items-start gap-3 rounded-xl border border-accent/50 bg-accent/15 p-4"><FormControl><Checkbox data-testid="checkbox-medical-disclaimer" checked={field.value} onCheckedChange={field.onChange} /></FormControl><div><FormLabel className="font-semibold">I understand the screening note</FormLabel><p className="mt-1 text-xs leading-5 text-muted-foreground">LifeLink is a matching platform. Final eligibility is determined by medical staff at the donation site.</p><FormMessage /></div></FormItem>} />
        <div className="flex flex-col-reverse justify-between gap-4 border-t border-border pt-6 sm:flex-row sm:items-center"><p className="max-w-sm text-xs leading-5 text-muted-foreground">Your direct contact data is never shown on the public discovery page.</p><Button type="submit" size="lg" data-testid="button-submit-donor" disabled={createDonor.isPending} className="gap-2">{createDonor.isPending ? 'Registering…' : 'Join the network'} {!createDonor.isPending && <ArrowRight className="h-4 w-4" />}</Button></div>
      </form></Form></div>
    </div>
  </div>;
}

function ExistingDonorPanel({ donor }: { donor: Donor }) {
  const checkEligibility = useCheckEligibility();
  const [units, setUnits] = useState('1');
  const [eligibility, setEligibility] = useState<EligibilityResult | null>(null);
  const currentStatus = eligibility?.status ?? donor.eligibilityStatus;
  const canDonate = currentStatus === 'Eligible';
  const runCheck = () => {
    checkEligibility.mutate({
      data: {
        age: donor.age ?? 0,
        lastDonationDate: donor.lastDonationDate ?? null,
        gender: donor.gender ?? null,
      },
    }, { onSuccess: setEligibility });
  };

  return (
    <div className="page-wrap max-w-3xl">
      <div className="surface overflow-hidden">
        <div className="bg-secondary p-8 text-secondary-foreground sm:p-12">
          <StatusPill tone="ready">Donor profile active</StatusPill>
          <h1 className="display mt-6 text-5xl font-semibold leading-none">Check your donation readiness.</h1>
          <p className="mt-4 max-w-xl text-secondary-foreground/75">Your donor profile is already saved. Select the amount you plan to offer and check your current preliminary eligibility.</p>
        </div>
        <div className="space-y-8 p-8 sm:p-12">
          <div className="flex items-center gap-4 rounded-2xl border border-border bg-muted/35 p-5">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 font-bold text-primary">{donor.bloodGroup}</div>
            <div className="min-w-0">
              <p className="font-semibold">{donor.name}</p>
              <p className="mt-1 text-sm text-muted-foreground">{donor.area}, {donor.city} · {donor.availableForEmergency ? 'Emergency standby on' : 'Standby paused'}</p>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end">
            <div>
              <label htmlFor="donation-units" className="text-sm font-medium">How much do you plan to donate?</label>
              <Select value={units} onValueChange={setUnits}>
                <SelectTrigger id="donation-units" data-testid="select-donation-units" className="mt-2 h-11 bg-muted/40"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">1 unit · standard donation</SelectItem>
                  <SelectItem value="2">2 units · only if approved</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button type="button" variant="outline" data-testid="button-check-existing-eligibility" onClick={runCheck} disabled={checkEligibility.isPending}>{checkEligibility.isPending ? 'Checking…' : 'Check if I can donate'}</Button>
          </div>
          <div className={`rounded-2xl border p-5 ${canDonate ? 'border-secondary/25 bg-secondary/10' : 'border-accent/40 bg-accent/15'}`} data-testid="status-existing-donor-eligibility">
            <div className="flex items-center justify-between gap-3"><div><p className="eyebrow text-muted-foreground">Preliminary readiness</p><p className={`mt-2 text-lg font-semibold ${canDonate ? 'text-secondary' : 'text-foreground'}`}>{currentStatus}</p></div><Check className={`h-5 w-5 ${canDonate ? 'text-secondary' : 'text-muted-foreground'}`} /></div>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">{eligibility?.reason ?? donor.eligibilityReason ?? 'Run the check above using your saved donor details.'}</p>
            <p className="mt-3 text-xs leading-5 text-muted-foreground">Planned amount: {units} unit{units === '1' ? '' : 's'}. Final amount and eligibility are decided by medical staff at the blood bank.</p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link href="/profile" data-testid="link-existing-donor-profile" className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground">Open profile <ArrowRight className="h-4 w-4" /></Link>
            <Link href="/find-blood" data-testid="link-existing-donor-find-blood" className="inline-flex h-11 items-center justify-center rounded-xl border border-border px-5 text-sm font-semibold hover:border-primary/40 hover:text-primary">View network</Link>
          </div>
        </div>
      </div>
    </div>
  );
}