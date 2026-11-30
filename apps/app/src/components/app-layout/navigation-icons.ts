import type { IconSvgElement } from "@hugeicons/react";

const BUBBLE_PATH =
  "M12 4.25c4.56 0 8.25 3.24 8.25 7.25s-3.69 7.25-8.25 7.25c-.98 0-1.92-.15-2.8-.43l-3.65 1.93.97-3.5C5 15.42 3.75 13.56 3.75 11.5c0-4.01 3.69-7.25 8.25-7.25Z";
const BOOKMARK_PATH =
  "M6.75 5.5c0-.97.78-1.75 1.75-1.75h7c.97 0 1.75.78 1.75 1.75v13.68a.5.5 0 0 1-.8.4L12 16.25l-4.45 3.33a.5.5 0 0 1-.8-.4V5.5Z";
const SLIDER_TRACKS_PATH = "M4 7.5h8.25M16.75 7.5H20M4 16.5h3.25M11.75 16.5H20";
const LINE = {
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;
const FILLED_LINE = { ...LINE, fill: "currentColor" } as const;

export const TODAY_ICON: IconSvgElement = [
  ["path", { ...LINE, d: BUBBLE_PATH, key: "bubble" }],
  [
    "circle",
    { cx: 9.4, cy: 11.4, r: 1.1, fill: "currentColor", key: "left-eye" },
  ],
  [
    "circle",
    { cx: 14.6, cy: 11.4, r: 1.1, fill: "currentColor", key: "right-eye" },
  ],
];

export const ACTIVE_TODAY_ICON: IconSvgElement = [
  ["path", { ...FILLED_LINE, d: BUBBLE_PATH, key: "bubble" }],
  [
    "circle",
    { cx: 9.4, cy: 11.4, r: 1.25, className: "fill-knock", key: "left-eye" },
  ],
  [
    "circle",
    { cx: 14.6, cy: 11.4, r: 1.25, className: "fill-knock", key: "right-eye" },
  ],
];

export const FAVOURITES_ICON: IconSvgElement = [
  ["path", { ...LINE, d: BOOKMARK_PATH, key: "bookmark" }],
];

export const ACTIVE_FAVOURITES_ICON: IconSvgElement = [
  ["path", { ...FILLED_LINE, d: BOOKMARK_PATH, key: "bookmark" }],
];

export const HISTORY_ICON: IconSvgElement = [
  [
    "path",
    {
      ...LINE,
      d: "M4.25 12a7.75 7.75 0 1 0 2.27-5.48L4.25 8.75",
      key: "dial",
    },
  ],
  ["path", { ...LINE, d: "M4.25 4.75v4h4", key: "arrow" }],
  ["path", { ...LINE, d: "M12 8.25v4l2.75 1.75", key: "hands" }],
];

export const ACTIVE_HISTORY_ICON: IconSvgElement = [
  ["circle", { ...FILLED_LINE, cx: 12, cy: 12, r: 8.25, key: "dial" }],
  [
    "path",
    {
      ...LINE,
      d: "M12 7.75v4.5l3 1.9",
      strokeWidth: 2,
      className: "stroke-knock",
      key: "hands",
    },
  ],
];

export const PREFERENCES_ICON: IconSvgElement = [
  ["path", { ...LINE, d: SLIDER_TRACKS_PATH, key: "tracks" }],
  ["circle", { ...LINE, cx: 14.5, cy: 7.5, r: 2.25, key: "top-knob" }],
  ["circle", { ...LINE, cx: 9.5, cy: 16.5, r: 2.25, key: "bottom-knob" }],
];

export const ACTIVE_PREFERENCES_ICON: IconSvgElement = [
  ["path", { ...LINE, d: SLIDER_TRACKS_PATH, strokeWidth: 2, key: "tracks" }],
  ["circle", { ...FILLED_LINE, cx: 14.5, cy: 7.5, r: 2.5, key: "top-knob" }],
  ["circle", { ...FILLED_LINE, cx: 9.5, cy: 16.5, r: 2.5, key: "bottom-knob" }],
];
