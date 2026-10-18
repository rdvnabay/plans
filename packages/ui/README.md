# @personalhub/ui

`@personalhub/ui` contains presentational React primitives used by the web app. Components stay independent from API, router, and feature rules.

## Conventions

- Use `Field`, `Input`, `Select`, `TextArea`, `DateInput`, `TimeInput`, and `RangeInput` for standard form controls.
- Use `CalendarNavigation` and `CalendarGrid` for shared calendar navigation and weekday/cell layout.
- Prefer semantic props (`accent`, `controlSize`, `disabled`, `aria-*`) over repeated Tailwind strings.
- Keep feature-specific layout and content in the feature; add a shared primitive only when behavior or visual treatment is genuinely reused.
- Component exports use PascalCase; file names use kebab-case. The package root `index.ts` is the public API.
- Extend primitives with explicit variants rather than one-off global CSS selectors.

## Global design settings

- `AppearanceProvider` is the single source of truth for theme, font family, and font scale. It writes `data-theme`, `--font-family`, and `--font-scale` to the document root.
- Tailwind's `zinc-*` palette is mapped to the CSS variables in `index.css`; use these theme-aware tokens for app surfaces, borders, and text instead of literal gray hex values.
- Dark/light chart colors live in the same root token set (`--chart-*`). Chart layout and dataset colors can remain feature-owned, but chart axes, legend, and tooltip typography follow the global font settings.
- Prefer Tailwind's standard `text-*` scale. Existing 8–11px utility sizes are also scaled globally for compact data views.
