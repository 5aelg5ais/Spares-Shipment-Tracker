import { z } from 'zod';

/**
 * Zod schema for TlkpShipmentAccessType validation
 */
export const TlkpShipmentAccessTypeSchema = z.object({
  id: z.string().uuid(),
  accessLevel: z.string().min(1, { message: "Access Level is required" }),
});

/**
 * Schema for creating a new TlkpShipmentAccessType (omits system-generated ID)
 */
export const CreateTlkpShipmentAccessTypeSchema = TlkpShipmentAccessTypeSchema.omit({ id: true });

/**
 * Schema for updating an existing TlkpShipmentAccessType
 */
export const UpdateTlkpShipmentAccessTypeSchema = TlkpShipmentAccessTypeSchema;

export type TlkpShipmentAccessTypeInput = z.infer<typeof TlkpShipmentAccessTypeSchema>;
export type CreateTlkpShipmentAccessTypeInput = z.infer<typeof CreateTlkpShipmentAccessTypeSchema>;
export type UpdateTlkpShipmentAccessTypeInput = z.infer<typeof UpdateTlkpShipmentAccessTypeSchema>;