// server/sr-bar/bar.mjs — the strangeramblings.com bar, on that site only.
//
// A slim strip above the navigator's own GOV.UK header: home, back to Projects,
// the name. It is added to each page as it is served (server/sr-projects.mjs), so
// the built pages, the other access modes and the download never contain it.
//
// REMOVABLE with server/sr-projects.mjs — see docs/handover.md.
//
// static-bar.css is that site's own file, unchanged; what this app needs
// differently is OWN, below. The font is Inter ExtraBold, cut down to the
// characters the bar uses (SIL Open Font Licence, see LICENCE.md).
import { readFileSync } from 'node:fs';

const read = (name) => readFileSync(new URL(name, import.meta.url));

const OWN = `
@font-face { font-family: Inter; font-weight: 800; src: url(data:font/woff2;base64,${read('inter-800.woff2').toString('base64')}) format("woff2"); }
/* Links to a place on the page, and the contents list beside it, stop below the bar. */
:root.govuk-template { scroll-padding-top: var(--site-nav-height); }
@media (min-width: 40.0625em) { .lpn-toc { top: calc(var(--site-nav-height) + 15px); max-height: calc(100vh - var(--site-nav-height) - 30px); } }
/* GOV.UK Frontend paints a focused link yellow, which the bar's cream text cannot be read on. */
.srbar a:focus { background: none; }
`;

const HOUSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="roof" d="M12 2 23 12H1z"/><path class="walls" d="M4 13h16v9h-5.5v-5.5h-5V22H4z"/></svg>';

/** Returns a function that puts the bar into a page's HTML. */
export function siteBar({ name, href }) {
  const bar = `<style>${read('static-bar.css')}${OWN}</style>`
    + '<nav class="srbar" aria-label="Strange Ramblings">'
    + `<a class="srbar-home" href="/" aria-label="Strange Ramblings home" title="Home">${HOUSE}</a>`
    + '<a class="srbar-back" href="/projects" title="Back to Projects"><span aria-hidden="true">←</span><span class="word">Projects</span></a>'
    + `<a class="srbar-name" href="${href}"><span>${name}</span></a>`
    + '</nav>';
  // Before the page's header, so "Skip to main content" stays the first stop.
  return (html) => {
    const at = html.search(/<header\b/);
    return at < 0 ? html : html.slice(0, at) + bar + html.slice(at);
  };
}
