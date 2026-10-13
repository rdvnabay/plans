# Shared UI

`shared/ui` contains visual primitives used across feature modules. Keep these components presentational: API calls, validation rules, and module-specific decisions stay in the owning feature.

## Conventions

- Use `Field`, `Input`, `Select`, `TextArea`, `DateInput`, `TimeInput`, and `RangeInput` for standard form controls.
- Use `CalendarNavigation` and `CalendarGrid` for shared calendar navigation and weekday/cell layout.
- Prefer semantic props (`accent`, `controlSize`, `disabled`, `aria-*`) over repeated Tailwind strings.
- Keep feature-specific layout and content in the feature; add a shared primitive only when behavior or visual treatment is genuinely reused.
- Component files use PascalCase; utility files use camelCase. Export shared public APIs from `index.ts`.
- Extend primitives with explicit variants rather than one-off global CSS selectors.

## Global design settings

- `AppearanceProvider` is the single source of truth for theme, font family, and font scale. It writes `data-theme`, `--font-family`, and `--font-scale` to the document root.
- Tailwind's `zinc-*` palette is mapped to the CSS variables in `index.css`; use these theme-aware tokens for app surfaces, borders, and text instead of literal gray hex values.
- Dark/light chart colors live in the same root token set (`--chart-*`). Chart layout and dataset colors can remain feature-owned, but chart axes, legend, and tooltip typography follow the global font settings.
- Prefer Tailwind's standard `text-*` scale. Existing 8–11px utility sizes are also scaled globally for compact data views.
