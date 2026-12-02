import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { StudyPath } from "@/components/study-path";
import { getStudyPath } from "@/lib/study-path";
import { defineMessages, hasLocale } from "@/lib/i18n";

// Every technique below was read at its source; keep it that way when adding one.
const SOURCES = {
  berklee: "https://pulse.berklee.edu/content/public/pub_unit_assets/Casio_Video_Series/video_2/Lesson2_practicing_technique.pdf",
  berkleeGoals: "https://pulse.berklee.edu/content/public/pub_unit_assets/Casio_Video_Series/video_1/Lesson1_planning_practice_routine.pdf",
  texas: "https://cml.music.utexas.edu/online-resources/intelligent-music-practice/10-tips-for-effective-practice",
  duke: "https://www.musicmark.org.uk/news/8-things-top-practicers-do-differently",
  usc: "https://music.usc.edu/?p=19283",
  carter: "https://pmc.ncbi.nlm.nih.gov/articles/PMC4989027",
};

type Technique = { text: string; source: string; href: string };

const messages = defineMessages<{
  title: string;
  badge: string;
  description: string;
  intro: string;
  local: string;
  why: string;
  techniques: Technique[];
  note: string;
}>({
  en: {
    title: "Study Path",
    badge: "Study plan",
    description: "A study plan that follows your level: a session for today, what to review and when you're ready to move up.",
    intro: "Pick your level and how much time you have. The path builds today's session, brings back what you need to review and shows when you're ready to move up.",
    local: "Your progress is saved in this browser only.",
    why: "Where the method comes from",
    techniques: [
      { text: "Set a goal for the week and one for each session, and keep a journal.", source: "Berklee", href: SOURCES.berkleeGoals },
      { text: "Start with warm-up and technique, about ¼ to ⅓ of the time.", source: "Berklee", href: SOURCES.berklee },
      { text: "Rotate goals in short blocks, and end by naming what you can do now.", source: "University of Texas at Austin", href: SOURCES.texas },
      { text: "Find the exact error, change the tempo, repeat until it's stable. In a study of 17 pianists, the best ones the next day did this.", source: "Duke et al., via Music Mark", href: SOURCES.duke },
      { text: "A short session every day beats one long one a week. Play slowly, with a metronome, and record yourself.", source: "USC Thornton", href: SOURCES.usc },
      { text: "Switching between pieces can help memory. A study of 10 clarinetists found a small effect, not the same for every judge.", source: "Carter and Grahn", href: SOURCES.carter },
    ],
    note: "The review dates (1, 3, 7, 14 and 30 days) and the order of the modules are this site's own choices.",
  },
  pt: {
    title: "Trilha",
    badge: "Plano de estudo",
    description: "Um plano de estudo que acompanha o seu nível: a sessão de hoje, o que revisar e quando subir.",
    intro: "Escolha seu nível e quanto tempo você tem. A trilha monta a sessão de hoje, traz de volta o que precisa de revisão e mostra quando você está pronto para subir.",
    local: "Seu progresso fica salvo só neste navegador.",
    why: "De onde vem o método",
    techniques: [
      { text: "Ter um objetivo para a semana e um para cada sessão, e manter um diário.", source: "Berklee", href: SOURCES.berkleeGoals },
      { text: "Começar com aquecimento e técnica, de ¼ a ⅓ do tempo.", source: "Berklee", href: SOURCES.berklee },
      { text: "Alternar objetivos em blocos curtos e terminar dizendo o que você já consegue fazer.", source: "Universidade do Texas em Austin", href: SOURCES.texas },
      { text: "Achar o erro exato, mudar o andamento e repetir até firmar. Num estudo com 17 pianistas, foi o que fizeram os melhores no dia seguinte.", source: "Duke e colegas, via Music Mark", href: SOURCES.duke },
      { text: "Um pouco todo dia vale mais que muito uma vez por semana. Toque devagar, com metrônomo, e grave-se.", source: "USC Thornton", href: SOURCES.usc },
      { text: "Alternar peças pode ajudar a memória. Um estudo com 10 clarinetistas achou um efeito pequeno, que variou entre os avaliadores.", source: "Carter e Grahn", href: SOURCES.carter },
    ],
    note: "Os prazos de revisão (1, 3, 7, 14 e 30 dias) e a ordem dos módulos são escolhas deste site.",
  },
  es: {
    title: "Ruta de estudio",
    badge: "Plan de estudio",
    description: "Un plan de estudio que sigue tu nivel: la sesión de hoy, qué repasar y cuándo subir.",
    intro: "Elige tu nivel y cuánto tiempo tienes. La ruta arma la sesión de hoy, trae de vuelta lo que necesitas repasar y muestra cuándo estás listo para subir.",
    local: "Tu progreso se guarda solo en este navegador.",
    why: "De dónde viene el método",
    techniques: [
      { text: "Tener un objetivo para la semana y uno para cada sesión, y llevar un diario.", source: "Berklee", href: SOURCES.berkleeGoals },
      { text: "Empezar con calentamiento y técnica, de ¼ a ⅓ del tiempo.", source: "Berklee", href: SOURCES.berklee },
      { text: "Alternar objetivos en bloques cortos y terminar diciendo qué puedes hacer ya.", source: "Universidad de Texas en Austin", href: SOURCES.texas },
      { text: "Encontrar el error exacto, cambiar el tempo y repetir hasta afianzarlo. En un estudio con 17 pianistas, fue lo que hicieron los mejores al día siguiente.", source: "Duke y colegas, vía Music Mark", href: SOURCES.duke },
      { text: "Un poco cada día vale más que mucho una vez por semana. Toca despacio, con metrónomo, y grábate.", source: "USC Thornton", href: SOURCES.usc },
      { text: "Alternar piezas puede ayudar a la memoria. Un estudio con 10 clarinetistas halló un efecto pequeño, que varió entre los jueces.", source: "Carter y Grahn", href: SOURCES.carter },
    ],
    note: "Los plazos de repaso (1, 3, 7, 14 y 30 días) y el orden de los módulos son decisiones de este sitio.",
  },
});

export async function generateMetadata({ params }: PageProps<"/[lang]/path">) {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  return { title: `${messages[lang].title} — Music Learnings`, description: messages[lang].description };
}

export default async function PathPage({ params }: PageProps<"/[lang]/path">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = messages[lang];

  return (
    <>
      <SiteHeader lang={lang} />
      <main className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 sm:py-16">
        <div className="inline-flex items-center gap-2 rounded-full bg-tone-lilac px-3 py-1 text-xs font-medium text-tone-lilac-fg">
          <span className="h-1.5 w-1.5 rounded-full bg-current" />
          {t.badge}
        </div>
        <h1 className="mt-5 font-display text-4xl sm:text-5xl">{t.title}</h1>
        <p className="mt-4 text-base text-muted-foreground sm:text-lg">{t.intro}</p>
        <p className="mt-2 text-sm text-muted-foreground">{t.local}</p>

        <StudyPath path={getStudyPath(lang)} />

        <section className="mt-12 border-t border-border pt-8">
          <h2 className="font-display text-2xl">{t.why}</h2>
          <ul className="mt-4 space-y-3 text-sm">
            {t.techniques.map((x) => (
              <li key={x.text}>
                {x.text}{" "}
                <a href={x.href} target="_blank" rel="noreferrer" className="text-accent-11 underline underline-offset-2">
                  {x.source}
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm text-muted-foreground">{t.note}</p>
        </section>
      </main>
    </>
  );
}
