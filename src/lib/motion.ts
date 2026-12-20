/**
 * Where the fuller entrance animations run. The same condition is written out
 * in the stylesheets (a media query cannot read a constant) — keep them equal.
 */
// eslint-disable-next-line no-restricted-syntax -- a media query, not a style value
export const DESKTOP_MOTION = '(min-width: 900px) and (prefers-reduced-motion: no-preference)';
