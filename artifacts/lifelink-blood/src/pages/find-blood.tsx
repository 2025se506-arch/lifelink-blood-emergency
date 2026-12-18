import { useMemo, useState } from 'react';
import { useListBloodRequests, useListDonors, BloodGroup, type Donor, type EmergencyLevel } from '@workspace/api-client-react';
import { AlertCircle, ArrowRight, MapPin, RotateCcw, Search, ShieldCheck, UsersRound } from 'lucide-react';
import { Link } from 'wouter';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { LoadingRows, BloodMark, PageIntro, StatusPill } from '@/components/lifelink/primitives';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';

const levelTone: Record<EmergencyLevel, 'critical' | 'warning' | 'neutral'> = { CRITICAL: 'critical', URGENT: 'warning', NORMAL: 'neutral' };

export default function FindBlood() {
  const [cityFilter, setCityFilter] = useState('');
  const [bloodGroupFilter, setBloodGroupFilter] = useState<BloodGroup | 'ALL'>('ALL');
  const [emergencyFilter, setEmergencyFilter] = useState<EmergencyLevel | 'ALL'>('ALL');
  const [availabilityFilter, setAvailabilityFilter] = useState<'AVAILABLE' | 'ALL'>('AVAILABLE');
  const [selectedDonor, setSelectedDonor] = useState<Donor | null>(null);
  const params = useMemo(() => ({ emergencyLevel: emergencyFilter !== 'ALL' ? emergencyFilter : undefined }), [emergencyFilter]);
  const donorParams = useMemo(() => ({
    bloodGroup: bloodGroupFilter !== 'ALL' ? bloodGroupFilter : undefined,
    available: availabilityFilter === 'AVAILABLE' ? true : undefined,
  }), [availabilityFilter, bloodGroupFilter]);
  const { data: requests, isLoading: requestsLoading, isError: requestsError } = useListBloodRequests(params);
  const { data: donors, isLoading: donorsLoading, isError: donorsError } = useListDonors(donorParams);
  const locationQuery = cityFilter.trim().toLowerCase();
  const filteredRequests = useMemo(() => requests?.filter((request) => {
    const matchesLocation = !locationQuery || `${request.area} ${request.city}`.toLowerCase().includes(locationQuery);
    const matchesGroup = bloodGroupFilter === 'ALL' || request.bloodGroup === bloodGroupFilter;
    return matchesLocation && matchesGroup;
  }), [bloodGroupFilter, locationQuery, requests]);
  const filteredDonors = useMemo(() => donors?.filter((donor) => {
    const matchesLocation = !locationQuery || `${donor.area} ${donor.city}`.toLowerCase().includes(locationQuery);
    return matchesLocation;
  }), [donors, locationQuery]);
  const resetFilters = () => {
    setCityFilter('');
    setBloodGroupFilter('ALL');
    setEmergencyFilter('ALL');
    setAvailabilityFilter('AVAILABLE');
  };

  return (
    <div className="page-wrap">
      <PageIntro
        eyebrow="Open discovery / public"
        title="Find the closest useful signal."
        description="Search active requests and ready donors by city, area, blood group, and urgency. Personal contact details stay private until a response is accepted."
        action={<Link href="/request-blood" data-testid="link-find-create-request" className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground hover:-translate-y-0.5"><AlertCircle className="h-4 w-4" /> Create a request</Link>}
      />

      <section className="surface mb-10 p-4 sm:p-5" aria-label="Search and filters">
        <div className="grid gap-3 md:grid-cols-[1fr_11rem_11rem_11rem_auto]">
          <label className="relative block">
            <span className="sr-only">Search by city or area</span>
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input data-testid="input-city-filter" value={cityFilter} onChange={(event) => setCityFilter(event.target.value)} placeholder="Search city or area..." className="h-11 border-border bg-muted/40 pl-10" />
          </label>
          <Select value={bloodGroupFilter} onValueChange={(value) => setBloodGroupFilter(value as BloodGroup | 'ALL')}>
            <SelectTrigger data-testid="select-blood-group-filter" className="h-11 bg-muted/40"><SelectValue placeholder="Blood group" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All blood groups</SelectItem>
              {Object.values(BloodGroup).map((group) => <SelectItem key={group} value={group}>{group}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={emergencyFilter} onValueChange={(value) => setEmergencyFilter(value as EmergencyLevel | 'ALL')}>
            <SelectTrigger data-testid="select-urgency-filter" className="h-11 bg-muted/40"><SelectValue placeholder="Urgency" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All urgency levels</SelectItem>
              <SelectItem value="CRITICAL">Critical now</SelectItem>
              <SelectItem value="URGENT">Urgent · 12–24h</SelectItem>
              <SelectItem value="NORMAL">Planned need</SelectItem>
            </SelectContent>
          </Select>
          <Select value={availabilityFilter} onValueChange={(value) => setAvailabilityFilter(value as 'AVAILABLE' | 'ALL')}>
            <SelectTrigger data-testid="select-availability-filter" className="h-11 bg-muted/40"><SelectValue placeholder="Availability" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="AVAILABLE">Available now</SelectItem>
              <SelectItem value="ALL">All donor profiles</SelectItem>
            </SelectContent>
          </Select>
          <Button type="button" variant="outline" onClick={resetFilters} data-testid="button-reset-filters" className="h-11 gap-2"><RotateCcw className="h-4 w-4" /> Reset</Button>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted-foreground"><span className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-secondary" /> Public view masks direct contact information.</span><span className="text-muted-foreground/75">Matching prioritizes blood group, readiness, eligibility, and distance.</span></div>
      </section>

      <div className="grid gap-10 lg:grid-cols-[1.25fr_0.75fr]">
        <section>
          <div className="mb-4 flex items-end justify-between gap-3">
            <div><p className="eyebrow text-primary">Requests now</p><h2 className="mt-2 text-2xl font-semibold">Active blood needs</h2></div>
             <span className="mono-data text-sm text-muted-foreground" data-testid="text-request-count">{filteredRequests?.length ?? '—'} listed</span>
          </div>
          {requestsLoading ? <LoadingRows count={3} /> : requestsError ? (
            <div className="surface border-primary/25 bg-primary/5 p-8 text-center" data-testid="status-requests-error"><AlertCircle className="mx-auto h-8 w-8 text-primary" /><h3 className="mt-4 font-semibold">Requests are taking a moment</h3><p className="mt-2 text-sm text-muted-foreground">Try refreshing the filters in a few seconds.</p></div>
          ) : filteredRequests?.length ? (
            <div className="space-y-3">
              {filteredRequests.map((request) => (
                <article key={request.id} className="surface surface-hover overflow-hidden" data-testid={`card-request-${request.id}`}>
                  <div className={`h-1 ${request.emergencyLevel === 'CRITICAL' ? 'bg-primary' : request.emergencyLevel === 'URGENT' ? 'bg-accent' : 'bg-secondary'}`} />
                  <div className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center">
                    <BloodMark group={request.bloodGroup} />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-semibold">{request.hospitalName}</h3>
                        <Badge variant="outline" className={`rounded-full text-[0.65rem] ${request.emergencyLevel === 'CRITICAL' ? 'border-primary/30 bg-primary/10 text-primary' : request.emergencyLevel === 'URGENT' ? 'border-accent/60 bg-accent/20' : ''}`}>{request.emergencyLevel}</Badge>
                      </div>
                      <p className="mt-1 text-sm text-muted-foreground">{request.patientName} · {request.units} {request.units === 1 ? 'unit' : 'units'} needed</p>
                      <p className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground"><MapPin className="h-3.5 w-3.5 text-secondary" /> {request.area}, {request.city}</p>
                    </div>
                    <div className="shrink-0 sm:text-right"><p className="eyebrow text-muted-foreground">Required by</p><p className="mono-data mt-1 text-sm">{new Date(request.requiredBy).toLocaleDateString()}</p><p className="mt-3 text-xs text-muted-foreground">ID {request.requestId}</p></div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="surface border-dashed p-10 text-center" data-testid="empty-active-requests"><div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-muted"><AlertCircle className="h-5 w-5 text-muted-foreground" /></div><h3 className="mt-4 font-semibold">No active requests here</h3><p className="mt-2 text-sm text-muted-foreground">Try another city or check back soon.</p></div>
          )}
        </section>

        <section>
          <div className="mb-4 flex items-end justify-between gap-3"><div><p className="eyebrow text-secondary">Ready nearby</p><h2 className="mt-2 text-2xl font-semibold">{availabilityFilter === 'AVAILABLE' ? 'Available donors' : 'Donor profiles'}</h2></div><span className="mono-data text-sm text-muted-foreground" data-testid="text-donor-count">{filteredDonors?.length ?? '—'} listed</span></div>
          {donorsLoading ? <LoadingRows count={3} /> : donorsError ? (
            <div className="surface border-primary/25 bg-primary/5 p-8 text-center" data-testid="status-donors-error"><UsersRound className="mx-auto h-8 w-8 text-primary" /><h3 className="mt-4 font-semibold">Donor availability is offline</h3><p className="mt-2 text-sm text-muted-foreground">Please retry your search shortly.</p></div>
          ) : filteredDonors?.length ? (
            <div className="space-y-3">
              {filteredDonors.map((donor) => (
                <button type="button" key={donor.id} className="surface surface-hover block w-full p-5 text-left" data-testid={`card-donor-${donor.id}`} onClick={() => setSelectedDonor(donor)} aria-label={`View ${donor.name}'s donor profile`}>
                  <div className="flex items-start gap-3"><BloodMark group={donor.bloodGroup} size="sm" /><div className="min-w-0 flex-1"><div className="flex items-start justify-between gap-2"><h3 className="truncate font-semibold">{donor.name}</h3><StatusPill tone={donor.availableForEmergency ? 'ready' : 'neutral'}>{donor.availableForEmergency ? 'Available' : 'Standby'}</StatusPill></div><p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground"><MapPin className="h-3 w-3" />{donor.area}, {donor.city}</p></div></div>
                   <div className="mt-5 flex items-center justify-between border-t border-border pt-4 text-xs"><span className="text-muted-foreground">{donor.distanceKm !== undefined ? `${donor.distanceKm} km away` : 'Distance not shared'}</span><span className="flex items-center gap-1 font-medium text-secondary"><ShieldCheck className="h-3.5 w-3.5" /> View public profile <ArrowRight className="h-3.5 w-3.5" /></span></div>
                 </button>
              ))}
            </div>
          ) : (
            <div className="surface border-dashed p-10 text-center" data-testid="empty-available-donors"><div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-secondary/10"><UsersRound className="h-5 w-5 text-secondary" /></div><h3 className="mt-4 font-semibold">{availabilityFilter === 'AVAILABLE' ? 'No available donors found' : 'No donor profiles found'}</h3><p className="mt-2 text-sm text-muted-foreground">Adjust the city, area, blood group, or availability to widen your search.</p><Link href="/donate-blood" data-testid="link-find-become-donor" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-secondary">Donate blood <ArrowRight className="h-4 w-4" /></Link></div>
          )}
        </section>
      </div>
      <Dialog open={Boolean(selectedDonor)} onOpenChange={(open) => { if (!open) setSelectedDonor(null); }}>
        <DialogContent data-testid="dialog-donor-profile">
          {selectedDonor && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-3"><BloodMark group={selectedDonor.bloodGroup} size="sm" /> {selectedDonor.name}</DialogTitle>
                <DialogDescription>Public donor profile · direct contact stays protected until a response is accepted.</DialogDescription>
              </DialogHeader>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-border bg-muted/30 p-4"><p className="eyebrow text-muted-foreground">Availability</p><p className="mt-2 font-semibold">{selectedDonor.availableForEmergency ? 'Available for emergencies' : 'Standby paused'}</p></div>
                <div className="rounded-xl border border-border bg-muted/30 p-4"><p className="eyebrow text-muted-foreground">Blood group</p><p className="mt-2 font-semibold">{selectedDonor.bloodGroup}</p></div>
                <div className="rounded-xl border border-border bg-muted/30 p-4"><p className="eyebrow text-muted-foreground">Coverage</p><p className="mt-2 font-semibold">{selectedDonor.area}, {selectedDonor.city}</p></div>
                <div className="rounded-xl border border-border bg-muted/30 p-4"><p className="eyebrow text-muted-foreground">Screening</p><p className="mt-2 font-semibold">{selectedDonor.eligibilityStatus}</p></div>
              </div>
              <div className="flex items-start gap-2 rounded-xl border border-secondary/20 bg-secondary/5 p-3 text-xs leading-5 text-muted-foreground"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-secondary" /> {selectedDonor.verificationStatus}. Phone and WhatsApp are only shared after the donor accepts a compatible request.</div>
              <p className="text-sm leading-6 text-muted-foreground">Create a blood request with the required group and area. If this donor accepts, the private chat will open automatically so you can coordinate the handoff.</p>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setSelectedDonor(null)} data-testid="button-close-donor-profile">Close</Button>
                <Button asChild data-testid="button-request-from-donor-profile"><Link href="/request-blood">Create blood request <ArrowRight className="h-4 w-4" /></Link></Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}