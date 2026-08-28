import { forwardRef } from "react";

/**
 * Fixed-size 1080x1080 square card used purely for html-to-image export.
 * Rendered off-screen. Do NOT rely on this for on-screen presentation.
 */
export const ShareableCard = forwardRef(({ entry }, ref) => {
  if (!entry) return null;
  const r = entry.recipe || {};
  return (
    <div
      ref={ref}
      style={{
        width: 1080,
        height: 1080,
        background: "linear-gradient(160deg, #0A0A0A 0%, #14141A 60%, #0A0A0A 100%)",
        color: "#F5F7FA",
        fontFamily: "'Outfit', system-ui, sans-serif",
        padding: 72,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        boxSizing: "border-box",
      }}
    >
      <div>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{
            width: 40, height: 40, borderRadius: 14,
            border: "1px solid rgba(16,185,129,0.5)",
            background: "rgba(16,185,129,0.08)",
            display: "grid", placeItems: "center",
            fontSize: 22,
          }}>🍳</div>
          <div>
            <div style={{ fontSize: 20, fontWeight: 700, letterSpacing: -0.5 }}>Fridge to Feast</div>
            <div style={{ fontSize: 12, letterSpacing: 4, color: "#71717a", textTransform: "uppercase" }}>
              Zero-waste AI chef
            </div>
          </div>
        </div>

        <div style={{ marginTop: 56 }}>
          <div style={{
            display: "inline-block",
            fontSize: 14, letterSpacing: 4, textTransform: "uppercase",
            color: "#10B981", fontWeight: 600, marginBottom: 20,
          }}>
            {entry.persona} approved
          </div>
          <div style={{ fontSize: 88, fontWeight: 800, lineHeight: 1.0, letterSpacing: -2, maxWidth: 900 }}>
            {r.title}
          </div>
          {entry.roast && (
            <div style={{
              marginTop: 32, fontSize: 26, lineHeight: 1.35, color: "#d4d4d8",
              fontStyle: "italic", maxWidth: 880,
              borderLeft: "3px solid rgba(16,185,129,0.6)", paddingLeft: 20,
            }}>
              “{entry.roast}”
            </div>
          )}
        </div>
      </div>

      <div style={{ display: "flex", gap: 20 }}>
        <Metric label="Saved" value={`$${r.dollars_saved ?? 0}`} color="#10B981" />
        <Metric label="Calories" value={r.calories ?? "—"} color="#F59E0B" />
        <Metric label="Prep" value={r.prep_time || "—"} color="#F43F5E" />
      </div>

      <div style={{
        fontSize: 14, color: "#71717a",
        display: "flex", justifyContent: "space-between",
        borderTop: "1px solid rgba(255,255,255,0.08)", paddingTop: 20,
      }}>
        <span>fridge-to-feast.app</span>
        <span>#zerowaste #cooking</span>
      </div>
    </div>
  );
});

const Metric = ({ label, value, color }) => (
  <div style={{
    flex: 1,
    borderRadius: 20,
    border: `1px solid ${color}55`,
    background: "#0A0A0A",
    padding: 24,
  }}>
    <div style={{
      fontSize: 12, letterSpacing: 3, textTransform: "uppercase",
      color: "#71717a", fontWeight: 600, marginBottom: 8,
    }}>
      {label}
    </div>
    <div style={{ fontSize: 44, fontWeight: 800, color, letterSpacing: -1 }}>
      {value}
    </div>
  </div>
);
