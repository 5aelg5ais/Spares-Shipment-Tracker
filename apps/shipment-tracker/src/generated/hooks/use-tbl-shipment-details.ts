import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { TblShipmentDetailsService } from "../services/tbl-shipment-details-service";
import type { TblShipmentDetails } from "../models/tbl-shipment-details-model";
import type { IOperationOptions } from '../../../app-gen-sdk/data/common/types';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Retrieve all TblShipmentDetails records with optional filtering and sorting.
 * @param options Optional filtering and sorting options
 *   Available properties for sorting: id, shipmentID, aCTailNo, airwaybill, demandDateTime, estimatedTimeOfArrivalETA, estimatedTimeOfDepartureETD, flightNumber, iODNumber, mPN, nSN, quantity, remarks, sparesDescription
 *   Filtering supports OData syntax, e.g., "status eq 'active'"
 */
export function useTblShipmentDetailsList(options?: IOperationOptions) {
  return useQuery({
    queryKey: ["tblShipmentDetails-list", options],
    queryFn: () => TblShipmentDetailsService.getAll(options),
  });
}

/**
 * Retrieve a single TblShipmentDetails record by its unique identifier.
 * @param id The id of the record (must be a valid UUID)
 */
export function useTblShipmentDetails(id: string) {
  return useQuery({
    queryKey: ["tblShipmentDetails", id],
    queryFn: () => TblShipmentDetailsService.get(id),
    enabled: !!id && UUID_REGEX.test(id),
  });
}

/**
 * Create a new TblShipmentDetails record.
 * @remarks Form validation: use CreateTblShipmentDetailsSchema with zodResolver for type-safe create forms
 */
export function useCreateTblShipmentDetails() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (data: Omit<TblShipmentDetails, "id">) => TblShipmentDetailsService.create(data),
    onSuccess: () => {
      client.invalidateQueries({ queryKey: ["tblShipmentDetails-list"] });
    },
  });
}

/**
 * Update an existing TblShipmentDetails record.
 * @remarks Form validation: use UpdateTblShipmentDetailsSchema.partial().omit({ id: true }) with zodResolver for edit forms (matches changedFields input)
 */
export function useUpdateTblShipmentDetails() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      changedFields,
    }: {
      id: string;
      changedFields: Partial<Omit<TblShipmentDetails, "id">>;
    }) => TblShipmentDetailsService.update(id, changedFields),
    onSuccess: (_data, variables) => {
      client.invalidateQueries({ queryKey: ["tblShipmentDetails-list"] });
      client.invalidateQueries({ queryKey: ["tblShipmentDetails", variables.id] });
    },
  });
}

/**
 * Delete a TblShipmentDetails record by its unique identifier.
 */
export function useDeleteTblShipmentDetails() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => TblShipmentDetailsService.delete(id),
    onSuccess: (_data, id) => {
      client.invalidateQueries({ queryKey: ["tblShipmentDetails-list"] });
      client.invalidateQueries({ queryKey: ["tblShipmentDetails", id] });
    },
  });
}

/** Data source type for this table — drives InMemoryDataBanner visibility. */
export const TblShipmentDetails_DATA_SOURCE_TYPE = 'Dataverse' as const;

export { TblShipmentDetailsSchema, CreateTblShipmentDetailsSchema, UpdateTblShipmentDetailsSchema } from "../validators/tbl-shipment-details-validator";
export type { TblShipmentDetailsInput, CreateTblShipmentDetailsInput, UpdateTblShipmentDetailsInput } from "../validators/tbl-shipment-details-validator";