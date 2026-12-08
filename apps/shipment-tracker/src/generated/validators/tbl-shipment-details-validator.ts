import { z } from 'zod';
import { domesticFlightNumberField, internationalFlightTypeField } from '@/lib/shipment-milestones';

const optionalMilestone = z.string()
  .regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/, 'DateTime must be in ISO format')
  .nullish();

/**
 * Zod schema for TblShipmentDetails validation
 */
export const TblShipmentDetailsSchema = z.object({
  id: z.string().uuid(),
  shipmentID: z.string().min(1, { message: "Shipment_ID is required" }),
  aCTailNo: z.string().min(1, { message: "AC_Tail_No is required" }),
  airwaybill: z.string().optional(),
  demandDateTime: z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/, "DateTime must be in ISO format").min(1, { message: "Demand Date & Time is required" }),
  destinationDetachment: z.object({ id: z.string().uuid(), detachment: z.string() }),
  estimatedTimeOfArrivalETA: z.string().optional(),
  estimatedTimeOfDepartureETD: z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/, "DateTime must be in ISO format").optional(),
  rtafLetterClearance: optionalMilestone,
  customCleared: optionalMilestone,
  arrivalAtDet: optionalMilestone,
  domesticETD: optionalMilestone,
  domesticETA: optionalMilestone,
  domesticFlightNumber: z.string().max(domesticFlightNumberField.maxLength).nullish(),
  internationalFlightType: z.enum(internationalFlightTypeField.options).nullish(),
  flightNumber: z.string().optional(),
  iODNumber: z.string().min(1, { message: "IOD_Number is required" }),
  mPN: z.string().min(1, { message: "MPN is required" }),
  nSN: z.string().min(1, { message: "NSN is required" }),
  quantity: z.number().int(),
  remarks: z.string().optional(),
  sparesDescription: z.string().min(1, { message: "Spares Description is required" }),
  status: z.object({ id: z.string().uuid(), statusName: z.string() }),
});

/**
 * Schema for creating a new TblShipmentDetails (omits system-generated ID)
 */
export const CreateTblShipmentDetailsSchema = TblShipmentDetailsSchema.omit({ id: true });

/**
 * Schema for updating an existing TblShipmentDetails
 */
export const UpdateTblShipmentDetailsSchema = TblShipmentDetailsSchema;

export type TblShipmentDetailsInput = z.infer<typeof TblShipmentDetailsSchema>;
export type CreateTblShipmentDetailsInput = z.infer<typeof CreateTblShipmentDetailsSchema>;
export type UpdateTblShipmentDetailsInput = z.infer<typeof UpdateTblShipmentDetailsSchema>;
