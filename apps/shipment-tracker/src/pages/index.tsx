import React, { useMemo, useState } from 'react';
import { format } from 'date-fns';
import { CalendarIcon, Check, ChevronsUpDown, Download, Edit, Plus, Search, ShieldCheck, Trash2, Truck } from 'lucide-react';
import { toast } from 'sonner';

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';

import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
import { useCreateTblShipmentDetails, useDeleteTblShipmentDetails, useTblShipmentDetailsList, useUpdateTblShipmentDetails } from '@/generated/hooks/use-tbl-shipment-details';
import { useCreateTblShipmentStatusHistory, useDeleteTblShipmentStatusHistory, useTblShipmentStatusHistoryList } from '@/generated/hooks/use-tbl-shipment-status-history';
import { useTlkpShipmentDestDetList } from '@/generated/hooks/use-tlkp-shipment-dest-det';
import { useTlkpShipmentStatusList } from '@/generated/hooks/use-tlkp-shipment-status';
import { useCreateTblShipmentUsers, useTblShipmentUsersList, useUpdateTblShipmentUsers } from '@/generated/hooks/use-tbl-shipment-users';
import { useTlkpShipmentAccessTypeList } from '@/generated/hooks/use-tlkp-shipment-access-type';
import type { TblShipmentDetails } from '@/generated/models/tbl-shipment-details-model';
import type { TblShipmentStatusHistory } from '@/generated/models/tbl-shipment-status-history-model';
import type { TlkpShipmentAccessType } from '@/generated/models/tlkp-shipment-access-type-model';
import type { TlkpShipmentDestDet } from '@/generated/models/tlkp-shipment-dest-det-model';
import type { TblShipmentUsers } from '@/generated/models/tbl-shipment-users-model';

import type { TlkpShipmentStatus } from '@/generated/models/tlkp-shipment-status-model';
import { useUser } from '@/hooks/use-user';
import { useDirectoryUsers } from '@/hooks/use-directory-users';
import { isLocalDevelopment } from '@/dev/local-mode';
import { cn } from '@/lib/utils';
import { domesticFlightNumberField, internationalFlightTypeField, shipmentMilestones, shipmentMilestonesEnabled, type InternationalFlightType, type ShipmentMilestoneDates } from '@/lib/shipment-milestones';

const domesticMilestones = shipmentMilestones.filter(({ key }) => key === "domesticETD" || key === "domesticETA");
const clearanceMilestones = shipmentMilestones.filter((milestone) => !domesticMilestones.some(({ key }) => key === milestone.key));

const shipmentSectionHeaderClass = 'cursor-pointer rounded-lg border border-[#E4F4FF] bg-[#E4F4FF] px-4 py-3 font-semibold marker:text-muted-foreground';

type FormState = { iODNumber: string; aCTailNo: string; airwaybill: string; flightNumber: string; domesticFlightNumber: string; internationalFlightType: InternationalFlightType | ''; statusId: string; destinationId: string; demandDateTime: string; etd: string; eta: string; milestones: ShipmentMilestoneDates; mPN: string; nSN: string; sparesDescription: string; quantity: string; remarks: string };
const emptyForm: FormState = { iODNumber: '', aCTailNo: '', airwaybill: '', flightNumber: '', domesticFlightNumber: '', internationalFlightType: '', statusId: '', destinationId: '', demandDateTime: '', etd: '', eta: '', milestones: {}, mPN: '', nSN: '', sparesDescription: '', quantity: '1', remarks: '' };
// Temporary bypass: set to true to restore the preserved role and detachment checks.
const enforceDeployedAccessRights = false;
const internationalFlightETDLabel = 'International Flight Estimated Time of Delivery (ETD)';
const internationalFlightETALabel = 'International Flight Estimated Time of Arrival (ETA)';
const formatDateTime = (value?: string) => value ? format(new Date(value), 'MMM d, yyyy, h:mm a') : '—';
const combineDateAndTime = (date: Date, current: string) => { const prior = current ? new Date(current) : new Date(); date.setHours(prior.getHours(), prior.getMinutes(), 0, 0); return date.toISOString(); };

function DateTimeField({ id, label, value, onChange, required = false }: { id: string; label: string; value: string; onChange: (value: string) => void; required?: boolean }) {
  const selected = value ? new Date(value) : undefined;

  return (
    <fieldset className="min-w-0 space-y-3 rounded-md border border-input p-3">
      <legend className="px-1 text-sm font-medium text-foreground">
        {label}{required && <><span className="text-destructive" aria-hidden="true"> *</span><span className="sr-only"> required</span></>}
      </legend>
      <div className="grid min-w-0 gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
        <div className="min-w-0 space-y-1.5">
          <Label htmlFor={`${id}-date`} className="text-sm text-muted-foreground">Date</Label>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                id={`${id}-date`}
                data-shipment-date-trigger
                type="button"
                variant="outline"
                className={cn('h-10 w-full min-w-0 justify-start overflow-hidden border-input bg-background px-3 text-left font-normal text-foreground', !selected && 'text-muted-foreground')}
              >
                <CalendarIcon className="mr-2 h-4 w-4 shrink-0" />
                <span className="min-w-0 truncate">{selected ? format(selected, 'MMM d, yyyy') : 'Select date'}</span>
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0">
              <Calendar mode="single" selected={selected} onSelect={(date: Date | undefined) => onChange(date ? combineDateAndTime(date, value) : '')} initialFocus />
            </PopoverContent>
          </Popover>
        </div>
        <div className="min-w-0 space-y-1.5">
          <Label htmlFor={`${id}-time`} className="text-sm text-muted-foreground">Time</Label>
          <Input
            id={`${id}-time`}
            className="h-10 w-full min-w-0 border-input bg-background text-foreground"
            type="time"
            value={selected ? format(selected, 'HH:mm') : ''}
            onChange={(event: React.ChangeEvent<HTMLInputElement>) => {
              if (!event.target.value) { onChange(''); return; }
              const base = selected ? new Date(selected) : new Date();
              const [hours, minutes] = event.target.value.split(':').map(Number);
              base.setHours(hours, minutes, 0, 0);
              onChange(base.toISOString());
            }}
            required={required}
          />
        </div>
      </div>
    </fieldset>
  );
}

