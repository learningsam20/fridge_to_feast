import { BookOpen, ChefHat } from "lucide-react";

export const Header = ({ savedCount, onOpenCookbook }) => (
  <header
    data-testid="app-header"
    className="sticky top-0 z-50 bg-black/70 backdrop-blur-xl border-b border-white/10"
  >
    <div className="max-w-lg mx-auto flex items-center justify-between px-4 py-3">
      <div className="flex items-center gap-2 min-w-0">
        <div className="w-9 h-9 rounded-xl border border-emerald-500/40 bg-emerald-500/5 grid place-items-center shadow-[0_0_16px_rgba(16,185,129,0.25)]">
          <ChefHat className="w-5 h-5 text-emerald-400" />
        </div>
        <div className="min-w-0">
          <h1
            data-testid="app-title"
            className="font-[Outfit] font-bold text-[15px] leading-tight text-white tracking-tight truncate"
          >
            Fridge to Feast
          </h1>
          <p className="text-[10px] uppercase tracking-[0.18em] text-zinc-500">
            Zero-waste AI chef
          </p>
        </div>
      </div>

      <button
        data-testid="cookbook-trigger"
        onClick={onOpenCookbook}
        className="relative h-9 px-3 rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 text-zinc-300 hover:text-white flex items-center gap-1.5 text-xs transition-colors"
      >
        <BookOpen className="w-3.5 h-3.5" />
        <span>Cookbook</span>
        <span
          data-testid="cookbook-count"
          className="ml-1 font-mono text-emerald-400"
        >
          {savedCount}
        </span>
      </button>
    </div>
  </header>
);
