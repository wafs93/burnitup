import localFont from "next/font/local";

/**
 * All site fonts, in one place.
 *
 * BURN IT UP! programme: Anton (display) + Archivo (body). Keep as is.
 *
 * Fit For Purpose (parent): Rubik, chosen to match the rounded lettering of
 * the official logo. To swap, drop the new .woff2 files in src/fonts and change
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

/** Parent display font (headings). Rubik, SIL Open Font License. */
export const parentDisplay = localFont({
  src: "../fonts/rubik.woff2",
  variable: "--font-parent-display",
  display: "swap",
  weight: "300 900",
});

/** Parent body font. Shares Archivo with BURN IT UP! to keep the two identities related. */
export const parentBody = localFont({
  src: "../fonts/archivo.woff2",
  variable: "--font-parent-body",
  display: "swap",
  weight: "100 900",
});

export const fontVariables = [anton.variable, archivo.variable, parentDisplay.variable, parentBody.variable].join(" ");
