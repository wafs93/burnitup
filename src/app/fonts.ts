import localFont from "next/font/local";

/**
 * All site fonts, in one place.
 *
 * BURN IT UP! programme: Anton (display) + Archivo (body). Keep as is.
 *
 * Fit For Purpose (parent): TEMPORARY choice until the official brand fonts
 * are supplied. To swap, drop the new .woff2 files in src/fonts and change
 * the two `src` paths below. The CSS variables (--font-parent-display and
 * --font-parent-body) stay the same, so nothing else needs to change.
 */

export const anton = localFont({
  src: "../fonts/anton.woff2",
  variable: "--font-anton",
  display: "swap",
  weight: "400",
});

export const archivo = localFont({
  src: "../fonts/archivo.woff2",
  variable: "--font-archivo",
  display: "swap",
  weight: "100 900",
});

/** Parent display font (headings). Fraunces, SIL Open Font License. */
export const parentDisplay = localFont({
  src: "../fonts/fraunces.woff2",
  variable: "--font-parent-display",
  display: "swap",
  weight: "300 700",
});

/** Parent body font. Shares Archivo with BURN IT UP! to keep the two identities related. */
export const parentBody = localFont({
  src: "../fonts/archivo.woff2",
  variable: "--font-parent-body",
  display: "swap",
  weight: "100 900",
});

export const fontVariables = [anton.variable, archivo.variable, parentDisplay.variable, parentBody.variable].join(" ");
