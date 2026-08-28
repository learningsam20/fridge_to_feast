import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "./ui/dialog";
import { UploadDropzone } from "./UploadDropzone";
import { toBase64, analyzeImage } from "../lib/api";
import { buildReviewPrompt } from "../lib/personas";
import { Loader2, Star, ThumbsUp, ThumbsDown } from "lucide-react";
import { toast } from "sonner";

export const ReviewModal = ({ open, onOpenChange, recipeTitle, persona, apiKey, onReviewed }) => {
  const [isLoading, setLoading] = useState(false);
  const [review, setReview] = useState(null);

  const handleFile = async (file) => {
    setLoading(true);
    setReview(null);
    try {
      const b64 = await toBase64(file);
      const content = await analyzeImage({
        apiKey,
        systemPrompt: buildReviewPrompt(persona, recipeTitle),
        imageBase64: b64,
      });
      setReview(content);
      onReviewed?.(content);
    } catch (e) {
      toast.error(e.message || "Review failed");
    } finally {
      setLoading(false);
    }
  };

  const handleClose = (v) => {
    if (!v) {
      setReview(null);
      setLoading(false);
    }
    onOpenChange(v);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent
        data-testid="review-modal"
        className="bg-[#0A0A0A] border border-white/10 text-white max-w-md p-0 overflow-hidden"
      >
        <DialogHeader className="px-5 pt-5">
          <DialogTitle className="font-[Outfit] text-white text-xl tracking-tight">
            Review my dish
          </DialogTitle>
          <p className="text-xs text-zinc-500">
            {recipeTitle} • judged by {persona}
          </p>
        </DialogHeader>

        <div className="p-5 pt-3">
          {!review && !isLoading && (
            <UploadDropzone
              onFile={handleFile}
              label="Photo of your finished dish"
              sublabel="Camera or gallery — we'll grade the plating"
            />
          )}

          {isLoading && (
            <div
              data-testid="review-loading"
              className="py-12 text-center text-zinc-400 flex flex-col items-center gap-3"
            >
              <Loader2 className="w-6 h-6 animate-spin text-emerald-400" />
              <p className="text-sm animate-pulse">
                {persona} is judging your plating...
              </p>
            </div>
          )}

          {review && (
            <div data-testid="review-result" className="space-y-4">
              <div className="text-center py-4 rounded-2xl bg-gradient-to-b from-amber-500/10 to-transparent border border-amber-500/30">
                <div className="text-[10px] uppercase tracking-[0.22em] text-amber-400 font-semibold">
                  Score
                </div>
                <div className="flex items-center justify-center gap-1 mt-1">
                  <Star className="w-6 h-6 text-amber-400 fill-amber-400" />
                  <span
                    data-testid="review-score"
                    className="font-[Outfit] font-bold text-white text-5xl tracking-tight"
                  >
                    {review.score}
                  </span>
                  <span className="text-zinc-500 text-lg">/10</span>
                </div>
              </div>

              <div className="rounded-xl bg-[#14141A] border border-white/10 p-4">
                <p className="text-[10px] uppercase tracking-[0.22em] text-emerald-400 font-semibold mb-1.5">
                  Verdict
                </p>
                <p data-testid="review-verdict" className="text-sm text-zinc-200 leading-relaxed">
                  {review.verdict}
                </p>
              </div>

              {Array.isArray(review.visual_feedback) && (
                <ul className="space-y-2">
                  {review.visual_feedback.map((fb, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2 text-sm text-zinc-300 rounded-lg bg-[#14141A] border border-white/10 px-3 py-2"
                    >
                      {i === 0 ? (
                        <ThumbsUp className="w-4 h-4 text-emerald-400 mt-0.5 flex-shrink-0" />
                      ) : (
                        <ThumbsDown className="w-4 h-4 text-rose-400 mt-0.5 flex-shrink-0" />
                      )}
                      <span>{fb}</span>
                    </li>
                  ))}
                </ul>
              )}

              <button
                data-testid="review-close"
                onClick={() => handleClose(false)}
                className="w-full rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-semibold py-3 transition-colors"
              >
                Done
              </button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
