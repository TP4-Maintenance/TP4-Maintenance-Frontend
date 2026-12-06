// Le dessin reprend les couleurs du thème CSS.
export default function Logo() {
  return (
    <svg className="logo" aria-hidden="true" viewBox="0 0 64 64">
      <rect width="64" height="64" rx="13" fill="var(--couleur-accent-pale)"/>
      <rect x="10" y="11" width="44" height="34" rx="4" fill="none" stroke="var(--couleur-navigation)" strokeWidth="4"/>
      <path d="M6 47h52l-5 6H11z" fill="var(--couleur-navigation)"/>
      <g stroke="var(--couleur-primaire)" strokeWidth="5" strokeLinecap="round"><path d="M32 19v17M23.5 27.5h17M26 21.5l12 12M38 21.5l-12 12"/></g>
      <circle cx="32" cy="27.5" r="7" fill="var(--couleur-primaire)"/><circle cx="32" cy="27.5" r="3" fill="var(--couleur-accent-pale)"/>
    </svg>
  );
}
