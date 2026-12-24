import localFont from "next/font/local";

/**
 * The old design's font (Hanken Grotesk, SIL OFL 1.1, Latin subset). Imported only by OldHome so the
 * default site doesn't load it. Bundled, because downloading it from Google kept failing Vercel builds.
 */
export const hankenGrotesk = localFont({
  src: "./HankenGrotesk-latin.woff2",
  variable: "--font-hanken",
  weight: "400 700",
  display: "swap",
});
