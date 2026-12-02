# Architecture rules

- Keep authentication behavior separate from authentication page presentation so visual changes cannot alter access rules.
- Keep global navigation routes and role visibility centralized in the existing shell components to avoid inconsistent menus.
- Keep AppShell viewport-bound with one shared header-height variable and an independently scrolling main area; sidebar width remains managed by SidebarProvider so scrolling and collapse cannot move the navigation chrome.
- Keep shared control geometry and semantic theme values in the global design system; page refinements reuse those primitives so light/dark modes stay consistent.
