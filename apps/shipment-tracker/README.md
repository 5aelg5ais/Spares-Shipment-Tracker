# React + TypeScript + Vite

## Develop with sample shipments

From this app folder in the VS Code terminal, run `npm.cmd install` on first
setup and then `npm.cmd run dev -- --host 127.0.0.1`. Open
[the local tracker](http://127.0.0.1:5173/?useLocalData=true). Use the port printed
by Vite if it differs from 5173, and keep `?useLocalData=true` in the URL.

- The local toolbar switches between the sample Admin, Editor, and Viewer accounts.
  The Editor can manage shipments assigned to North Detachment.
- Create and edit shipments through the app. IndexedDB keeps edits for the same
  browser profile and URL origin, including across refreshes. Use the same hostname
  and port to return to the same data.
- Edit [shipment-fixtures.json](src/dev/shipment-fixtures.json) to add sample rows
  or change lookup values. Preserve the row IDs and corresponding lookup links.
  Use **Reset sample data** to load the fixtures again. Reset clears local edits
  for that origin.
- Local mode is available on the Vite development server. The deployed app uses
  Dataverse and the Microsoft 365 user context.

### Enable shipment milestones in Dataverse

The new shipment fields are available in local development. Before enabling them
in a deployment, add the following optional columns to `tbl_shipment_details`.
Use the same Date and Time settings as the existing ETD column.

| Display name | Dataverse logical name | Column type |
| --- | --- | --- |
| RTAF Letter Clearance | `crf9c_rtafletterclearance` | Date and Time |
| Custom Cleared | `crf9c_customcleared` | Date and Time |
| Arrival at Det | `crf9c_arrivalatdet` | Date and Time |
| Domestic Estimated Time of Departure (ETD) | `crf9c_domesticetd` | Date and Time |
| Domestic Estimated Time of Arrival (ETA) | `crf9c_domesticeta` | Date and Time |
| Domestic Flight Number | `crf9c_domesticflightnumber` | Single line of text (100 characters) |
| International Flight Type | `crf9c_internationalflighttype` | Single line of text |

The tracker presents Military and Commercial for International Flight Type and
saves the selected label as text.

Publish the columns, then set `VITE_ENABLE_SHIPMENT_MILESTONES=true` in the
environment that runs `npm run build` before deploying that build. Builds
without this setting continue to work with the current Dataverse schema.

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default tseslint.config([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      ...tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      ...tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      ...tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default tseslint.config([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

## Build Performance Optimization

### Fast Type & Syntax Checking

For quick validation without running the full build:

```bash
# Fast syntax check only (<100ms)
bun run check:go

# Full type checking + syntax validation
bun run check
```

Available scripts:
- `bun run check:go` - Uses esbuild for rapid syntax checking
- `bun run check` - Full TypeScript type checking via tsc
- `bun run typecheck:go` - Experimental faster type checking with tsgo

### Future Build Optimization

For even faster production builds, consider migrating to [Rolldown](https://vite.dev/guide/rolldown), Vite's next-generation Rust-based bundler that aims to replace both Rollup and esbuild with significantly improved performance.
