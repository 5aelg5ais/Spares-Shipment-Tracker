import dataModelConfig from '../../../.internal/data-model-config.json';
import type { DataModelConfig } from './table-mapping-types';
import { domesticFlightNumberField, internationalFlightTypeField, shipmentMilestones, shipmentMilestonesEnabled } from '@/lib/shipment-milestones';

const extraShipmentColumns = [
  ...shipmentMilestones.map((field) => ({ ...field, type: 'DateAndTime' as const, maxLength: undefined })),
  { ...internationalFlightTypeField, type: 'Text' as const, maxLength: undefined },
  { ...domesticFlightNumberField, type: 'Text' as const },
];

const baseConfig = dataModelConfig as unknown as DataModelConfig;
const configWithMilestones: DataModelConfig = {
  ...baseConfig,
  tableMappings: baseConfig.tableMappings.map((table) => {
    if (table.apiMetadataTableId !== 'cr9e5_tbl_shipment_details') return table;
    return {
      ...table,
      columns: [
        ...table.columns,
        ...extraShipmentColumns
          .filter(({ key }) =>
            !table.columns.some(({ typescriptPropertyName }) => typescriptPropertyName === key),
          )
          .map(({ key, label, schemaName, type, maxLength }) => ({
            apiPropertyName: schemaName.toLowerCase(),
            apiPropertyNameCaseSensitive: schemaName,
            typescriptPropertyName: key,
            displayName: label,
            isPrimaryName: false,
            isPrimaryId: false,
            isRequired: false,
            type,
            propertyJsDocs: {},
            validationMetadata: { maxLength },
          })),
      ],
    };
  }),
};

export function getDataModelConfig(
  throwIfUpdateInProgress: boolean = true,
): DataModelConfig {
  if (baseConfig.updateInProgress && throwIfUpdateInProgress) {
    throw new Error('The data model configuration is currently being updated.');
  }
  return shipmentMilestonesEnabled() ? configWithMilestones : baseConfig;
}
