import { useEffect, useRef, useState } from "react";
import { Toaster, toast } from "sonner";
import { Loader2 } from "lucide-react";
import { toPng } from "html-to-image";
import { Header } from "./components/Header";
import { PersonaSelector } from "./components/PersonaSelector";
import { UploadDropzone } from "./components/UploadDropzone";
import { RoastCard } from "./components/RoastCard";
import { RecipeCard } from "./components/RecipeCard";
import { MealPlanCard } from "./components/MealPlanCard";
import { CookbookDrawer } from "./components/CookbookDrawer";
import { ReviewModal } from "./components/ReviewModal";
import { ReviewSummary } from "./components/ReviewSummary";
import { IngredientEditor } from "./components/IngredientEditor";
import { WasteCounter } from "./components/WasteCounter";
import { ShareableCard } from "./components/ShareableCard";
import { PantryManager } from "./components/PantryManager";
import { PERSONAS } from "./lib/personas";
import {
  toBase64, detectIngredients, generateRecipe, generateMealPlan,
} from "./lib/api";
import {
  loadHistory, saveHistory, loadPantry, savePantry, mergeWithPantry,
} from "./lib/storage";
import "./App.css";

const LOADING_LINES = {
  detect: [
    "Chef is judging your life choices...",
    "Squinting at your sad tomato...",
    "Rummaging through your fridge shame...",
  ],
  recipe: [
    "Chef is designing dinner...",
    "Rescuing your ingredients...",
    "Balancing flavors and dignity...",
  ],
  mealplan: [
    "Chef is planning your week...",
    "Stretching your groceries across days...",
    "Turning leftovers into a strategy...",
  ],
};

