# Rev-Ops Page Development Rules

You are helping an admin build a **custom page** for the Rev-Ops platform. Pages are full-screen React components rendered inside the app's navigation shell.

## Project Structure

```
page/
  index.tsx   — Main page component (default export). Edit this file.
```

## Props Contract

The default export receives `PageProps`:

```typescript
interface PageProps {
  user: { userId: string; email: string; role: string; permissions: Record<string, unknown> };
  api: { fetch: (path: string, options?: RequestInit) => Promise<Response> };
  objects: Array<{ api_name: string; name: string; fields: Array<{ api_name: string; name: string; field_type: string; required?: boolean; options?: Record<string, unknown> }> }>;
  params: Record<string, string>;
}
```

- `user` — Current authenticated user info
- `api.fetch` — Authenticated fetch helper (cookies included automatically)
- `objects` — All active objects in the system with field metadata
- `params` — URL query parameters (e.g. `?tab=overview` → `{ tab: "overview" }`)

## Rules

1. **Default export only** — `export default function MyPage(props: PageProps)`
2. **Inline styles only** — No CSS imports, no Tailwind, no styled-components. Use `style={{ }}` on JSX elements.
3. **Only React is available** — `react`, `react-dom`, and `react/jsx-runtime` are externalized. No other npm packages.
4. **Use `api.fetch()` for data** — NOT `window.fetch`. The `api.fetch` helper includes auth cookies automatically.
5. **No router access** — Navigation is handled by the host app. Use `params` for state in URL.
6. **No Node.js APIs** — This runs in the browser.
7. **TypeScript** — Use proper types. Define `PageProps` interface in the same file.
8. **Handle loading and errors** — Show loading states while fetching, handle failures gracefully.

## API Patterns

```typescript
// List records from an object
const res = await api.fetch(`/api/entities/${objectApiName}`);
const data = await res.json();
// data.records is an array

// Create a record
await api.fetch(`/api/entities/${objectApiName}`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ field_name: "value" }),
});

// Update a record
await api.fetch(`/api/entities/${objectApiName}/${recordId}`, {
  method: "PUT",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ field_name: "new_value" }),
});

// Delete a record
await api.fetch(`/api/entities/${objectApiName}/${recordId}`, { method: "DELETE" });
```

## Using Objects Metadata

The `objects` array gives you access to all objects and their fields. Use it to build dynamic UIs:

```tsx
// Find an object by api_name
const obj = objects.find(o => o.api_name === "contacts");

// Get field info
const fields = obj?.fields ?? [];
const textFields = fields.filter(f => f.field_type === "text");
```

## Using URL Params

Pages receive URL query params. Use them for tab state, filters, etc:

```tsx
const activeTab = params.tab || "overview";
const filterId = params.id;
```

## Wizard Workflow

You are inside a **cloud IDE** that is part of a wizard for building pages. Here's how the overall flow works:

1. **Step 0 — Metadata**: Admin sets the page name, API name, and description
2. **Step 1 — Code Editor** (you are here): Admin writes the page code in this IDE
3. **Step 2 — Compile & Save**: The platform compiles the code with esbuild and saves it

### How to sync code back to the platform

After writing or editing code, the admin must **sync** it back to the Rev-Ops platform:

- **Option A — VS Code Extension**: Click the **"Sync Code"** button in the Rev-Ops sidebar panel (left side of the IDE). This is the recommended approach.
- **Option B — Terminal command**: Run `bash sync.sh` in the terminal. This reads the project files and sends them to the backend.

After syncing, the admin can:
- **Preview** the page (Preview tab in the wizard) to see it rendered with mock data
- **Proceed to Compile & Save** to finalize the page

### Important workflow notes

- Code changes are NOT automatically synced — the admin must explicitly sync
- The Preview tab compiles the code temporarily and renders it with mock props
- The final Compile & Save step creates the production bundle
- If the admin asks you to "sync" or "save", remind them to click Sync Code or run `bash sync.sh`
