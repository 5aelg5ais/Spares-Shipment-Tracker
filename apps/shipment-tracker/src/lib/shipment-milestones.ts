import { isLocalDevelopment } from '@/dev/local-mode';

export const shipmentMilestones = [
  { key: 'rtafLetterClearance', label: 'RTAF Letter Clearance', schemaName: 'crf9c_rtafletterclearance' },
  { key: 'customCleared', label: 'Custom Cleared', schemaName: 'crf9c_customcleared' },
  { key: 'arrivalAtDet', label: 'Arrival at Det', schemaName: 'crf9c_arrivalatdet' },
  { key: 'domesticETD', label: 'Domestic Estimated Time of Departure (ETD)', schemaName: 'crf9c_domesticetd' },
  { key: 'domesticETA', label: 'Domestic Estimated Time of Arrival (ETA)', schemaName: 'crf9c_domesticeta' },
] as const;

type ShipmentMilestoneKey = typeof shipmentMilestones[number]['key'];
export type ShipmentMilestoneDates = Partial<Record<ShipmentMilestoneKey, string | null>>;

export const internationalFlightTypeField = {
  key: 'internationalFlightType',
  label: 'International Flight Type',
  schemaName: 'crf9c_internationalflighttype',
  options: ['Military', 'Commercial'],
} as const;

export type InternationalFlightType = typeof internationalFlightTypeField.options[number];

export const domesticFlightNumberField = {
  key: 'domesticFlightNumber',
  label: 'Domestic Flight Number',
  schemaName: 'crf9c_domesticflightnumber',
  maxLength: 100,
} as const;

export function shipmentMilestonesEnabled(): boolean {
  return isLocalDevelopment() || import.meta.env.VITE_ENABLE_SHIPMENT_MILESTONES === 'true';
}
