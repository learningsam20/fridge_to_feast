import { motion, AnimatePresence } from "framer-motion";
import { Trophy, Frown, BookOpen, Trash2, Star } from "lucide-react";

const FAME_MIN = 8;
const SHAME_MAX = 4;

export const RatingsWall = ({ items, onSelect, onDelete }) => {
  const reviewed = items.filter((i) => i.review && typeof i.review.score === "number");
  const fame = reviewed
    .filter((i) => i.review.score >= FAME_MIN)
    .sort((a, b) => b.review.score - a.review.score);
  const shame = reviewed
    .filter((i) => i.review.score <= SHAME_MAX)
    .sort((a, b) => a.review.score - b.review.score);

  if (reviewed.length === 0) {
    return (
      <div
        data-testid="ratings-empty"
        className="text-center py-16 text-zinc-500"
      >
        <Trophy className="w-8 h-8 mx-auto mb-3 opacity-40" />
        <p className="text-sm">No reviewed dishes yet.</p>
        <p className="text-xs mt-1 text-zinc-600">
          Cook a recipe and hit "I cooked this" to earn a score.
        </p>
      </div>
    );
  }

  return (
    <div data-testid="ratings-wall" className="space-y-6">
      <Section
        title="Hall of Fame"
        subtitle={`Score ≥ ${FAME_MIN}`}
        icon={Trophy}
        accent="#10B981"
        entries={fame}
        emptyText="No greats yet. Cook something legendary."
        onSelect={onSelect}
        onDelete={onDelete}
        testid="fame"
      />
      <Section
        title="Hall of Shame"
        subtitle={`Score ≤ ${SHAME_MAX}`}
        icon={Frown}
        accent="#F43F5E"
        entries={shame}
        emptyText="Nothing embarrassing here. Impressive."
        onSelect={onSelect}
        onDelete={onDelete}
        testid="shame"
      />
    </div>
  );
};

const Section = ({ title, subtitle, icon: Icon, accent, entries, emptyText, onSelect, onDelete, testid }) => (
  <div>
    <div className="flex items-center gap-2 mb-2 px-1">
      <div
        className="w-6 h-6 rounded-md grid place-items-center border"
        style={{ borderColor: `${accent}66`, background: `${accent}15` }}
      >
        <Icon className="w-3.5 h-3.5" style={{ color: accent }} />
      </div>
      <p
        className="text-[10px] uppercase tracking-[0.22em] font-semibold"
        style={{ color: accent }}
      >
        {title}
      </p>
      <span className="text-[10px] text-zinc-500 font-mono">{subtitle}</span>
      <span
        data-testid={`${testid}-count`}
        className="ml-auto text-[10px] text-zinc-500 font-mono"
      >
        {entries.length}
      </span>
    </div>
    {entries.length === 0 ? (
      <p className="text-[12px] text-zinc-600 italic px-1">{emptyText}</p>
    ) : (
      <div className="space-y-2">
        <AnimatePresence initial={false}>
          {entries.map((item, i) => (
            <motion.div
              key={item.id}
              data-testid={`${testid}-item-${item.id}`}
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 6 }}
              transition={{ delay: 0.03 * i }}
              className="flex items-stretch gap-2 rounded-2xl border border-white/10 bg-[#14141A] p-3 hover:border-white/20 transition-colors"
              style={{ boxShadow: `0 0 24px -20px ${accent}` }}
            >
              <button
                onClick={() => onSelect(item)}
                className="flex-1 min-w-0 flex items-center gap-3 text-left"
              >
                <div
                  className="w-14 h-14 rounded-2xl grid place-items-center border flex-shrink-0"
                  style={{ borderColor: `${accent}80`, background: `${accent}12` }}
                >
                  <div className="flex items-baseline gap-0.5">
                    <span
                      className="font-[Outfit] font-extrabold text-[22px] leading-none"
                      style={{ color: accent }}
                    >
                      {item.review.score}
                    </span>
                    <span className="text-[9px] text-zinc-500">/10</span>
                  </div>
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] uppercase tracking-[0.18em] font-semibold" style={{ color: accent }}>
                    {item.persona}
                  </p>
                  <h4 className="font-[Outfit] font-semibold text-white text-[15px] leading-tight truncate">
                    {item.recipe?.title || "Untitled"}
                  </h4>
                  {item.review.verdict && (
                    <p className="text-[11px] text-zinc-400 italic leading-snug line-clamp-2 mt-0.5">
                      &ldquo;{item.review.verdict}&rdquo;
                    </p>
                  )}
                </div>
              </button>
              <button
                data-testid={`${testid}-delete-${item.id}`}
                onClick={() => onDelete(item.id)}
                className="p-1.5 rounded-lg text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors self-start"
                aria-label="Delete"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    )}
  </div>
);
