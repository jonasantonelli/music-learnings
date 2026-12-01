import Link from "next/link";
import {
  ArrowUpRight,
  ChartNoAxesColumnIncreasing,
  Layers,
  Spline,
  Waves,
  type LucideIcon,
} from "lucide-react";
import { notFound } from "next/navigation";
import { getTopSections, type TreeNode } from "@/lib/content";
import { aboveCounts, countsByMode, minLevel } from "@/lib/levels";
import type { Level } from "@/lib/schema";
import { ForMode } from "@/components/for-mode";
import { LevelMore } from "@/components/level-filter";
import { TONES, TONE_DOTS, TONE_TEXT, sectionTone } from "@/lib/tones";
import { cn } from "@/lib/utils";
import { defineMessages, hasLocale } from "@/lib/i18n";

const messages = defineMessages({
  en: {
    title: "Lessons",
    intro: "Browse all lessons by section, or use the sidebar to jump to a specific topic.",
    lessonCount: (n: number) => `${n} ${n === 1 ? "lesson" : "lessons"}`,
  },
  pt: {
    title: "Lições",
    intro: "Navegue por todas as lições por seção, ou use a barra lateral para ir direto a um tópico.",
    lessonCount: (n: number) => `${n} ${n === 1 ? "lição" : "lições"}`,
  },
  es: {
    title: "Lecciones",
    intro: "Explora todas las lecciones por sección, o usa la barra lateral para ir directo a un tema.",
    lessonCount: (n: number) => `${n} ${n === 1 ? "lección" : "lecciones"}`,
  },
});

export async function generateMetadata({ params }: PageProps<"/[lang]/lessons">) {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  return { title: `${messages[lang].title} — Music Learnings` };
}

type Section = Extract<TreeNode, { kind: "section" }>;

const SECTION_ICONS: Record<string, LucideIcon> = {
  scales: ChartNoAxesColumnIncreasing,
  arpeggios: Spline,
  harmony: Layers,
  "bass-lines": Waves,
};

function collectLessons(node: Section) {
  const lessons: {
    href: string;
    title: string;
    description?: string;
    group?: string;
    level: Level;
  }[] = [];
  const visit = (nodes: TreeNode[], group?: string) => {
    for (const c of nodes) {
      if (c.kind === "lesson") {
        lessons.push({
          href: c.lesson.href,
          title: c.lesson.frontmatter.title,
          description: c.lesson.frontmatter.description,
          group,
          level: c.lesson.frontmatter.level,
        });
      } else {
        visit(c.children, c.title);
      }
    }
  };
  visit(node.children);
  return lessons;
}

export default async function LessonsIndex({
  params,
}: PageProps<"/[lang]/lessons">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = messages[lang];
  const sections = getTopSections(lang);

  return (
    <div className="mx-auto w-full max-w-5xl px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <h1 className="font-display text-4xl sm:text-5xl">{t.title}</h1>
      <p className="mt-3 max-w-2xl text-muted-foreground sm:text-lg">
        {t.intro}
      </p>

      {sections.map((section, i) => {
        const key = section.slug.join("/");
        const tone = sectionTone(key, i);
        const Icon = SECTION_ICONS[key] ?? ChartNoAxesColumnIncreasing;
        const lessons = collectLessons(section);
        const levels = lessons.map((l) => l.level);
        const shown = countsByMode(levels);
        return (
          <section
            key={key}
            className="mt-12"
            data-level={minLevel(section)}
            data-level-group=""
          >
            <div className="mb-4 flex items-center gap-3">
              <span
                aria-hidden
                className={cn(
                  "inline-flex h-9 w-9 items-center justify-center rounded-[10px] dark:rounded-[12px]",
                  TONES[tone],
                )}
              >
                <Icon className="h-[18px] w-[18px]" strokeWidth={2.2} />
              </span>
              <h2 className="font-display text-2xl">{section.title}</h2>
              <span
                className={cn(
                  "ml-auto font-mono text-xs uppercase tracking-[0.08em]",
                  TONE_TEXT[tone],
                )}
              >
                <ForMode
                  values={{
                    1: t.lessonCount(shown[1]),
                    2: t.lessonCount(shown[2]),
                    3: t.lessonCount(shown[3]),
                  }}
                />
              </span>
            </div>
            <ul className="grid gap-3 sm:grid-cols-2">
              {lessons.map((lesson) => (
                <li key={lesson.href} data-level={lesson.level}>
                  <Link
                    href={lesson.href}
                    className="group flex h-full flex-col gap-1.5 rounded-card border border-border bg-card p-4 transition-colors hover:border-accent-7 hover:bg-card-hover"
                  >
                    {lesson.group && (
                      <span className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.06em] text-muted-foreground">
                        <span
                          aria-hidden
                          className={cn("h-1.5 w-1.5 rounded-full", TONE_DOTS[tone])}
                        />
                        {lesson.group}
                      </span>
                    )}
                    <span className="flex items-start justify-between gap-2 font-medium">
                      {lesson.title}
                      <ArrowUpRight className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
                    </span>
                    {lesson.description && (
                      <span className="text-sm text-muted-foreground">
                        {lesson.description}
                      </span>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
            <LevelMore counts={aboveCounts(levels)} className="mt-2 -ml-3" />
          </section>
        );
      })}
    </div>
  );
}
