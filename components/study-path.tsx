"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { Check, ChevronDown, Flame } from "lucide-react";
import { cn } from "@/lib/utils";
import { MODES, useMode, type Mode } from "@/lib/mode";
import { MODE_STORAGE_KEY } from "@/lib/mode-script";
import { useStoredState } from "@/lib/use-stored-state";
import type { PathItem, PathLevel } from "@/lib/study-path";
import {
  addDays,
  buildSession,
  currentModule,
  isLearned,
  localDay,
  moduleDone,
  rate,
  streak,
  type BlockKind,
  type Progress,
  type Rating,
  type Session,
} from "@/lib/study-plan";
import { defineMessages } from "@/lib/i18n";
import { useLocalizedHref, useMessages } from "@/components/locale-provider";
import { NoteText } from "@/components/note-text";
import { LevelDots, modeMessages } from "@/components/mode-selector";

type Copy = {
  level: string;
  learned: (n: number, total: number) => string;
  streak: (n: number) => string;
  weekGoal: string;
  weekHint: string;
  today: string;
  howLong: string;
  minutes: (n: number) => string;
  start: string;
  restart: string;
  dayGoal: string;
  dayHint: string;
  blocks: Record<BlockKind, { name: string; how: string }>;
  spin: string;
  empty: string;
  ratings: Record<Rating, string>;
  rateHelp: string;
  win: string;
  winHint: string;
  finish: string;
  finished: string;
  modules: string;
  now: string;
  done: string;
  kinds: Record<PathItem["kind"], string>;
  next: (day: string) => string;
  test: string;
  testHelp: string;
  advance: (name: string) => string;
  last: string;
  journal: string;
  journalEmpty: string;
};

