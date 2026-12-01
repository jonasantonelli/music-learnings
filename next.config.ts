import type { NextConfig } from "next";
import createMDX from "@next/mdx";

const nextConfig: NextConfig = {
  pageExtensions: ["ts", "tsx", "md", "mdx"],
  // The desktop app (electron/) runs Next's self-contained server; the web
  // deploy keeps the default output.
  // The tracing root is pinned so server.js lands at the top of the
  // standalone folder even when a parent directory has its own lockfile.
  ...(process.env.NEXT_OUTPUT === "standalone" && {
    output: "standalone",
    outputFileTracingRoot: process.cwd(),
  }),
  // Lessons moved when the menu was regrouped (jazz-scales split into the
  // melodic and harmonic minor families, drop 2 lessons into their own
  // section); keep the old URLs working.
  async redirects() {
    const lessons = "/:lang/lessons";
    return [
      {
        source: `${lessons}/scales/jazz-scales/:slug(melodic-minor|dorian-b2|lydian-augmented|lydian-b7|mixolydian-b6|locrian-natural-2|altered)`,
        destination: `${lessons}/scales/melodic-minor/:slug`,
        permanent: true,
      },
      {
        source: `${lessons}/scales/jazz-scales/melodic-minor/:slug`,
        destination: `${lessons}/scales/melodic-minor/:slug`,
        permanent: true,
      },
      {
        source: `${lessons}/scales/jazz-scales/:slug(harmonic-minor|mixolydian-b9-b13)`,
        destination: `${lessons}/scales/harmonic-minor/:slug`,
        permanent: true,
      },
      ...["voicings", "diatonic", "ii-v-i"].map((slug) => ({
        source: `${lessons}/harmony/drop-2-${slug}`,
        destination: `${lessons}/harmony/drop-2/${slug}`,
        permanent: true,
      })),
    ];
  },
  experimental: {
    // The root layout lives under app/[lang], so unmatched URLs need a
    // standalone 404 (app/global-not-found.tsx).
    globalNotFound: true,
  },
};

const withMDX = createMDX({
  options: {
    // Plugins are referenced by name so the config stays serializable for Turbopack.
    remarkPlugins: ["remark-frontmatter", "remark-gfm"],
  },
});

export default withMDX(nextConfig);
