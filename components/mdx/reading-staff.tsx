"use client";

import { useEffect, useRef, useState } from "react";

/** Plain staff notation (no tab) drawn from ABC with abcjs, in the browser only. */
export function ReadingStaff({ abc, label, big = false }: { abc: string; label: string; big?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => setWidth(Math.round(entry.contentRect.width / 20) * 20));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el || width === 0) return;
    let cancelled = false;
    void import("abcjs").then((abcjs) => {
      if (cancelled) return;
      abcjs.renderAbc(el, abc, {
        add_classes: true,
        foregroundColor: "currentColor",
        staffwidth: big ? 90 : Math.max(240, width - 20),
        scale: big ? 1.7 : 1,
        paddingleft: 0,
        paddingright: 0,
        paddingtop: 8,
        paddingbottom: 8,
        ariaLabel: label,
        selectTypes: false,
      });
    });
    return () => {
      cancelled = true;
    };
  }, [abc, big, label, width]);

  // White paper in both themes, like the lick staff.
  return (
    <div className="lick-paper flex min-h-36 items-center justify-center rounded-card px-3 py-2">
      <div ref={ref} className={big ? "w-44 [&_svg]:mx-auto" : "w-full [&_.abcjs-lyric]:[font-family:inherit]"} />
    </div>
  );
}
