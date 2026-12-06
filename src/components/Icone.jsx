// Petites icônes SVG : aucune bibliothèque supplémentaire.
export default function Icone({ nom }) {
  const dessins = {
    local: <><path d="M3 21h18M5 21V4h10v17M15 10h4v11M8 8h1m3 0h1M8 12h1m3 0h1M8 16h1m3 0h1" /></>,
    ordinateur: <><rect x="3" y="3" width="18" height="13" rx="2" /><path d="M12 16v5m-5 0h10" /></>,
    ticket: <path d="M4 5h16v5a2 2 0 0 0 0 4v5H4v-5a2 2 0 0 0 0-4V5zm8 3v2m0 4v2" />,
    plus: <><circle cx="12" cy="12" r="9" /><path d="M12 8v8m-4-4h8" /></>,
    horloge: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l4 2" /></>,
    commentaire: <path d="M4 4h16v12H9l-5 4V4zm4 5h8m-8 3h5" />,
    retour: <path d="M20 12H4m6-6-6 6 6 6" />,
    fleche: <path d="M4 12h16m-6-6 6 6-6 6" />,
    actualiser: <><path d="M20 7v5h-5M4 17v-5h5" /><path d="M5 8a8 8 0 0 1 13-3l2 3M4 16l2 3a8 8 0 0 0 13-3" /></>,
    telecharger: <path d="M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4" />,
    filtre: <path d="M3 5h18l-7 8v6l-4 2v-8z" />,
    utilisateur: <><circle cx="12" cy="8" r="4" /><path d="M4 21v-2a8 8 0 0 1 16 0v2" /></>,
    statut: <path d="M3 8h18m-4-4 4 4-4 4M21 16H3m4-4-4 4 4 4" />,
  };
  return <svg className="icone" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{dessins[nom]}</svg>;
}
