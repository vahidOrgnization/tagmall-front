# Tagmall Frontend (`tagmall-front`) — Mandatory Engineering Rules

These rules are unconditional for every edit, refactor, and feature in this repository. If a request conflicts with any mandatory architecture, security, or design-system rule below, **stop immediately and explain the conflict** before writing code.

---

## 1. Tech Stack & Conventions

- **Framework:** Next.js App Router (`next` 16.x, React 19, JavaScript only — no TypeScript). Path alias `@/*` maps to `./src/*` (`jsconfig.json`).
- **Styling:** Tailwind CSS v4 via CSS-first `@theme` / `@utility` (`src/app/globals.css`, `src/app/theme-new.css`). No `tailwind.config.js`.
- **State:** Zustand (`src/app/store/publicStore.js`) with fine-grained selectors to avoid unnecessary re-renders.
- **UI & Media:** Shadcn / Radix UI primitives in `src/components/ui/`, `next/image`, `next/link`, `react-hot-toast`.
- **Domain Libraries:** `@neshan-maps-platform/leaflet` (map), `react-multi-date-picker` (themed), `keen-slider` (themed), custom project icons in `src/icons/`.
- **Formatting & Linting:** ESLint (`npm run lint`) and Prettier (`.prettierrc.json`: semicolons, double quotes, trailing commas, `printWidth: 100`).

### Naming & Extensions

| Entity | Rule | Extension | Example |
|---|---|---|---|
| Component / Module view | `PascalCase` | `.jsx` | `StatsCard.jsx`, `UserCard.jsx` |
| Module barrel | `index.jsx` | `.jsx` | `src/components/modules/seller-panel/index.jsx` |
| Hook | `camelCase`, `use` prefix | `.js` | `useSellerProfileSection.js` |
| Context | `PascalCase` | `.jsx` | `SellerNavigationContext.jsx` |
| Actions, cookies, utils, store, middleware | `camelCase` | `.js` | `seller-auth.js`, `utils.js` |

- Never use `.js` for React components; reserve `.js` for hooks, server actions, stores, utilities, constants, and middleware.
- Use 2 blank lines between major sections and 1 blank line between functions. Write concise **English** comments only for non-obvious logic.

---

## 2. Canonical Directory Structure (Zero Module Duplication)

Every file belongs in its canonical root folder under `src/`. **Never** create local `hooks/`, `data/`, `context/`, `utils/`, or `actions/` subdirectories inside `src/components/modules/<feature>/`.

```text
src/
├─ app/                       # App Router pages (SSR composition only), layouts, globals.css, theme-new.css
│  ├─ api/axiosInstance.js    # Shared Axios instance (http)
│  └─ store/publicStore.js    # Zustand stores
├─ components/
│  ├─ layout/                 # Global shells (header, footer, main-layout)
│  ├─ ui/                     # Shared reusable UI primitives & patterns (Shadcn/Radix, inputs, StatsCard, modals)
│  └─ modules/<feature>/      # Feature modules: index.jsx + components/ (+ components/desktop/ when split)
├─ context/                   # ALL React Context providers (e.g., SellerNavigationContext.jsx)
├─ hooks/                     # ALL custom React hooks across the app
├─ icons/                     # Project custom SVG/React icons (index.jsx)
├─ lib/
│  ├─ client/                 # Client helpers (utils.js, validations.js) & client static data/constants
│  ├─ constants/              # Shared static constants
│  └─ server/
│     ├─ actions/             # ALL "use server" API modules (auth.js, profile.js, seller-auth.js, etc.)
│     └─ cookies.js           # Buyer server-side cookie helpers
└─ middleware.js              # Route protection & x-pathname header injection
public/                       # Static assets (assets/img/, assets/fonts/) and ALL PWA files (manifest.json, sw.js, offline.html)
```

### Mandatory Pre-Creation Lookup

