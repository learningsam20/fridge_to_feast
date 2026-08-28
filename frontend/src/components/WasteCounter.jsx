import { DollarSign, Sparkles, UtensilsCrossed } from "lucide-react";

export const WasteCounter = ({ items }) => {
  const savedCount = items.length;
  const dollars = items.reduce((sum, i) => sum + (Number(i.recipe?.dollars_saved) || 0), 0);
  const dollarsLabel = Number.isInteger(dollars) ? `$${dollars}` : `$${dollars.toFixed(1)}`;
  const daysPlanned = items.reduce(
    (sum, i) => sum + (i.recipe?.days?.length ? i.recipe.days.length : 1),
    0
  );

  return (
    <div
      data-testid="waste-counter"
      className="rounded-2xl border border-white/10 bg-[#14141A] p-4"
    >
      <div className="flex items-center gap-1.5 mb-3">
        <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
        <p className="text-[10px] uppercase tracking-[0.2em] text-zinc-500 font-semibold">
          Your waste log
        </p>
      </div>
      <div className="grid grid-cols-3 gap-2">
        <Stat
          icon={DollarSign}
          label="Saved"
          value={dollarsLabel}
          accent="#10B981"
          testid="stat-saved"
        />
        <Stat
          icon={UtensilsCrossed}
          label="Meals"
          value={daysPlanned}
          accent="#F59E0B"
          testid="stat-meals"
        />
        <Stat
          icon={Sparkles}
          label="Cookbook"
          value={savedCount}
          accent="#F43F5E"
          testid="stat-cookbook"
        />
      </div>
    </div>
  );
};

const Stat = ({ icon: Icon, label, value, accent, testid }) => (
  <div className="rounded-xl bg-[#0A0A0A] border border-white/10 p-3">
    <Icon className="w-3.5 h-3.5 mb-1.5" style={{ color: accent }} />
    <div className="text-[10px] uppercase tracking-[0.15em] text-zinc-500 font-medium">
      {label}
    </div>
    <div
      data-testid={testid}
      className="font-[Outfit] font-bold text-white text-lg leading-tight mt-0.5"
    >
      {value}
    </div>
  </div>
);
