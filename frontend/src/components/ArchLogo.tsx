// FILE:        frontend/src/components/ArchLogo.tsx
// PURPOSE:     The Shetu mark ("shetu" means bridge): an arch over a deck, hangers between, a pier at
//              the end. Shown in the sidebar, on the sign-in screen and as the browser-tab icon.
// OWNER:       Tonni (board row T2)
// DEPENDS ON:  nothing (plain SVG)
// USED BY:     src/components/AppShell.tsx, src/pages/SignInPage.tsx
// STATUS:      REAL
// DATA:        No data.
// AI NOTE:     Same drawing as the Congress build's logo (shetu-congress, apps/web arch-logo.tsx), so
//              the two builds share one mark. Decorative (aria-hidden): the word "Shetu" next to it is
//              the accessible name. public/shetu-mark.svg is the same drawing on a crimson tile.
//              `onDark` swaps the colours for use on the crimson tile or the crimson sign-in panel.

/** Draw the arch mark. `className` sets its size (it keeps its proportions). */
export function ArchLogo({ className = "arch-logo", onDark = false }: { className?: string; onDark?: boolean }) {
  const arch = onDark ? "#FFFFFF" : "#BF092F";
  const deck = onDark ? "#F9DFE4" : "#222023";
  const hanger = onDark ? "#E58C9D" : "#F2B8C3";
  return (
    <svg viewBox="0 0 132 52" className={className} aria-hidden="true" focusable="false">
      <path d="M44 34V22M58 34V14M72 34V14M86 34V22" stroke={hanger} strokeWidth="3" />
      <path d="M18 36 Q66 -10 116 36" fill="none" stroke={arch} strokeWidth="5.5" strokeLinecap="round" />
      <path d="M6 38H118" stroke={deck} strokeWidth="5" strokeLinecap="round" />
      <circle cx="121" cy="38" r="6" fill={arch} />
    </svg>
  );
}
