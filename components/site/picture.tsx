import type { ComponentProps, ReactNode } from "react";

import PICTURES from "@/lib/pictures.json";

export type PictureName = keyof typeof PICTURES;

/**
 * A picture from public/, in the sizes made by scripts/make-pictures.mjs, with
 * the WebP for browsers that can't read AVIF.
 *
 * Not next/image: on Vercel that resizes on request, and past the plan's
 * monthly limit it answers 402, which browsers then kept showing for days.
 */
export function Picture({
  name,
  sizes,
  loading = "lazy",
  alt,
  ...img
}: {
  name: PictureName;
  sizes: string;
  loading?: "lazy" | "eager";
  alt: string;
} & Omit<
  ComponentProps<"img">,
  "src" | "srcSet" | "width" | "height" | "name"
>): ReactNode {
  const { width, height, widths } = PICTURES[name];
  const srcSet = widths.map((w) => `${name}-${w}.avif ${w}w`).join(", ");
  return (
    <picture className="contents">
      <source type="image/avif" srcSet={srcSet} sizes={sizes} />
      {/* `loading` first: Safari starts the download as soon as it sees a src. */}
      <img
        loading={loading}
        decoding="async"
        {...img}
        alt={alt}
        width={width}
        height={height}
        src={`${name}.webp`}
      />
    </picture>
  );
}