const messages = defineMessages<Copy>({
  en: {
    level: "Level",
    learned: (n, total) => `${n} of ${total} learned`,
    streak: (n) => (n === 1 ? "1 day in a row" : `${n} days in a row`),
    weekGoal: "My goal this week",
    weekHint: "e.g. play the blues form without looking",
    today: "Today's session",
    howLong: "How much time do you have?",
    minutes: (n) => `${n} min`,
    start: "Build my session",
    restart: "Build another",
    dayGoal: "My goal for this session",
    dayHint: "One small thing you want to do well today",
    blocks: {
      technique: { name: "Warm-up and technique", how: "Start slowly, with a metronome. Use today's note as the key." },
      review: { name: "Review", how: "Play from memory first. Only then open the page to check." },
      new: { name: "New material", how: "Switch between the items every 5 minutes. When something fails, find the exact spot, slow down and fix it before going on." },
      music: { name: "Music", how: "Play the whole tune and keep going through mistakes. Record yourself if you can." },
      wrap: { name: "Wrap up", how: "Write down one thing you can do now that you couldn't before." },
    },
    spin: "Spin today's note",
    empty: "Play anything you like from what you already know.",
    ratings: { hard: "Hard", ok: "OK", solid: "Solid" },
    rateHelp: "After playing each item, say how it went. Hard items come back tomorrow; the ones you know come back later and later.",
    win: "What got better today?",
    winHint: "e.g. I can change from Dm7 to G7 without stopping",
    finish: "Finish session",
    finished: "Session saved. See you tomorrow!",
    modules: "Your path",
    now: "Now",
    done: "Done",
    kinds: { lesson: "Lesson", song: "Song", lick: "Lick" },
    next: (day) => `review ${day}`,
    test: "Level test",
    testHelp: "Tick what you can do today. With all three, you're ready to move up.",
    advance: (name) => `Move up to ${name}`,
    last: "You've passed the last test. Keep reviewing and learning tunes.",
    journal: "Practice journal",
    journalEmpty: "Your finished sessions will show up here.",
  },
  pt: {
    level: "Nível",
    learned: (n, total) => `${n} de ${total} aprendidos`,
    streak: (n) => (n === 1 ? "1 dia seguido" : `${n} dias seguidos`),
    weekGoal: "Meu objetivo da semana",
    weekHint: "ex.: tocar a forma do blues sem olhar",
    today: "Sessão de hoje",
    howLong: "Quanto tempo você tem?",
    minutes: (n) => `${n} min`,
    start: "Montar minha sessão",
    restart: "Montar outra",
    dayGoal: "Meu objetivo desta sessão",
    dayHint: "Uma coisa pequena que você quer fazer bem hoje",
    blocks: {
      technique: { name: "Aquecimento e técnica", how: "Comece devagar, com metrônomo. Use a nota do dia como tom." },
      review: { name: "Revisão", how: "Toque primeiro de memória. Só depois abra a página para conferir." },
      new: { name: "Assunto novo", how: "Troque de item a cada 5 minutos. Quando algo falhar, ache o ponto exato, diminua a velocidade e corrija antes de seguir." },
      music: { name: "Música", how: "Toque a música inteira, sem parar nos erros. Se der, grave." },
      wrap: { name: "Fechamento", how: "Anote uma coisa que você consegue fazer agora e não conseguia antes." },
    },
    spin: "Sortear a nota do dia",
    empty: "Toque o que quiser do que você já sabe.",
    ratings: { hard: "Difícil", ok: "Ok", solid: "Firme" },
    rateHelp: "Depois de tocar cada item, diga como foi. Os difíceis voltam amanhã; os que você já sabe voltam cada vez mais tarde.",
    win: "O que melhorou hoje?",
    winHint: "ex.: troco de Dm7 para G7 sem parar",
    finish: "Concluir sessão",
    finished: "Sessão salva. Até amanhã!",
    modules: "Sua trilha",
    now: "Agora",
    done: "Feito",
    kinds: { lesson: "Lição", song: "Música", lick: "Lick" },
    next: (day) => `revisar ${day}`,
    test: "Teste do nível",
    testHelp: "Marque o que você consegue fazer hoje. Com os três, você está pronto para subir.",
    advance: (name) => `Subir para ${name}`,
    last: "Você passou no último teste. Continue revisando e aprendendo músicas.",
    journal: "Diário de estudo",
    journalEmpty: "Suas sessões concluídas aparecem aqui.",
  },
  es: {
    level: "Nivel",
    learned: (n, total) => `${n} de ${total} aprendidos`,
    streak: (n) => (n === 1 ? "1 día seguido" : `${n} días seguidos`),
    weekGoal: "Mi objetivo de la semana",
    weekHint: "ej.: tocar la forma del blues sin mirar",
    today: "Sesión de hoy",
    howLong: "¿Cuánto tiempo tienes?",
    minutes: (n) => `${n} min`,
    start: "Armar mi sesión",
    restart: "Armar otra",
    dayGoal: "Mi objetivo de esta sesión",
    dayHint: "Una cosa pequeña que quieres hacer bien hoy",
    blocks: {
      technique: { name: "Calentamiento y técnica", how: "Empieza despacio, con metrónomo. Usa la nota del día como tonalidad." },
      review: { name: "Repaso", how: "Toca primero de memoria. Solo después abre la página para comprobar." },
      new: { name: "Material nuevo", how: "Cambia de ítem cada 5 minutos. Cuando algo falle, encuentra el punto exacto, baja la velocidad y corrígelo antes de seguir." },
      music: { name: "Música", how: "Toca el tema entero, sin parar en los errores. Si puedes, grábate." },
      wrap: { name: "Cierre", how: "Anota una cosa que puedes hacer ahora y antes no podías." },
    },
    spin: "Sortear la nota del día",
    empty: "Toca lo que quieras de lo que ya sabes.",
    ratings: { hard: "Difícil", ok: "Ok", solid: "Firme" },
    rateHelp: "Después de tocar cada ítem, di cómo te fue. Los difíciles vuelven mañana; los que ya sabes vuelven cada vez más tarde.",
    win: "¿Qué mejoró hoy?",
    winHint: "ej.: cambio de Dm7 a G7 sin parar",
    finish: "Terminar sesión",
    finished: "Sesión guardada. ¡Hasta mañana!",
    modules: "Tu ruta",
    now: "Ahora",
    done: "Hecho",
    kinds: { lesson: "Lección", song: "Canción", lick: "Lick" },
    next: (day) => `repasar ${day}`,
    test: "Prueba del nivel",
    testHelp: "Marca lo que puedes hacer hoy. Con las tres, estás listo para subir.",
    advance: (name) => `Subir a ${name}`,
    last: "Pasaste la última prueba. Sigue repasando y aprendiendo temas.",
    journal: "Diario de estudio",
    journalEmpty: "Tus sesiones terminadas aparecen aquí.",
  },
});

