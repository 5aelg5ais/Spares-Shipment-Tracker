import { getClient } from '../../../app-gen-sdk/data';
import type { TlkpShipmentAccessType } from '../models/tlkp-shipment-access-type-model';
import type { IOperationOptions } from '../../../app-gen-sdk/data/common/types';

const DATA_SOURCE_NAME = 'TlkpShipmentAccessType';

export class TlkpShipmentAccessTypeService {
  static async create(record: Omit<TlkpShipmentAccessType, 'id'>): Promise<TlkpShipmentAccessType> {
    const result = await getClient().createRecordAsync(DATA_SOURCE_NAME, record);
    if (!result.success) throw result.error;
    return result.data as TlkpShipmentAccessType;
  }

  static async update(
    id: string,
    changedFields: Partial<Omit<TlkpShipmentAccessType, 'id'>>
  ): Promise<TlkpShipmentAccessType> {
    const result = await getClient().updateRecordAsync(DATA_SOURCE_NAME, id, changedFields);
    if (!result.success) throw result.error;
    return result.data as TlkpShipmentAccessType;
  }

  static async delete(id: string): Promise<void> {
    const result = await getClient().deleteRecordAsync(DATA_SOURCE_NAME, id);
    if (!result.success) throw result.error;
  }

  static async get(id: string): Promise<TlkpShipmentAccessType> {
    const result = await getClient().retrieveRecordAsync(DATA_SOURCE_NAME, id);
    if (!result.success) throw result.error;
    return result.data as TlkpShipmentAccessType;
  }

  static async getAll(options?: IOperationOptions): Promise<TlkpShipmentAccessType[]> {
    const result = await getClient().retrieveMultipleRecordsAsync(DATA_SOURCE_NAME, options);
    if (!result.success) throw result.error;
    return result.data as TlkpShipmentAccessType[];
  }
}