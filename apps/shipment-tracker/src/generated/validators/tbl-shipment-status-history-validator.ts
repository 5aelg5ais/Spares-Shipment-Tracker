import { z } from 'zod';

/**
 * Zod schema for TblShipmentStatusHistory validation
 */
export const TblShipmentStatusHistorySchema = z.object({
  id: z.string().uuid(),
  historyID: z.string().min(1, { message: "History_ID is required" }),
  modifiedBy: z.string().optional(),
  shipmentID: z.object({ id: z.string().uuid(), shipmentID: z.string() }),
  status: z.object({ id: z.string().uuid(), statusName: z.string() }),
  timestamp: z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/, "DateTime must be in ISO format").min(1, { message: "Timestamp is required" }),
});

/**
 * Schema for creating a new TblShipmentStatusHistory (omits system-generated ID)
 */
export const CreateTblShipmentStatusHistorySchema = TblShipmentStatusHistorySchema.omit({ id: true });

/**
 * Schema for updating an existing TblShipmentStatusHistory
 */
export const UpdateTblShipmentStatusHistorySchema = TblShipmentStatusHistorySchema;

export type TblShipmentStatusHistoryInput = z.infer<typeof TblShipmentStatusHistorySchema>;
export type CreateTblShipmentStatusHistoryInput = z.infer<typeof CreateTblShipmentStatusHistorySchema>;
export type UpdateTblShipmentStatusHistoryInput = z.infer<typeof UpdateTblShipmentStatusHistorySchema>;