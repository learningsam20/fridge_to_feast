import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Plus, Sparkles, CalendarDays } from "lucide-react";

export const IngredientEditor = ({
  ingredients,
  onChange,
  persona,
  roast,
  onGenerateRecipe,
  onGenerateMealPlan,
  onReset,
}) => {
  const [draft, setDraft] = useState("");

  const add = () => {
    const v = draft.trim().toLowerCase();
    if (!v) return;
    if (ingredients.some((i) => i.toLowerCase() === v)) {
      setDraft("");
      return;
    }
    onChange([...ingredients, v]);
    setDraft("");
  };

  const remove = (idx) => onChange(ingredients.filter((_, i) => i !== idx));

  return (
    <motion.div
      data-testid="ingredient-editor"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-3xl border border-white/10 bg-[#14141A] p-5 space-y-4"
    >
      {roast && (
        <div className="border-l-2 border-emerald-500/50 pl-3">
          <p className="text-[10px] uppercase tracking-[0.22em] text-emerald-400 font-semibold mb-1">
            {persona} spotted
          </p>
          <p className="text-zinc-300 text-sm italic leading-snug">“{roast}”</p>
        </div>
      )}

      <div>
        <p className="text-[10px] uppercase tracking-[0.22em] text-zinc-500 font-semibold mb-2">
          Ingredients ({ingredients.length})
        </p>
        <div data-testid="chip-list" className="flex flex-wrap gap-2 min-h-[36px]">
          <AnimatePresence initial={false}>
            {ingredients.map((ing, i) => (
              <motion.button
                key={`${ing}-${i}`}
                data-testid={`chip-${i}`}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                onClick={() => remove(i)}
                className="group flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 hover:bg-rose-500/20 hover:border-rose-500/50 px-3 py-1.5 text-[13px] text-emerald-200 hover:text-rose-200 transition-colors"
              >
                <span>{ing}</span>
                <X className="w-3 h-3 opacity-60 group-hover:opacity-100" />
              </motion.button>
            ))}
          </AnimatePresence>
          {ingredients.length === 0 && (
            <p className="text-zinc-500 text-sm italic">Add something to cook with…</p>
          )}
        </div>
      </div>

      <div className="flex gap-2">
        <input
          data-testid="chip-input"
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && add()}
          placeholder="Add an ingredient…"
          className="flex-1 rounded-lg bg-[#0A0A0A] border border-white/10 focus:border-emerald-500/60 outline-none px-3 py-2 text-sm text-white placeholder:text-zinc-600"
        />
        <button
          data-testid="chip-add"
          onClick={add}
          className="rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 px-3 text-white transition-colors"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-2 gap-2 pt-1">
        <button
          data-testid="generate-recipe-btn"
          onClick={onGenerateRecipe}
          disabled={ingredients.length === 0}
          className="rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 disabled:cursor-not-allowed text-black font-semibold text-sm py-3 flex items-center justify-center gap-2 transition-colors"
        >
          <Sparkles className="w-4 h-4" />
          One recipe
        </button>
        <button
          data-testid="generate-mealplan-btn"
          onClick={onGenerateMealPlan}
          disabled={ingredients.length === 0}
          className="rounded-xl border border-amber-500/60 text-amber-300 hover:bg-amber-500/10 disabled:opacity-40 disabled:cursor-not-allowed font-semibold text-sm py-3 flex items-center justify-center gap-2 transition-colors"
        >
          <CalendarDays className="w-4 h-4" />
          3-day plan
        </button>
      </div>

      <button
        data-testid="editor-reset"
        onClick={onReset}
        className="w-full text-[11px] text-zinc-500 hover:text-zinc-300 transition-colors"
      >
        Start over with a new photo
      </button>
    </motion.div>
  );
};
