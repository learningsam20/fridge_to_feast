import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "./ui/sheet";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "./ui/tabs";
import { Trash2, BookOpen, Star, Calendar } from "lucide-react";
import { RatingsWall } from "./RatingsWall";

const formatDate = (iso) => {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  const now = new Date();
  const diffMs = now - d;
  const diffH = Math.floor(diffMs / (1000 * 60 * 60));
  if (diffH < 1) {
    const m = Math.max(1, Math.floor(diffMs / (1000 * 60)));
    return `${m}m ago`;
  }
  if (diffH < 24) return `${diffH}h ago`;
  const diffD = Math.floor(diffH / 24);
  if (diffD < 7) return `${diffD}d ago`;
  return d.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: d.getFullYear() === now.getFullYear() ? undefined : "numeric",
  });
};

export const CookbookDrawer = ({ open, onOpenChange, items, onDelete, onSelect }) => {
  const reviewedCount = items.filter((i) => i.review && typeof i.review.score === "number").length;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        data-testid="cookbook-drawer"
        className="bg-[#0A0A0A] border-l border-white/10 text-white w-full sm:max-w-md p-0 flex flex-col"
      >
        <SheetHeader className="px-5 py-4 border-b border-white/10">
          <SheetTitle className="text-white font-[Outfit] flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-emerald-400" />
            My Cookbook
            <span className="ml-auto text-xs font-mono text-zinc-500">
              {items.length} saved
            </span>
          </SheetTitle>
          <SheetDescription className="sr-only">
            Your saved recipes and reviewed dishes.
          </SheetDescription>
        </SheetHeader>

        <Tabs defaultValue="all" className="flex-1 flex flex-col min-h-0">
          <div className="px-5 pt-3">
            <TabsList
              data-testid="cookbook-tabs"
              className="grid grid-cols-2 w-full bg-[#14141A] border border-white/10"
            >
              <TabsTrigger
                value="all"
                data-testid="tab-all"
                className="data-[state=active]:bg-white/10 data-[state=active]:text-white text-zinc-400"
              >
                Recipes ({items.length})
              </TabsTrigger>
              <TabsTrigger
                value="ratings"
                data-testid="tab-ratings"
                className="data-[state=active]:bg-white/10 data-[state=active]:text-white text-zinc-400"
              >
                Ratings ({reviewedCount})
              </TabsTrigger>
            </TabsList>
          </div>

          <TabsContent
            value="all"
            className="flex-1 overflow-y-auto px-5 pt-4 pb-6 space-y-3 mt-0"
          >
            {items.length === 0 ? (
              <div className="text-center py-16 text-zinc-500">
                <BookOpen className="w-8 h-8 mx-auto mb-3 opacity-40" />
                <p className="text-sm">No recipes saved yet.</p>
                <p className="text-xs mt-1 text-zinc-600">
                  Cook something worth remembering.
                </p>
              </div>
            ) : (
              items.map((item) => (
                <div
                  key={item.id}
                  data-testid={`cookbook-item-${item.id}`}
                  className="rounded-2xl border border-white/10 bg-[#14141A] p-4 hover:border-white/20 transition-colors"
                >
                  <div className="flex items-start justify-between gap-2">
                    <button
                      onClick={() => onSelect(item)}
                      className="text-left flex-1 min-w-0"
                    >
                      <p className="text-[10px] uppercase tracking-[0.18em] text-emerald-400 font-semibold mb-1">
                        {item.persona}
                      </p>
                      <h3 className="font-[Outfit] font-semibold text-white text-base leading-tight truncate">
                        {item.recipe?.title || "Untitled"}
                      </h3>
                      <div className="flex items-center gap-3 mt-2 text-[11px] text-zinc-500">
                        <span>${item.recipe?.dollars_saved ?? 0} saved</span>
                        <span>•</span>
                        <span>{item.recipe?.prep_time || "—"}</span>
                        {item.review && (
                          <>
                            <span>•</span>
                            <span className="flex items-center gap-0.5 text-amber-400">
                              <Star className="w-3 h-3 fill-amber-400" />
                              {item.review.score}/10
                            </span>
                          </>
                        )}
                      </div>
                      {item.savedAt && (
                        <div
                          data-testid={`cookbook-date-${item.id}`}
                          className="flex items-center gap-1 mt-1.5 text-[10px] text-zinc-600"
                          title={new Date(item.savedAt).toLocaleString()}
                        >
                          <Calendar className="w-3 h-3" />
                          <span>Saved {formatDate(item.savedAt)}</span>
                        </div>
                      )}
                    </button>
                    <button
                      data-testid={`cookbook-delete-${item.id}`}
                      onClick={() => onDelete(item.id)}
                      className="p-1.5 rounded-lg text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                      aria-label="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </TabsContent>

          <TabsContent
            value="ratings"
            className="flex-1 overflow-y-auto px-5 pt-4 pb-6 mt-0"
          >
            <RatingsWall items={items} onSelect={onSelect} onDelete={onDelete} />
          </TabsContent>
        </Tabs>
      </SheetContent>
    </Sheet>
  );
};
