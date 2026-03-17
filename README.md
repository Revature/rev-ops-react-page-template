# Rev-Ops Page Template

Template for creating custom pages in Rev-Ops. Pages are full-screen React components rendered inside the app's navigation shell.

## Getting Started

Edit `page/index.tsx` — your page must export a default function component.

## PageProps

Your page receives these props automatically:

| Prop | Type | Description |
|------|------|-------------|
| `user` | `{ userId, email, role, permissions }` | Current authenticated user |
| `api` | `{ fetch(path, options?) }` | Authenticated fetch helper — cookies included automatically |
| `objects` | `Array<{ api_name, name, fields[] }>` | All active objects with field metadata |
| `params` | `Record<string, string>` | URL query parameters |

## Examples

### Fetch records from an object

```tsx
const res = await api.fetch(`/api/entities/${objectApiName}`);
const data = await res.json();
// data.records is an array of records
```

### Create a record

```tsx
const res = await api.fetch(`/api/entities/${objectApiName}`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ field_name: "value" }),
});
```

### Use URL params

Link to your page with params: `/app/pages/my_page?tab=settings`

```tsx
const activeTab = params.tab || "overview";
```

## Syncing Code

Use the Rev-Ops VS Code extension to sync your code back to the platform:
1. Write your page in `page/index.tsx`
2. Click the "Sync Code" button in the VS Code extension
3. Return to the Rev-Ops admin to compile and save
