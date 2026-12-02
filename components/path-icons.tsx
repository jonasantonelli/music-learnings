import {
  AudioLines,
  BookOpen,
  CalendarCheck,
  Drum,
  Flame,
  Guitar,
  Layers,
  Moon,
  Mountain,
  Music,
  NotebookPen,
  Orbit,
  RotateCcw,
  Route,
  Shapes,
  Smile,
  Sparkles,
  TrendingUp,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { PathItem } from "@/lib/study-path";
import type { BlockKind } from "@/lib/study-plan";

/** Icons of the study path. All decorative: the text next to them says the same. */

export type Tone = "lilac" | "mint" | "peach" | "sky" | "butter";
const TONES: Record<Tone, string> = {
  lilac: "bg-tone-lilac text-tone-lilac-fg",
  mint: "bg-tone-mint text-tone-mint-fg",
  peach: "bg-tone-peach text-tone-peach-fg",
  sky: "bg-tone-sky text-tone-sky-fg",
  butter: "bg-tone-butter text-tone-butter-fg",
};

export function IconTile({ icon: Icon, tone, round = false, small = false }: { icon: LucideIcon; tone: Tone; round?: boolean; small?: boolean }) {
  return (
    <span
      aria-hidden
      className={cn(
        "inline-flex shrink-0 items-center justify-center",
        small ? "h-8 w-8" : "h-10 w-10",
        round ? "rounded-full" : "rounded-control",
        TONES[tone],
      )}
    >
      <Icon className={small ? "h-4 w-4" : "h-5 w-5"} />
    </span>
  );
}

export const BLOCK_ART: Record<BlockKind, { icon: LucideIcon; tone: Tone }> = {
  technique: { icon: Flame, tone: "peach" },
  review: { icon: RotateCcw, tone: "sky" },
  new: { icon: Sparkles, tone: "lilac" },
  music: { icon: Music, tone: "mint" },
  wrap: { icon: NotebookPen, tone: "butter" },
};

/** Open and play; say how it went; finish the session. */
export const STEP_ART: { icon: LucideIcon; tone: Tone }[] = [
  { icon: BookOpen, tone: "lilac" },
  { icon: Smile, tone: "butter" },
  { icon: CalendarCheck, tone: "mint" },
];

export const KIND_ART: Record<PathItem["kind"], { icon: LucideIcon; tone: Tone }> = {
  lesson: { icon: BookOpen, tone: "lilac" },
  song: { icon: Music, tone: "mint" },
  lick: { icon: AudioLines, tone: "sky" },
};

const MODULE_ICONS: Record<string, LucideIcon> = {
  "1-neck": Guitar,
  "1-blues": Moon,
  "1-major": TrendingUp,
  "1-chords": Layers,
  "1-solo": Sparkles,
  "2-modes": TrendingUp,
  "2-lines": Route,
  "2-comping": Drum,
  "2-drop2": Layers,
  "2-minor": Moon,
  "2-bebop": Zap,
  "3-melodic": AudioLines,
  "3-symmetric": Shapes,
  "3-modern": Orbit,
};
export const moduleIcon = (id: string): LucideIcon => MODULE_ICONS[id] ?? Mountain;
