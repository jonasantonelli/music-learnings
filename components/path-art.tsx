import {
  AudioLines,
  BookOpen,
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
  Sparkles,
  TrendingUp,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { PathItem } from "@/lib/study-path";
import type { BlockKind } from "@/lib/study-plan";

/** Icons and drawings of the study path. All decorative: the text next to them says the same. */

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

const ink = { stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", fill: "none" } as const;

/** A road climbing three hills to a flag, with a guitar at the start. */
export function HeroArt() {
  return (
    <svg aria-hidden viewBox="0 0 640 170" className="block w-full bg-tone-sky text-tone-sky-fg">
      <circle cx="548" cy="42" r="22" className="fill-tone-butter" />
      <path d="M0 170V128Q90 78 190 118T360 96T520 62T640 58V170Z" className="fill-tone-lilac" />
      <path d="M0 170V150Q120 112 240 140T460 112T640 92V170Z" className="fill-tone-mint" />
      {/* Road and stops */}
      <path d="M86 146C150 112 200 154 262 132S372 138 426 104S500 92 548 72" {...ink} strokeWidth={3} strokeDasharray="1 9" />
      {[
        [262, 132, "fill-tone-lilac"],
        [426, 104, "fill-tone-peach"],
        [548, 72, "fill-tone-butter"],
      ].map(([x, y, fill], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r="13" className={String(fill)} stroke="currentColor" strokeWidth="2" />
          <g className="text-tone-butter-fg" fill="currentColor">
            {Array.from({ length: i + 1 }, (_, d) => (
              <circle key={d} cx={Number(x) + (d - i / 2) * 6} cy={y} r="2" />
            ))}
          </g>
        </g>
      ))}
      {/* Flag */}
      <path d="M548 59V22" {...ink} />
      <path d="M548 23L578 32L548 42Z" className="fill-tone-peach" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      {/* Guitar */}
      <g transform="translate(56 112) rotate(38)">
        <rect x="-4" y="-64" width="8" height="52" rx="2" className="fill-tone-peach" stroke="currentColor" strokeWidth="2" />
        <rect x="-7" y="-78" width="14" height="16" rx="3" className="fill-tone-butter" stroke="currentColor" strokeWidth="2" />
        <path d="M0-18C15-20 20-7 14 2C28 12 23 38 0 38S-28 12-14 2C-20-7-15-20 0-18Z" className="fill-tone-butter" stroke="currentColor" strokeWidth="2" />
        <circle cx="0" cy="10" r="7" className="fill-tone-sky" stroke="currentColor" strokeWidth="2" />
        <path d="M-8 26H8" {...ink} strokeWidth={3} />
      </g>
      {/* Notes in the air */}
      <path d="M170 74V50L190 45V69" {...ink} />
      <ellipse cx="165" cy="75" rx="6" ry="4.5" fill="currentColor" />
      <ellipse cx="185" cy="70" rx="6" ry="4.5" fill="currentColor" />
      <path d="M350 62V36Q360 40 358 50" {...ink} />
      <ellipse cx="345" cy="63" rx="6" ry="4.5" fill="currentColor" />
    </svg>
  );
}

const INK = "stroke-current";

/** The three steps: open and play, say how it went, come back tomorrow. */
export function StepArt({ step }: { step: number }) {
  return (
    <svg aria-hidden viewBox="0 0 160 90" className="block h-16 w-full text-foreground sm:h-24" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none">
      {step === 0 && (
        <>
          <rect x="22" y="14" width="116" height="62" rx="8" className={cn("fill-background", INK)} />
          <path d="M22 30H138" className={INK} />
          <path d="M34 22h.01M42 22h.01" className={INK} strokeWidth="4" />
          <path d="M36 42H124M36 52H124M36 62H124M36 40V64M58 40V64M80 40V64M102 40V64M124 40V64" className={INK} strokeWidth="1.5" opacity=".5" />
          <circle cx="69" cy="42" r="6" className="fill-tone-lilac" stroke="currentColor" />
          <circle cx="91" cy="52" r="6" className="fill-tone-mint" stroke="currentColor" />
          <circle cx="113" cy="62" r="6" className="fill-tone-peach" stroke="currentColor" />
        </>
      )}
      {step === 1 &&
        [
          ["fill-tone-peach", 34, "M26 56Q34 47 42 56"],
          ["fill-tone-butter", 80, "M72 53H88"],
          ["fill-tone-mint", 126, "M116 50Q126 62 136 50"],
        ].map(([fill, x, mouth], i) => (
          <g key={i}>
            <circle cx={x} cy="45" r="20" className={cn(String(fill), INK)} />
            <g className="text-tone-butter-fg">
              <path d={`M${Number(x) - 7} 39h.01M${Number(x) + 7} 39h.01`} stroke="currentColor" strokeWidth="5" />
              <path d={String(mouth)} stroke="currentColor" strokeWidth="2.5" />
            </g>
          </g>
        ))}
      {step === 2 && (
        <>
          <rect x="44" y="18" width="72" height="60" rx="8" className={cn("fill-background", INK)} />
          <path d="M44 36V26a8 8 0 0 1 8-8H108a8 8 0 0 1 8 8V36Z" className={cn("fill-tone-sky", INK)} />
          <path d="M62 11V23M98 11V23" className={INK} strokeWidth="3" />
          <path d="M56 47h8M76 47h8M56 62h8" className={INK} strokeWidth="5" opacity=".2" />
          <circle cx="98" cy="60" r="13" className={cn("fill-tone-mint", INK)} />
          <path d="M92 60l4 4 8-8" className="stroke-tone-mint-fg" strokeWidth="3" />
        </>
      )}
    </svg>
  );
}

/** A mountain with a flag on top; each test passed plants the flag a step higher. */
export function TestArt({ done, total }: { done: number; total: number }) {
  const stops = [
    [34, 70],
    [58, 50],
    [78, 34],
    [100, 14],
  ];
  const [x, y] = stops[Math.round((done / total) * (stops.length - 1))];
  return (
    <svg aria-hidden viewBox="0 0 180 92" className="block h-24 w-48 shrink-0 rounded-card bg-tone-sky text-tone-sky-fg" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round">
      <path d="M70 86L128 32L174 86Z" className="fill-tone-mint stroke-current" />
      <path d="M12 86L100 22L150 86Z" className="fill-tone-lilac stroke-current" />
      <path d="M100 22L80 37L92 41L101 35L110 42L115 41Z" className="fill-tone-butter stroke-current" />
      <path d="M22 80L92 29" className="stroke-current" strokeDasharray="1 7" strokeWidth="3" />
      <path d={`M${x} ${y + 8}V${y - 12}`} className="stroke-current" />
      <path d={`M${x} ${y - 12}l18 6-18 6Z`} className={cn("stroke-current", done === total ? "fill-tone-mint" : "fill-tone-peach")} />
    </svg>
  );
}

/** An open notebook, for a journal with nothing in it yet. */
export function JournalArt() {
  return (
    <svg aria-hidden viewBox="0 0 160 80" className="block h-20 w-40 text-foreground" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round">
      <path d="M80 18Q54 6 24 14V68Q54 60 80 72Q106 60 136 68V14Q106 6 80 18Z" className="fill-tone-butter stroke-current" />
      <path d="M80 18V72" className="stroke-current" />
      <path d="M36 28Q52 24 68 30M36 40Q52 36 68 42M36 52Q48 49 58 52" className="stroke-tone-butter-fg" fill="none" />
      <path d="M104 52V30L122 26V48" className="stroke-tone-butter-fg" fill="none" />
      <ellipse cx="99" cy="53" rx="5.5" ry="4" className="fill-tone-butter-fg" />
      <ellipse cx="117" cy="49" rx="5.5" ry="4" className="fill-tone-butter-fg" />
    </svg>
  );
}
