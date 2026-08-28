import { PERSONAS } from "../lib/personas";
import { Flame, Heart, Zap } from "lucide-react";

const ICONS = {
  "Gordon Ramsay": Flame,
  "Supportive Grandma": Heart,
  "Tech Bro Nutritionist": Zap,
};

export const PersonaSelector = ({ value, onChange }) => {
  return (
    <div data-testid="persona-selector" className="space-y-2">
      <label className="text-[10px] uppercase tracking-[0.2em] text-zinc-500 font-semibold">
        Choose your chef
      </label>
      <div className="grid grid-cols-3 gap-2">
        {PERSONAS.map((p) => {
          const Icon = ICONS[p.id] || Flame;
          const active = value === p.id;
          return (
            <button
              key={p.id}
              data-testid={`persona-${p.id.replace(/\s+/g, "-").toLowerCase()}`}
              onClick={() => onChange(p.id)}
              className={`group relative rounded-2xl border p-3 text-left transition-colors ${
                active
                  ? "bg-white/5 border-white/20"
                  : "bg-[#14141A] border-white/10 hover:border-white/20"
              }`}
              style={
                active
                  ? { boxShadow: `0 0 0 1px ${p.accent}80, 0 0 24px -8px ${p.accent}` }
                  : undefined
              }
            >
              <Icon
                className="w-4 h-4 mb-2"
                style={{ color: active ? p.accent : "#71717a" }}
              />
              <div
                className="font-[Outfit] font-semibold text-[13px] leading-tight"
                style={{ color: active ? "#fff" : "#e4e4e7" }}
              >
                {p.label}
              </div>
              <div className="text-[10px] text-zinc-500 mt-1 leading-snug line-clamp-2">
                {p.description}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
