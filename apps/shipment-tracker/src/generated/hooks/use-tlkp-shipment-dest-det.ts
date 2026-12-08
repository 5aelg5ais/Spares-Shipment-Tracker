import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { TlkpShipmentDestDetService } from "../services/tlkp-shipment-dest-det-service";
import type { TlkpShipmentDestDet } from "../models/tlkp-shipment-dest-det-model";
import type { IOperationOptions } from '../../../app-gen-sdk/data/common/types';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Retrieve all TlkpShipmentDestDet records with optional filtering and sorting.
 * @param options Optional filtering and sorting options
 *   Available properties for sorting: id, detachment
 *   Filtering supports OData syntax, e.g., "status eq 'active'"
 */
export function useTlkpShipmentDestDetList(options?: IOperationOptions) {
  return useQuery({
    queryKey: ["tlkpShipmentDestDet-list", options],
    queryFn: () => TlkpShipmentDestDetService.getAll(options),
  });
}

/**
 * Retrieve a single TlkpShipmentDestDet record by its unique identifier.
 * @param id The id of the record (must be a valid UUID)
 */
export function useTlkpShipmentDestDet(id: string) {
  return useQuery({
    queryKey: ["tlkpShipmentDestDet", id],
    queryFn: () => TlkpShipmentDestDetService.get(id),
    enabled: !!id && UUID_REGEX.test(id),
  });
}

/**
 * Create a new TlkpShipmentDestDet record.
 * @remarks Form validation: use CreateTlkpShipmentDestDetSchema with zodResolver for type-safe create forms
 */
export function useCreateTlkpShipmentDestDet() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (data: Omit<TlkpShipmentDestDet, "id">) => TlkpShipmentDestDetService.create(data),
    onSuccess: () => {
      client.invalidateQueries({ queryKey: ["tlkpShipmentDestDet-list"] });
    },
  });
}

/**
 * Update an existing TlkpShipmentDestDet record.
 * @remarks Form validation: use UpdateTlkpShipmentDestDetSchema.partial().omit({ id: true }) with zodResolver for edit forms (matches changedFields input)
 */
export function useUpdateTlkpShipmentDestDet() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      changedFields,
    }: {
      id: string;
      changedFields: Partial<Omit<TlkpShipmentDestDet, "id">>;
    }) => TlkpShipmentDestDetService.update(id, changedFields),
    onSuccess: (_data, variables) => {
      client.invalidateQueries({ queryKey: ["tlkpShipmentDestDet-list"] });
      client.invalidateQueries({ queryKey: ["tlkpShipmentDestDet", variables.id] });
    },
  });
}

/**
 * Delete a TlkpShipmentDestDet record by its unique identifier.
 */
export function useDeleteTlkpShipmentDestDet() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => TlkpShipmentDestDetService.delete(id),
    onSuccess: (_data, id) => {
      client.invalidateQueries({ queryKey: ["tlkpShipmentDestDet-list"] });
      client.invalidateQueries({ queryKey: ["tlkpShipmentDestDet", id] });
    },
  });
}

/** Data source type for this table — drives InMemoryDataBanner visibility. */
export const TlkpShipmentDestDet_DATA_SOURCE_TYPE = 'Dataverse' as const;

export { TlkpShipmentDestDetSchema, CreateTlkpShipmentDestDetSchema, UpdateTlkpShipmentDestDetSchema } from "../validators/tlkp-shipment-dest-det-validator";
export type { TlkpShipmentDestDetInput, CreateTlkpShipmentDestDetInput, UpdateTlkpShipmentDestDetInput } from "../validators/tlkp-shipment-dest-det-validator";