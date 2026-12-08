import { z } from 'zod';

/**
 * Zod schema for TblShipmentUsers validation
 */
export const TblShipmentUsersSchema = z.object({
  id: z.string().uuid(),
  personnelName: z.string().min(1, { message: "Personnel is required" }),
  accessRights: z.object({ id: z.string().uuid(), accessLevel: z.string() }),
  detachments: z.string().min(1, { message: "Detachments is required" }),
});

/**
 * Schema for creating a new TblShipmentUsers (omits system-generated ID)
 */
export const CreateTblShipmentUsersSchema = TblShipmentUsersSchema.omit({ id: true });

/**
 * Schema for updating an existing TblShipmentUsers
 */
export const UpdateTblShipmentUsersSchema = TblShipmentUsersSchema;

export type TblShipmentUsersInput = z.infer<typeof TblShipmentUsersSchema>;
export type CreateTblShipmentUsersInput = z.infer<typeof CreateTblShipmentUsersSchema>;
export type UpdateTblShipmentUsersInput = z.infer<typeof UpdateTblShipmentUsersSchema>;