Before creating any component, hook, helper, icon, or server action, inspect the canonical locations (`src/components/ui/`, `src/hooks/`, `src/lib/client/utils.js`, `src/icons/`, `src/lib/server/actions/`):
- Reuse or extend existing primitives instead of duplicating them.
- Extract a UI component into `src/components/ui/` **only** for genuinely repeated structures (e.g., `StatsCard` accepting `label`, `value`, `icon`, `percent`). Leave one-off/unique section layouts local rather than over-engineering artificial variants.
- Every module under `src/components/modules/<feature>/` must export through `index.jsx` and follow Single Responsibility.
- `page.jsx` files must stay thin SSR composition shells; move state, handlers, and data logic to `src/hooks/` and `src/components/modules/`.

---

## 3. Styling, Theme & Design System Rules

- **Tailwind CSS v4 Only:** Use Tailwind utility classes and theme tokens exclusively.
- **No CSS Modules:** `.module.css` files are forbidden. Convert any remaining `.module.css` styles to Tailwind utility classes using theme tokens without altering visual output.
- **No Inline Styles or Hardcoded Values:** Never use `style={{...}}`, raw hex colors, or arbitrary pixel values when design tokens exist. Missing design tokens or missing Figma screens (such as seller `#sessions`, `#wallet`, `#financial`, `#settings`, or input error specs) must be **reported to the user** rather than invented.
- **Icons & Media:** Use `<Image>` from `next/image` (never `<img>`), `<Link>` from `next/link` for internal navigation (never `<a>`), and project icons from `src/icons/`.

### Dual-Theme Isolation (`globals.css` vs `theme-new.css`)

**Before touching any desktop view of existing pages or any Seller Panel UI, read `.cursor/docs/THEME-NEW-GUIDE.md` in full. Before any desktop redesign of existing pages, also read `.cursor/docs/DESKTOP-REDESIGN-GUIDE.md` in full (and check `FIGMA-COMPONENTS.md` when working with Figma-mapped components).**

- `src/app/globals.css` holds the legacy/mobile theme. **Never** modify its `:root` or `@theme` values, and keep its import order (`tailwindcss`, `../../public/assets/fonts/style.css`, `./theme-new.css`).
- Define new design-system values exclusively in `src/app/theme-new.css`:
  - Overrides of existing `globals.css` tokens go inside `@utility theme-new` (always keep `--theme-new: 1;`).
  - Brand-new semantic tokens go inside `@theme` in `theme-new.css` (never duplicate existing/Tailwind-default names like `gray-50`, never add `--spacing-*` or Tailwind-scale `--container-*`, and never use versioned/section names like `primary-v2` or `seller-primary`).
  - Never put selectors on `:root`, `html`, `body`, or `*` inside `theme-new.css`, and never apply `theme-new` to `html` or `body`.
- **Scoping:**
  - Seller Panel applies `theme-new` on its root layout wrapper (`src/app/(seller)/seller/layout.jsx`) across all viewports.
  - Existing site pages preserve `< 1024px` (mobile and tablet) untouched and apply `lg:theme-new` only after desktop redesign is complete.
  - Portals (`DialogContent`, `DrawerContent`, `PopoverContent`, `DropdownMenuContent`, `ContextMenuContent`) must receive `theme-new` or `lg:theme-new` via `className` (and `overlayClassName`).
  - In shared mobile/desktop files, add new theme classes only with the `lg:` prefix; never alter unprefixed mobile classes.
- **Desktop Redesign Workflow:** Split logic into `src/hooks/`, freeze mobile JSX verbatim into `XMobile.jsx`, and build the desktop view in `components/desktop/XDesktop.jsx`. Keep the structural refactor and the new desktop UI in separate commits, and verify `git diff` at completion.

---

## 4. Client Utilities & Formatting (`src/lib/client/utils.js`)

- Centralize all digit conversion, formatting, and class helpers in `src/lib/client/utils.js` (e.g., `cn`, `toEnglishNumber`, `formatPrice`, `formatTime`, `formatPhoneNumber`, `formatSheba`, `formatPersianDate`).
- **Never** define local `PERSIAN_DIGITS` maps or duplicate price/phone/Sheba/date/time formatters inside components or modules.
- Manage date and number formatting consistently with the active locale (`fa-IR` / `en-US`).

