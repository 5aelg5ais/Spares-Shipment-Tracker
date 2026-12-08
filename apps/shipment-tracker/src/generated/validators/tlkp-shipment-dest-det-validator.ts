import { z } from 'zod';

/**
 * Zod schema for TlkpShipmentDestDet validation
 */
export const TlkpShipmentDestDetSchema = z.object({
  id: z.string().uuid(),
  detachment: z.string().min(1, { message: "Detachment is required" }),
});

/**
 * Schema for creating a new TlkpShipmentDestDet (omits system-generated ID)
 */
export const CreateTlkpShipmentDestDetSchema = TlkpShipmentDestDetSchema.omit({ id: true });

/**
 * Schema for updating an existing TlkpShipmentDestDet
 */
export const UpdateTlkpShipmentDestDetSchema = TlkpShipmentDestDetSchema;

export type TlkpShipmentDestDetInput = z.infer<typeof TlkpShipmentDestDetSchema>;
export type CreateTlkpShipmentDestDetInput = z.infer<typeof CreateTlkpShipmentDestDetSchema>;
export type UpdateTlkpShipmentDestDetInput = z.infer<typeof UpdateTlkpShipmentDestDetSchema>;