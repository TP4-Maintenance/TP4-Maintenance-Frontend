import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api/client';
import Chargement, { MessageErreur } from '../components/EtatsAffichage';

import Icone from '../components/Icone';
import Badge, { libelle } from '../components/Badge';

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

  // Enregistrer le statut sélectionné
  async function changerStatut() {
    try {
      const miseAJour = await api.changerStatutIncident(id, statutChoisi);
      setIncident(miseAJour);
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
      <Link to="/incidents" className="lien-retour"><Icone nom="retour" /> Retour aux incidents</Link>
      <header className="entete-page"><div><p className="sur-titre">SUIVI DES DEMANDES</p><h1>Détails de l’incident</h1></div><span className="compteur">Référence #{incident.id}</span></header>
      <div className="details-incident">
        {/* Colonne gauche : informations et actions */}
        <div className="colonne-details">
          <article className="carte">
            <div className="entete-incident">
              <span className="icone-carte"><Icone nom="ordinateur" /></span>
              <div className="identite-incident"><h2>Incident #{incident.id}</h2><p className="description-incident">{incident.description}</p></div>
              <div className="badges-incident"><Badge valeur={incident.priorite} /><Badge valeur={incident.statut} /></div>
            </div>
            <dl className="fiche-details">
              <div><dt>Poste</dt><dd>{poste ? poste.numero : `#${incident.posteId}`}</dd>{poste && <Badge valeur={poste.etat} />}</div>
              <div><dt>Technicien assigné</dt><dd>{incident.technicienAssigne || 'Aucun'}</dd></div>
              <div><dt>Signalé le</dt><dd>{new Date(incident.dateSignalement).toLocaleString('fr-CA')}</dd></div>
              <div><dt>Statut actuel</dt><dd>{libelle(incident.statut)}</dd></div>
            </dl>
          </article>
          <article className="carte">
            <h2><Icone nom="statut" /> Changer le statut</h2>
            <p className="sous-titre">Statut actuel : {libelle(incident.statut)}</p>
            <div className="actions-statut">
              {STATUTS.map((statut) => (
                <button
                  key={statut}
                  className={statut === statutChoisi ? 'bouton bouton--actif' : 'bouton'}
                  aria-pressed={statut === statutChoisi}
                  onClick={() => setStatutChoisi(statut)}
                >
                  {libelle(statut)}
                </button>
              ))}
            </div>
          </article>
        </div>

        {/* Colonne droite : historique et commentaires */}
        <div className="colonne-details">
          <article className="carte">
            <div className="entete-carte">
              <h2><Icone nom="horloge" /> Historique des statuts</h2>
              <button
                className="bouton bouton--principal"
                onClick={changerStatut}
                disabled={statutChoisi === incident.statut}
              >
                Enregistrer
              </button>
            </div>
            {erreurHistorique && <MessageErreur message={erreurHistorique} />}
            {!erreurHistorique && historique === null && <Chargement />}
            {historique?.length === 0 && <p className="etat-info">Aucun changement de statut.</p>}
            <ol className="chronologie">
              {historique?.map((transition, index) => (
                <li key={index}><strong>{libelle(transition.ancienStatut)} → {libelle(transition.nouveauStatut)}</strong><time dateTime={transition.horodatage}>{new Date(transition.horodatage).toLocaleString('fr-CA')}</time></li>
              ))}
            </ol>
          </article>
          <article className="carte">
            <div className="entete-carte"><h2><Icone nom="commentaire" /> Commentaires</h2><span className="compteur">{commentaires?.length ?? 0}</span></div>
            {erreurCommentaire && <MessageErreur message={erreurCommentaire} />}
            {commentaires?.length === 0 && <p className="etat-info">Aucun commentaire pour le moment.</p>}
            <ul className="liste-commentaires">
              {commentaires?.map((commentaire, index) => (
                <li key={index}>
                  <span className="avatar" aria-hidden="true">{commentaire.auteur?.trim().charAt(0).toUpperCase() || '?'}</span>
                  <div className="contenu-commentaire"><div className="entete-commentaire"><strong>{commentaire.auteur || 'Anonyme'}</strong><time dateTime={commentaire.horodatage}>{new Date(commentaire.horodatage).toLocaleString('fr-CA')}</time></div><p>{commentaire.texte}</p></div>
                </li>
              ))}
            </ul>
            <form className="formulaire formulaire-commentaire" onSubmit={envoyerCommentaire}>
              <label>Auteur<input value={auteur} onChange={(e) => setAuteur(e.target.value)} placeholder="Votre nom" required /></label>
              <label>Commentaire<textarea value={texte} onChange={(e) => setTexte(e.target.value)} placeholder="Ajouter une note…" rows={3} required /></label>
              <button className="bouton bouton--principal" type="submit">Ajouter un commentaire</button>
            </form>
          </article>
        </div>
      </div>
    </section>
  );
}

