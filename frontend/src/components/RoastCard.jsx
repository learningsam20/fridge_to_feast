import { motion } from "framer-motion";
import { Flame, RefreshCw } from "lucide-react";

export const RoastCard = ({ roast, persona, onRetry }) => (
  <motion.div
    data-testid="roast-card"
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.35 }}
    className="relative rounded-3xl border border-rose-500/40 bg-gradient-to-b from-rose-500/10 to-transparent p-6"
    style={{ boxShadow: "0 0 32px -12px rgba(244,63,94,0.55)" }}
  >
    <div className="flex items-center gap-2 mb-4">
      <div className="w-9 h-9 rounded-xl bg-rose-500/15 border border-rose-500/40 grid place-items-center">
        <Flame className="w-4 h-4 text-rose-400" />
      </div>
      <div>
        <p className="text-[10px] uppercase tracking-[0.22em] text-rose-400 font-semibold">
          Roasted by {persona}
        </p>
        <p className="text-[11px] text-zinc-500">Not enough to cook with</p>
      </div>
    </div>

    <p
      data-testid="roast-text"
      className="font-[Outfit] text-white text-xl leading-snug tracking-tight"
    >
      “{roast}”
    </p>

    <button
      data-testid="roast-retry"
      onClick={onRetry}
      className="mt-6 w-full rounded-xl bg-rose-500 hover:bg-rose-400 text-black font-semibold py-3 flex items-center justify-center gap-2 transition-colors"
    >
      <RefreshCw className="w-4 h-4" />
      Try again with a better photo
    </button>
  </motion.div>
);
