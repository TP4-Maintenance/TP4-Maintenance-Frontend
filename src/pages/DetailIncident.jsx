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

  // Variables des commentaires
  const [commentaires, setCommentaires] = useState([]);
  const [texte, setTexte] = useState('');
  const [auteur, setAuteur] = useState('');
  const [erreurCommentaire, setErreurCommentaire] = useState('');
  // Statut sélectionné par l'utilisateur
const [statutChoisi, setStatutChoisi] = useState('');

  const charger = useCallback(() => {
    api
      .trouverIncident(id)
      .then((incidentCharge) => {
        setIncident(incidentCharge);
        setStatutChoisi(incidentCharge.statut);
        return api.trouverPoste(incidentCharge.posteId);
      })
      .then(setPoste)
      .catch((e) => setErreur(e.message));
  }, [id]);

  // Charger l'historique
  useEffect(() => {
    setHistorique(null);
    setErreurHistorique('');
    

    api.historique(id)
      .then(setHistorique)
      .catch(() => setErreurHistorique(
        "Impossible de charger l’historique."));
  }, [id]);

  useEffect(() => {
    charger();
  }, [charger]);

  // Charger les commentaires
  useEffect(() => {
    setCommentaires([]);
    setErreurCommentaire('');

    api.listerCommentaires(id)
      .then(setCommentaires)
      .catch((e) => setErreurCommentaire(e.message));
  }, [id]);

  // Actualiser l'historique des statuts
  async function actualiserHistorique() {
    const historique = await api.historique(id);
    setHistorique(historique);
  }

  // Changer le statut
 // Enregistrer le statut sélectionné
async function changerStatut() {
  try {
    const miseAJour = await api.changerStatutIncident(id, statutChoisi);
    setIncident(miseAJour);

    // Actualiser automatiquement l'historique
    await actualiserHistorique();

  } catch (e) {
    setErreur(e.message);
  }
}

  // Ajouter un commentaire
  async function envoyerCommentaire(e) {
    e.preventDefault();

    try {
      setErreurCommentaire('');

      await api.ajouterCommentaire(id, texte, auteur);

      // Actualiser la liste des commentaires
      const liste = await api.listerCommentaires(id);
      setCommentaires(liste);

      // Vider le champ du commentaire
      setTexte('');

    } catch (e) {
      setErreurCommentaire(e.message);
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

      {/* Historique des statuts */}
      <section>

        <h2>Historique</h2>

        <button className="bouton bouton--principal" onClick={changerStatut}
        disabled={statutChoisi === incident.statut}>Enregistrer</button>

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

      {/* Changement de statut */}
      <div className="actions-statut">

        <p>Changer le statut :</p>

        {STATUTS.map((statut) => (
      <button
        key={statut}
        className={statut === statutChoisi
          ? 'bouton bouton--principal'
          : 'bouton'}
        onClick={() => setStatutChoisi(statut)}
      >
        {statut}
      </button>
    ))}
      

      </div>

      {/* Section des commentaires */}
      <section>

        <h2>Commentaires</h2>

        {erreurCommentaire && (
          <p role="alert">{erreurCommentaire}</p>
        )}

        {commentaires.length === 0 && (
          <p>Aucun commentaire pour le moment.</p>
        )}

        <ul>
          {commentaires.map((commentaire, index) => (
            <li key={index}>

              <strong>{commentaire.auteur}</strong>

              <p>{commentaire.texte}</p>

              <small>
                {new Date(commentaire.horodatage)
                  .toLocaleString('fr-CA')}
              </small>

            </li>
          ))}
        </ul>

        {/* Formulaire d'ajout */}
        <form onSubmit={envoyerCommentaire}>

          <label>
            Auteur
            <input
              type="text"
              value={auteur}
              onChange={(e) => setAuteur(e.target.value)}
              required
            />
          </label>

          <label>
            Commentaire
            <textarea
              value={texte}
              onChange={(e) => setTexte(e.target.value)}
              required
            />
          </label>

          <button
            className="bouton bouton--principal"
            type="submit"
          >
            Ajouter un commentaire
          </button>

        </form>

      </section>

    </section>
  );
}