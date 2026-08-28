import { forwardRef } from "react";

/**
 * Fixed-size share card for html-to-image export.
 * variant='square' → 1080x1080 (Instagram post)
 * variant='story'  → 1080x1920 (Instagram/TikTok Story)
 */
export const ShareableCard = forwardRef(({ entry, variant = "square" }, ref) => {
  if (!entry) return null;
  const r = entry.recipe || {};
  const isStory = variant === "story";
  const width = isStory ? 1080 : 1080;
  const height = isStory ? 1920 : 1080;

  // Show more steps on Story (more vertical room)
  const steps = Array.isArray(r.steps)
    ? r.steps.slice(0, isStory ? 6 : 5)
    : [];

  const titleSize = isStory ? 84 : 68;
  const roastSize = isStory ? 30 : 22;
  const stepSize = isStory ? 26 : 20;
  const stepGap = isStory ? 16 : 10;
  const metricValue = isStory ? 54 : 40;
  const stepBadge = isStory ? 40 : 32;

  return (
    <div
      ref={ref}
      style={{
        width,
        height,
        backgroundColor: "#0A0A0A",
        color: "#F5F7FA",
        fontFamily:
          "'Outfit', 'DM Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif",
        padding: isStory ? "96px 88px" : 72,
        display: "flex",
        flexDirection: "column",
        boxSizing: "border-box",
      }}
    >
      {/* Brand row */}
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <div
          style={{
            width: isStory ? 56 : 48,
            height: isStory ? 56 : 48,
            borderRadius: 16,
            border: "1px solid rgba(16,185,129,0.5)",
            backgroundColor: "rgba(16,185,129,0.08)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <svg
            width={isStory ? 30 : 26}
            height={isStory ? 30 : 26}
            viewBox="0 0 24 24"
            fill="none"
            stroke="#10B981"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M6 13.87A4 4 0 0 1 7.41 6a5.11 5.11 0 0 1 1.05-1.54 5 5 0 0 1 7.08 0A5.11 5.11 0 0 1 16.59 6 4 4 0 0 1 18 13.87V21H6Z" />
            <line x1="6" y1="17" x2="18" y2="17" />
          </svg>
        </div>
        <div>
          <div
            style={{
              fontSize: isStory ? 26 : 22,
              fontWeight: 700,
              letterSpacing: -0.5,
              color: "#F5F7FA",
            }}
          >
            Fridge to Feast
          </div>
          <div
            style={{
              fontSize: isStory ? 14 : 12,
              letterSpacing: 4,
              color: "#71717a",
              textTransform: "uppercase",
            }}
          >
            Zero-waste AI chef
          </div>
        </div>
      </div>

      {/* Title + roast */}
      <div style={{ marginTop: isStory ? 80 : 48 }}>
        <div
          style={{
            display: "inline-block",
            fontSize: isStory ? 18 : 14,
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
            fontSize: titleSize,
            fontWeight: 800,
            lineHeight: 1.02,
            letterSpacing: -2,
            color: "#F5F7FA",
            maxWidth: isStory ? 900 : 940,
          }}
        >
          {r.title}
        </div>
        {entry.roast && (
          <div
            style={{
              marginTop: 28,
              fontSize: roastSize,
              lineHeight: 1.4,
              color: "#d4d4d8",
              fontStyle: "italic",
              maxWidth: isStory ? 900 : 900,
              borderLeft: "3px solid rgba(16,185,129,0.6)",
              paddingLeft: 20,
            }}
          >
            &ldquo;{entry.roast}&rdquo;
          </div>
        )}
      </div>

      {/* Metrics */}
      <div
        style={{
          display: "flex",
          gap: isStory ? 24 : 20,
          marginTop: isStory ? 56 : 32,
        }}
      >
        <Metric
          label="Saved"
          value={`$${r.dollars_saved ?? 0}`}
          color="#10B981"
          size={metricValue}
          isStory={isStory}
        />
        <Metric
          label="Calories"
          value={String(r.calories ?? "-")}
          color="#F59E0B"
          size={metricValue}
          isStory={isStory}
        />
        <Metric
          label="Prep"
          value={r.prep_time || "-"}
          color="#F43F5E"
          size={metricValue}
          isStory={isStory}
        />
      </div>

      {/* Steps preview */}
      {steps.length > 0 && (
        <div style={{ marginTop: isStory ? 56 : 28, flex: "1 1 auto" }}>
          <div
            style={{
              fontSize: isStory ? 16 : 12,
              letterSpacing: 3,
              textTransform: "uppercase",
              color: "#71717a",
              fontWeight: 600,
              marginBottom: isStory ? 20 : 14,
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
                  gap: isStory ? 18 : 14,
                  alignItems: "flex-start",
                  marginBottom: stepGap,
                  color: "#e4e4e7",
                  fontSize: stepSize,
                  lineHeight: 1.35,
                }}
              >
                <span
                  style={{
                    minWidth: stepBadge,
                    height: stepBadge,
                    borderRadius: 999,
                    backgroundColor: "rgba(16,185,129,0.1)",
                    border: "1px solid rgba(16,185,129,0.5)",
                    color: "#10B981",
                    fontSize: isStory ? 18 : 15,
                    fontWeight: 700,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    marginTop: 2,
                  }}
                >
                  {i + 1}
                </span>
                <span style={{ maxWidth: isStory ? 860 : 880 }}>{s}</span>
              </li>
            ))}
          </ol>
        </div>
      )}

      {/* Footer */}
      <div
        style={{
          marginTop: "auto",
          fontSize: isStory ? 18 : 14,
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

const Metric = ({ label, value, color, size, isStory }) => (
  <div
    style={{
      flex: 1,
      borderRadius: 20,
      border: `1px solid ${color}55`,
      backgroundColor: "#111114",
      padding: isStory ? 30 : 22,
    }}
  >
    <div
      style={{
        fontSize: isStory ? 15 : 12,
        letterSpacing: 3,
        textTransform: "uppercase",
        color: "#71717a",
        fontWeight: 600,
        marginBottom: 6,
      }}
    >
      {label}
    </div>
    <div
      style={{
        fontSize: size,
        fontWeight: 800,
        color,
        letterSpacing: -1,
        lineHeight: 1,
      }}
    >
      {value}
    </div>
  </div>
);
