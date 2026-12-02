import { getAllLessons } from "./content";
import { getAllLicks } from "./licks";
import { getAllSongs } from "./songs";
import type { Locale } from "./i18n";
import type { Level } from "./schema";
import type { PlanItem } from "./study-plan";

type Text = Record<Locale, string>;
const tx = (en: string, pt: string, es: string): Text => ({ en, pt, es });

/** "lesson:harmony/shell-voicings", "song:so-what" or "lick:green-blues-i-iv". */
type ModuleDef = { id: string; title: Text; goal: Text; items: string[] };
type LevelDef = { level: Level; modules: ModuleDef[]; test: Text[] };

/**
 * The study path, in order. An unknown reference fails the build. Content of a
 * level that no module lists is added to a closing "more" module, so new
 * lessons never go missing from the path.
 */
const PATH: LevelDef[] = [
  {
    level: 1,
    modules: [
      {
        id: "1-neck",
        title: tx("Know the neck", "Conhecer o braço", "Conocer el mástil"),
        goal: tx("Find any note and play your first scale.", "Achar qualquer nota e tocar a primeira escala.", "Encontrar cualquier nota y tocar tu primera escala."),
        items: ["lesson:fundamentals/notes-and-intervals", "lesson:scales/pentatonic/minor-pentatonic", "lesson:scales/pentatonic/major-pentatonic", "song:so-what"],
      },
      {
        id: "1-blues",
        title: tx("The blues", "O blues", "El blues"),
        goal: tx("Play the 12-bar form and improvise on it.", "Tocar a forma de 12 compassos e improvisar nela.", "Tocar la forma de 12 compases e improvisar en ella."),
        items: ["lesson:scales/pentatonic/blues-scale", "lesson:harmony/twelve-bar-blues", "lick:green-blues-i-iv", "lick:wes-blues-ii-v", "song:equinox", "song:mr-pc"],
      },
      {
        id: "1-major",
        title: tx("Major scale and modes", "Escala maior e modos", "Escala mayor y modos"),
        goal: tx("Hear and play the four most used modes.", "Ouvir e tocar os quatro modos mais usados.", "Escuchar y tocar los cuatro modos más usados."),
        items: ["lesson:scales/greek-modes/ionian", "lesson:scales/greek-modes/dorian", "lesson:scales/greek-modes/mixolydian", "lesson:scales/greek-modes/aeolian", "song:maiden-voyage"],
      },
      {
        id: "1-chords",
        title: tx("Chords and comping", "Acordes e acompanhamento", "Acordes y acompañamiento"),
        goal: tx("Comp a ii-V-I with three-note chords.", "Acompanhar um ii-V-I com acordes de três notas.", "Acompañar un ii-V-I con acordes de tres notas."),
        items: ["lesson:harmony/shell-voicings", "lesson:harmony/harmonic-field", "song:blue-bossa", "song:autumn-leaves"],
      },
      {
        id: "1-solo",
        title: tx("First solos", "Primeiros solos", "Primeros solos"),
        goal: tx("Make the chords heard in your solo.", "Fazer os acordes aparecerem no seu solo.", "Hacer que los acordes se oigan en tu solo."),
        items: ["lesson:arpeggios/triads", "lesson:arpeggios/tetrads", "lick:parker-3-to-flat-9", "lick:v-i-flat-9-resolution", "lick:parker-enclosure-to-the-third", "lick:bebop-dominant-descent", "lick:benson-pentatonic-ii-v"],
      },
    ],
    test: [
      tx("Play Autumn Leaves from start to end in shell voicings, without stopping.", "Tocar Autumn Leaves do começo ao fim em shell voicings, sem parar.", "Tocar Autumn Leaves de principio a fin en shell voicings, sin parar."),
      tx("Improvise one chorus of minor blues.", "Improvisar um chorus de blues menor.", "Improvisar un chorus de blues menor."),
      tx("Name the ii-V-I of four keys from memory.", "Dizer de cabeça o ii-V-I de quatro tons.", "Decir de memoria el ii-V-I de cuatro tonalidades."),
    ],
  },
  {
    level: 2,
    modules: [
      {
        id: "2-modes",
        title: tx("All modes, all sevenths", "Todos os modos e tétrades", "Todos los modos y cuatríadas"),
        goal: tx("Complete the seven modes and the chord shapes.", "Completar os sete modos e as formas de acorde.", "Completar los siete modos y las formas de acorde."),
        items: ["lesson:scales/greek-modes/phrygian", "lesson:scales/greek-modes/lydian", "lesson:scales/greek-modes/locrian", "lesson:harmony/tetrad-chords", "song:tune-up", "song:just-friends"],
      },
      {
        id: "2-lines",
        title: tx("Lines that show the harmony", "Linhas que mostram a harmonia", "Líneas que muestran la armonía"),
        goal: tx("Connect chords with guide tones and enclosures.", "Ligar acordes com notas-guia e enclosures.", "Unir acordes con notas guía y enclosures."),
        items: ["lesson:arpeggios/guide-tones", "lesson:arpeggios/enclosures", "lick:guide-tones-major-ii-v-i", "lick:guide-tones-minor-ii-v-i", "lick:guide-tones-autumn-leaves", "lick:guide-tones-jazz-blues", "lick:chromatic-approach-from-below", "lick:enclosure-scale-above-chromatic-below", "lick:enclosure-thirds-ii-v-i", "lick:enclosure-double-chromatic", "song:there-will-never-be-another-you", "song:solar"],
      },
      {
        id: "2-comping",
        title: tx("Rhythm and bass", "Ritmo e baixo", "Ritmo y bajo"),
        goal: tx("Swing a tune with chords alone, or with a walking line.", "Fazer uma música balançar só com acordes, ou com walking bass.", "Hacer que un tema swinguee solo con acordes, o con walking bass."),
        items: ["lesson:harmony/comping-rhythms", "lesson:bass-lines/walking-bass", "song:days-of-wine-and-roses", "song:corcovado", "song:the-girl-from-ipanema"],
      },
      {
        id: "2-drop2",
        title: tx("Drop 2 and drop 3", "Drop 2 e drop 3", "Drop 2 y drop 3"),
        goal: tx("Move four-note chords smoothly.", "Conduzir acordes de quatro notas com suavidade.", "Conducir acordes de cuatro notas con suavidad."),
        items: ["lesson:harmony/drop-2/voicings", "lesson:harmony/drop-2/ii-v-i", "lesson:harmony/drop-2/diatonic", "lesson:harmony/drop-2/drop-3", "song:all-the-things-you-are", "song:in-a-sentimental-mood"],
      },
      {
        id: "2-minor",
        title: tx("Minor keys", "Tons menores", "Tonalidades menores"),
        goal: tx("Play the minor ii-V-i with confidence.", "Tocar o ii-V-i menor com segurança.", "Tocar el ii-V-i menor con seguridad."),
        items: ["lesson:scales/harmonic-minor/harmonic-minor", "lesson:scales/harmonic-minor/mixolydian-b9-b13", "lick:parker-minor-diminished", "lick:minor-harmonic-descent", "lick:martino-minor-conversion", "song:beautiful-love", "song:alone-together", "song:softly-as-in-a-morning-sunrise", "song:black-orpheus", "song:insensatez", "song:footprints"],
      },
      {
        id: "2-bebop",
        title: tx("Bebop", "Bebop", "Bebop"),
        goal: tx("Play bebop phrases over rhythm changes.", "Tocar frases de bebop sobre rhythm changes.", "Tocar frases de bebop sobre rhythm changes."),
        items: ["lesson:harmony/rhythm-changes", "lesson:scales/bebop-scales/bebop-dominant", "lesson:scales/bebop-scales/bebop-major", "lesson:scales/bebop-scales/bebop-dorian", "lesson:scales/bebop-scales/bebop-melodic-minor", "lick:parker-triplet-turns", "lick:turnaround-diminished-chain", "lick:tritone-sub-line", "lick:pass-3-to-9-flat-9", "lick:metheny-triad-pairs", "lick:stern-sixteenth-launch"],
      },
    ],
    test: [
      tx("Comp All the Things You Are in drop 2, moving each chord as little as possible.", "Acompanhar All the Things You Are em drop 2, mexendo o mínimo entre os acordes.", "Acompañar All the Things You Are en drop 2, moviendo lo mínimo entre acordes."),
      tx("Play one chorus of walking bass on Solar.", "Tocar um chorus de walking bass em Solar.", "Tocar un chorus de walking bass en Solar."),
      tx("Solo on Tune Up so the key changes are heard with no backing track.", "Solar em Tune Up fazendo as mudanças de tom aparecerem sem base.", "Improvisar en Tune Up haciendo oír los cambios de tonalidad sin base."),
    ],
  },
  {
    level: 3,
    modules: [
      {
        id: "3-melodic",
        title: tx("Melodic minor", "Menor melódica", "Menor melódica"),
        goal: tx("Use the melodic minor modes on real chords.", "Usar os modos da menor melódica em acordes reais.", "Usar los modos de la menor melódica en acordes reales."),
        items: ["lesson:scales/melodic-minor/melodic-minor", "lesson:scales/melodic-minor/altered", "lesson:scales/melodic-minor/lydian-b7", "lesson:scales/melodic-minor/locrian-natural-2", "lesson:scales/melodic-minor/dorian-b2", "lesson:scales/melodic-minor/lydian-augmented", "lesson:scales/melodic-minor/mixolydian-b6", "song:stella-by-starlight", "song:nardis"],
      },
      {
        id: "3-symmetric",
        title: tx("Dominant colors", "Cores do dominante", "Colores del dominante"),
        goal: tx("Choose the tension you want on a V7.", "Escolher a tensão que você quer num V7.", "Elegir la tensión que quieres en un V7."),
        items: ["lesson:scales/symmetric/diminished", "lesson:scales/symmetric/whole-tone", "lesson:arpeggios/dim-over-dominants", "lesson:arpeggios/arpeggio-superimposition", "lesson:arpeggios/upper-structures", "lick:scofield-side-slip", "song:blue-in-green"],
      },
      {
        id: "3-modern",
        title: tx("Modern harmony", "Harmonia moderna", "Armonía moderna"),
        goal: tx("Play quartal chords and Coltrane's key cycles.", "Tocar acordes quartais e os ciclos de Coltrane.", "Tocar acordes cuartales y los ciclos de Coltrane."),
        items: ["lesson:harmony/quartal-voicings", "lesson:harmony/coltrane-changes", "lick:guide-tones-giant-steps", "song:naima", "song:have-you-met-miss-jones", "song:countdown", "song:giant-steps"],
      },
    ],
    test: [
      tx("Solo on Giant Steps at 160 bpm with chord tones and approach notes.", "Solar em Giant Steps a 160 bpm com notas do acorde e aproximações.", "Improvisar en Giant Steps a 160 bpm con notas del acorde y aproximaciones."),
      tx("Play one ballad as a solo guitar piece, melody and chords together.", "Tocar uma balada em guitarra solo, melodia e acordes juntos.", "Tocar una balada en guitarra sola, melodía y acordes juntos."),
      tx("Take one standard and reharmonize eight bars.", "Pegar um standard e rearmonizar oito compassos.", "Tomar un standard y rearmonizar ocho compases."),
    ],
  },
];

