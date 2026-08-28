import { useEffect, useMemo, useState } from "react";
import { Toaster, toast } from "sonner";
import { Loader2 } from "lucide-react";
import { Header } from "./components/Header";
import { PersonaSelector } from "./components/PersonaSelector";
import { UploadDropzone } from "./components/UploadDropzone";
import { RoastCard } from "./components/RoastCard";
import { RecipeCard } from "./components/RecipeCard";
import { CookbookDrawer } from "./components/CookbookDrawer";
import { ReviewModal } from "./components/ReviewModal";
import { PERSONAS, buildRecipePrompt } from "./lib/personas";
import { toBase64, analyzeImage } from "./lib/api";
import { loadHistory, saveHistory, loadApiKey, saveApiKey } from "./lib/storage";
import "./App.css";

const LOADING_LINES = [
  "Chef is judging your life choices...",
  "Squinting at your sad tomato...",
  "Calculating how disappointed to be...",
  "Rummaging through your fridge shame...",
];

function App() {
  const [persona, setPersona] = useState(PERSONAS[0].id);
  const [history, setHistory] = useState(loadHistory);
  const [currentResult, setCurrentResult] = useState(null);
  const [isLoading, setLoading] = useState(false);
  const [isReviewModalOpen, setReviewModalOpen] = useState(false);
  const [reviewResult, setReviewResult] = useState(null);
  const [apiKey, setApiKey] = useState(loadApiKey);
  const [cookbookOpen, setCookbookOpen] = useState(false);
  const [loadingLine, setLoadingLine] = useState(LOADING_LINES[0]);
  const [savedCurrent, setSavedCurrent] = useState(false);

  useEffect(() => {
    if (!isLoading) return;
    const id = setInterval(() => {
      setLoadingLine(LOADING_LINES[Math.floor(Math.random() * LOADING_LINES.length)]);
    }, 1800);
    return () => clearInterval(id);
  }, [isLoading]);

  const handleApiKey = (k) => {
    setApiKey(k);
    saveApiKey(k);
  };

  const handleUpload = async (file) => {
    setLoading(true);
    setCurrentResult(null);
    setSavedCurrent(false);
    try {
      const b64 = await toBase64(file);
      const content = await analyzeImage({
        apiKey,
        systemPrompt: buildRecipePrompt(persona),
        imageBase64: b64,
      });
      setCurrentResult({ ...content, persona });
    } catch (e) {
      toast.error(e.message || "Something went wrong. Check your API key.");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = () => {
    if (!currentResult?.recipe) return;
    const entry = {
      id: `${Date.now()}`,
      persona: currentResult.persona,
      roast: currentResult.roast,
      recipe: currentResult.recipe,
      savedAt: new Date().toISOString(),
      review: reviewResult || null,
    };
    const next = [entry, ...history];
    setHistory(next);
    saveHistory(next);
    setSavedCurrent(true);
    toast.success("Saved to cookbook");
  };

  const handleDelete = (id) => {
    const next = history.filter((h) => h.id !== id);
    setHistory(next);
    saveHistory(next);
  };

  const handleSelectHistory = (item) => {
    setCurrentResult({ success: true, persona: item.persona, roast: item.roast, recipe: item.recipe });
    setReviewResult(item.review || null);
    setSavedCurrent(true);
    setCookbookOpen(false);
  };

  const handleRetry = () => {
    setCurrentResult(null);
    setReviewResult(null);
    setSavedCurrent(false);
  };

  const handleReviewed = (r) => {
    setReviewResult(r);
    // If the current result was already saved, attach the review to that saved entry
    if (savedCurrent && currentResult?.recipe?.title) {
      const next = history.map((h) =>
        h.recipe?.title === currentResult.recipe.title && !h.review ? { ...h, review: r } : h
      );
      setHistory(next);
      saveHistory(next);
    }
  };

  const showRecipe = currentResult && currentResult.success && currentResult.recipe;
  const showRoast = currentResult && currentResult.success === false;

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-[#F5F7FA] font-[DM_Sans] antialiased">
      <Header
        apiKey={apiKey}
        onApiKeyChange={handleApiKey}
        savedCount={history.length}
        onOpenCookbook={() => setCookbookOpen(true)}
      />

      <main className="max-w-lg mx-auto px-4 pt-6 pb-24 space-y-6">
        {!currentResult && !isLoading && (
          <div>
            <h2 className="font-[Outfit] font-bold text-white text-3xl sm:text-4xl leading-[1.05] tracking-tight">
              Turn what you already have into dinner.
            </h2>
            <p className="text-zinc-400 text-sm mt-3 leading-relaxed max-w-sm">
              Snap your fridge. Pick a chef. Get a zero-waste recipe — or a
              well-deserved roast.
            </p>
          </div>
        )}

        <PersonaSelector value={persona} onChange={setPersona} />

        {!currentResult && !isLoading && (
          <UploadDropzone
            onFile={handleUpload}
            disabled={isLoading}
            label="Drop your fridge photo"
            sublabel="We only look at what's edible. Promise."
          />
        )}

        {isLoading && (
          <div
            data-testid="loading-state"
            className="rounded-3xl border border-white/10 bg-[#14141A] p-10 flex flex-col items-center gap-4 text-center"
          >
            <Loader2 className="w-8 h-8 animate-spin text-emerald-400" />
            <p
              data-testid="loading-text"
              className="font-[Outfit] font-semibold text-white text-lg animate-pulse"
            >
              {loadingLine}
            </p>
            <p className="text-xs text-zinc-500">This can take 10-30 seconds</p>
          </div>
        )}

        {showRoast && (
          <RoastCard
            roast={currentResult.roast || "Nothing edible in there, friend."}
            persona={currentResult.persona}
            onRetry={handleRetry}
          />
        )}

        {showRecipe && (
          <>
            <RecipeCard
              result={currentResult}
              persona={currentResult.persona}
              onSave={handleSave}
              onReview={() => setReviewModalOpen(true)}
              saved={savedCurrent}
            />
            <button
              data-testid="new-recipe-btn"
              onClick={handleRetry}
              className="w-full rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-white py-3 text-sm font-medium transition-colors"
            >
              Try another photo
            </button>
          </>
        )}
      </main>

      <CookbookDrawer
        open={cookbookOpen}
        onOpenChange={setCookbookOpen}
        items={history}
        onDelete={handleDelete}
        onSelect={handleSelectHistory}
      />

      <ReviewModal
        open={isReviewModalOpen}
        onOpenChange={setReviewModalOpen}
        recipeTitle={currentResult?.recipe?.title || ""}
        persona={currentResult?.persona || persona}
        apiKey={apiKey}
        onReviewed={handleReviewed}
      />

      <Toaster theme="dark" position="top-center" richColors />
    </div>
  );
}

export default App;
