import { z } from 'zod';

/**
 * Zod schema for TlkpShipmentStatus validation
 */
export const TlkpShipmentStatusSchema = z.object({
  id: z.string().uuid(),
  statusName: z.string().min(1, { message: "Status_Name is required" }),
});

/**
 * Schema for creating a new TlkpShipmentStatus (omits system-generated ID)
 */
export const CreateTlkpShipmentStatusSchema = TlkpShipmentStatusSchema.omit({ id: true });

/**
 * Schema for updating an existing TlkpShipmentStatus
 */
export const UpdateTlkpShipmentStatusSchema = TlkpShipmentStatusSchema;

export type TlkpShipmentStatusInput = z.infer<typeof TlkpShipmentStatusSchema>;
export type CreateTlkpShipmentStatusInput = z.infer<typeof CreateTlkpShipmentStatusSchema>;
export type UpdateTlkpShipmentStatusInput = z.infer<typeof UpdateTlkpShipmentStatusSchema>;