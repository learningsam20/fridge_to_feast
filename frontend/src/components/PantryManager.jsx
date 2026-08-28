import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Plus, ChevronDown, Package, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { PANTRY_PRESETS } from "../lib/pantryPresets";

export const PantryManager = ({ pantry, onChange }) => {
  const [expanded, setExpanded] = useState(false);
  const [draft, setDraft] = useState("");

  const add = () => {
    const v = draft.trim().toLowerCase();
    if (!v) return;
    if (pantry.some((p) => p.toLowerCase() === v)) {
      setDraft("");
      return;
    }
    onChange([...pantry, v]);
    setDraft("");
  };

  const remove = (idx) => onChange(pantry.filter((_, i) => i !== idx));

  const applyPreset = (preset) => {
    const existing = new Set(pantry.map((p) => p.toLowerCase()));
    const additions = preset.items.filter((i) => !existing.has(i.toLowerCase()));
    if (additions.length === 0) {
      toast.info(`Already have every ${preset.label} staple`);
      return;
    }
    onChange([...pantry, ...additions]);
    toast.success(`Added ${additions.length} ${preset.label} staple${additions.length > 1 ? "s" : ""}`);
  };

  return (
    <div
      data-testid="pantry-manager"
      className="rounded-2xl border border-white/10 bg-[#14141A] overflow-hidden"
    >
      <button
        data-testid="pantry-toggle"
        onClick={() => setExpanded((e) => !e)}
        className="w-full flex items-center justify-between px-4 py-3 text-left hover:bg-white/5 transition-colors"
      >
        <div className="flex items-center gap-2">
          <Package className="w-4 h-4 text-amber-400" />
          <span className="font-[Outfit] font-semibold text-white text-sm">
            My Pantry
          </span>
          <span
            data-testid="pantry-count"
            className="text-[11px] text-zinc-500 font-mono"
          >
            {pantry.length}
          </span>
        </div>
        <ChevronDown
          className={`w-4 h-4 text-zinc-500 transition-transform ${
            expanded ? "rotate-180" : ""
          }`}
        />
      </button>

      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="border-t border-white/10"
          >
            <div className="p-4 space-y-3">
              <p className="text-[11px] text-zinc-500 leading-snug">
                Staples we'll always include. Kept locally, edit anytime.
              </p>

              <div>
                <div className="flex items-center gap-1.5 mb-2">
                  <Sparkles className="w-3 h-3 text-emerald-400" />
                  <p className="text-[10px] uppercase tracking-[0.2em] text-zinc-500 font-semibold">
                    Quick presets
                  </p>
                </div>
                <div data-testid="pantry-presets" className="flex flex-wrap gap-1.5">
                  {PANTRY_PRESETS.map((p) => (
                    <button
                      key={p.id}
                      data-testid={`pantry-preset-${p.id}`}
                      onClick={() => applyPreset(p)}
                      className="rounded-full border px-2.5 py-1 text-[12px] font-medium transition-colors flex items-center gap-1"
                      style={{
                        color: p.accent,
                        borderColor: `${p.accent}55`,
                        background: `${p.accent}10`,
                      }}
                    >
                      <Plus className="w-3 h-3" />
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              <div data-testid="pantry-chips" className="flex flex-wrap gap-1.5 min-h-[28px]">
                {pantry.map((item, i) => (
                  <button
                    key={`${item}-${i}`}
                    data-testid={`pantry-chip-${i}`}
                    onClick={() => remove(i)}
                    className="group flex items-center gap-1 rounded-full border border-amber-500/30 bg-amber-500/10 hover:bg-rose-500/20 hover:border-rose-500/50 px-2.5 py-1 text-[12px] text-amber-200 hover:text-rose-200 transition-colors"
                  >
                    <span>{item}</span>
                    <X className="w-3 h-3 opacity-60 group-hover:opacity-100" />
                  </button>
                ))}
                {pantry.length === 0 && (
                  <p className="text-zinc-500 text-xs italic">
                    Empty. Add anything you always have.
                  </p>
                )}
              </div>
              <div className="flex gap-2">
                <input
                  data-testid="pantry-input"
                  type="text"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && add()}
                  placeholder="e.g. cumin, soy sauce, rice"
                  className="flex-1 rounded-lg bg-[#0A0A0A] border border-white/10 focus:border-amber-500/60 outline-none px-3 py-2 text-sm text-white placeholder:text-zinc-600"
                />
                <button
                  data-testid="pantry-add"
                  onClick={add}
                  className="rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 px-3 text-white transition-colors"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