function App() {
  const [persona, setPersona] = useState(PERSONAS[0].id);
  const [history, setHistory] = useState(loadHistory);
  const [pantry, setPantry] = useState(loadPantry);

  // Detection phase
  const [detected, setDetected] = useState(null); // { success, roast, ingredients }
  const [ingredients, setIngredients] = useState([]);

  // Generation phase
  const [currentRecipe, setCurrentRecipe] = useState(null); // { roast, recipe, persona }
  const [currentMealPlan, setCurrentMealPlan] = useState(null); // { intro, days, persona }
  const [savedCurrent, setSavedCurrent] = useState(false);
  const [currentEntryId, setCurrentEntryId] = useState(null);
  const [reviewResult, setReviewResult] = useState(null);

  const [loadingPhase, setLoadingPhase] = useState(null); // 'detect' | 'recipe' | 'mealplan' | null
  const [loadingLine, setLoadingLine] = useState("");
  const [cookbookOpen, setCookbookOpen] = useState(false);
  const [isReviewModalOpen, setReviewModalOpen] = useState(false);

  const shareRef = useRef(null);
  const [shareEntry, setShareEntry] = useState(null);
  const [shareVariant, setShareVariant] = useState("square");

  const handlePantryChange = (next) => {
    setPantry(next);
    savePantry(next);
  };

  useEffect(() => {
    if (!loadingPhase) return;
    const lines = LOADING_LINES[loadingPhase];
    setLoadingLine(lines[0]);
    const id = setInterval(() => {
      setLoadingLine(lines[Math.floor(Math.random() * lines.length)]);
    }, 1800);
    return () => clearInterval(id);
  }, [loadingPhase]);

  const resetAll = () => {
    setDetected(null);
    setIngredients([]);
    setCurrentRecipe(null);
    setCurrentMealPlan(null);
    setReviewResult(null);
    setSavedCurrent(false);
    setCurrentEntryId(null);
  };

  const handleUpload = async (file) => {
    resetAll();
    setLoadingPhase("detect");
    try {
      const b64 = await toBase64(file);
      const content = await detectIngredients({ imageBase64: b64, persona });
      setDetected({ ...content, persona });
      if (content.success && Array.isArray(content.ingredients)) {
        setIngredients(mergeWithPantry(content.ingredients, pantry));
      }
    } catch (e) {
      toast.error(e.message || "Detection failed");
    } finally {
      setLoadingPhase(null);
    }
  };

  const handleGenerateRecipe = async () => {
    if (ingredients.length === 0) return;
    setLoadingPhase("recipe");
    setCurrentRecipe(null);
    setCurrentMealPlan(null);
    setSavedCurrent(false);
    try {
      const content = await generateRecipe({ ingredients, persona });
      setCurrentRecipe({ ...content, persona });
    } catch (e) {
      toast.error(e.message || "Couldn't cook that up");
    } finally {
      setLoadingPhase(null);
    }
  };

  const handleGenerateMealPlan = async () => {
    if (ingredients.length === 0) return;
    setLoadingPhase("mealplan");
    setCurrentRecipe(null);
    setCurrentMealPlan(null);
    try {
      const content = await generateMealPlan({ ingredients, persona });
      setCurrentMealPlan({ ...content, persona });
    } catch (e) {
      toast.error(e.message || "Meal plan failed");
    } finally {
      setLoadingPhase(null);
    }
  };

  const persistHistory = (next) => {
    setHistory(next);
    saveHistory(next);
  };

  const handleSaveRecipe = () => {
    if (!currentRecipe?.recipe) return;
    const id = `${Date.now()}`;
    const entry = {
      id,
      persona: currentRecipe.persona,
      roast: currentRecipe.roast,
      recipe: currentRecipe.recipe,
      savedAt: new Date().toISOString(),
      review: reviewResult || null,
    };
    persistHistory([entry, ...history]);
    setSavedCurrent(true);
    setCurrentEntryId(id);
    toast.success("Saved to cookbook");
  };

  const handleSaveMealPlanDay = (day) => {
    const entry = {
      id: `${Date.now()}-${day.day || Math.random()}`,
      persona: currentMealPlan.persona,
      roast: currentMealPlan.intro || "",
      recipe: {
        title: day.title,
        explainability: `Day ${day.day} of a 3-day plan. Uses: ${(day.uses || []).join(", ")}.`,
        prep_time: day.prep_time,
        calories: day.calories,
        health_tip: null,
        dollars_saved: day.dollars_saved,
        steps: day.steps || [],
      },
      savedAt: new Date().toISOString(),
      review: null,
    };
    persistHistory([entry, ...history]);
    toast.success(`Day ${day.day} saved`);
  };

  const handleDelete = (id) =>
    persistHistory(history.filter((h) => h.id !== id));

  const handleSelectHistory = (item) => {
    resetAll();
    setCurrentRecipe({
      success: true, persona: item.persona, roast: item.roast, recipe: item.recipe,
    });
    setReviewResult(item.review || null);
    setSavedCurrent(true);
    setCurrentEntryId(item.id);
    setCookbookOpen(false);
  };

  const handleReviewed = (r) => {
    setReviewResult(r);
    if (currentEntryId) {
      const next = history.map((h) => (h.id === currentEntryId ? { ...h, review: r } : h));
      persistHistory(next);
    }
  };

  const handleShare = async (variant = "square") => {
    if (!currentRecipe?.recipe) return;
    setShareVariant(variant);
    setShareEntry({
      persona: currentRecipe.persona,
      roast: currentRecipe.roast,
      recipe: currentRecipe.recipe,
    });
    // Wait for the hidden card to mount + fonts to be ready
    await new Promise((r) => requestAnimationFrame(() => r()));
    await new Promise((r) => setTimeout(r, 250));
    try {
      if (document.fonts && document.fonts.ready) {
        await document.fonts.ready;
      }
    } catch {
      // ignore
    }
    try {
      const node = shareRef.current;
      if (!node) throw new Error("Card not ready");
      const isStory = variant === "story";
      const dataUrl = await toPng(node, {
        pixelRatio: 1,
        cacheBust: true,
        width: 1080,
        height: isStory ? 1920 : 1080,
        backgroundColor: "#0A0A0A",
        style: { transform: "none" },
      });
      const link = document.createElement("a");
      link.download = `fridge-to-feast-${variant}-${(currentRecipe.recipe.title || "recipe")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")}.png`;
      link.href = dataUrl;
      link.click();
      toast.success(isStory ? "Story card downloaded" : "Square card downloaded");
    } catch (e) {
      toast.error("Couldn't export image");
    } finally {
      setShareEntry(null);
    }
  };

  const showLanding = !detected && !loadingPhase;

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-[#F5F7FA] font-[DM_Sans] antialiased">
      <Header savedCount={history.length} onOpenCookbook={() => setCookbookOpen(true)} />

      <main className="max-w-lg mx-auto px-4 pt-6 pb-24 space-y-6">
        {showLanding && (
          <>
            <div>
              <h2 className="font-[Outfit] font-bold text-white text-3xl sm:text-4xl leading-[1.05] tracking-tight">
                Turn what you already have into dinner.
              </h2>
              <p className="text-zinc-400 text-sm mt-3 leading-relaxed max-w-sm">
                Snap your fridge. Pick a chef. Get a zero-waste recipe — or a
                well-deserved roast.
              </p>
            </div>
            {history.length > 0 && <WasteCounter items={history} />}
            <PantryManager pantry={pantry} onChange={handlePantryChange} />
          </>
        )}

        {!detected && <PersonaSelector value={persona} onChange={setPersona} />}

        {showLanding && (
          <UploadDropzone
            onFile={handleUpload}
            label="Drop your fridge photo"
            sublabel="We only look at what's edible. Promise."
          />
        )}

        {loadingPhase && (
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

        {detected && detected.success === false && !loadingPhase && (
          <RoastCard
            roast={detected.roast || "Nothing edible in there, friend."}
            persona={detected.persona}
            onRetry={resetAll}
          />
        )}

        {detected && detected.success && !currentRecipe && !currentMealPlan && !loadingPhase && (
          <IngredientEditor
            ingredients={ingredients}
            onChange={setIngredients}
            persona={detected.persona}
            roast={detected.roast}
            onGenerateRecipe={handleGenerateRecipe}
            onGenerateMealPlan={handleGenerateMealPlan}
            onReset={resetAll}
          />
        )}

        {currentRecipe && !loadingPhase && (
          <>
            <RecipeCard
              result={currentRecipe}
              persona={currentRecipe.persona}
              onSave={handleSaveRecipe}
              onReview={() => setReviewModalOpen(true)}
              onShare={handleShare}
              saved={savedCurrent}
              hasReview={!!reviewResult}
            />
            {reviewResult && (
              <ReviewSummary
                review={reviewResult}
                persona={currentRecipe.persona}
              />
            )}
            <button
              data-testid="new-recipe-btn"
              onClick={resetAll}
              className="w-full rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-white py-3 text-sm font-medium transition-colors"
            >
              Start over with another photo
            </button>
          </>
        )}

        {currentMealPlan && !loadingPhase && (
          <>
            <MealPlanCard
              result={currentMealPlan}
              persona={currentMealPlan.persona}
              onSaveDay={handleSaveMealPlanDay}
              savedTitles={history.map((h) => h.recipe?.title)}
            />
            <button
              data-testid="new-photo-btn"
              onClick={resetAll}
              className="w-full rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-white py-3 text-sm font-medium transition-colors"
            >
              Start over with another photo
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
        recipeTitle={currentRecipe?.recipe?.title || ""}
        persona={currentRecipe?.persona || persona}
        onReviewed={handleReviewed}
      />

      {/* Off-screen fixed-size card used only for html-to-image export */}
      <div
        aria-hidden="true"
        style={{
          position: "fixed",
          left: -99999,
          top: 0,
          width: 1080,
          height: shareVariant === "story" ? 1920 : 1080,
          pointerEvents: "none",
        }}
      >
        <ShareableCard ref={shareRef} entry={shareEntry} variant={shareVariant} />
      </div>

      <Toaster theme="dark" position="top-center" richColors />
    </div>
  );
}

export default App;
