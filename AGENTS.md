# Architecture rules

- Keep authentication behavior separate from authentication page presentation so visual changes cannot alter access rules.
- Keep global navigation routes and role visibility centralized in the existing shell components to avoid inconsistent menus.
- Keep AppShell viewport-bound with one shared header-height variable and an independently scrolling main area; sidebar width remains managed by SidebarProvider so scrolling and collapse cannot move the navigation chrome.
- Keep shared control geometry and semantic theme values in the global design system; page refinements reuse those primitives so light/dark modes stay consistent.

- Load requisition collections through the shared paginated reader for operational and dashboard indicators; fail incomplete reads rather than silently publishing a capped total, while leaving RLS authoritative.

- Lazy-load heavy internal pages with their loading boundary inside AppShell so page downloads do not replace the fixed navigation chrome.
