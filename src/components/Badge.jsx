const libelles = {
  OUVERT: 'Ouvert', ASSIGNE: 'Assigné', EN_COURS: 'En cours',
  RESOLU: 'Résolu', FERME: 'Fermé', HAUTE: 'Haute',
  MOYENNE: 'Moyenne', BASSE: 'Basse', FONCTIONNEL: 'Fonctionnel',
  HORS_SERVICE: 'Hors service',
};

export function libelle(valeur) {
  return libelles[valeur] || valeur || '—';
}

export default function Badge({ valeur }) {
  return <span className={`badge badge--${valeur?.toLowerCase()}`}>{libelle(valeur)}</span>;
}
