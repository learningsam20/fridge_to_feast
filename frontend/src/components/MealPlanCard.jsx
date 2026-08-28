import { motion } from "framer-motion";
import { Clock, Flame, DollarSign, Bookmark, CheckCircle2 } from "lucide-react";

export const MealPlanCard = ({ result, persona, onSaveDay, savedTitles = [] }) => {
  const days = Array.isArray(result?.days) ? result.days.slice(0, 3) : [];

  return (
    <motion.div
      data-testid="mealplan-card"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4"
    >
      <div className="rounded-3xl border border-amber-500/40 bg-[#14141A] p-5 space-y-2"
        style={{ boxShadow: "0 0 32px -14px rgba(245,158,11,0.55)" }}>
        <p className="text-[10px] uppercase tracking-[0.22em] text-amber-400 font-semibold">
          {persona}'s 3-day plan
        </p>
        {result?.intro && (
          <p className="text-white font-[Outfit] text-xl leading-snug tracking-tight">
            {result.intro}
          </p>
        )}
      </div>

      {days.map((d, idx) => {
        const saved = savedTitles.includes(d.title);
        return (
          <motion.div
            key={idx}
            data-testid={`mealplan-day-${idx + 1}`}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.07 * idx }}
            className="rounded-2xl border border-white/10 bg-[#14141A] p-5 space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[10px] uppercase tracking-[0.22em] text-emerald-400 font-semibold">
                  Day {d.day || idx + 1}
                </p>
                <h3 className="font-[Outfit] font-bold text-white text-xl leading-tight tracking-tight mt-0.5">
                  {d.title}
                </h3>
              </div>
              <div className="text-right text-[11px] text-zinc-500 flex flex-col gap-0.5">
                <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{d.prep_time || "—"}</span>
                <span className="flex items-center gap-1"><Flame className="w-3 h-3 text-amber-400" />{d.calories ?? "—"} cal</span>
                <span className="flex items-center gap-1"><DollarSign className="w-3 h-3 text-emerald-400" />${d.dollars_saved ?? 0}</span>
              </div>
            </div>

            {Array.isArray(d.uses) && d.uses.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {d.uses.map((u, i) => (
                  <span key={i} className="text-[11px] rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-zinc-300">
                    {u}
                  </span>
                ))}
              </div>
            )}

            {Array.isArray(d.steps) && (
              <ol className="space-y-2">
                {d.steps.map((s, i) => (
                  <li key={i} className="flex gap-2.5 items-start text-sm text-zinc-200">
                    <span className="w-5 h-5 rounded-full bg-emerald-500/10 border border-emerald-500/40 text-emerald-400 text-[10px] font-bold grid place-items-center flex-shrink-0 mt-0.5">
                      {i + 1}
                    </span>
                    <span className="leading-relaxed">{s}</span>
                  </li>
                ))}
              </ol>
            )}

            <button
              data-testid={`mealplan-save-${idx + 1}`}
              onClick={() => onSaveDay(d)}
              disabled={saved}
              className={`w-full rounded-xl border text-sm font-semibold py-2.5 flex items-center justify-center gap-2 transition-colors ${
                saved
                  ? "bg-emerald-500/10 border-emerald-500/40 text-emerald-300 cursor-default"
                  : "bg-white/5 border-white/15 text-white hover:bg-white/10"
              }`}
            >
              {saved ? <CheckCircle2 className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
              {saved ? "Saved" : "Save this day"}
            </button>
          </motion.div>
        );
      })}
    </motion.div>
  );
};
