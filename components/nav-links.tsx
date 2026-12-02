"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { defineMessages } from "@/lib/i18n";
import { useLocalizedHref, useMessages } from "@/components/locale-provider";

const messages = defineMessages({
  en: { path: "Path", lessons: "Lessons", songs: "Songs", licks: "Licks", practice: "Practice", chordId: "Chord ID", chordIdShort: "Chord ID" },
  pt: { path: "Trilha", lessons: "Lições", songs: "Músicas", licks: "Licks", practice: "Prática", chordId: "Identificar acorde", chordIdShort: "Acordes" },
  es: { path: "Ruta", lessons: "Lecciones", songs: "Canciones", licks: "Licks", practice: "Práctica", chordId: "Identificar acorde", chordIdShort: "Acordes" },
});

// `short` is shown below sm, where the links share one phone-width row.
const links = [
  { path: "/path", key: "path" },
  { path: "/lessons", key: "lessons" },
  { path: "/songs", key: "songs" },
  { path: "/licks", key: "licks" },
  { path: "/practice", key: "practice" },
  { path: "/chord-id", key: "chordId", short: "chordIdShort" },
] as const;

export function NavLinks() {
  const pathname = usePathname();
  const t = useMessages(messages);
  const localize = useLocalizedHref();

  return (
    <>
      {links.map((link) => {
        const href = localize(link.path);
        const label = t[link.key];
        const short = "short" in link ? t[link.short] : null;
        const active = pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cn(
              // Below xl the links share the full-width row equally.
              "flex-1 whitespace-nowrap rounded-control px-1 py-1.5 text-center text-[13px] transition-colors sm:px-3 sm:text-sm xl:flex-none dark:sm:px-3.5",
              active
                ? "bg-muted font-medium text-foreground"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {short ? (
              <>
                <span className="sm:hidden">{short}</span>
                <span className="hidden sm:inline">{label}</span>
              </>
            ) : (
              label
            )}
          </Link>
        );
      })}
    </>
  );
}
