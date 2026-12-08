import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { TblShipmentUsersService } from "../services/tbl-shipment-users-service";
import type { TblShipmentUsers } from "../models/tbl-shipment-users-model";
import type { IOperationOptions } from '../../../app-gen-sdk/data/common/types';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Retrieve all TblShipmentUsers records with optional filtering and sorting.
 * @param options Optional filtering and sorting options
 *   Available properties for sorting: id, personnelName, detachments
 *   Filtering supports OData syntax, e.g., "status eq 'active'"
 */
export function useTblShipmentUsersList(options?: IOperationOptions) {
  return useQuery({
    queryKey: ["tblShipmentUsers-list", options],
    queryFn: () => TblShipmentUsersService.getAll(options),
  });
}

/**
 * Retrieve a single TblShipmentUsers record by its unique identifier.
 * @param id The id of the record (must be a valid UUID)
 */
export function useTblShipmentUsers(id: string) {
  return useQuery({
    queryKey: ["tblShipmentUsers", id],
    queryFn: () => TblShipmentUsersService.get(id),
    enabled: !!id && UUID_REGEX.test(id),
  });
}

/**
 * Create a new TblShipmentUsers record.
 * @remarks Form validation: use CreateTblShipmentUsersSchema with zodResolver for type-safe create forms
 */
export function useCreateTblShipmentUsers() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (data: Omit<TblShipmentUsers, "id">) => TblShipmentUsersService.create(data),
    onSuccess: () => {
      client.invalidateQueries({ queryKey: ["tblShipmentUsers-list"] });
    },
  });
}

/**
 * Update an existing TblShipmentUsers record.
 * @remarks Form validation: use UpdateTblShipmentUsersSchema.partial().omit({ id: true }) with zodResolver for edit forms (matches changedFields input)
 */
export function useUpdateTblShipmentUsers() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      changedFields,
    }: {
      id: string;
      changedFields: Partial<Omit<TblShipmentUsers, "id">>;
    }) => TblShipmentUsersService.update(id, changedFields),
    onSuccess: (_data, variables) => {
      client.invalidateQueries({ queryKey: ["tblShipmentUsers-list"] });
      client.invalidateQueries({ queryKey: ["tblShipmentUsers", variables.id] });
    },
  });
}

/**
 * Delete a TblShipmentUsers record by its unique identifier.
 */
export function useDeleteTblShipmentUsers() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => TblShipmentUsersService.delete(id),
    onSuccess: (_data, id) => {
      client.invalidateQueries({ queryKey: ["tblShipmentUsers-list"] });
      client.invalidateQueries({ queryKey: ["tblShipmentUsers", id] });
    },
  });
}

/** Data source type for this table — drives InMemoryDataBanner visibility. */
export const TblShipmentUsers_DATA_SOURCE_TYPE = 'Dataverse' as const;

export { TblShipmentUsersSchema, CreateTblShipmentUsersSchema, UpdateTblShipmentUsersSchema } from "../validators/tbl-shipment-users-validator";
export type { TblShipmentUsersInput, CreateTblShipmentUsersInput, UpdateTblShipmentUsersInput } from "../validators/tbl-shipment-users-validator";