type Entry = { day: string; minutes: number; goal: string; win: string };
type SavedSession = Session & { level: Mode; goal: string; win: string; finished: boolean };

const LENGTHS = [20, 30, 45, 60];
const RATINGS: Rating[] = ["hard", "ok", "solid"];

// The local day, re-read when the reader returns to the tab.
function subscribeDay(cb: () => void) {
  document.addEventListener("visibilitychange", cb);
  return () => document.removeEventListener("visibilitychange", cb);
}
const readDay = () => localDay(new Date());
const noDay = () => null;

const shortDay = (day: string) => day.slice(8) + "/" + day.slice(5, 7);

/** The study path: today's session, the level's modules, its test and a journal. Kept in this browser. */
export function StudyPath({ path }: { path: PathLevel[] }) {
  const t = useMessages(messages);
  const names = useMessages(modeMessages).names;
  const localize = useLocalizedHref();
  const [, setMode] = useMode();
  const [chosen] = useStoredState<Mode | null>(MODE_STORAGE_KEY, null);
  const [progress, setProgress] = useStoredState<Progress>("path:progress", {});
  const [tests, setTests] = useStoredState<Record<string, boolean>>("path:tests", {});
  const [saved, setSaved] = useStoredState<SavedSession | null>("path:session", null);
  const [entries, setEntries] = useStoredState<Entry[]>("path:journal", []);
  const [week, setWeek] = useStoredState("path:week-goal", "");
  const [minutes, setMinutes] = useStoredState("path:minutes", 30);
  const [opened, setOpened] = useState<Record<string, boolean>>({});
  const today = useSyncExternalStore(subscribeDay, readDay, noDay);

  // Someone who never picked a Modo starts at the beginning of the path.
  const level: Mode = chosen === 2 || chosen === 3 ? chosen : 1;
  const { modules, test } = path[level - 1];
  const items = modules.flatMap((m) => m.items);
  const byId = new Map(items.map((i) => [i.id, i]));
  const current = currentModule(modules, progress) as (typeof modules)[number] | undefined;
  const learned = items.filter((i) => isLearned(progress[i.id])).length;
  const session = saved && saved.day === today && saved.level === level ? saved : null;
  const days = today ? streak(entries.map((e) => e.day), today) : 0;
  const testKey = (i: number) => `${level}:${i}`;
  const passed = test.every((_, i) => tests[testKey(i)]);

  const record = (id: string, r: Rating) => {
    if (today) setProgress({ ...progress, [id]: rate(progress[id], r, today) });
  };
  const build = () => {
    if (!today) return;
    setSaved({ ...buildSession(modules, progress, today, minutes), level, goal: session?.goal ?? "", win: "", finished: false });
  };
  const finish = () => {
    if (!session) return;
    const entry = { day: session.day, minutes: session.minutes, goal: session.goal, win: session.win };
    setEntries([entry, ...entries].slice(0, 60));
    setSaved({ ...session, finished: true });
  };

  const field =
    "mt-1.5 w-full rounded-control border border-border bg-background px-3 py-2 text-sm placeholder:text-muted-foreground/70";

  const row = (item: PathItem) => {
    const p = progress[item.id];
    return (
      <li key={item.id} className="flex flex-wrap items-center gap-x-3 gap-y-2 py-2">
        <span
          aria-hidden
          className={cn(
            "inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border",
            isLearned(p) ? "border-accent-9 bg-accent-9 text-accent-contrast" : "border-border",
          )}
        >
          {isLearned(p) && <Check className="h-3 w-3" />}
        </span>
        <span className="min-w-0 flex-1 basis-40">
          <Link href={item.href} className="text-sm font-medium underline-offset-2 hover:underline">
            <NoteText text={item.title} />
          </Link>
          <span className="block font-mono text-[11px] text-muted-foreground">
            {t.kinds[item.kind]}
            {p && ` · ${t.next(shortDay(p.due))}`}
          </span>
        </span>
        <span className="flex gap-1" role="group" aria-label={item.title}>
          {RATINGS.map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => record(item.id, r)}
              className="h-9 rounded-control border border-border bg-card px-2.5 text-xs transition-colors hover:bg-muted"
            >
              {t.ratings[r]}
            </button>
          ))}
        </span>
      </li>
    );
  };

  return (
    <div className="mt-8 space-y-10">
      <section>
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label={t.level}>
          {MODES.map((m) => (
            <button
              key={m}
              type="button"
              aria-pressed={m === level}
              onClick={() => setMode(m)}
              className={cn(
                "inline-flex h-10 items-center gap-2 rounded-control border px-3 text-sm font-medium transition-colors",
                m === level ? "border-accent-9 bg-muted" : "border-border bg-card text-muted-foreground hover:bg-muted",
              )}
            >
              <LevelDots level={m} />
              {names[m]}
            </button>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-sm">
          <span>{t.learned(learned, items.length)}</span>
          {days > 0 && (
            <span className="inline-flex items-center gap-1.5 text-muted-foreground">
              <Flame aria-hidden className="h-4 w-4" />
              {t.streak(days)}
            </span>
          )}
        </div>
        <div
          className="mt-2 h-2 overflow-hidden rounded-full bg-muted"
          role="progressbar"
          aria-label={t.learned(learned, items.length)}
          aria-valuemin={0}
          aria-valuemax={items.length}
          aria-valuenow={learned}
        >
          <div className="h-full bg-accent-9" style={{ width: `${(learned / items.length) * 100}%` }} />
        </div>
        <label className="mt-5 block text-sm font-medium">
          {t.weekGoal}
          <input value={week} onChange={(e) => setWeek(e.target.value)} placeholder={t.weekHint} className={cn(field, "font-normal")} />
        </label>
      </section>

      <section className="rounded-card border border-border bg-card p-4 sm:p-6">
        <h2 className="font-display text-2xl">{t.today}</h2>
        <div className="mt-4 flex flex-wrap items-end gap-3">
          <div>
            <p className="text-sm text-muted-foreground">{t.howLong}</p>
            <div className="mt-1.5 flex gap-1.5">
              {LENGTHS.map((n) => (
                <button
                  key={n}
                  type="button"
                  aria-pressed={n === minutes}
                  onClick={() => setMinutes(n)}
                  className={cn(
                    "h-10 whitespace-nowrap rounded-control border px-2.5 text-sm sm:px-3",
                    n === minutes ? "border-accent-9 bg-muted font-medium" : "border-border hover:bg-muted",
                  )}
                >
                  {t.minutes(n)}
                </button>
              ))}
            </div>
          </div>
          <button
            type="button"
            onClick={build}
            className={cn(
              "h-10 rounded-control px-4 text-sm font-medium",
              session ? "border border-border hover:bg-muted" : "bg-accent-9 text-accent-contrast hover:opacity-90",
            )}
          >
            {session ? t.restart : t.start}
          </button>
        </div>

        {session && (
          <>
            <label className="mt-5 block text-sm font-medium">
              {t.dayGoal}
              <input
                value={session.goal}
                onChange={(e) => setSaved({ ...session, goal: e.target.value })}
                placeholder={t.dayHint}
                className={cn(field, "font-normal")}
              />
            </label>
            <p className="mt-4 text-sm text-muted-foreground">{t.rateHelp}</p>
            <ol className="mt-4 space-y-5">
              {session.blocks.map((b, i) => (
                <li key={b.kind} className="border-t border-border pt-4">
                  <h3 className="flex items-baseline justify-between gap-3 font-medium">
                    <span>
                      {i + 1}. {t.blocks[b.kind].name}
                    </span>
                    <span className="font-mono text-xs text-muted-foreground">{t.minutes(b.minutes)}</span>
                  </h3>
                  <p className="mt-1 text-sm text-muted-foreground">{t.blocks[b.kind].how}</p>
                  {b.kind === "technique" && (
                    <Link href={localize("/practice")} className="mt-1 inline-block text-sm text-accent-11 underline underline-offset-2">
                      {t.spin}
                    </Link>
                  )}
                  {b.items.length > 0 && (
                    <ul className="mt-1 divide-y divide-border">
                      {b.items.map((id) => {
                        const item = byId.get(id);
                        return item ? row(item) : null;
                      })}
                    </ul>
                  )}
                  {b.items.length === 0 && b.kind !== "wrap" && <p className="mt-2 text-sm">{t.empty}</p>}
                  {b.kind === "wrap" && (
                    <label className="mt-3 block text-sm font-medium">
                      {t.win}
                      <textarea
                        rows={2}
                        value={session.win}
                        disabled={session.finished}
                        onChange={(e) => setSaved({ ...session, win: e.target.value })}
                        placeholder={t.winHint}
                        className={cn(field, "font-normal")}
                      />
                    </label>
                  )}
                </li>
              ))}
            </ol>
            <div className="mt-4">
              {session.finished ? (
                <p role="status" className="text-sm font-medium">
                  {t.finished}
                </p>
              ) : (
                <button
                  type="button"
                  onClick={finish}
                  className="h-10 rounded-control bg-accent-9 px-4 text-sm font-medium text-accent-contrast hover:opacity-90"
                >
                  {t.finish}
                </button>
              )}
            </div>
          </>
        )}
      </section>

      <section>
        <h2 className="font-display text-2xl">{t.modules}</h2>
        <ol className="mt-4 space-y-3">
          {modules.map((m, i) => {
            const isCurrent = m.id === current?.id;
            const open = opened[m.id] ?? isCurrent;
            const n = m.items.filter((x) => isLearned(progress[x.id])).length;
            return (
              <li key={m.id} className={cn("rounded-card border bg-card", isCurrent ? "border-accent-9" : "border-border")}>
                <button
                  type="button"
                  aria-expanded={open}
                  onClick={() => setOpened({ ...opened, [m.id]: !open })}
                  className="flex w-full items-center gap-3 p-4 text-left"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium">
                      {i + 1}. {m.title}
                    </span>
                    <span className="block text-sm text-muted-foreground">{m.goal}</span>
                  </span>
                  <span className="shrink-0 font-mono text-xs text-muted-foreground">
                    {moduleDone(m, progress) ? t.done : isCurrent ? `${t.now} · ${n}/${m.items.length}` : `${n}/${m.items.length}`}
                  </span>
                  <ChevronDown aria-hidden className={cn("h-4 w-4 shrink-0 transition-transform", open && "rotate-180")} />
                </button>
                {open && <ul className="divide-y divide-border border-t border-border px-4 pb-2">{m.items.map(row)}</ul>}
              </li>
            );
          })}
        </ol>
      </section>

      <section className="rounded-card border border-border bg-card p-4 sm:p-6">
        <h2 className="font-display text-2xl">{t.test}</h2>
        <p className="mt-2 text-sm text-muted-foreground">{t.testHelp}</p>
        <ul className="mt-4 space-y-3">
          {test.map((text, i) => (
            <li key={i}>
              <label className="flex items-start gap-3 text-sm">
                <input
                  type="checkbox"
                  checked={tests[testKey(i)] ?? false}
                  onChange={(e) => setTests({ ...tests, [testKey(i)]: e.target.checked })}
                  className="mt-0.5 h-4 w-4"
                />
                {text}
              </label>
            </li>
          ))}
        </ul>
        {passed &&
          (level < 3 ? (
            <button
              type="button"
              onClick={() => setMode((level + 1) as Mode)}
              className="mt-5 h-10 rounded-control bg-accent-9 px-4 text-sm font-medium text-accent-contrast hover:opacity-90"
            >
              {t.advance(names[(level + 1) as Mode])}
            </button>
          ) : (
            <p className="mt-5 text-sm font-medium">{t.last}</p>
          ))}
      </section>

      <section>
        <h2 className="font-display text-2xl">{t.journal}</h2>
        {today && (
          // The last 14 days: filled when there was a session.
          <div aria-hidden className="mt-3 flex gap-1">
            {Array.from({ length: 14 }, (_, i) => addDays(today, i - 13)).map((d) => (
              <span
                key={d}
                className={cn("h-4 flex-1 rounded-sm", entries.some((e) => e.day === d) ? "bg-accent-9" : "bg-muted")}
              />
            ))}
          </div>
        )}
        {entries.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">{t.journalEmpty}</p>
        ) : (
          <ul className="mt-3 divide-y divide-border">
            {entries.slice(0, 10).map((e, i) => (
              <li key={i} className="py-2.5 text-sm">
                <span className="font-mono text-xs text-muted-foreground">
                  {shortDay(e.day)} · {t.minutes(e.minutes)}
                </span>
                {e.goal && <span className="block text-muted-foreground">{e.goal}</span>}
                {e.win && <span className="block">{e.win}</span>}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
