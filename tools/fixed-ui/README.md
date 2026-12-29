# Fixed Spending controls

`src/pages/FixedSpending.jsx` provides the selected cycle, totals, currency formatter and existing bill actions. The page imports two compiled React controls from `src/generated/fixed-spending.js`. The route loads them on demand. Layout and theme changes belong in `src/components/fixed-payments.css`.

A normal checkout only needs `npm ci`, `npm test` and `npm run build`. Cloudflare Pages uses this path. The compiled file contains the app controls and has no source map. Keep the licensed registry files and credentials out of Git.

## Changing the controls

1. Use an authenticated beUI Pro MCP connection to fetch the web versions of `segmented-meter` and `animated-dropdown` with `get_component`. Put the complete targets under `tools/fixed-ui/.beui/`, which Git ignores. Map `@components/` to `components/` and `@lib/` to `lib/` inside that directory.
2. Install `@beui/button-base`, `@beui/button-stateful`, `@beui/digit-swap` and their dependencies in the same directory. The public registry serves each item at `https://beui.dev/r/<slug>.json`. Preserve the folder structure. The build resolves `@/` within this directory so shared helpers stay separate from the app.
3. Edit `controls.jsx` and update `src/generated/fixed-spending.d.ts` if the app props change. Run `npm run build:fixed-ui` and include the generated JS with the wrapper changes. The tests check that the wrapper digest is current.
4. Run `npm test`, `npm run lint` and `npm run build`. Check the All, Paid and Due filters, keyboard menu, removal confirmation, narrow layouts, both themes and reduced motion with sample bills.
