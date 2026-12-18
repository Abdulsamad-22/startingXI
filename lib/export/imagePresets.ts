export const IMAGE_EXPORT_PRESETS = {
  instagram_post: {
    id: "instagram_post",
    label: "Instagram Post",
    description: "Best for Instagram feed",
    width: 1080,
    height: 1350,
    ratio: "4:5",
  },
  story: {
    id: "story",
    label: "Story / Status",
    description: "Best for Instagram Stories and WhatsApp Status",
    width: 1080,
    height: 1920,
    ratio: "9:16",
  },
  square: {
    id: "square",
    label: "Square",
    description: "Best for profile posts and sharing",
    width: 1080,
    height: 1080,
    ratio: "1:1",
  },
  landscape: {
    id: "landscape",
    label: "Landscape",
    description: "Best for X, Facebook and wide sharing",
    width: 1920,
    height: 1080,
    ratio: "16:9",
  },
} as const;

export type ImageExportSize = keyof typeof IMAGE_EXPORT_PRESETS;

export const DEFAULT_IMAGE_EXPORT_SIZE: ImageExportSize = "instagram_post";
