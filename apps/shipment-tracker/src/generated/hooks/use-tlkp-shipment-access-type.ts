import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { TlkpShipmentAccessTypeService } from "../services/tlkp-shipment-access-type-service";
import type { TlkpShipmentAccessType } from "../models/tlkp-shipment-access-type-model";
import type { IOperationOptions } from '../../../app-gen-sdk/data/common/types';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Retrieve all TlkpShipmentAccessType records with optional filtering and sorting.
 * @param options Optional filtering and sorting options
 *   Available properties for sorting: id, accessLevel
 *   Filtering supports OData syntax, e.g., "status eq 'active'"
 */
export function useTlkpShipmentAccessTypeList(options?: IOperationOptions) {
  return useQuery({
    queryKey: ["tlkpShipmentAccessType-list", options],
    queryFn: () => TlkpShipmentAccessTypeService.getAll(options),
  });
}

/**
 * Retrieve a single TlkpShipmentAccessType record by its unique identifier.
 * @param id The id of the record (must be a valid UUID)
 */
export function useTlkpShipmentAccessType(id: string) {
  return useQuery({
    queryKey: ["tlkpShipmentAccessType", id],
    queryFn: () => TlkpShipmentAccessTypeService.get(id),
    enabled: !!id && UUID_REGEX.test(id),
  });
}

/**
 * Create a new TlkpShipmentAccessType record.
 * @remarks Form validation: use CreateTlkpShipmentAccessTypeSchema with zodResolver for type-safe create forms
 */
export function useCreateTlkpShipmentAccessType() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (data: Omit<TlkpShipmentAccessType, "id">) => TlkpShipmentAccessTypeService.create(data),
    onSuccess: () => {
      client.invalidateQueries({ queryKey: ["tlkpShipmentAccessType-list"] });
    },
  });
}

/**
 * Update an existing TlkpShipmentAccessType record.
 * @remarks Form validation: use UpdateTlkpShipmentAccessTypeSchema.partial().omit({ id: true }) with zodResolver for edit forms (matches changedFields input)
 */
export function useUpdateTlkpShipmentAccessType() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      changedFields,
    }: {
      id: string;
      changedFields: Partial<Omit<TlkpShipmentAccessType, "id">>;
    }) => TlkpShipmentAccessTypeService.update(id, changedFields),
    onSuccess: (_data, variables) => {
      client.invalidateQueries({ queryKey: ["tlkpShipmentAccessType-list"] });
      client.invalidateQueries({ queryKey: ["tlkpShipmentAccessType", variables.id] });
    },
  });
}

/**
 * Delete a TlkpShipmentAccessType record by its unique identifier.
 */
export function useDeleteTlkpShipmentAccessType() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => TlkpShipmentAccessTypeService.delete(id),
    onSuccess: (_data, id) => {
      client.invalidateQueries({ queryKey: ["tlkpShipmentAccessType-list"] });
      client.invalidateQueries({ queryKey: ["tlkpShipmentAccessType", id] });
    },
  });
}

/** Data source type for this table — drives InMemoryDataBanner visibility. */
export const TlkpShipmentAccessType_DATA_SOURCE_TYPE = 'Dataverse' as const;

export { TlkpShipmentAccessTypeSchema, CreateTlkpShipmentAccessTypeSchema, UpdateTlkpShipmentAccessTypeSchema } from "../validators/tlkp-shipment-access-type-validator";
export type { TlkpShipmentAccessTypeInput, CreateTlkpShipmentAccessTypeInput, UpdateTlkpShipmentAccessTypeInput } from "../validators/tlkp-shipment-access-type-validator";