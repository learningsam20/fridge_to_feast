import { motion } from "framer-motion";
import {
  DollarSign, Flame, Clock, Bookmark,
  UtensilsCrossed, HeartPulse, CheckCircle2, Share2,
  Square, Smartphone,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "./ui/dropdown-menu";

const Metric = ({ icon: Icon, label, value, accent }) => (
  <div className="rounded-xl bg-[#0A0A0A] border border-white/10 p-3">
    <Icon className="w-3.5 h-3.5 mb-1.5" style={{ color: accent }} />
    <div className="text-[10px] uppercase tracking-[0.15em] text-zinc-500 font-medium">
      {label}
    </div>
    <div className="font-[Outfit] font-bold text-white text-lg leading-tight mt-0.5">
      {value}
    </div>
  </div>
);

export const RecipeCard = ({ result, persona, onSave, onReview, onShare, saved, hasReview }) => {
  const r = result.recipe || {};
  return (
    <motion.div
      data-testid="recipe-card"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="relative rounded-3xl border border-emerald-500/40 bg-[#14141A] p-6 space-y-5"
      style={{ boxShadow: "0 0 32px -12px rgba(16,185,129,0.55)" }}
    >
      {result.roast && (
        <div className="border-l-2 border-emerald-500/50 pl-3">
          <p className="text-[10px] uppercase tracking-[0.22em] text-emerald-400 font-semibold mb-1">
            {persona} says
          </p>
          <p data-testid="recipe-roast" className="text-zinc-300 text-sm italic leading-snug">
            “{result.roast}”
          </p>
        </div>
      )}

      <div>
        <div className="flex items-center gap-2 mb-1">
          <UtensilsCrossed className="w-4 h-4 text-emerald-400" />
          <p className="text-[10px] uppercase tracking-[0.22em] text-emerald-400 font-semibold">
            Recipe
          </p>
        </div>
        <h2
          data-testid="recipe-title"
          className="font-[Outfit] font-bold text-white text-2xl leading-tight tracking-tight"
        >
          {r.title}
        </h2>
        {r.explainability && (
          <p className="text-zinc-400 text-sm mt-2 leading-relaxed">
            {r.explainability}
          </p>
        )}
      </div>

      <div data-testid="metrics-grid" className="grid grid-cols-3 gap-2">
        <Metric icon={DollarSign} label="Saved" value={`$${r.dollars_saved ?? 0}`} accent="#10B981" />
        <Metric icon={Flame} label="Calories" value={r.calories ?? "—"} accent="#F59E0B" />
        <Metric icon={Clock} label="Prep" value={r.prep_time || "—"} accent="#F43F5E" />
      </div>

      {r.health_tip && (
        <div className="flex items-start gap-2 rounded-xl bg-emerald-500/5 border border-emerald-500/20 p-3">
          <HeartPulse className="w-4 h-4 text-emerald-400 mt-0.5 flex-shrink-0" />
          <p className="text-[13px] text-emerald-100 leading-snug">{r.health_tip}</p>
        </div>
      )}

      {Array.isArray(r.steps) && r.steps.length > 0 && (
        <div>
          <p className="text-[10px] uppercase tracking-[0.22em] text-zinc-500 font-semibold mb-3">
            Steps
          </p>
          <ol data-testid="recipe-steps" className="space-y-2.5">
            {r.steps.map((step, i) => (
              <motion.li
                key={i}
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.06 * i }}
                className="flex gap-3 items-start"
              >
                <span className="w-6 h-6 rounded-full bg-emerald-500/10 border border-emerald-500/40 text-emerald-400 text-xs font-bold grid place-items-center flex-shrink-0 mt-0.5">
                  {i + 1}
                </span>
                <span className="text-sm text-zinc-200 leading-relaxed">{step}</span>
              </motion.li>
            ))}
          </ol>
        </div>
      )}

      <div className="grid grid-cols-3 gap-2 pt-2">
        <button
          data-testid="save-recipe-btn"
          onClick={onSave}
          disabled={saved}
          className={`rounded-xl border font-semibold text-xs py-3 flex items-center justify-center gap-1.5 transition-colors ${
            saved
              ? "bg-emerald-500/10 border-emerald-500/40 text-emerald-300 cursor-default"
              : "bg-white/5 border-white/15 text-white hover:bg-white/10"
          }`}
        >
          {saved ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Bookmark className="w-3.5 h-3.5" />}
          {saved ? "Saved" : "Save"}
        </button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              data-testid="share-card-btn"
              className="rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 text-white text-xs font-semibold py-3 flex items-center justify-center gap-1.5 transition-colors"
            >
              <Share2 className="w-3.5 h-3.5" />
              Share
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="center"
            className="bg-[#14141A] border-white/10 text-white min-w-[180px]"
          >
            <DropdownMenuItem
              data-testid="share-square-btn"
              onClick={() => onShare("square")}
              className="cursor-pointer focus:bg-white/10 focus:text-white"
            >
              <Square className="w-4 h-4 mr-2 text-emerald-400" />
              <div className="flex flex-col">
                <span className="text-sm">Square post</span>
                <span className="text-[10px] text-zinc-500">1080 × 1080</span>
              </div>
            </DropdownMenuItem>
            <DropdownMenuItem
              data-testid="share-story-btn"
              onClick={() => onShare("story")}
              className="cursor-pointer focus:bg-white/10 focus:text-white"
            >
              <Smartphone className="w-4 h-4 mr-2 text-rose-400" />
              <div className="flex flex-col">
                <span className="text-sm">Story</span>
                <span className="text-[10px] text-zinc-500">1080 × 1920</span>
              </div>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <button
          data-testid="review-dish-btn"
          onClick={onReview}
          className="rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-semibold py-3 flex items-center justify-center transition-colors"
        >
          {hasReview ? "Re-judge" : "I cooked this"}
        </button>
      </div>
    </motion.div>
  );
};
