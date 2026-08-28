import { motion } from "framer-motion";
import { Star, ThumbsUp, ThumbsDown, RotateCcw } from "lucide-react";

const scoreAccent = (score) => {
  const s = Number(score) || 0;
  if (s >= 8) return { color: "#10B981", label: "Great job" };
  if (s >= 5) return { color: "#F59E0B", label: "Not bad" };
  return { color: "#F43F5E", label: "Ouch" };
};

export const ReviewSummary = ({ review, persona, onRejudge }) => {
  if (!review) return null;
  const { color, label } = scoreAccent(review.score);
  return (
    <motion.div
      data-testid="review-summary"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="rounded-3xl border bg-[#14141A] p-5 space-y-4"
      style={{
        borderColor: `${color}66`,
        boxShadow: `0 0 32px -14px ${color}80`,
      }}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div
            className="w-14 h-14 rounded-2xl grid place-items-center border"
            style={{
              borderColor: `${color}80`,
              background: `${color}12`,
            }}
          >
            <div className="flex items-baseline gap-0.5">
              <span
                data-testid="summary-score"
                className="font-[Outfit] font-extrabold text-[26px] leading-none"
                style={{ color }}
              >
                {review.score}
              </span>
              <span className="text-[10px] text-zinc-500">/10</span>
            </div>
          </div>
          <div>
            <p
              className="text-[10px] uppercase tracking-[0.22em] font-semibold"
              style={{ color }}
            >
              {label}
            </p>
            <p className="text-[12px] text-zinc-400">
              {persona} reviewed the plate
            </p>
          </div>
        </div>
        {onRejudge && (
          <button
            data-testid="rejudge-btn"
            onClick={onRejudge}
            className="rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 text-zinc-300 hover:text-white text-[11px] font-semibold px-2.5 py-2 flex items-center gap-1 transition-colors"
          >
            <RotateCcw className="w-3 h-3" />
            Re-judge
          </button>
        )}
      </div>

      {review.verdict && (
        <div className="rounded-xl bg-[#0A0A0A] border border-white/10 p-3">
          <div className="flex items-center gap-1 mb-1">
            <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
            <p className="text-[10px] uppercase tracking-[0.22em] text-amber-400 font-semibold">
              Verdict
            </p>
          </div>
          <p
            data-testid="summary-verdict"
            className="text-[13px] text-zinc-200 leading-relaxed"
          >
            {review.verdict}
          </p>
        </div>
      )}

      {Array.isArray(review.visual_feedback) && review.visual_feedback.length > 0 && (
        <ul data-testid="summary-feedback" className="space-y-2">
          {review.visual_feedback.map((fb, i) => (
            <li
              key={i}
              className="flex items-start gap-2 text-[13px] text-zinc-300 rounded-lg bg-[#0A0A0A] border border-white/10 px-3 py-2"
            >
              {i === 0 ? (
                <ThumbsUp className="w-3.5 h-3.5 text-emerald-400 mt-0.5 flex-shrink-0" />
              ) : (
                <ThumbsDown className="w-3.5 h-3.5 text-rose-400 mt-0.5 flex-shrink-0" />
              )}
              <span className="leading-snug">{fb}</span>
            </li>
          ))}
        </ul>
      )}
    </motion.div>
  );
};
