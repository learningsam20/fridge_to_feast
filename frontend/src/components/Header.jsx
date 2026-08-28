import { useState } from "react";
import { KeyRound, BookOpen, ChefHat, Check } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { toast } from "sonner";

export const Header = ({ apiKey, onApiKeyChange, savedCount, onOpenCookbook }) => {
  const [draft, setDraft] = useState(apiKey);
  const [open, setOpen] = useState(false);

  const handleSave = () => {
    onApiKeyChange(draft.trim());
    setOpen(false);
    toast.success("API key saved locally");
  };

  const masked = apiKey ? `••••${apiKey.slice(-4)}` : "Default";

  return (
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

        <div className="flex items-center gap-1.5">
          <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
              <button
                data-testid="api-key-trigger"
                className="h-9 px-2.5 rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 text-zinc-300 hover:text-white flex items-center gap-1.5 text-xs transition-colors"
              >
                <KeyRound className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{masked}</span>
                {apiKey && <Check className="w-3 h-3 text-emerald-400 sm:hidden" />}
              </button>
            </PopoverTrigger>
            <PopoverContent
              align="end"
              className="w-72 bg-[#14141A] border-white/10 text-white"
            >
              <div className="space-y-3">
                <div>
                  <p className="text-xs font-semibold text-white">OpenRouter API Key (optional)</p>
                  <p className="text-[11px] text-zinc-400 mt-0.5">
                    Optional. Uses the app's default key if empty. Get your own at openrouter.ai.
                  </p>
                </div>
                <Input
                  data-testid="api-key-input"
                  type="password"
                  placeholder="sk-or-v1-..."
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  className="bg-[#0A0A0A] border-white/10 text-white placeholder:text-zinc-600"
                />
                <Button
                  data-testid="api-key-save"
                  onClick={handleSave}
                  className="w-full bg-emerald-500 hover:bg-emerald-400 text-black font-semibold"
                >
                  Save key
                </Button>
              </div>
            </PopoverContent>
          </Popover>

          <button
            data-testid="cookbook-trigger"
            onClick={onOpenCookbook}
            className="relative h-9 px-2.5 rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 text-zinc-300 hover:text-white flex items-center gap-1.5 text-xs transition-colors"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span data-testid="cookbook-count" className="font-mono">
              {savedCount}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
};
