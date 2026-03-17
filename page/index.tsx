import React from "react";

/**
 * PageProps — provided automatically by the Rev-Ops platform.
 *
 * - user:    Current user info (userId, email, role, permissions)
 * - api:     Authenticated fetch helper — cookies are included automatically
 * - objects: All active objects in the system with their field definitions
 * - params:  URL query parameters (e.g. ?tab=overview → { tab: "overview" })
 */
interface PageProps {
  user: {
    userId: string;
    email: string;
    role: string;
    permissions: Record<string, unknown>;
  };
  api: {
    fetch: (path: string, options?: RequestInit) => Promise<Response>;
  };
  objects: Array<{
    api_name: string;
    name: string;
    fields: Array<{
      api_name: string;
      name: string;
      field_type: string;
      required?: boolean;
      options?: Record<string, unknown>;
    }>;
  }>;
  params: Record<string, string>;
}

// ─── Sample Dashboard Page ───────────────────────────────────────────────────
// This template shows how to use the PageProps to build a dashboard.
// Replace this with your own page content!

export default function MyPage({ user, api, objects, params }: PageProps) {
  const [records, setRecords] = React.useState<Record<string, unknown>[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [selectedObject, setSelectedObject] = React.useState<string>("");

  // Pick which object to display — from URL param or first available
  const activeObjectName = params.object || selectedObject || objects[0]?.api_name || "";
  const activeObject = objects.find((o) => o.api_name === activeObjectName);

  React.useEffect(() => {
    if (!activeObjectName) {
      setLoading(false);
      return;
    }

    setLoading(true);
    api
      .fetch(`/api/entities/${activeObjectName}`)
      .then((res) => res.json())
      .then((data) => setRecords(data.records ?? []))
      .catch(() => setRecords([]))
      .finally(() => setLoading(false));
  }, [api, activeObjectName]);

  return (
    <div style={{ padding: "24px", fontFamily: "system-ui, sans-serif" }}>
      {/* Header */}
      <div style={{ marginBottom: "24px" }}>
        <h1 style={{ fontSize: "24px", fontWeight: "bold", margin: "0 0 4px 0" }}>
          Dashboard
        </h1>
        <p style={{ color: "#6b7280", margin: 0, fontSize: "14px" }}>
          Welcome, {user.email} — Role: {user.role}
        </p>
      </div>

      {/* Object Cards */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))",
          gap: "12px",
          marginBottom: "32px",
        }}
      >
        {objects.map((obj) => (
          <button
            key={obj.api_name}
            onClick={() => setSelectedObject(obj.api_name)}
            style={{
              padding: "16px",
              border: activeObjectName === obj.api_name ? "2px solid #7c3aed" : "1px solid #e5e7eb",
              borderRadius: "8px",
              background: activeObjectName === obj.api_name ? "#f5f3ff" : "white",
              cursor: "pointer",
              textAlign: "left",
            }}
          >
            <div style={{ fontWeight: "600", fontSize: "14px" }}>{obj.name}</div>
            <div style={{ fontSize: "12px", color: "#9ca3af", marginTop: "4px" }}>
              {obj.fields.length} fields
            </div>
          </button>
        ))}
      </div>

      {/* Records Table */}
      {activeObject && (
        <>
          <h2 style={{ fontSize: "18px", fontWeight: "600", marginBottom: "12px" }}>
            {activeObject.name} Records
          </h2>

          {loading ? (
            <p style={{ color: "#9ca3af" }}>Loading...</p>
          ) : records.length === 0 ? (
            <p style={{ color: "#9ca3af" }}>No records found.</p>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "14px" }}>
                <thead>
                  <tr>
                    {activeObject.fields.slice(0, 5).map((f) => (
                      <th
                        key={f.api_name}
                        style={{
                          textAlign: "left",
                          padding: "8px 12px",
                          borderBottom: "2px solid #e5e7eb",
                          fontWeight: "600",
                          color: "#374151",
                        }}
                      >
                        {f.name}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {records.slice(0, 20).map((rec, i) => (
                    <tr key={i} style={{ borderBottom: "1px solid #f3f4f6" }}>
                      {activeObject.fields.slice(0, 5).map((f) => (
                        <td
                          key={f.api_name}
                          style={{ padding: "8px 12px", color: "#4b5563" }}
                        >
                          {String(rec[f.api_name] ?? "")}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
              {records.length > 20 && (
                <p style={{ color: "#9ca3af", fontSize: "12px", marginTop: "8px" }}>
                  Showing 20 of {records.length} records
                </p>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
