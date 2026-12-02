"use client";

import Link from "next/link";
import { useRef, useState, useSyncExternalStore } from "react";
import {
  ArrowRight,
  CalendarDays,
  Check,
  ChevronDown,
  Clock,
  Dices,
  Flag,
  Flame,
  Frown,
  Meh,
  NotebookPen,
  PartyPopper,
  Route,
  Smile,
  Target,
  Trophy,
  type LucideIcon,
} from "lucide-react";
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
  markKnown,
  moduleDone,
  rate,
  refill,
  retime,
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
import { BLOCK_ART, HeroArt, IconTile, JournalArt, KIND_ART, StepArt, TestArt, moduleIcon } from "@/components/path-art";

type Copy = {
  level: string;
  learned: (n: number, total: number) => string;
  streak: (n: number) => string;
  weekGoal: string;
  weekHint: string;
  today: string;
  howLong: string;
  minutes: (n: number) => string;
  steps: string[];
  noLevel: (name: string) => string;
  sessionDone: (n: number, total: number) => string;
  open: string;
  how: string;
  saved: Record<Rating, (day: string) => string>;
  tomorrow: string;
  onDay: (day: string) => string;
  more: string;
  know: (title: string) => string;
  pathHelp: string;
  status: { none: string; started: string; learned: string };
  testCount: (n: number, total: number) => string;
  dayGoal: string;
  dayHint: string;
  blocks: Record<BlockKind, { name: string; how: string }>;
  spin: string;
  empty: string;
  ratings: Record<Rating, string>;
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
    weekGoal: "My goal this week (optional)",
    weekHint: "e.g. play the blues form without looking",
    today: "Today's session",
    howLong: "How much time do you have?",
    minutes: (n) => `${n} min`,
    steps: ["Open the first item of today's session and play it.", "Come back and tap how it went: Hard, OK or Solid.", "At the end, finish the session. Tomorrow's will be ready for you."],
    noLevel: (name) => `You haven't picked a level yet, so we start with ${name}. Tap another to change.`,
    sessionDone: (n, total) => `${n} of ${total} played`,
    open: "Open",
    how: "How did it go?",
    saved: { hard: (d) => `Saved. It comes back ${d}.`, ok: (d) => `Saved. Review ${d}.`, solid: (d) => `Saved. Review only ${d}.` },
    tomorrow: "tomorrow",
    onDay: (d) => `on ${d}`,
    more: "Practice some more",
    know: (title) => `I already know: ${title}`,
    pathHelp: "This is the order of your level. Tap a name to open it. Tap the circle if you already know it, and it stops coming up as new.",
    status: { none: "not started", started: "in progress", learned: "learned" },
    testCount: (n, total) => `${n} of ${total}`,
    dayGoal: "My goal for this session (optional)",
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
    win: "What got better today? (optional)",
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
    weekGoal: "Meu objetivo da semana (opcional)",
    weekHint: "ex.: tocar a forma do blues sem olhar",
    today: "Sessão de hoje",
    howLong: "Quanto tempo você tem?",
    minutes: (n) => `${n} min`,
    steps: ["Abra o primeiro item da sessão de hoje e toque.", "Volte e marque como foi: Difícil, Ok ou Firme.", "No fim, conclua a sessão. A de amanhã já vem pronta."],
    noLevel: (name) => `Você ainda não escolheu um nível, então começamos no ${name}. Clique em outro para mudar.`,
    sessionDone: (n, total) => `${n} de ${total} tocados`,
    open: "Abrir",
    how: "Como foi?",
    saved: { hard: (d) => `Salvo. Volta ${d}.`, ok: (d) => `Salvo. Revisão ${d}.`, solid: (d) => `Salvo. Revisão só ${d}.` },
    tomorrow: "amanhã",
    onDay: (d) => `em ${d}`,
    more: "Praticar mais",
    know: (title) => `Já sei: ${title}`,
    pathHelp: "Esta é a ordem do seu nível. Clique no nome para abrir. Clique no círculo se você já sabe, e o item não aparece mais como assunto novo.",
    status: { none: "não começado", started: "em andamento", learned: "aprendido" },
    testCount: (n, total) => `${n} de ${total}`,
    dayGoal: "Meu objetivo desta sessão (opcional)",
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
    win: "O que melhorou hoje? (opcional)",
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
    weekGoal: "Mi objetivo de la semana (opcional)",
    weekHint: "ej.: tocar la forma del blues sin mirar",
    today: "Sesión de hoy",
    howLong: "¿Cuánto tiempo tienes?",
    minutes: (n) => `${n} min`,
    steps: ["Abre el primer ítem de la sesión de hoy y tócalo.", "Vuelve y marca cómo te fue: Difícil, Ok o Firme.", "Al final, termina la sesión. La de mañana ya estará lista."],
    noLevel: (name) => `Aún no elegiste un nivel, así que empezamos en ${name}. Pulsa otro para cambiar.`,
    sessionDone: (n, total) => `${n} de ${total} tocados`,
    open: "Abrir",
    how: "¿Cómo te fue?",
    saved: { hard: (d) => `Guardado. Vuelve ${d}.`, ok: (d) => `Guardado. Repaso ${d}.`, solid: (d) => `Guardado. Repaso recién ${d}.` },
    tomorrow: "mañana",
    onDay: (d) => `el ${d}`,
    more: "Practicar más",
    know: (title) => `Ya lo sé: ${title}`,
    pathHelp: "Este es el orden de tu nivel. Pulsa el nombre para abrirlo. Pulsa el círculo si ya lo sabes, y deja de salir como material nuevo.",
    status: { none: "sin empezar", started: "en curso", learned: "aprendido" },
    testCount: (n, total) => `${n} de ${total}`,
    dayGoal: "Mi objetivo de esta sesión (opcional)",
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
    win: "¿Qué mejoró hoy? (opcional)",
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
const FACES: Record<Rating, { icon: LucideIcon; on: string }> = {
  hard: { icon: Frown, on: "border-tone-peach-line bg-tone-peach text-tone-peach-fg" },
  ok: { icon: Meh, on: "border-tone-butter-line bg-tone-butter text-tone-butter-fg" },
  solid: { icon: Smile, on: "border-tone-mint-line bg-tone-mint text-tone-mint-fg" },
};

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
  // Someone who never picked a Modo starts at the beginning of the path.
  const level: Mode = chosen === 2 || chosen === 3 ? chosen : 1;
  const [progress, setProgress] = useStoredState<Progress>("path:progress", {});
  const [tests, setTests] = useStoredState<Record<string, boolean>>("path:tests", {});
  const [saved, setSaved] = useStoredState<SavedSession | null>(`path:session:${level}`, null);
  const [entries, setEntries] = useStoredState<Entry[]>("path:journal", []);
  const [week, setWeek] = useStoredState("path:week-goal", "");
  const [minutes, setMinutes] = useStoredState("path:minutes", 30);
  const [opened, setOpened] = useState<Record<string, boolean>>({});
  const today = useSyncExternalStore(subscribeDay, readDay, noDay);

  const { modules, test } = path[level - 1];
  const items = modules.flatMap((m) => m.items);
  const byId = new Map(items.map((i) => [i.id, i]));
  const current = currentModule(modules, progress) as (typeof modules)[number] | undefined;
  const learned = items.filter((i) => isLearned(progress[i.id])).length;
  // Ready without asking; kept from the first thing the reader does with it.
  const fresh = (): SavedSession | null =>
    today ? { ...buildSession(modules, progress, today, minutes), level, goal: "", win: "", finished: false } : null;
  const session = saved && saved.day === today ? saved : fresh();
  const sessionItems = session ? session.blocks.flatMap((b) => b.items).filter((id) => byId.has(id)) : [];
  const played = sessionItems.filter((id) => progress[id]?.last === today && progress[id].rating).length;
  const top = useRef<HTMLDivElement>(null);
  const toTop = () => top.current?.scrollIntoView({ block: "start" });
  const days = today ? streak(entries.map((e) => e.day), today) : 0;
  const testKey = (i: number) => `${level}:${i}`;
  const testsDone = test.filter((_, i) => tests[testKey(i)]).length;
  const passed = testsDone === test.length;

  const record = (id: string, r: Rating) => {
    if (!today || !session) return;
    setSaved(session);
    setProgress({ ...progress, [id]: rate(progress[id], r, today) });
  };
  const toggleKnown = (id: string) => {
    if (!today) return;
    const { [id]: prev, ...rest } = progress;
    const next = isLearned(prev) ? rest : { ...progress, [id]: markKnown(today) };
    // A session under way keeps what was played and refills the rest (an untouched one is rebuilt anyway).
    if (saved && saved.day === today && !saved.finished) setSaved(refill(saved, modules, next));
    setProgress(next);
  };
  const changeMinutes = (n: number) => {
    setMinutes(n);
    if (session && !session.finished) setSaved(retime(session, n));
  };
  const more = () => {
    setSaved(fresh());
    toTop();
  };
  const changeLevel = (m: Mode) => {
    setMode(m);
    toTop();
  };
  const finish = () => {
    if (!session) return;
    const entry = { day: session.day, minutes: session.minutes, goal: session.goal, win: session.win };
    setEntries([entry, ...entries].slice(0, 60));
    setSaved({ ...session, finished: true });
  };

  const field =
    "mt-1.5 w-full rounded-control border border-border bg-background px-3 py-2 text-sm placeholder:text-muted-foreground/70";

  const when = (due: string) => (today && due === addDays(today, 1) ? t.tomorrow : t.onDay(shortDay(due)));

  // In the session: open it, then say how it went.
  const sessionRow = (item: PathItem) => {
    const p = progress[item.id];
    const rated = p?.last === today ? p.rating : undefined;
    return (
      <li key={item.id} className={cn("rounded-card border p-3", rated ? "border-tone-mint-line" : "border-border")}>
        <div className="flex items-center gap-3">
          <IconTile {...KIND_ART[item.kind]} />
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-medium">
              <NoteText text={item.title} />
            </span>
            <span className="block font-mono text-[11px] text-muted-foreground">{t.kinds[item.kind]}</span>
          </span>
          <Link
            href={item.href}
            aria-label={`${t.open}: ${item.title}`}
            className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-control border border-border px-3 text-sm font-medium hover:bg-muted"
          >
            {t.open}
            <ArrowRight aria-hidden className="h-4 w-4" />
          </Link>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
          <span className="text-sm text-muted-foreground">{t.how}</span>
          <span className="flex gap-1.5" role="group" aria-label={`${t.how} ${item.title}`}>
            {RATINGS.map((r) => {
              const Face = FACES[r].icon;
              return (
                <button
                  key={r}
                  type="button"
                  aria-pressed={rated === r}
                  onClick={() => record(item.id, r)}
                  className={cn(
                    "inline-flex h-10 items-center gap-1.5 rounded-control border px-2.5 text-sm transition-colors sm:px-3",
                    rated === r ? cn("font-medium", FACES[r].on) : "border-border hover:bg-muted",
                  )}
                >
                  <Face aria-hidden className="h-4.5 w-4.5" />
                  {t.ratings[r]}
                </button>
              );
            })}
          </span>
        </div>
        <p aria-live="polite" className="mt-2 text-xs text-muted-foreground empty:mt-0">
          {rated && p ? (
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays aria-hidden className="h-3.5 w-3.5" />
              {t.saved[rated](when(p.due))}
            </span>
          ) : null}
        </p>
      </li>
    );
  };

  // In the path: open it, or tick it off when it is already known.
  const row = (item: PathItem) => {
    const p = progress[item.id];
    const known = isLearned(p);
    return (
      <li key={item.id} className="flex items-center gap-1 py-1">
        <button
          type="button"
          aria-pressed={known}
          aria-label={t.know(item.title)}
          title={t.know(item.title)}
          onClick={() => toggleKnown(item.id)}
          className="group inline-flex h-10 w-10 shrink-0 items-center justify-center"
        >
          <span
            className={cn(
              "inline-flex h-6 w-6 items-center justify-center rounded-full border transition-colors",
              known ? "border-tone-mint-line bg-tone-mint text-tone-mint-fg" : "border-foreground/40 group-hover:bg-muted",
            )}
          >
            {known && <Check aria-hidden className="h-3.5 w-3.5" />}
          </span>
        </button>
        <Link href={item.href} className="group flex min-h-11 min-w-0 flex-1 items-center gap-3 rounded-control px-2 py-1 hover:bg-muted">
          <IconTile {...KIND_ART[item.kind]} small />
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-medium">
              <NoteText text={item.title} />
            </span>
            <span className="block font-mono text-[11px] text-muted-foreground">
              {t.kinds[item.kind]} · {known ? t.status.learned : p ? t.status.started : t.status.none}
              {p && ` · ${t.next(shortDay(p.due))}`}
            </span>
          </span>
          <ArrowRight aria-hidden className="h-4 w-4 shrink-0 text-muted-foreground" />
        </Link>
      </li>
    );
  };

  return (
    <div ref={top} className="mt-8 scroll-mt-24 space-y-10">
      <div>
        <div className="overflow-hidden rounded-card">
          <HeroArt />
        </div>
        <ol className="mt-3 grid gap-3 sm:grid-cols-3">
          {t.steps.map((step, i) => (
            <li key={i} className="flex items-center gap-3 rounded-card border border-border bg-card p-4 text-sm sm:flex-col sm:items-start">
              <span className="w-28 shrink-0 sm:w-full">
                <StepArt step={i} />
              </span>
              <span>
                <span className="mr-1.5 font-mono text-muted-foreground">{i + 1}.</span>
                {step}
              </span>
            </li>
          ))}
        </ol>
      </div>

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
        {today && chosen === null && <p className="mt-2 text-sm text-muted-foreground">{t.noLevel(names[level])}</p>}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-sm">
          <span className="inline-flex items-center gap-1.5">
            <Trophy aria-hidden className="h-4 w-4" />
            {t.learned(learned, items.length)}
          </span>
          {days > 0 && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-tone-peach px-2.5 py-1 text-tone-peach-fg">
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
      </section>

      <section className="rounded-card border border-border bg-card p-4 sm:p-6">
        <h2 className="flex items-center gap-3 font-display text-2xl">
          <IconTile icon={CalendarDays} tone="lilac" />
          {t.today}
        </h2>
        <div className="mt-4 flex flex-wrap items-end gap-3">
          <div>
            <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <Clock aria-hidden className="h-4 w-4" />
              {t.howLong}
            </p>
            <div className="mt-1.5 flex gap-1.5">
              {LENGTHS.map((n) => (
                <button
                  key={n}
                  type="button"
                  aria-pressed={n === minutes}
                  onClick={() => changeMinutes(n)}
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
        </div>

        {session && (
          <>
            <label className="mt-5 block text-sm font-medium">
              <span className="flex items-center gap-1.5">
                <Target aria-hidden className="h-4 w-4" />
                {t.dayGoal}
              </span>
              <input
                value={session.goal}
                onChange={(e) => setSaved({ ...session, goal: e.target.value })}
                placeholder={t.dayHint}
                className={cn(field, "font-normal")}
              />
            </label>
            {sessionItems.length > 0 && <p className="mt-4 text-sm font-medium">{t.sessionDone(played, sessionItems.length)}</p>}
            <div aria-hidden className="mt-2 h-2 overflow-hidden rounded-full bg-muted">
              <div className="h-full bg-accent-9" style={{ width: `${sessionItems.length ? (played / sessionItems.length) * 100 : 0}%` }} />
            </div>
            <ol className="mt-4 space-y-5">
              {session.blocks.map((b, i) => (
                <li key={b.kind} className="border-t border-border pt-4">
                  <h3 className="flex items-center gap-3 font-medium">
                    <IconTile {...BLOCK_ART[b.kind]} round />
                    <span className="flex-1">
                      {i + 1}. {t.blocks[b.kind].name}
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono text-xs text-muted-foreground">
                      <Clock aria-hidden className="h-3.5 w-3.5" />
                      {t.minutes(b.minutes)}
                    </span>
                  </h3>
                  <p className="mt-2 text-sm text-muted-foreground">{t.blocks[b.kind].how}</p>
                  {b.kind === "technique" && (
                    <Link href={localize("/practice")} className="mt-1 inline-flex min-h-8 items-center gap-1.5 text-sm text-accent-11 underline underline-offset-2">
                      <Dices aria-hidden className="h-4 w-4" />
                      {t.spin}
                    </Link>
                  )}
                  {b.items.length > 0 && (
                    <ul className="mt-3 space-y-2">
                      {b.items.map((id) => {
                        const item = byId.get(id);
                        return item ? sessionRow(item) : null;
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
                        className={cn(field, "rounded-card font-normal")}
                      />
                    </label>
                  )}
                </li>
              ))}
            </ol>
            <div className="mt-4">
              {session.finished ? (
                <div className="flex flex-wrap items-center gap-3">
                  <p role="status" className="inline-flex items-center gap-2 rounded-control border border-tone-mint-line bg-tone-mint px-3 py-2 text-sm font-medium text-tone-mint-fg">
                    <PartyPopper aria-hidden className="h-5 w-5" />
                    {t.finished}
                  </p>
                  <button type="button" onClick={more} className="h-10 rounded-control border border-border px-4 text-sm font-medium hover:bg-muted">
                    {t.more}
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={finish}
                  className="inline-flex h-10 items-center gap-2 rounded-control bg-accent-9 px-4 text-sm font-medium text-accent-contrast hover:opacity-90"
                >
                  <Check aria-hidden className="h-4 w-4" />
                  {t.finish}
                </button>
              )}
            </div>
          </>
        )}
      </section>

      <section>
        <h2 className="flex items-center gap-3 font-display text-2xl">
          <IconTile icon={Route} tone="mint" />
          {t.modules}
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">{t.pathHelp}</p>
        <ol className="mt-5">
          {modules.map((m, i) => {
            const isCurrent = m.id === current?.id;
            const open = opened[m.id] ?? isCurrent;
            const n = m.items.filter((x) => isLearned(progress[x.id])).length;
            const complete = moduleDone(m, progress);
            const Icon = complete ? Check : moduleIcon(m.id);
            return (
              <li key={m.id} className="relative flex gap-3 pb-3 sm:gap-4">
                {/* The road to the next stop. */}
                <span aria-hidden className={cn("absolute bottom-0 left-5 top-4 border-l-2 border-dashed sm:left-6", complete ? "border-tone-mint-line" : "border-foreground/25")} />
                <span
                  aria-hidden
                  className={cn(
                    "relative mt-4 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 sm:h-12 sm:w-12",
                    complete
                      ? "border-tone-mint-line bg-tone-mint text-tone-mint-fg"
                      : isCurrent
                        ? "border-foreground bg-tone-lilac text-tone-lilac-fg"
                        : "border-border bg-card text-muted-foreground",
                  )}
                >
                  <Icon className="h-5 w-5" />
                </span>
                <div className={cn("min-w-0 flex-1 rounded-card border bg-card", isCurrent ? "border-accent-9" : "border-border")}>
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
                    {complete ? t.done : isCurrent ? `${t.now} · ${n}/${m.items.length}` : `${n}/${m.items.length}`}
                  </span>
                  <ChevronDown aria-hidden className={cn("h-4 w-4 shrink-0 transition-transform", open && "rotate-180")} />
                </button>
                {open && <ul className="divide-y divide-border border-t border-border px-2 pb-2 sm:px-4">{m.items.map(row)}</ul>}
                </div>
              </li>
            );
          })}
        </ol>
        {/* The road ends at the test right below. */}
        <p className="flex items-center gap-3 text-sm font-medium sm:gap-4">
          <span aria-hidden className="inline-flex h-10 w-10 items-center justify-center rounded-full border-2 border-tone-peach-line bg-tone-peach text-tone-peach-fg sm:h-12 sm:w-12">
            <Flag className="h-5 w-5" />
          </span>
          {t.test}
        </p>
      </section>

      <section className="rounded-card border border-border bg-card p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-0 flex-1 basis-60">
            <h2 className="flex items-center gap-3 font-display text-2xl">
              <IconTile icon={Flag} tone="peach" />
              {t.test}
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">{t.testHelp}</p>
            <p aria-live="polite" className="mt-2 font-mono text-xs text-muted-foreground">
              {t.testCount(testsDone, test.length)}
            </p>
          </div>
          <TestArt done={testsDone} total={test.length} />
        </div>
        <ul className="mt-4 space-y-3">
          {test.map((text, i) => (
            <li key={i}>
              <label className="flex min-h-10 cursor-pointer items-center gap-3 text-sm">
                <input
                  type="checkbox"
                  checked={tests[testKey(i)] ?? false}
                  onChange={(e) => setTests({ ...tests, [testKey(i)]: e.target.checked })}
                  className="h-5 w-5 shrink-0 cursor-pointer"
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
              onClick={() => changeLevel((level + 1) as Mode)}
              className="mt-5 inline-flex h-10 items-center gap-2 rounded-control bg-accent-9 px-4 text-sm font-medium text-accent-contrast hover:opacity-90"
            >
              <Trophy aria-hidden className="h-4 w-4" />
              {t.advance(names[(level + 1) as Mode])}
            </button>
          ) : (
            <p className="mt-5 text-sm font-medium">{t.last}</p>
          ))}
      </section>

      <section>
        <h2 className="flex items-center gap-3 font-display text-2xl">
          <IconTile icon={NotebookPen} tone="butter" />
          {t.journal}
        </h2>
        <label className="mt-3 block text-sm font-medium">
              <span className="flex items-center gap-1.5">
                <Target aria-hidden className="h-4 w-4" />
                {t.weekGoal}
              </span>
              <input value={week} onChange={(e) => setWeek(e.target.value)} placeholder={t.weekHint} className={cn(field, "font-normal")} />
        </label>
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
          <div className="mt-5 flex flex-col items-center gap-2 text-center">
            <JournalArt />
            <p className="text-sm text-muted-foreground">{t.journalEmpty}</p>
          </div>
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
