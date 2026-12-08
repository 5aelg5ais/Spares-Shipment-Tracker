# Spares Shipment Tracker changelog

## Unreleased · 8 December 2026

### Shipment form and details

- **Create Shipment** and **Edit Shipment** now keep Tail Num, Destination, Demand Date & Time, Status, IOD Number, and AWB visible at the top. **Spares Information** starts expanded. **International Transport Information**, **Domestic Transport Information**, and **Clearance & Arrival** start collapsed. If a collapsed section contains an invalid required field, the form opens that section when the user tries to save.
- The read-only shipment record displays the same information in section cards. The dialogs, fields, and expanded section bodies have white backgrounds. Collapsible headers and Shipment Details section cards use pale blue (`#E4F4FF`).
- Renamed the existing **Flight Number** label to **International Flight Number**. It still uses `crf9c_flight_number`. Updated the existing international time labels to **International Flight Estimated Time of Delivery (ETD)** and **International Flight Estimated Time of Arrival (ETA)**.
- Added seven optional fields to the shipment form, details, and CSV export. The five time fields use date and time controls. **International Flight Type** offers **Military** and **Commercial** and saves the selected label as text.

| Field | Dataverse logical name on `tbl_shipment_details` | Column type |
| --- | --- | --- |
| RTAF Letter Clearance | `crf9c_rtafletterclearance` | Date and Time |
| Custom Cleared | `crf9c_customcleared` | Date and Time |
| Arrival at Det | `crf9c_arrivalatdet` | Date and Time |
| Domestic Estimated Time of Departure (ETD) | `crf9c_domesticetd` | Date and Time |
| Domestic Estimated Time of Arrival (ETA) | `crf9c_domesticeta` | Date and Time |
| Domestic Flight Number | `crf9c_domesticflightnumber` | Single line of text, up to 100 characters |
| International Flight Type | `crf9c_internationalflighttype` | Single line of text |

### Local development and build

- Added a Vite-only mode at `?useLocalData=true` with fictional Dataverse-shaped records, IndexedDB persistence, a sample-data reset, and simulated Admin, Editor, and Viewer accounts. Existing local shipment and history links carry over when the standard sample status choices are refreshed.
- Updated the local Status lookup to the 11 supplied choices. The published app reads its choices from the Dataverse status lookup.
- Removed `VITE_ENABLE_SHIPMENT_MILESTONES`. A standard build includes all seven mappings and assumes the target Dataverse columns have been published. The fields can still be left blank.
- Removed the unused `oxlint-tsgolint` dependency that blocked npm installation and added an npm lockfile for repeatable installs.

### Verify before publishing

- [ ] Confirm the deployer has edit access to the existing Shipment Tracker code app and has selected the intended Power Platform environment. Check that `power.config.json` identifies the existing app and that its Dataverse and connector references resolve in that environment.
- [ ] Confirm the seven columns above are published with the exact logical names and types. Check the Date and Time columns against the existing ETD column’s time-zone behavior and verify the Dataverse status lookup contains the expected choices. The [local fixture](apps/shipment-tracker/src/dev/shipment-fixtures.json) lists all 11.
- [ ] Build from `apps/shipment-tracker` with `npm ci` and `npm run build`, then use the established Power Apps process to publish the build to the existing app. The repository’s GitHub Pages workflow is for its separate web deployment.

### Verify in the published Power App

- [ ] Open the app as a regular user and confirm the signed-in identity, shipment list, destination and status choices, and existing shipment history load from Dataverse.
- [ ] Open an existing shipment with blank new fields. Create a test shipment, populate all seven fields, save, reopen, and check the stored values and displayed times. Edit a value and clear another optional value, then reload and check both changes.
- [ ] Confirm International Flight Type offers Military and Commercial, and International Flight Number still reads and saves through the existing column.
- [ ] Change the test shipment’s status and confirm the new history entry points to that shipment and shows the expected status and timestamp. Export CSV and check that the new column headers align with the saved values.
- [ ] Check the grouped form and detail cards at desktop and phone widths. Confirm that keyboard or touch can expand each section and that a missing required Spares field reopens its section on save.
- [ ] Confirm the expected access behavior with representative user accounts. The local role switcher tests simulated restrictions. The deployed app’s role and detachment checks currently have a temporary bypass, so verify the effective restrictions through Dataverse permissions and confirm the intended enforcement setting with the app owner.

The local browser checks covered shipment creation and edits, IndexedDB persistence, linked status history, access fixtures, reset, and collapsible form behavior. The production build succeeded without the milestone flag, and the bundle inspection confirmed the seven mappings and the exclusion of local sample data. Live M365 checks are pending.
