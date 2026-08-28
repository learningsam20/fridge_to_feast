import { forwardRef } from "react";

/**
 * Fixed-size 1080x1080 square card used purely for html-to-image export.
 * Rendered off-screen. Avoid any characters (emoji, non-fallback glyphs)
 * that html-to-image / dom-to-image can't inline reliably.
 */
export const ShareableCard = forwardRef(({ entry }, ref) => {
  if (!entry) return null;
  const r = entry.recipe || {};
  const steps = Array.isArray(r.steps) ? r.steps.slice(0, 5) : [];
  return (
    <div
      ref={ref}
      style={{
        width: 1080,
        height: 1080,
        backgroundColor: "#0A0A0A",
        color: "#F5F7FA",
        fontFamily:
          "'Outfit', 'DM Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif",
        padding: 72,
        display: "flex",
        flexDirection: "column",
        boxSizing: "border-box",
      }}
    >
      {/* Brand row */}
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <div
          style={{
            width: 48,
            height: 48,
            borderRadius: 14,
            border: "1px solid rgba(16,185,129,0.5)",
            backgroundColor: "rgba(16,185,129,0.08)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#10B981" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M6 13.87A4 4 0 0 1 7.41 6a5.11 5.11 0 0 1 1.05-1.54 5 5 0 0 1 7.08 0A5.11 5.11 0 0 1 16.59 6 4 4 0 0 1 18 13.87V21H6Z" />
            <line x1="6" y1="17" x2="18" y2="17" />
          </svg>
        </div>
        <div>
          <div style={{ fontSize: 22, fontWeight: 700, letterSpacing: -0.5, color: "#F5F7FA" }}>
            Fridge to Feast
          </div>
          <div style={{ fontSize: 12, letterSpacing: 4, color: "#71717a", textTransform: "uppercase" }}>
            Zero-waste AI chef
          </div>
        </div>
      </div>

      {/* Title + roast */}
      <div style={{ marginTop: 48, flex: "0 0 auto" }}>
        <div
          style={{
            display: "inline-block",
            fontSize: 14,
            letterSpacing: 4,
            textTransform: "uppercase",
            color: "#10B981",
            fontWeight: 600,
            marginBottom: 18,
          }}
        >
          {entry.persona} approved
        </div>
        <div
          style={{
            fontSize: 68,
            fontWeight: 800,
            lineHeight: 1.02,
            letterSpacing: -2,
            color: "#F5F7FA",
            maxWidth: 940,
          }}
        >
          {r.title}
        </div>
        {entry.roast && (
          <div
            style={{
              marginTop: 24,
              fontSize: 22,
              lineHeight: 1.4,
              color: "#d4d4d8",
              fontStyle: "italic",
              maxWidth: 900,
              borderLeft: "3px solid rgba(16,185,129,0.6)",
              paddingLeft: 20,
            }}
          >
            &ldquo;{entry.roast}&rdquo;
          </div>
        )}
      </div>

      {/* Metrics */}
      <div style={{ display: "flex", gap: 20, marginTop: 32 }}>
        <Metric label="Saved" value={`$${r.dollars_saved ?? 0}`} color="#10B981" />
        <Metric label="Calories" value={String(r.calories ?? "-")} color="#F59E0B" />
        <Metric label="Prep" value={r.prep_time || "-"} color="#F43F5E" />
      </div>

      {/* Steps preview */}
      {steps.length > 0 && (
        <div style={{ marginTop: 28, flex: "1 1 auto" }}>
          <div
            style={{
              fontSize: 12,
              letterSpacing: 3,
              textTransform: "uppercase",
              color: "#71717a",
              fontWeight: 600,
              marginBottom: 14,
            }}
          >
            How to cook it
          </div>
          <ol style={{ margin: 0, padding: 0, listStyle: "none" }}>
            {steps.map((s, i) => (
              <li
                key={i}
                style={{
                  display: "flex",
                  gap: 14,
                  alignItems: "flex-start",
                  marginBottom: 10,
                  color: "#e4e4e7",
                  fontSize: 20,
                  lineHeight: 1.35,
                }}
              >
                <span
                  style={{
                    minWidth: 32,
                    height: 32,
                    borderRadius: 999,
                    backgroundColor: "rgba(16,185,129,0.1)",
                    border: "1px solid rgba(16,185,129,0.5)",
                    color: "#10B981",
                    fontSize: 15,
                    fontWeight: 700,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    marginTop: 2,
                  }}
                >
                  {i + 1}
                </span>
                <span style={{ maxWidth: 880 }}>{s}</span>
              </li>
            ))}
          </ol>
        </div>
      )}

      {/* Footer */}
      <div
        style={{
          marginTop: "auto",
          fontSize: 14,
          color: "#71717a",
          display: "flex",
          justifyContent: "space-between",
          borderTop: "1px solid rgba(255,255,255,0.08)",
          paddingTop: 20,
        }}
      >
        <span>fridge-to-feast.app</span>
        <span>#zerowaste #cooking</span>
      </div>
    </div>
  );
});

const Metric = ({ label, value, color }) => (
  <div
    style={{
      flex: 1,
      borderRadius: 20,
      border: `1px solid ${color}55`,
      backgroundColor: "#111114",
      padding: 22,
    }}
  >
    <div
      style={{
        fontSize: 12,
        letterSpacing: 3,
        textTransform: "uppercase",
        color: "#71717a",
        fontWeight: 600,
        marginBottom: 6,
      }}
    >
      {label}
    </div>
    <div style={{ fontSize: 40, fontWeight: 800, color, letterSpacing: -1, lineHeight: 1 }}>
      {value}
    </div>
  </div>
);
