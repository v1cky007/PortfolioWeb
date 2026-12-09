import { clsx } from "clsx";
import { twMerge } from "tailwind-merge"

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

/**
 * Text colour for a brand/category colour that stays readable in both themes:
 * mixes it with the theme's text colour (dark in light mode, white in dark mode).
 */
export function readableAccent(color) {
  return `color-mix(in oklch, ${color} 55%, var(--theme-text))`;
}
