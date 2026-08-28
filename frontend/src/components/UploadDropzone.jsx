import { useDropzone } from "react-dropzone";
import { Camera, Upload, ImagePlus } from "lucide-react";

export const UploadDropzone = ({ onFile, disabled, label, sublabel }) => {
  const { getRootProps, getInputProps, isDragActive, open } = useDropzone({
    accept: { "image/*": [] },
    multiple: false,
    disabled,
    onDrop: (files) => files[0] && onFile(files[0]),
    noClick: true,
    noKeyboard: true,
  });

  return (
    <div className="space-y-3">
      <div
        {...getRootProps()}
        data-testid="upload-dropzone"
        className={`relative rounded-3xl border-2 border-dashed transition-colors overflow-hidden ${
          isDragActive
            ? "border-emerald-400 bg-emerald-500/5"
            : "border-white/15 bg-[#14141A] hover:border-white/25"
        } ${disabled ? "opacity-50 pointer-events-none" : ""}`}
      >
        <input {...getInputProps()} data-testid="upload-input" />
        <div className="px-6 py-10 flex flex-col items-center text-center gap-3">
          <div className="w-14 h-14 rounded-2xl border border-white/10 bg-black/40 grid place-items-center">
            <ImagePlus className="w-6 h-6 text-emerald-400" />
          </div>
          <div>
            <p className="font-[Outfit] font-semibold text-white text-lg leading-tight">
              {label || "Drop a fridge photo"}
            </p>
            <p className="text-[13px] text-zinc-500 mt-1">
              {sublabel || "Or use camera / choose from gallery"}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <label
          data-testid="camera-capture-btn"
          className="cursor-pointer rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 px-4 py-3 flex items-center justify-center gap-2 text-sm text-white transition-colors"
        >
          <Camera className="w-4 h-4 text-rose-400" />
          <span>Camera</span>
          <input
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])}
            disabled={disabled}
          />
        </label>
        <button
          data-testid="gallery-btn"
          onClick={open}
          disabled={disabled}
          className="rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 px-4 py-3 flex items-center justify-center gap-2 text-sm text-white transition-colors"
        >
          <Upload className="w-4 h-4 text-emerald-400" />
          <span>Gallery</span>
        </button>
      </div>
    </div>
  );
};