---

## 5. API Layer, Server Actions, Auth & Security

### Strict Server-Action Boundary

- Client and module components must **never** call backend endpoints directly (`axios`, `fetch`, or `http`). All backend requests go exclusively through `"use server"` modules in `src/lib/server/actions/` using `http` (`@/app/api/axiosInstance`).
- Reference implementations: `src/lib/server/actions/auth.js` and `src/lib/server/actions/profile.js`. Follow this canonical structure:

```js
"use server";

import http from "@/app/api/axiosInstance";

export async function exampleAction(token, bodyData) {
  try {
    const response = await http({
      url: "/endpoint",
      method: "POST",
      data: bodyData,
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return { exampleActionRes: response.data };
  } catch (err) {
    if (process.env.NODE_ENV === "development") {
      console.error("Error in exampleAction:", err);
    }
    return { exampleActionErr: serializeError(err) };
  }
}
```

- Always wrap requests in `try/catch`, manage loading state in the client caller/hook (never inside server actions), and return plain JSON-serializable error objects (never raw Axios error instances or request headers).
- Share reusable server actions (such as OTP send/verify) across flows rather than duplicating endpoint calls.
- Never log OTPs, tokens, mobile numbers, or `Authorization` headers; emit technical logs only when `process.env.NODE_ENV === "development"`.

### Authentication, Cookies & Middleware

- **Buyer Auth:** OTP-based auth via `src/lib/server/actions/auth.js`; cookies (`accessToken`, `user`) managed in `src/lib/server/cookies.js`. Strip any `otp` fields from returned payloads (`auth.js`). Never use or add temporary/insecure test token generators (e.g., `GenerateTempToken`).
- **Seller Auth:** Session cookies (`tagmall_seller_access`, `tagmall_seller_refresh`, `tagmall_seller_registration`) managed in `src/lib/server/actions/seller-auth.js` with `httpOnly: true`, `sameSite: "lax"`, `path: "/"`, and `secure: process.env.NODE_ENV === "production"`. Keep the seller `otp/test-code` testing flow isolated strictly to seller auth.
- **Client Storage:** Never store auth tokens or sensitive user data in `localStorage` or `sessionStorage`.
- **Middleware (`src/middleware.js`):** Protect both buyer private routes (`/profile`, `/cart`) and all seller panel routes (`/seller` and its subroutes, excluding `/seller/login`) by validating their respective session cookies at middleware level in addition to layout/server session checks (`hasSellerSession`, `SellerSessionGate`).

---

## 6. Performance, UX & PWA

- **SSR-First:** Keep routes SSR by default; use `"use client"` only on interactive subtrees.
- **Performance:** Apply `React.memo`, `useMemo`, and `useCallback` where measurement or prop stability warrants it.
- **Error & Form UX:** Surface user-facing errors via `react-hot-toast` and inline field errors; all buttons and forms must provide clear interactive feedback and keyboard/ARIA accessibility.
- **PWA (`public/` only):** Keep `manifest.json`, `sw.js`, and `offline.html` strictly inside `public/`. Register the service worker client-side (e.g., via `next/script` in `src/app/layout.jsx`) without affecting SSR. Use `stale-while-revalidate` for static assets, `network-first` for API calls, `/offline` fallback, and never cache auth, cart, or sensitive dynamic responses.

---

## 7. Scope & Workspace Hygiene

- **Surgical Scope:** Change only files and sections required by the active task. Never overwrite or revert manual user edits.
- **MANDATORY — Seller Panel Scope:** Never modify files outside the Seller feature during Seller Panel tasks. Buyer features, shared components, shared utilities, and shared configuration are out of scope. If a fix appears to require a change to any such file, stop before editing it, explain the required change, and obtain explicit user authorization. This rule applies even to small fixes, refactors, and formatting changes.
- **QA Directories:** Do **not** delete `.perfection/`, `.playwright-cli/`, or `.venv-perfection/` until QA verification is complete and removal is explicitly approved.
