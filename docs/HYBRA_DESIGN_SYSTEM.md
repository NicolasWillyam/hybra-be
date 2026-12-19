# HYBRA Frontend Design System

**Updated:** 2026-12-19  
**Scope:** Current frontend foundations and component usage guidance. This records inspected conventions and the Phase 3 token changes; it does not claim a full component-library migration.

## Visual foundation

The app uses Geist through `next/font`, Tailwind CSS 4, semantic CSS variables in `src/app/globals.css`, and the Base UI components under `src/components/ui/`.

| Token | Value / intent | Tailwind utility |
|---|---|---|
| `--hybra-blue` | `#0052CC`, primary action and selected navigation | `bg-brand`, `text-brand`, `border-brand` |
| `--hybra-blue-hover` | `#0747A6`, hover for primary action | `bg-brand-hover` |
| `--hybra-blue-subtle` | `#E9F2FF`, selected/quiet brand surface | `bg-brand-subtle` |
| `--hybra-ink` | `#172B4D`, primary text | `text-ink` or semantic `text-foreground` |
| `--hybra-text-muted` | `#626F86`, secondary text | `text-text-muted` or semantic `text-muted-foreground` |
| `--hybra-canvas-subtle` | `#FAFBFC`, shell/sidebar canvas | `bg-canvas-subtle` |
| `--hybra-border` | `#DFE1E6`, control and layout borders | `border-border` |

Shadcn semantic tokens (`primary`, `secondary`, `muted`, `accent`, `border`, `input`, `ring`, and sidebar tokens) map to this palette. Components should consume semantic tokens rather than hardcoding brand hex values. Global radius is `0.625rem`; controls may use smaller local radii where the existing compact workspace shell calls for them.

## Layout and interaction conventions

- Authenticated routes render inside `src/app/(dashboard)/layout.tsx`: a 48px global header, workspace navigation, collapsible workspace sidebar, and a flexible content region.
- Use a clear page title and one primary action per page section. Keep dense project data in compact rows and cards; use the established slate/ink hierarchy and blue only for actions or selected state.
- Interactive controls need visible focus, hover, disabled, and loading states. Icon-only buttons require an accessible label. Errors and empty states should explain recovery or the missing capability.
- Reuse `src/components/ui/` primitives for new work. Existing screens also import `src/presentation/components/ui/`; these are legacy components with different props and styling APIs. Do not combine or remove them in a visual-token change. Migrate consumers explicitly before deleting duplicates.
- `src/components/ui/button.tsx` uses Base UI's `render` composition model. The legacy presentation Button uses Radix Slot and `asChild`; these props are not interchangeable. Do not copy one API into the other.

## Shared component inventory

The current shared primitives include Button, Badge, Input, Avatar, Dialog, Dropdown Menu, Popover, Scroll Area, Separator, Tabs, and Tooltip. Workspace navigation and switching are implemented as feature components. A complete shared error, loading, field, confirmation, or toast system has not been established; extend the existing primitives when a repeated product need appears rather than creating parallel primitive folders.

## Phase 3 changes

- Added HYBRA semantic brand, ink, muted text, subtle canvas, and border tokens to the global theme.
- Mapped Base UI semantic colors to the HYBRA palette, so primary buttons and focus rings use the product blue.
- Updated the authenticated shell's logo, active navigation, quick-create action, role badge, and sidebar to use shared tokens.
- Kept the two existing component APIs separate pending an explicit migration plan.

## Known follow-up

Several existing screens still use literal colors, Tailwind slate values, and the legacy presentation primitives. Replace these as screens are touched. A global codemod or simultaneous primitive migration would create a broad review surface and is not part of this Phase 3 slice.
