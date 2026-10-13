# Shared UI

`shared/ui` contains visual primitives used across feature modules. Keep these components presentational: API calls, validation rules, and module-specific decisions stay in the owning feature.

## Conventions

- Use `Field`, `Input`, `Select`, `TextArea`, `DateInput`, and `TimeInput` for standard form controls.
- Use `CalendarNavigation` and `CalendarGrid` for shared calendar navigation and weekday/cell layout.
- Prefer semantic props (`accent`, `controlSize`, `disabled`, `aria-*`) over repeated Tailwind strings.
- Keep feature-specific layout and content in the feature; add a shared primitive only when behavior or visual treatment is genuinely reused.
- Component files use PascalCase; utility files use camelCase. Export shared public APIs from `index.ts`.
- Extend primitives with explicit variants rather than one-off global CSS selectors.
