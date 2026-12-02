import type { MDXComponents } from "mdx/types";
import { ArpeggioExplorer } from "@/components/mdx/arpeggio-explorer";
import { StaffNotes } from "@/components/mdx/staff-notes";
import { NoteCards } from "@/components/mdx/note-cards";
import { RhythmReader } from "@/components/mdx/rhythm-reader";
import { MelodyReader } from "@/components/mdx/melody-reader";
import { Fretboard } from "@/components/mdx/fretboard";
import { CompingPlayer } from "@/components/mdx/comping-player";
import { Level } from "@/components/mdx/level-block";
import { LickEmbed } from "@/components/mdx/lick-embed";
import { QuartalExplorer } from "@/components/mdx/quartal-explorer";
import { HarmonicFieldExplorer } from "@/components/mdx/harmonic-field-explorer";
import { IntervalExplorer } from "@/components/mdx/interval-explorer";
import { ChordDiagram } from "@/components/mdx/chord-diagram";
import { DimChordPositions } from "@/components/mdx/dim-chord-positions";
import { DimOverDominants } from "@/components/mdx/dim-over-dominants";
import { Drop2Diatonic } from "@/components/mdx/drop-2-diatonic";
import { Drop2Explorer } from "@/components/mdx/drop-2-explorer";
import { Drop2Progression } from "@/components/mdx/drop-2-progression";
import { Drop3Explorer } from "@/components/mdx/drop-3-explorer";
import { ScaleExplorer } from "@/components/mdx/scale-explorer";
import { ShellVoicingExplorer } from "@/components/mdx/shell-voicing-explorer";
import { SongChart } from "@/components/mdx/song-chart";
import { SuperimpositionExplorer } from "@/components/mdx/superimposition-explorer";
import { TetradChordExplorer } from "@/components/mdx/tetrad-chord-explorer";
import { WalkingBassExplorer } from "@/components/mdx/walking-bass-explorer";

export function useMDXComponents(components: MDXComponents): MDXComponents {
  return {
    // Wide tables scroll on their own instead of widening the whole page.
    table: (props) => (
      <div className="overflow-x-auto">
        <table {...props} />
      </div>
    ),
    ArpeggioExplorer,
    Fretboard,
    MelodyReader,
    RhythmReader,
    NoteCards,
    StaffNotes,
    CompingPlayer,
    Level,
    LickEmbed,
    QuartalExplorer,
    HarmonicFieldExplorer,
    IntervalExplorer,
    ChordDiagram,
    DimChordPositions,
    DimOverDominants,
    Drop2Diatonic,
    Drop2Explorer,
    Drop2Progression,
    Drop3Explorer,
    ScaleExplorer,
    ShellVoicingExplorer,
    SongChart,
    SuperimpositionExplorer,
    TetradChordExplorer,
    WalkingBassExplorer,
    ...components,
  };
}