const MORE: { title: Text; goal: Text } = {
  title: tx("More at this level", "Mais deste nível", "Más de este nivel"),
  goal: tx("Round off the level.", "Completar o nível.", "Completar el nivel."),
};

export type PathItem = PlanItem & { title: string; href: string };
export type PathModule = { id: string; title: string; goal: string; items: PathItem[] };
export type PathLevel = { level: Level; modules: PathModule[]; test: string[] };

export function getStudyPath(lang: Locale): PathLevel[] {
  const items = new Map<string, PathItem>();
  for (const l of getAllLessons(lang)) {
    const slug = l.slug.join("/");
    const id = `lesson:${slug}`;
    items.set(id, {
      id,
      kind: "lesson",
      level: l.frontmatter.level,
      technique: slug.startsWith("scales/") || slug === "arpeggios/triads" || slug === "arpeggios/tetrads",
      title: l.frontmatter.title,
      href: l.href,
    });
  }
  for (const s of getAllSongs(lang)) {
    const id = `song:${s.slug}`;
    items.set(id, { id, kind: "song", level: s.frontmatter.level, technique: false, title: s.frontmatter.title, href: s.href });
  }
  for (const l of getAllLicks(lang)) {
    const id = `lick:${l.slug}`;
    items.set(id, { id, kind: "lick", level: l.level, technique: false, title: l.title[lang], href: l.href });
  }

  const placed = new Set<string>();
  return PATH.map(({ level, modules, test }) => {
    const out = modules.map((m): PathModule => ({
      id: m.id,
      title: m.title[lang],
      goal: m.goal[lang],
      items: m.items.map((id) => {
        const item = items.get(id);
        if (!item) throw new Error(`Study path: unknown item "${id}" in ${m.id}`);
        if (item.level !== level) throw new Error(`Study path: "${id}" is level ${item.level}, listed in ${m.id}`);
        if (placed.has(id)) throw new Error(`Study path: "${id}" is listed twice`);
        placed.add(id);
        return item;
      }),
    }));
    const rest = [...items.values()].filter((i) => i.level === level && !placed.has(i.id));
    if (rest.length > 0) out.push({ id: `${level}-more`, title: MORE.title[lang], goal: MORE.goal[lang], items: rest });
    return { level, modules: out, test: test.map((x) => x[lang]) };
  });
}