export default function HomePage() {
  const localMode = import.meta.env.DEV && isLocalDevelopment();
  const enforceAccessRights = localMode || enforceDeployedAccessRights;
  const showExtraShipmentFields = shipmentMilestonesEnabled();
  const visibleMilestones = showExtraShipmentFields ? shipmentMilestones : [];
  const { data: user } = useUser();
  const { data: accessTypes = [], isLoading: accessTypesLoading, isError: accessTypesError } = useTlkpShipmentAccessTypeList({ orderBy: ['accessLevel asc'] });
  const { data: shipments = [], isLoading: shipmentsLoading, isError: shipmentsError } = useTblShipmentDetailsList({ orderBy: ['demandDateTime desc'] });
  const { data: statusRecords = [], isLoading: statusesLoading, isError: statusesError } = useTlkpShipmentStatusList({ orderBy: ['statusName asc'] });
  const { data: shipmentUsers = [], isLoading: accessLoading, isError: accessError } = useTblShipmentUsersList({ orderBy: ['personnelName asc'] });
  const { data: destinationRecords = [], isLoading: destinationsLoading, isError: destinationsError } = useTlkpShipmentDestDetList();
  const { data: history = [], isLoading: historyLoading, isError: historyError } = useTblShipmentStatusHistoryList({ orderBy: ['timestamp desc'] });
  const statuses = useMemo(() => [...statusRecords].sort((first: TlkpShipmentStatus, second: TlkpShipmentStatus) => first.statusName.localeCompare(second.statusName, undefined, { numeric: true, sensitivity: 'base' })), [statusRecords]);
  const destinations = destinationRecords;
  const createShipment = useCreateTblShipmentDetails(); const updateShipment = useUpdateTblShipmentDetails(); const deleteShipment = useDeleteTblShipmentDetails(); const createHistory = useCreateTblShipmentStatusHistory(); const deleteHistory = useDeleteTblShipmentStatusHistory(); const createShipmentUser = useCreateTblShipmentUsers(); const updateShipmentUser = useUpdateTblShipmentUsers();
  const [search, setSearch] = useState(''); const [statusFilter, setStatusFilter] = useState('all'); const [destinationFilter, setDestinationFilter] = useState('all');
  const [selectedId, setSelectedId] = useState<string>(); const [dialogOpen, setDialogOpen] = useState(false); const [accessDialogOpen, setAccessDialogOpen] = useState(false); const [editing, setEditing] = useState<TblShipmentDetails>(); const [toDelete, setToDelete] = useState<TblShipmentDetails>(); const [form, setForm] = useState<FormState>(emptyForm);
  const [personnelName, setPersonnelName] = useState(''); const [newAccessTypeId, setNewAccessTypeId] = useState(''); const [selectedDetachmentIds, setSelectedDetachmentIds] = useState<string[]>([]);
  const { data: localPersonnel = [] } = useDirectoryUsers(localMode ? personnelName : '');
  const selected = shipments.find((item: TblShipmentDetails) => item.id === selectedId) ?? shipments[0];
  const filtered = useMemo(() => shipments.filter((item: TblShipmentDetails) => { const q = search.trim().toLowerCase(); const statusId = item.status?.id; const destinationId = item.destinationDetachment?.id; return (!q || [item.shipmentID, item.iODNumber, item.airwaybill ?? '', item.flightNumber ?? '', item.aCTailNo, item.mPN, item.nSN].some((value: string) => value.toLowerCase().includes(q))) && (statusFilter === 'all' || statusId === statusFilter) && (destinationFilter === 'all' || destinationId === destinationFilter); }), [destinationFilter, search, shipments, statusFilter]);
  const selectedHistory = selected ? history.filter((event: TblShipmentStatusHistory) => event.shipmentID?.id === selected.id) : [];
  const currentUserEmail = user?.userPrincipalName?.trim() ?? '';
  const normalizedCurrentUserEmail = currentUserEmail.toLocaleLowerCase();
  const currentAccess = useMemo(() => {
    if (!normalizedCurrentUserEmail) return undefined;
    return shipmentUsers.find((record: TblShipmentUsers) => record.personnelName.trim().toLocaleLowerCase() === normalizedCurrentUserEmail);
  }, [normalizedCurrentUserEmail, shipmentUsers]);
  const accessLevel = currentAccess?.accessRights?.accessLevel?.trim().toLocaleLowerCase() ?? 'view';
  const isAdmin = !enforceAccessRights || (Boolean(currentAccess) && accessLevel === 'admin');
  const isEditor = !enforceAccessRights || (Boolean(currentAccess) && accessLevel === 'editor');
  const canManageShipments = isAdmin || isEditor;
  const assignedDetachmentNames = useMemo(() => new Set((currentAccess?.detachments ?? '').split(',').map((name: string) => name.trim().toLocaleLowerCase()).filter(Boolean)), [currentAccess?.detachments]);
  const canManageDestination = (destinationName?: string) => Boolean(destinationName) && (isAdmin || (isEditor && assignedDetachmentNames.has(destinationName!.trim().toLocaleLowerCase())));
  const manageableDestinations = destinations.filter((destination: TlkpShipmentDestDet) => destination?.id && canManageDestination(destination.detachment));
  const canManageShipment = (shipment: TblShipmentDetails) => canManageShipments && canManageDestination(shipment.destinationDetachment?.detachment);

  const delayedStatus = statuses.find((item: TlkpShipmentStatus) => item.statusName?.toLowerCase() === 'delayed');
  const deliveredStatus = statuses.find((item: TlkpShipmentStatus) => item.statusName?.toLowerCase() === 'delivered');
  const metrics = { total: shipments.length, active: shipments.filter((item: TblShipmentDetails) => item.status?.id !== deliveredStatus?.id).length, delayed: shipments.filter((item: TblShipmentDetails) => item.status?.id === delayedStatus?.id).length };
  const toggleDetachment = (id: string) => setSelectedDetachmentIds((current: string[]) => current.includes(id) ? current.filter((itemId: string) => itemId !== id) : [...current, id]);
  const selectAccessType = (accessTypeId: string) => {
    setNewAccessTypeId(accessTypeId);
    const accessType = accessTypes.find((item: TlkpShipmentAccessType) => item.id === accessTypeId);
    if (accessType?.accessLevel.trim().toLocaleLowerCase() === 'admin') {
      setSelectedDetachmentIds(destinations.filter((item: TlkpShipmentDestDet) => item.id).map((item: TlkpShipmentDestDet) => item.id));
    }
  };
  const saveUserAccess = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isAdmin) { toast.error('Only Admin users can grant access rights.'); return; }
    const trimmedName = personnelName.trim();
    const normalizedPersonnelEmail = trimmedName.toLocaleLowerCase();
    const accessType = accessTypes.find((item: TlkpShipmentAccessType) => item.id === newAccessTypeId);
    const selectedDetachments = destinations.filter((item: TlkpShipmentDestDet) => selectedDetachmentIds.includes(item.id));
    if (!trimmedName || !accessType || selectedDetachments.length === 0) { toast.error('Enter a personnel email, access type, and at least one detachment.'); return; }
    const existingUser = shipmentUsers.find((record: TblShipmentUsers) => record.personnelName.trim().toLocaleLowerCase() === normalizedPersonnelEmail);
    const assignment = { accessRights: { id: accessType.id, accessLevel: accessType.accessLevel }, detachments: selectedDetachments.map((item: TlkpShipmentDestDet) => item.detachment).join(', ') };
    try {
      if (existingUser) {
        await updateShipmentUser.mutateAsync({ id: existingUser.id, changedFields: assignment });
      } else {
        await createShipmentUser.mutateAsync({ personnelName: trimmedName, ...assignment });
      }
      setPersonnelName(''); setNewAccessTypeId(''); setSelectedDetachmentIds([]);
      toast.success(existingUser ? 'User access updated.' : 'User access created.');
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : 'Unable to save user access.');
    }
  };
  const openCreate = () => {
    if (!canManageShipments) { toast.error('Your access type does not allow creating shipments.'); return; }
    const firstDestination = manageableDestinations[0];
    if (!firstDestination) { toast.error('No assigned detachment is available for shipment creation.'); return; }
    const now = new Date(); setEditing(undefined); setForm({ ...emptyForm, statusId: statuses[0]?.id ?? '', destinationId: firstDestination.id, demandDateTime: now.toISOString() }); setDialogOpen(true);
  };
  const openEdit = (item: TblShipmentDetails) => { if (!item.status?.id || !item.destinationDetachment?.id) { toast.error('This shipment is missing status or destination data and cannot be edited.'); return; } if (!canManageShipment(item)) { toast.error('You cannot edit shipments for this detachment.'); return; } setEditing(item); setForm({ iODNumber: item.iODNumber, aCTailNo: item.aCTailNo, airwaybill: item.airwaybill ?? '', flightNumber: item.flightNumber ?? '', domesticFlightNumber: item.domesticFlightNumber ?? '', internationalFlightType: item.internationalFlightType ?? '', statusId: item.status.id, destinationId: item.destinationDetachment.id, demandDateTime: item.demandDateTime, etd: item.estimatedTimeOfDepartureETD ?? '', eta: item.estimatedTimeOfArrivalETA ?? '', milestones: Object.fromEntries(visibleMilestones.map(({ key }) => [key, item[key]])), mPN: item.mPN, nSN: item.nSN, sparesDescription: item.sparesDescription, quantity: String(item.quantity), remarks: item.remarks ?? '' }); setDialogOpen(true); };
  const nextShipmentId = () => { const highest = shipments.reduce((max: number, item: TblShipmentDetails) => { const match = /^Shipment_(\d+)$/i.exec(item.shipmentID.trim()); return match ? Math.max(max, Number(match[1])) : max; }, 0); return `Shipment_${highest + 1}`; };
  const save = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (createShipment.isPending || updateShipment.isPending || createHistory.isPending) return;
    if (!canManageShipments || (editing && !canManageShipment(editing))) { toast.error('Your access type does not allow this change.'); return; }
    const status = statuses.find((item: TlkpShipmentStatus) => item.id === form.statusId);
    const destination = destinations.find((item: TlkpShipmentDestDet) => item.id === form.destinationId);
    if (!status || !destination) { toast.error('Select a status and destination.'); return; }
    if (!canManageDestination(destination.detachment)) { toast.error('You can only save shipments for your assigned detachments.'); return; }
    const quantity = Number(form.quantity);
    if (!form.iODNumber.trim() || !form.aCTailNo.trim() || !form.mPN.trim() || !form.nSN.trim() || !form.sparesDescription.trim() || !form.demandDateTime || !Number.isInteger(quantity) || quantity < 1) { toast.error('Complete all required fields and enter a valid quantity.'); return; }
    const payload = { shipmentID: editing?.shipmentID ?? nextShipmentId(), iODNumber: form.iODNumber.trim(), aCTailNo: form.aCTailNo.trim(), airwaybill: form.airwaybill.trim() || undefined, flightNumber: form.flightNumber.trim() || undefined, status: { id: status.id, statusName: status.statusName }, destinationDetachment: { id: destination.id, detachment: destination.detachment }, demandDateTime: form.demandDateTime, estimatedTimeOfDepartureETD: form.etd || undefined, estimatedTimeOfArrivalETA: form.eta || undefined, ...form.milestones, ...(showExtraShipmentFields && { internationalFlightType: form.internationalFlightType || null, domesticFlightNumber: form.domesticFlightNumber.trim() || null }), mPN: form.mPN.trim(), nSN: form.nSN.trim(), sparesDescription: form.sparesDescription.trim(), quantity, remarks: form.remarks.trim() || undefined };
    try {
      const saved = editing ? await updateShipment.mutateAsync({ id: editing.id, changedFields: payload }) : await createShipment.mutateAsync(payload);
      setSelectedId(saved.id);
      setDialogOpen(false);
      toast.success(editing ? 'Shipment updated.' : 'Shipment created.');
      if (!editing || editing.status?.id !== status.id) {
        try {
          await createHistory.mutateAsync({ historyID: `HIS-${Date.now()}`, modifiedBy: user?.fullName, shipmentID: { id: saved.id, shipmentID: saved.shipmentID }, status: { id: status.id, statusName: status.statusName }, timestamp: new Date().toISOString() });
        } catch (historyError: unknown) {
          toast.warning(historyError instanceof Error ? `Shipment saved, but history failed: ${historyError.message}` : 'Shipment saved, but its status history could not be recorded.');
        }
      }
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : 'Unable to save shipment. Check your Dataverse create permission and try again.');
    }
  };
  const remove = async () => {
    if (!toDelete) return;
    if (!canManageShipment(toDelete)) { toast.error('You cannot delete shipments for this detachment.'); setToDelete(undefined); return; }
    const shipmentHistory = history.filter((event: TblShipmentStatusHistory) => event.shipmentID?.id === toDelete.id);
    try {
      await Promise.all(shipmentHistory.map((event: TblShipmentStatusHistory) => deleteHistory.mutateAsync(event.id)));
      await deleteShipment.mutateAsync(toDelete.id);
      setSelectedId(undefined);
      setToDelete(undefined);
      toast.success('Shipment and status history deleted.');
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : 'Unable to delete the shipment and its status history.');
    }
  };
  const renderMilestone = ({ key, label }: typeof shipmentMilestones[number]) => (
      <DateTimeField
        key={key}
        id={key}
        label={label}
        value={form.milestones[key] ?? ''}
        onChange={(value) => setForm((current) => ({
          ...current,
          milestones: { ...current.milestones, [key]: value || null },
        }))}
      />
  );
  const detailGroups: { title?: string; fields: (readonly [string, string | number | null | undefined])[] }[] = selected ? [
    { fields: [
      ['Tail Num', selected.aCTailNo],
      ['Destination', selected.destinationDetachment?.detachment ?? 'Unassigned'],
      ['Demand Date & Time', formatDateTime(selected.demandDateTime)],
      ['Status', selected.status?.statusName ?? 'Unassigned'],
      ['IOD Number', selected.iODNumber],
      ['AWB', selected.airwaybill],
    ] },
    { title: 'Spares Information', fields: [
      ['NSN', selected.nSN],
      ['MPN', selected.mPN],
      ['Description', selected.sparesDescription],
      ['Quantity', selected.quantity],
      ['Remark', selected.remarks],
    ] },
    { title: 'International Transport Information', fields: [
      ...(showExtraShipmentFields ? [[internationalFlightTypeField.label, selected.internationalFlightType] as const] : []),
      ['International Flight Number', selected.flightNumber],
      [internationalFlightETDLabel, formatDateTime(selected.estimatedTimeOfDepartureETD)],
      [internationalFlightETALabel, formatDateTime(selected.estimatedTimeOfArrivalETA)],
    ] },
    ...(showExtraShipmentFields ? [
      { title: 'Domestic Transport Information', fields: [
        [domesticFlightNumberField.label, selected.domesticFlightNumber] as const,
        ...domesticMilestones.map(({ key, label }) => [label, formatDateTime(selected[key] ?? undefined)] as const),
      ] },
      { title: 'Clearance & Arrival', fields: clearanceMilestones.map(({ key, label }) => [label, formatDateTime(selected[key] ?? undefined)] as const) },
    ] : []),
  ] : [];

  const exportCsv = () => { const headers = ['Shipment ID','IOD Number','A/C Tail No.','Airwaybill','International Flight Number',...(showExtraShipmentFields ? [internationalFlightTypeField.label, domesticFlightNumberField.label] : []),'Status','Destination','Demand Date & Time',internationalFlightETDLabel,internationalFlightETALabel,...visibleMilestones.map(({ label }) => label),'MPN','NSN','Spares Description','Quantity','Remarks']; const rows = filtered.map((item: TblShipmentDetails) => [item.shipmentID,item.iODNumber,item.aCTailNo,item.airwaybill ?? '',item.flightNumber ?? '',...(showExtraShipmentFields ? [item.internationalFlightType ?? '', item.domesticFlightNumber ?? ''] : []),item.status?.statusName ?? 'Unassigned',item.destinationDetachment?.detachment ?? 'Unassigned',item.demandDateTime,item.estimatedTimeOfDepartureETD ?? '',item.estimatedTimeOfArrivalETA ?? '',...visibleMilestones.map(({ key }) => item[key] ?? ''),item.mPN,item.nSN,item.sparesDescription,String(item.quantity),item.remarks ?? '']); const csv = [headers,...rows].map((row: string[]) => row.map((cell: string) => `"${cell.replaceAll('"','""')}"`).join(',')).join('\n'); const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); const link = document.createElement('a'); link.href = url; link.download = 'shipment-export.csv'; link.click(); URL.revokeObjectURL(url); };

  return <main className="flex-1 bg-background text-foreground"><div className="mx-auto flex w-full max-w-[1500px] flex-col gap-6 p-4 sm:p-6 lg:p-8">
    <header className="flex flex-col gap-4 rounded-lg border bg-card p-5 text-card-foreground shadow-sm lg:flex-row lg:items-center lg:justify-between"><div><div className="mb-2 flex items-center gap-2"><Truck className="h-6 w-6" /><Badge variant="secondary">Logistics command</Badge></div><h1 className="text-2xl font-semibold">Shipment Tracker</h1><p className="text-muted-foreground">Signed in as {user?.fullName ?? 'Current user'}</p></div><div className="flex flex-wrap gap-2"><Button variant="outline" onClick={() => setAccessDialogOpen(true)}><ShieldCheck className="mr-2 h-4 w-4" />View Access</Button>{canManageShipments && <Button onClick={openCreate}><Plus className="mr-2 h-4 w-4" />New shipment</Button>}<Button variant="outline" onClick={exportCsv}><Download className="mr-2 h-4 w-4" />Export CSV</Button></div></header>
    <section className="grid grid-cols-3 gap-3">{[{ label: 'Total shipments', value: metrics.total }, { label: 'Active', value: metrics.active }, { label: 'Delayed', value: metrics.delayed }].map((metric: { label: string; value: number }) => <Card key={metric.label}><CardHeader className="p-3"><CardDescription>{metric.label}</CardDescription><CardTitle>{metric.value}</CardTitle></CardHeader></Card>)}</section>
    <Card>
      <CardHeader>
        <CardTitle>Selected shipment</CardTitle>
        <CardDescription>{selected?.shipmentID ?? 'No shipment selected'}</CardDescription>
      </CardHeader>
      {selected && (
        <CardContent className="grid gap-3 lg:grid-cols-2">
          {detailGroups.map(({ title, fields }) => (
            <section key={title ?? fields[0][0]} className={title ? "min-w-0 rounded-lg border bg-[#E4F4FF] p-4 dark:text-slate-900" : "min-w-0 pb-2 lg:col-span-2"}>
              {title && <h3 className="mb-3 font-semibold">{title}</h3>}
              <dl className={title ? "grid gap-3 sm:grid-cols-2" : "grid grid-cols-2 gap-3 sm:grid-cols-3"}>
                {fields.map(([label, value]) => (
                  <div key={label}>
                    <dt className={cn('text-sm text-muted-foreground', title && 'dark:text-slate-600')}>{label}</dt>
                    <dd className="break-words font-medium">{value === '' || value == null ? '—' : value}</dd>
                  </div>
                ))}
              </dl>
            </section>
          ))}
        </CardContent>
      )}
    </Card>
    <section className="grid min-w-0 gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(300px,380px)]">
      <Card className="min-w-0 overflow-hidden">
        <CardHeader><CardTitle>Shipment queue</CardTitle><CardDescription>Search and filter the consolidated shipment table.</CardDescription></CardHeader>
        <CardContent className="min-w-0 space-y-4">
          <div className="grid min-w-0 gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_minmax(0,220px)_minmax(0,220px)]">
            <div className="relative min-w-0 sm:col-span-2 lg:col-span-1"><Search className="absolute left-3 top-3 h-4 w-4" /><Input className="w-full pl-9" value={search} onChange={(event: React.ChangeEvent<HTMLInputElement>) => setSearch(event.target.value)} placeholder="Search shipments" /></div>
            <Select value={destinationFilter} onValueChange={setDestinationFilter}><SelectTrigger className="w-full min-w-0"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">All destinations</SelectItem>{destinations.filter((item: TlkpShipmentDestDet) => item?.id).map((item: TlkpShipmentDestDet) => <SelectItem key={item.id} value={item.id}>{item.detachment}</SelectItem>)}</SelectContent></Select>
            <Select value={statusFilter} onValueChange={setStatusFilter}><SelectTrigger className="w-full min-w-0"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">All statuses</SelectItem>{statuses.filter((item: TlkpShipmentStatus) => item?.id).map((item: TlkpShipmentStatus) => <SelectItem key={item.id} value={item.id}>{item.statusName}</SelectItem>)}</SelectContent></Select>
          </div>
          <div className="space-y-3 md:hidden">
            {filtered.map((item: TblShipmentDetails) => <div key={item.id} className="min-w-0 rounded-md border bg-card p-4 text-card-foreground" onClick={() => setSelectedId(item.id)}><div className="flex min-w-0 items-start justify-between gap-3"><div className="min-w-0"><p className="truncate font-medium">{item.iODNumber}</p><p className="truncate text-sm text-muted-foreground">{item.aCTailNo}</p></div><Badge className="shrink-0" variant={item.status?.id === delayedStatus?.id ? 'destructive' : 'secondary'}>{item.status?.statusName ?? 'Unassigned'}</Badge></div><dl className="mt-3 grid min-w-0 gap-2 text-sm"><div className="min-w-0"><dt className="text-muted-foreground">Destination</dt><dd className="truncate font-medium">{item.destinationDetachment?.detachment ?? 'Unassigned'}</dd></div><div className="min-w-0"><dt className="text-muted-foreground">{internationalFlightETALabel}</dt><dd className="break-words font-medium">{formatDateTime(item.estimatedTimeOfArrivalETA)}</dd></div></dl><div className="mt-3 flex justify-end gap-1 border-t pt-3">{canManageShipment(item) ? <><Button variant="ghost" size="sm" onClick={(event: React.MouseEvent<HTMLButtonElement>) => { event.stopPropagation(); openEdit(item); }}><Edit className="mr-2 h-4 w-4" />Edit</Button><Button variant="ghost" size="sm" onClick={(event: React.MouseEvent<HTMLButtonElement>) => { event.stopPropagation(); setToDelete(item); }}><Trash2 className="mr-2 h-4 w-4" />Delete</Button></> : <span className="text-sm text-muted-foreground">View only</span>}</div></div>)}
          </div>
          <div className="hidden w-full min-w-0 overflow-x-auto rounded-md border md:block">
            <Table className="w-full min-w-[680px]"><TableHeader><TableRow><TableHead>IOD / Tail</TableHead><TableHead>Status</TableHead><TableHead>Destination</TableHead><TableHead className="whitespace-normal">{internationalFlightETALabel}</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader><TableBody>{filtered.map((item: TblShipmentDetails) => <TableRow key={item.id} className="cursor-pointer" onClick={() => setSelectedId(item.id)}><TableCell><p className="font-medium">{item.iODNumber}</p><p className="text-muted-foreground">{item.aCTailNo}</p></TableCell><TableCell><Badge variant={item.status?.id === delayedStatus?.id ? 'destructive' : 'secondary'}>{item.status?.statusName ?? 'Unassigned'}</Badge></TableCell><TableCell>{item.destinationDetachment?.detachment ?? 'Unassigned'}</TableCell><TableCell>{formatDateTime(item.estimatedTimeOfArrivalETA)}</TableCell><TableCell><div className="flex justify-end gap-1">{canManageShipment(item) ? <><Button variant="ghost" size="icon-sm" aria-label="Edit" onClick={(event: React.MouseEvent<HTMLButtonElement>) => { event.stopPropagation(); openEdit(item); }}><Edit className="h-4 w-4" /></Button><Button variant="ghost" size="icon-sm" aria-label="Delete" onClick={(event: React.MouseEvent<HTMLButtonElement>) => { event.stopPropagation(); setToDelete(item); }}><Trash2 className="h-4 w-4" /></Button></> : <span className="text-sm text-muted-foreground">View only</span>}</div></TableCell></TableRow>)}</TableBody></Table>
          </div>
        </CardContent>
      </Card>
      <Card className="min-w-0 self-start overflow-hidden">
        <CardHeader className="min-w-0"><CardTitle>Status history</CardTitle><CardDescription className="break-words">{selected ? `Events for ${selected.shipmentID}.` : 'Select a shipment.'}</CardDescription></CardHeader>
        <CardContent className="min-w-0 space-y-3">{selectedHistory.length ? selectedHistory.map((event: TblShipmentStatusHistory) => <div key={event.id} className="min-w-0 rounded-md border border-l-4 border-l-primary bg-card p-3 text-card-foreground"><div className="flex min-w-0 flex-col gap-1 sm:flex-row sm:items-start sm:justify-between"><p className="min-w-0 break-words font-medium">{event.status?.statusName ?? 'Unassigned'}</p><span className="shrink-0 text-sm text-muted-foreground">{formatDateTime(event.timestamp)}</span></div>{event.modifiedBy && <p className="mt-1 break-words text-sm text-muted-foreground">Updated by {event.modifiedBy}</p>}</div>) : <div className="rounded-md border bg-muted p-4 text-muted-foreground">No status history recorded.</div>}</CardContent>
      </Card>
    </section>
  </div>
  <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
    <DialogContent className="max-h-[92dvh] w-[calc(100%-2rem)] max-w-none overflow-y-auto bg-white p-4 sm:w-[calc(100%-5rem)] sm:!max-w-2xl sm:p-6 lg:!max-w-4xl">
      <DialogHeader>
        <DialogTitle>{editing ? 'Edit shipment' : 'Create shipment'}</DialogTitle>
        <DialogDescription>{editing ? `Update ${editing.shipmentID}.` : 'The shipment ID will be generated automatically when saved.'}</DialogDescription>
      </DialogHeader>
      <form
        onSubmit={save}
        onInvalidCapture={(event) => {
          if (event.target instanceof HTMLElement) {
            const section = event.target.closest("details");
            if (section) section.open = true;
          }
        }}
        className="space-y-4 [&_:is(input,textarea,[data-slot=select-trigger],[data-shipment-date-trigger])]:bg-white!"
      >
        <div className="grid min-w-0 gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="tail">Tail Num <span className="text-destructive" aria-hidden="true">*</span><span className="sr-only"> required</span></Label>
            <Input id="tail" className="border-input" value={form.aCTailNo} onChange={(event) => setForm((current) => ({ ...current, aCTailNo: event.target.value }))} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="shipment-destination">Destination <span className="text-destructive" aria-hidden="true">*</span><span className="sr-only"> required</span></Label>
            <Select value={form.destinationId} onValueChange={(value: string) => setForm((current: FormState) => ({ ...current, destinationId: value }))}>
              <SelectTrigger id="shipment-destination" className="w-full border-input bg-background text-foreground"><SelectValue placeholder={destinationsLoading ? 'Loading destinations…' : 'Select destination'} /></SelectTrigger>
              <SelectContent>
                {manageableDestinations.filter((item: TlkpShipmentDestDet) => item.id && item.detachment?.trim()).map((item: TlkpShipmentDestDet) => <SelectItem key={item.id} value={item.id}>{item.detachment}</SelectItem>)}
              </SelectContent>
            </Select>
            {destinationsError && <p className="text-sm text-destructive">Destinations could not be loaded from tlkp_shipment_dest_det. Confirm this user has Read access to the table.</p>}
            {!destinationsLoading && !destinationsError && destinations.length === 0 && <p className="text-sm text-muted-foreground">No destination records were returned from tlkp_shipment_dest_det.</p>}
          </div>
          <DateTimeField id="demand" label="Demand Date & Time" value={form.demandDateTime} onChange={(value: string) => setForm((current: FormState) => ({ ...current, demandDateTime: value }))} required />
          <div className="space-y-2">
            <Label htmlFor="shipment-status">Status <span className="text-destructive" aria-hidden="true">*</span><span className="sr-only"> required</span></Label>
            <Select value={form.statusId} onValueChange={(value: string) => setForm((current: FormState) => ({ ...current, statusId: value }))}>
              <SelectTrigger id="shipment-status" className="w-full border-input bg-background text-foreground"><SelectValue placeholder={statusesLoading ? 'Loading statuses…' : 'Select status'} /></SelectTrigger>
              <SelectContent>
                {statuses.filter((item: TlkpShipmentStatus) => item.id && item.statusName?.trim()).map((item: TlkpShipmentStatus) => <SelectItem key={item.id} value={item.id}>{item.statusName}</SelectItem>)}
              </SelectContent>
            </Select>
            {statusesError && <p className="text-sm text-destructive">Statuses could not be loaded. Check Dataverse read access.</p>}
            {!statusesLoading && !statusesError && statuses.length === 0 && <p className="text-sm text-muted-foreground">No active status records were returned.</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="iod">IOD Number <span className="text-destructive" aria-hidden="true">*</span><span className="sr-only"> required</span></Label>
            <Input id="iod" className="border-input" value={form.iODNumber} onChange={(event) => setForm((current) => ({ ...current, iODNumber: event.target.value }))} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="awb">AWB</Label>
            <Input id="awb" className="border-input" value={form.airwaybill} onChange={(event) => setForm((current) => ({ ...current, airwaybill: event.target.value }))} />
          </div>
        </div>
        <details className="rounded-lg border bg-white" open>
          <summary className={shipmentSectionHeaderClass}>Spares Information</summary>
          <div className="space-y-4 px-4 pb-4 pt-1">
            <div className="grid min-w-0 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="nsn">NSN <span className="text-destructive" aria-hidden="true">*</span><span className="sr-only"> required</span></Label>
                <Input id="nsn" className="border-input" value={form.nSN} onChange={(event) => setForm((current) => ({ ...current, nSN: event.target.value }))} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="mpn">MPN <span className="text-destructive" aria-hidden="true">*</span><span className="sr-only"> required</span></Label>
                <Input id="mpn" className="border-input" value={form.mPN} onChange={(event) => setForm((current) => ({ ...current, mPN: event.target.value }))} required />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description <span className="text-destructive" aria-hidden="true">*</span><span className="sr-only"> required</span></Label>
              <Textarea id="description" className="min-h-24 border-input" value={form.sparesDescription} onChange={(event: React.ChangeEvent<HTMLTextAreaElement>) => setForm((current: FormState) => ({ ...current, sparesDescription: event.target.value }))} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="quantity">Quantity <span className="text-destructive" aria-hidden="true">*</span><span className="sr-only"> required</span></Label>
              <Input id="quantity" className="border-input" type="number" min="1" value={form.quantity} onChange={(event) => setForm((current) => ({ ...current, quantity: event.target.value }))} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="remarks">Remark</Label>
              <Textarea id="remarks" className="border-input" value={form.remarks} onChange={(event: React.ChangeEvent<HTMLTextAreaElement>) => setForm((current: FormState) => ({ ...current, remarks: event.target.value }))} />
            </div>
          </div>
        </details>
        <details className="rounded-lg border bg-white">
          <summary className={shipmentSectionHeaderClass}>International Transport Information</summary>
          <div className="space-y-4 px-4 pb-4 pt-1">
            <div className="grid min-w-0 gap-4 sm:grid-cols-2">
              {showExtraShipmentFields && (
                <div className="space-y-2">
                  <Label htmlFor="international-flight-type">{internationalFlightTypeField.label}</Label>
                  <Select value={form.internationalFlightType} onValueChange={(value) => {
                    const type = internationalFlightTypeField.options.find((option) => option === value);
                    if (type) setForm((current) => ({ ...current, internationalFlightType: type }));
                  }}>
                    <SelectTrigger id="international-flight-type"><SelectValue placeholder="Select flight type" /></SelectTrigger>
                    <SelectContent>
                      {internationalFlightTypeField.options.map((type) => <SelectItem key={type} value={type}>{type}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              )}
              <div className="space-y-2">
                <Label htmlFor="flight-number">International Flight Number</Label>
                <Input id="flight-number" className="border-input" value={form.flightNumber} onChange={(event) => setForm((current) => ({ ...current, flightNumber: event.target.value }))} />
              </div>
              <DateTimeField id="etd" label={internationalFlightETDLabel} value={form.etd} onChange={(value: string) => setForm((current: FormState) => ({ ...current, etd: value }))} />
              <DateTimeField id="eta" label={internationalFlightETALabel} value={form.eta} onChange={(value: string) => setForm((current: FormState) => ({ ...current, eta: value }))} />
            </div>
          </div>
        </details>
        {showExtraShipmentFields && (
          <details className="rounded-lg border bg-white">
            <summary className={shipmentSectionHeaderClass}>Domestic Transport Information</summary>
            <div className="space-y-4 px-4 pb-4 pt-1">
              <div className="grid min-w-0 gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="domestic-flight-number">{domesticFlightNumberField.label}</Label>
                  <Input
                    id="domestic-flight-number"
                    className="border-input"
                    maxLength={domesticFlightNumberField.maxLength}
                    value={form.domesticFlightNumber}
                    onChange={(event) => setForm((current) => ({ ...current, domesticFlightNumber: event.target.value }))}
                  />
                </div>
                {domesticMilestones.map(renderMilestone)}
              </div>
            </div>
          </details>
        )}
        {showExtraShipmentFields && (
          <details className="rounded-lg border bg-white">
            <summary className={shipmentSectionHeaderClass}>Clearance &amp; Arrival</summary>
            <div className="grid min-w-0 gap-4 px-4 pb-4 pt-1 sm:grid-cols-2">
              {clearanceMilestones.map(renderMilestone)}
            </div>
          </details>
        )}
        <DialogFooter className="gap-4 sm:gap-4">
          <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Button type="submit" disabled={statusesLoading || destinationsLoading || statuses.length === 0 || destinations.length === 0 || createShipment.isPending || updateShipment.isPending || createHistory.isPending}>{createShipment.isPending || updateShipment.isPending || createHistory.isPending ? 'Saving…' : 'Save shipment'}</Button>
        </DialogFooter>
      </form>
    </DialogContent>
  </Dialog>
  <Dialog open={accessDialogOpen} onOpenChange={setAccessDialogOpen}>
    <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-xl">
      <DialogHeader>
        <DialogTitle>Shipment access</DialogTitle>
        <DialogDescription>View your assigned access type and detachment coverage.</DialogDescription>
      </DialogHeader>
      <div className="rounded-md border bg-muted p-4 text-muted-foreground">
        <p className="text-sm">{user?.fullName ?? 'Current user'}</p>
        <p className="text-sm">{currentUserEmail || 'Email unavailable'}</p>
        <p className="mt-1 text-lg font-semibold text-foreground">{enforceAccessRights ? (accessLoading ? 'Checking access…' : accessError ? 'Access unavailable' : currentAccess?.accessRights?.accessLevel ?? 'View') : 'Full access (temporary)'}</p>
        <p className="mt-1 text-sm">{enforceAccessRights ? (currentAccess ? `Detachments: ${currentAccess.detachments}` : 'No access assignment found. Default view-only access applies.') : 'Access-rights restrictions are currently disabled for all users.'}</p>
      </div>
      <Accordion type="single" collapsible className="rounded-md border px-4">
        <AccordionItem value="diagnostics">
          <AccordionTrigger>Diagnostic information</AccordionTrigger>
          <AccordionContent className="space-y-5">
            <section aria-labelledby="access-diagnostics-heading">
              <h3 id="access-diagnostics-heading" className="font-semibold text-foreground">Access resolution</h3>
              <dl className="mt-3 grid gap-3 sm:grid-cols-2">
                {[
                  ['Signed-in email', currentUserEmail || 'Unavailable'],
                  ['Directory object ID', user?.objectId ?? 'Unavailable'],
                  ['Tenant ID', user?.tenantId ?? 'Unavailable'],
                  ['Assignment match', currentAccess ? `Matched record ${currentAccess.id}` : 'No matching assignment'],
                  ['Configured role', currentAccess?.accessRights?.accessLevel ?? 'View (default)'],
                  ['Configured detachments', currentAccess?.detachments || 'None'],
                  ['Enforcement mode', enforceAccessRights ? 'Role and detachment checks active' : 'Temporarily disabled for all users'],
                  ['Create and edit', canManageShipments ? 'Allowed' : 'Not allowed'],
                  ['Administration', isAdmin ? 'Allowed' : 'Not allowed'],
                ].map((entry: string[]) => <div key={entry[0]} className="min-w-0"><dt className="text-sm text-muted-foreground">{entry[0]}</dt><dd className="break-words font-medium text-foreground">{entry[1]}</dd></div>)}
              </dl>
            </section>
            <section aria-labelledby="participants-diagnostics-heading" className="border-t pt-4">
              <div className="flex flex-wrap items-end justify-between gap-2">
                <div>
                  <h3 id="participants-diagnostics-heading" className="font-semibold text-foreground">Shipment participants</h3>
                  <p className="mt-1 text-sm text-muted-foreground">Users referenced by shipment access assignments, including their email, rights, and assigned areas.</p>
                </div>
                <Badge variant="secondary">{shipmentUsers.length} registered</Badge>
              </div>
              {accessLoading ? (
                <div className="mt-3 rounded-md border bg-muted p-4 text-muted-foreground">Loading registered users…</div>
              ) : accessError ? (
                <div className="mt-3 rounded-md border border-l-4 border-l-destructive bg-card p-4 text-card-foreground">Registered users could not be loaded.</div>
              ) : shipmentUsers.length ? (
                <div className="mt-3 overflow-x-auto rounded-md border">
                  <Table className="min-w-[620px]">
                    <TableHeader>
                      <TableRow>
                        <TableHead>User email</TableHead>
                        <TableHead>Rights</TableHead>
                        <TableHead>Access assignments</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {shipmentUsers.filter((participant: TblShipmentUsers) => participant?.id).map((participant: TblShipmentUsers) => (
                        <TableRow key={participant.id}>
                          <TableCell className="font-medium">{participant.personnelName}</TableCell>
                          <TableCell><Badge variant={participant.accessRights?.accessLevel?.trim().toLocaleLowerCase() === 'admin' ? 'default' : 'secondary'}>{participant.accessRights?.accessLevel ?? 'View'}</Badge></TableCell>
                          <TableCell className="max-w-72 whitespace-normal">{participant.detachments || 'No assignments'}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              ) : (
                <div className="mt-3 rounded-md border bg-muted p-4 text-muted-foreground">No shipment participants are registered.</div>
              )}
            </section>
            <section aria-labelledby="technical-diagnostics-heading" className="border-t pt-4">
              <h3 id="technical-diagnostics-heading" className="font-semibold text-foreground">Technical status</h3>
              <p className="mt-1 text-sm text-muted-foreground">Runtime source: Dataverse connection configured for this app.</p>
              <dl className="mt-3 grid gap-3 sm:grid-cols-2">
                {[
                  ['Shipment details', shipmentsLoading ? 'Loading' : shipmentsError ? 'Error' : `Loaded · ${shipments.length} records`],
                  ['Status history', historyLoading ? 'Loading' : historyError ? 'Error' : `Loaded · ${history.length} records`],
                  ['Shipment users', accessLoading ? 'Loading' : accessError ? 'Error' : `Loaded · ${shipmentUsers.length} records`],
                  ['Access types', accessTypesLoading ? 'Loading' : accessTypesError ? 'Error' : `Loaded · ${accessTypes.length} records`],
                  ['Statuses', statusesLoading ? 'Loading' : statusesError ? 'Error' : `Loaded · ${statuses.length} records`],
                  ['Destinations', destinationsLoading ? 'Loading' : destinationsError ? 'Error' : `Loaded · ${destinations.length} records`],
                ].map((entry: string[]) => <div key={entry[0]} className="min-w-0"><dt className="text-sm text-muted-foreground">{entry[0]}</dt><dd className="font-medium text-foreground">{entry[1]}</dd></div>)}
              </dl>
            </section>
          </AccordionContent>
        </AccordionItem>
      </Accordion>

      {isAdmin && <form onSubmit={saveUserAccess} className="space-y-4 border-t pt-4">
        <div><h3 className="font-semibold">Assign user access</h3><p className="text-sm text-muted-foreground">Create an assignment or update the existing assignment for the personnel email address.</p></div>
        <div className="space-y-2">
          <Label htmlFor="personnel-name">Personnel email</Label>
          <Input id="personnel-name" type="email" value={personnelName} onChange={(event: React.ChangeEvent<HTMLInputElement>) => setPersonnelName(event.target.value)} placeholder="Enter personnel email" autoComplete="email" list={localMode ? 'local-personnel' : undefined} required />
          {localMode && <datalist id="local-personnel">
            {localPersonnel.map((person) => <option key={person.Id} value={person.UserPrincipalName}>{person.DisplayName}</option>)}
          </datalist>}
          <p className="text-sm text-muted-foreground">Enter the email address used to sign in to Microsoft 365.</p>
        </div>
        <div className="space-y-2"><Label>Access type</Label><Select value={newAccessTypeId} onValueChange={selectAccessType}><SelectTrigger className="w-full"><SelectValue placeholder={accessTypesLoading ? 'Loading access types…' : 'Select access type'} /></SelectTrigger><SelectContent>{accessTypes.filter((item: TlkpShipmentAccessType) => item.id && item.accessLevel.trim()).map((item: TlkpShipmentAccessType) => <SelectItem key={item.id} value={item.id}>{item.accessLevel}</SelectItem>)}</SelectContent></Select>{accessTypesError && <p className="text-sm text-destructive">Access types could not be loaded.</p>}</div>
        <div className="space-y-2"><Label>Detachments</Label><Popover><PopoverTrigger asChild><Button type="button" variant="outline" className="w-full justify-between font-normal"><span className="truncate">{selectedDetachmentIds.length ? `${selectedDetachmentIds.length} selected` : 'Select detachments'}</span><ChevronsUpDown className="ml-2 h-4 w-4 shrink-0" /></Button></PopoverTrigger><PopoverContent className="w-[var(--radix-popover-trigger-width)] p-2" align="start"><div className="max-h-60 space-y-1 overflow-y-auto">{destinations.filter((item: TlkpShipmentDestDet) => item.id && item.detachment.trim()).map((item: TlkpShipmentDestDet) => <label key={item.id} className="flex cursor-pointer items-center gap-2 rounded-sm p-2 hover:bg-accent hover:text-accent-foreground"><Checkbox checked={selectedDetachmentIds.includes(item.id)} onCheckedChange={() => toggleDetachment(item.id)} /><span className="flex-1 text-sm">{item.detachment}</span>{selectedDetachmentIds.includes(item.id) && <Check className="h-4 w-4" />}</label>)}</div></PopoverContent></Popover>{destinationsError && <p className="text-sm text-destructive">Detachments could not be loaded.</p>}</div>
        <DialogFooter><Button type="submit" disabled={createShipmentUser.isPending || updateShipmentUser.isPending || accessTypesLoading || destinationsLoading}>{createShipmentUser.isPending || updateShipmentUser.isPending ? 'Saving…' : 'Save access'}</Button></DialogFooter>
      </form>}
    </DialogContent>
  </Dialog>
  <AlertDialog open={Boolean(toDelete)} onOpenChange={(open: boolean) => { if (!open) setToDelete(undefined); }}><AlertDialogContent><AlertDialogHeader><AlertDialogTitle>Delete shipment?</AlertDialogTitle><AlertDialogDescription>This permanently deletes {toDelete?.shipmentID} and all of its status history records.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction onClick={remove} disabled={deleteShipment.isPending || deleteHistory.isPending}>{deleteShipment.isPending || deleteHistory.isPending ? 'Deleting…' : 'Delete shipment'}</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog>
  </main>;
}
