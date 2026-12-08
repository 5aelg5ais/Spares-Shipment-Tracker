import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { TlkpShipmentStatusService } from "../services/tlkp-shipment-status-service";
import type { TlkpShipmentStatus } from "../models/tlkp-shipment-status-model";
import type { IOperationOptions } from '../../../app-gen-sdk/data/common/types';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Retrieve all TlkpShipmentStatus records with optional filtering and sorting.
 * @param options Optional filtering and sorting options
 *   Available properties for sorting: id, statusName
 *   Filtering supports OData syntax, e.g., "status eq 'active'"
 */
export function useTlkpShipmentStatusList(options?: IOperationOptions) {
  return useQuery({
    queryKey: ["tlkpShipmentStatus-list", options],
    queryFn: () => TlkpShipmentStatusService.getAll(options),
  });
}

/**
 * Retrieve a single TlkpShipmentStatus record by its unique identifier.
 * @param id The id of the record (must be a valid UUID)
 */
export function useTlkpShipmentStatus(id: string) {
  return useQuery({
    queryKey: ["tlkpShipmentStatus", id],
    queryFn: () => TlkpShipmentStatusService.get(id),
    enabled: !!id && UUID_REGEX.test(id),
  });
}

/**
 * Create a new TlkpShipmentStatus record.
 * @remarks Form validation: use CreateTlkpShipmentStatusSchema with zodResolver for type-safe create forms
 */
export function useCreateTlkpShipmentStatus() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (data: Omit<TlkpShipmentStatus, "id">) => TlkpShipmentStatusService.create(data),
    onSuccess: () => {
      client.invalidateQueries({ queryKey: ["tlkpShipmentStatus-list"] });
    },
  });
}

/**
 * Update an existing TlkpShipmentStatus record.
 * @remarks Form validation: use UpdateTlkpShipmentStatusSchema.partial().omit({ id: true }) with zodResolver for edit forms (matches changedFields input)
 */
export function useUpdateTlkpShipmentStatus() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      changedFields,
    }: {
      id: string;
      changedFields: Partial<Omit<TlkpShipmentStatus, "id">>;
    }) => TlkpShipmentStatusService.update(id, changedFields),
    onSuccess: (_data, variables) => {
      client.invalidateQueries({ queryKey: ["tlkpShipmentStatus-list"] });
      client.invalidateQueries({ queryKey: ["tlkpShipmentStatus", variables.id] });
    },
  });
}

/**
 * Delete a TlkpShipmentStatus record by its unique identifier.
 */
export function useDeleteTlkpShipmentStatus() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => TlkpShipmentStatusService.delete(id),
    onSuccess: (_data, id) => {
      client.invalidateQueries({ queryKey: ["tlkpShipmentStatus-list"] });
      client.invalidateQueries({ queryKey: ["tlkpShipmentStatus", id] });
    },
  });
}

/** Data source type for this table — drives InMemoryDataBanner visibility. */
export const TlkpShipmentStatus_DATA_SOURCE_TYPE = 'Dataverse' as const;

export { TlkpShipmentStatusSchema, CreateTlkpShipmentStatusSchema, UpdateTlkpShipmentStatusSchema } from "../validators/tlkp-shipment-status-validator";
export type { TlkpShipmentStatusInput, CreateTlkpShipmentStatusInput, UpdateTlkpShipmentStatusInput } from "../validators/tlkp-shipment-status-validator";