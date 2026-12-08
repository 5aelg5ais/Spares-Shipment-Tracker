import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { TblShipmentStatusHistoryService } from "../services/tbl-shipment-status-history-service";
import type { TblShipmentStatusHistory } from "../models/tbl-shipment-status-history-model";
import type { IOperationOptions } from '../../../app-gen-sdk/data/common/types';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Retrieve all TblShipmentStatusHistory records with optional filtering and sorting.
 * @param options Optional filtering and sorting options
 *   Available properties for sorting: id, historyID, modifiedBy, timestamp
 *   Filtering supports OData syntax, e.g., "status eq 'active'"
 */
export function useTblShipmentStatusHistoryList(options?: IOperationOptions) {
  return useQuery({
    queryKey: ["tblShipmentStatusHistory-list", options],
    queryFn: () => TblShipmentStatusHistoryService.getAll(options),
  });
}

/**
 * Retrieve a single TblShipmentStatusHistory record by its unique identifier.
 * @param id The id of the record (must be a valid UUID)
 */
export function useTblShipmentStatusHistory(id: string) {
  return useQuery({
    queryKey: ["tblShipmentStatusHistory", id],
    queryFn: () => TblShipmentStatusHistoryService.get(id),
    enabled: !!id && UUID_REGEX.test(id),
  });
}

/**
 * Create a new TblShipmentStatusHistory record.
 * @remarks Form validation: use CreateTblShipmentStatusHistorySchema with zodResolver for type-safe create forms
 */
export function useCreateTblShipmentStatusHistory() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (data: Omit<TblShipmentStatusHistory, "id">) => TblShipmentStatusHistoryService.create(data),
    onSuccess: () => {
      client.invalidateQueries({ queryKey: ["tblShipmentStatusHistory-list"] });
    },
  });
}

/**
 * Update an existing TblShipmentStatusHistory record.
 * @remarks Form validation: use UpdateTblShipmentStatusHistorySchema.partial().omit({ id: true }) with zodResolver for edit forms (matches changedFields input)
 */
export function useUpdateTblShipmentStatusHistory() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      changedFields,
    }: {
      id: string;
      changedFields: Partial<Omit<TblShipmentStatusHistory, "id">>;
    }) => TblShipmentStatusHistoryService.update(id, changedFields),
    onSuccess: (_data, variables) => {
      client.invalidateQueries({ queryKey: ["tblShipmentStatusHistory-list"] });
      client.invalidateQueries({ queryKey: ["tblShipmentStatusHistory", variables.id] });
    },
  });
}

/**
 * Delete a TblShipmentStatusHistory record by its unique identifier.
 */
export function useDeleteTblShipmentStatusHistory() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => TblShipmentStatusHistoryService.delete(id),
    onSuccess: (_data, id) => {
      client.invalidateQueries({ queryKey: ["tblShipmentStatusHistory-list"] });
      client.invalidateQueries({ queryKey: ["tblShipmentStatusHistory", id] });
    },
  });
}

/** Data source type for this table — drives InMemoryDataBanner visibility. */
export const TblShipmentStatusHistory_DATA_SOURCE_TYPE = 'Dataverse' as const;

export { TblShipmentStatusHistorySchema, CreateTblShipmentStatusHistorySchema, UpdateTblShipmentStatusHistorySchema } from "../validators/tbl-shipment-status-history-validator";
export type { TblShipmentStatusHistoryInput, CreateTblShipmentStatusHistoryInput, UpdateTblShipmentStatusHistoryInput } from "../validators/tbl-shipment-status-history-validator";