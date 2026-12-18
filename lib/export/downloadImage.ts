"use client";

import { toPng } from "html-to-image";
import {
  IMAGE_EXPORT_PRESETS,
  type ImageExportSize,
} from "@/lib/export/imagePresets";

function loadImage(source: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();

    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = source;
  });
}

function getContainSize(
  sourceWidth: number,
  sourceHeight: number,
  targetWidth: number,
  targetHeight: number,
) {
  const scale = Math.min(
    targetWidth / sourceWidth,
    targetHeight / sourceHeight,
  );

  return {
    width: sourceWidth * scale,
    height: sourceHeight * scale,
  };
}

function getCoverSize(
  sourceWidth: number,
  sourceHeight: number,
  targetWidth: number,
  targetHeight: number,
) {
  const scale = Math.max(
    targetWidth / sourceWidth,
    targetHeight / sourceHeight,
  );

  return {
    width: sourceWidth * scale,
    height: sourceHeight * scale,
  };
}

export async function downloadSocialImage({
  node,
  size,
  filename,
  backgroundColor,
}: {
  node: HTMLElement;
  size: ImageExportSize;
  filename: string;
  backgroundColor: string;
}) {
  const preset = IMAGE_EXPORT_PRESETS[size];
  const rect = node.getBoundingClientRect();

  if (!rect.width || !rect.height) {
    throw new Error("Export content has no visible size");
  }

  // Capture the source sharply at 1080px wide first.
  // This keeps player names, crests, and small details readable.
  const sourceDataUrl = await toPng(node, {
    pixelRatio: Math.max(1, 1080 / rect.width),
    backgroundColor,
  });

  const image = await loadImage(sourceDataUrl);

  const canvas = document.createElement("canvas");
  canvas.width = preset.width;
  canvas.height = preset.height;

  const context = canvas.getContext("2d");

  if (!context) {
    throw new Error("Could not prepare export image");
  }

  context.fillStyle = backgroundColor;
  context.fillRect(0, 0, canvas.width, canvas.height);

  const sourceRatio = image.width / image.height;
  const targetRatio = canvas.width / canvas.height;
  const ratiosMatch = Math.abs(sourceRatio - targetRatio) < 0.01;

  // If the selected frame is a different shape, use a soft blurred
  // background instead of cropping the important lineup content.
  if (!ratiosMatch) {
    const cover = getCoverSize(
      image.width,
      image.height,
      canvas.width,
      canvas.height,
    );

    context.save();
    context.filter = "blur(28px) brightness(0.5)";
    context.drawImage(
      image,
      (canvas.width - cover.width) / 2,
      (canvas.height - cover.height) / 2,
      cover.width,
      cover.height,
    );
    context.restore();

    context.fillStyle = "rgba(8, 12, 10, 0.32)";
    context.fillRect(0, 0, canvas.width, canvas.height);
  }

  const contained = getContainSize(
    image.width,
    image.height,
    canvas.width,
    canvas.height,
  );

  context.drawImage(
    image,
    (canvas.width - contained.width) / 2,
    (canvas.height - contained.height) / 2,
    contained.width,
    contained.height,
  );

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/png"),
  );

  if (!blob) {
    throw new Error("Could not create PNG export");
  }

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = `${filename}-${preset.width}x${preset.height}.png`;
  link.click();

  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
