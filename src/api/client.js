const BASE_URL = '/api';

async function traiterReponse(reponse) {
  if (!reponse.ok) {
    let message = `Erreur ${reponse.status}`;
    try {
      const corps = await reponse.json();
      message = corps.message || message;
    } catch {
      // Le corps n'était pas du JSON, on garde le message par défaut.
    }
    throw new Error(message);
  }
  if (reponse.status === 204) {
    return null;
  }
  const texte = await reponse.text();
return texte ? JSON.parse(texte) : null;
}

async function appel(chemin, options = {}) {
  const reponse = await fetch(`${BASE_URL}${chemin}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  return traiterReponse(reponse);
}

export const api = {
  // Locaux
  listerLocaux: () => appel('/locaux'),
  trouverLocal: (id) => appel(`/locaux/${id}`),

  // Postes
  listerPostes: (localId) => appel(localId ? `/postes?localId=${localId}` : '/postes'),
  trouverPoste: (id) => appel(`/postes/${id}`),

  // Incidents
  // Lister les incidents avec les filtres
listerIncidents: (filtres = '') =>
    appel(`/incidents${filtres}`),
  trouverIncident: (id) => appel(`/incidents/${id}`),
  historique: (id) => appel(`/incidents/${id}/historique`),// Récupérer les commentaires
listerCommentaires: (id) =>
    appel(`/incidents/${id}/commentaires`),

// Ajouter un commentaire
ajouterCommentaire: (id, texte, auteur) =>
    appel(`/incidents/${id}/commentaires`, {
        method: 'POST',
        body: JSON.stringify({ texte, auteur })
    }),
  creerIncident: (donnees) =>
    appel('/incidents', { method: 'POST', body: JSON.stringify(donnees) }),
  changerStatutIncident: (id, statut) =>
    appel(`/incidents/${id}/statut`, { method: 'PATCH', body: JSON.stringify({ statut }) }),
  assignerTechnicien: (id, technicien) =>
    appel(`/incidents/${id}/assigner`, { method: 'PATCH', body: JSON.stringify({ technicien }) }),
};
