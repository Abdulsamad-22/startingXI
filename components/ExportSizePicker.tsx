"use client";

import {
  IMAGE_EXPORT_PRESETS,
  type ImageExportSize,
} from "@/lib/export/imagePresets";

export function ExportSizePicker({
  value,
  onChange,
  allowedSizes,
}: {
  value: ImageExportSize;
  onChange: (size: ImageExportSize) => void;
  allowedSizes?: ImageExportSize[];
}) {
  const sizes =
    allowedSizes ?? (Object.keys(IMAGE_EXPORT_PRESETS) as ImageExportSize[]);

  return (
    <div className="mb-4">
      <p className="mb-2 text-xs font-medium text-white/60">Download size</p>

      <div className="grid grid-cols-2 gap-2">
        {sizes.map((size) => {
          const preset = IMAGE_EXPORT_PRESETS[size];
          const selected = value === size;

          return (
            <button
              key={size}
              type="button"
              onClick={() => onChange(size)}
              className={`rounded-lg border p-3 text-left transition-colors ${
                selected
                  ? "border-[#3CEFA1] bg-[#3CEFA1]/10"
                  : "border-white/10 bg-[#0A1A14] hover:border-white/25"
              }`}
            >
              <span
                className={`block text-sm font-semibold ${
                  selected ? "text-[#3CEFA1]" : "text-white"
                }`}
              >
                {preset.label}
              </span>

              <span className="mt-1 block text-xs text-white/45">
                {preset.width} × {preset.height} · {preset.ratio}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
