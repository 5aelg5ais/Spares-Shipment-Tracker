import { getDataModelConfig } from '../../app-gen-sdk/data/common/data-model-config-accessor';
import type { LocalData } from '../../app-gen-sdk/data/common/table-mapping-types';
import type { IAppGenDataClient, TableRow } from '../../app-gen-sdk/data/common/types';
import { getInMemoryDataSourceOperations } from '../../app-gen-sdk/data/in-memory/in-memory-data-source-operations';
import { AppGenLocalDataClient } from '../../app-gen-sdk/data/local/local-data-client';
import { shipmentMilestones } from '@/lib/shipment-milestones';

const storeName = 'data';
const snapshotKey = 'shipment-tables';
const statusTable = 'cr9e5_tlkp_shipment_status';
const statusId = 'cr9e5_tlkp_shipment_statusid';

function migrateShipmentMilestones(rows: TableRow[]): void {
  for (const row of rows) {
    for (const { schemaName } of shipmentMilestones) {
      const oldName = schemaName.replace('crf9c_', 'cr9e5_');
      if (!Object.hasOwn(row, oldName)) continue;
      if (!Object.hasOwn(row, schemaName)) row[schemaName] = row[oldName];
      delete row[oldName];
    }
  }
}

function syncStatusFixtures(saved: TableRow[], fixtures: TableRow[]): TableRow[] {
  // Refresh the standard choices by ID so existing local lookups stay valid.
  const seededIds = new Set(fixtures.map((row) => row[statusId]));
  return [...fixtures, ...saved.filter((row) => !seededIds.has(row[statusId]))];
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('shipment-tracker-development', 1);
    request.onupgradeneeded = () => request.result.createObjectStore(storeName);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
    request.onblocked = () => reject(new Error('Close other local tracker tabs and try again.'));
  });
}

async function withTables<T>(
  mode: IDBTransactionMode,
  operation: (tables: LocalData[]) => Promise<T>,
): Promise<T> {
  const fixtures: Record<string, TableRow[]> = (await import('./shipment-fixtures.json')).default;
  const database = await openDatabase();
  try {
    return await new Promise<T>((resolve, reject) => {
      const transaction = database.transaction(storeName, mode);
      const store = transaction.objectStore(storeName);
      const request = store.get(snapshotKey);
      let result: T;
      transaction.oncomplete = () => resolve(result);
      transaction.onabort = () => reject(transaction.error ?? new Error('Local database transaction aborted.'));
      request.onsuccess = async () => {
        try {
          const saved = new Map<string, TableRow[]>(
            (request.result as LocalData[] | undefined)?.map((table) => [table.apiMetadataTableId, table.data]),
          );
          const tables = getDataModelConfig().tableMappings.map(({ apiMetadataTableId }) => {
            const fixtureRows = structuredClone(fixtures[apiMetadataTableId] ?? []);
            const savedRows = saved.get(apiMetadataTableId);
            if (apiMetadataTableId === 'cr9e5_tbl_shipment_details' && savedRows) {
              migrateShipmentMilestones(savedRows);
            }
            return {
              apiMetadataTableId,
              data: apiMetadataTableId === statusTable
                ? syncStatusFixtures(savedRows ?? [], fixtureRows)
                : savedRows ?? fixtureRows,
            };
          });
          // The local SDK client only performs in-memory work here. Do not
          // introduce network calls or timers inside this transaction.
          result = await operation(tables);
          if (mode === 'readwrite') store.put(tables, snapshotKey);
        } catch (error) {
          reject(error);
          transaction.abort();
        }
      };
    });
  } finally {
    database.close();
  }
}

export async function resetLocalData(): Promise<void> {
  const database = await openDatabase();
  try {
    await new Promise<void>((resolve, reject) => {
      const transaction = database.transaction(storeName, 'readwrite');
      transaction.oncomplete = () => resolve();
      transaction.onabort = () => reject(transaction.error ?? new Error('Unable to reset local data.'));
      transaction.objectStore(storeName).delete(snapshotKey);
    });
  } finally {
    database.close();
  }
}

export function createIndexedDbOperations() {
  const client: IAppGenDataClient = {
    createRecordAsync: (table, record) =>
      withTables('readwrite', (tables) => new AppGenLocalDataClient(tables).createRecordAsync(table, record)),
    updateRecordAsync: (table, record, id) =>
      withTables('readwrite', (tables) => new AppGenLocalDataClient(tables).updateRecordAsync(table, record, id)),
    deleteRecordAsync: (table, id) =>
      withTables('readwrite', (tables) => new AppGenLocalDataClient(tables).deleteRecordAsync(table, id)),
    retrieveRecordAsync: (table, id) =>
      withTables('readonly', (tables) => new AppGenLocalDataClient(tables).retrieveRecordAsync(table, id)),
    retrieveMultipleRecordsAsync: (table, options) =>
      withTables('readonly', (tables) => new AppGenLocalDataClient(tables).retrieveMultipleRecordsAsync(table, options)),
    requiresFullRowForUpdate: () => false,
  };
  return getInMemoryDataSourceOperations(client);
}
