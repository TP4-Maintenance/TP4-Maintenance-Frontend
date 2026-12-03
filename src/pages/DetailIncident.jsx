import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api/client';
import Chargement, { MessageErreur } from '../components/EtatsAffichage';

const STATUTS = ['OUVERT', 'ASSIGNE', 'EN_COURS', 'RESOLU', 'FERME'];

export default function DetailIncident() {
  
  const { id } = useParams();
  const [incident, setIncident] = useState(null);
  const [poste, setPoste] = useState(null);
  const [erreur, setErreur] = useState(null);
  const [historique, setHistorique] = useState(null);
  const [erreurHistorique, setErreurHistorique] = useState('');

  const charger = useCallback(() => {
    api
      .trouverIncident(id)
      .then((incidentCharge) => {
        setIncident(incidentCharge);
        return api.trouverPoste(incidentCharge.posteId);
      })
      .then(setPoste)
      .catch((e) => setErreur(e.message));
  }, [id]);
  
  useEffect(() => {
  setHistorique(null);
  setErreurHistorique('');

  api.historique(id)
    .then(setHistorique)
    .catch(() => setErreurHistorique("Impossible de charger l’historique."));
}, [id]);

  useEffect(() => {
    charger();
  }, [charger]);
// Actualiser l'historique des statuts
async function actualiserHistorique() {
    const historique = await api.historique(id);
    setHistorique(historique);
}
  async function changerStatut(nouveauStatut) {
    try {
      const miseAJour = await api.changerStatutIncident(id, nouveauStatut);
      setIncident(miseAJour);
    } catch (e) {
      setErreur(e.message);
    }
  }

  if (erreur) return <MessageErreur message={erreur} />;
  if (!incident) return <Chargement />;

  return (
    <section>
      <Link to="/incidents" className="lien-retour">
        ← Retour aux incidents
      </Link>
      <h1>Incident #{incident.id}</h1>
      <p className="description-incident">{incident.description}</p>

      <dl className="fiche-details">
        <dt>Priorité</dt>
        <dd>{incident.priorite}</dd>
        <dt>Statut</dt>
        <dd>{incident.statut}</dd>
        <dt>Poste</dt>
        <dd>{poste ? `Poste ${poste.numero} (${poste.etat})` : '—'}</dd>
        <dt>Signalé le</dt>
        <dd>{new Date(incident.dateSignalement).toLocaleString('fr-CA')}</dd>
        <dt>Technicien assigné</dt>
        <dd>{incident.technicienAssigne || 'Aucun'}</dd>
      </dl>
      <section>
        <h2>Historique</h2>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>

    <button className="bouton" onClick={actualiserHistorique}>
        Actualiser
    </button>
</div>

        {erreurHistorique && <p role="alert">{erreurHistorique}</p>}

        {!erreurHistorique && historique === null && (
          <p>Chargement de l’historique…</p>
        )}

        {historique?.length === 0 && (
          <p>Aucun changement de statut.</p>
        )}

        <ul>
          {historique?.map((transition, index) => (
            <li key={index}>
              {transition.ancienStatut} → {transition.nouveauStatut}
              {' — '}
              {new Date(transition.horodatage).toLocaleString('fr-CA')}
            </li>
          ))}
        </ul>
      </section>
      <div className="actions-statut">
        
        <p>Changer le statut :</p>
        {STATUTS.map((statut) => (
          <button
            key={statut}
            className="bouton"
            disabled={statut === incident.statut}
            onClick={() => changerStatut(statut)}
          >
            {statut}
          </button>
        ))}
      </div>
    </section>
  );
}
