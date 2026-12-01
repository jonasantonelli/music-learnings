import type { TreeNode } from "./content";
import type { Level } from "./schema";

/**
 * Helpers for filtering by Modo (ADR 0001). Everything here is computed at
 * build time and written into the static HTML as data attributes; CSS picks
 * what shows for the reader's Modo.
 */

/** How many items sit above each Modo: { 1: levels 2–3, 2: level 3 }. Modo 3 hides nothing. */
export type AboveCounts = { 1: number; 2: number };

export function aboveCounts(levels: Level[]): AboveCounts {
  return {
    1: levels.filter((l) => l > 1).length,
    2: levels.filter((l) => l > 2).length,
  };
}

/** Every lesson level under a tree node (a lesson counts as itself). */
export function levelsUnder(node: TreeNode): Level[] {
  if (node.kind === "lesson") return [node.lesson.frontmatter.level];
  return node.children.flatMap(levelsUnder);
}

/**
 * A section is as easy as its easiest lesson: it shows for every Modo that
 * reaches at least one of its lessons.
 */
export function minLevel(node: TreeNode): Level {
  return Math.min(...levelsUnder(node)) as Level;
}

/**
 * What a group hides at its own level, per Modo: its direct lessons above the
 * Modo, plus every lesson of a subgroup hidden whole (minLevel above the
 * Modo). A subgroup only partly hidden shows its own "+ N" instead, so
 * nothing is counted twice.
 */
export function groupAboveCounts(children: TreeNode[]): AboveCounts {
  const count = (mode: 1 | 2) =>
    children.reduce((n, c) => {
      if (c.kind === "lesson") return n + (c.lesson.frontmatter.level > mode ? 1 : 0);
      return n + (minLevel(c) > mode ? levelsUnder(c).length : 0);
    }, 0);
  return { 1: count(1), 2: count(2) };
}

/** Per-Modo value of a count, e.g. how many lessons a reader in each Modo sees. */
export function countsByMode(levels: Level[]): { 1: number; 2: number; 3: number } {
  return {
    1: levels.filter((l) => l <= 1).length,
    2: levels.filter((l) => l <= 2).length,
    3: levels.length,
  };
}
