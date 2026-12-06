import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import Chargement, { MessageErreur } from '../components/EtatsAffichage';
import Icone from '../components/Icone';
import Badge from '../components/Badge';

export default function ListeIncidents() {
  const [incidents, setIncidents] = useState(null);
  const [locaux, setLocaux] = useState([]);
  const [erreur, setErreur] = useState('');
  const [erreurLocaux, setErreurLocaux] = useState('');
  const [filtreStatut, setFiltreStatut] = useState('TOUS');
  const [filtrePriorite, setFiltrePriorite] = useState('TOUTES');
  const [filtreLocal, setFiltreLocal] = useState('');
  const [dateDebut, setDateDebut] = useState('');
  const [dateFin, setDateFin] = useState('');

  // Charger les locaux pour le menu déroulant.
  useEffect(() => {
    api.listerLocaux().then(setLocaux).catch((e) => setErreurLocaux(e.message));
  }, []);

  // Envoyer les filtres au backend à chaque modification.
  useEffect(() => {
    const filtres = new URLSearchParams();
    if (filtreStatut !== 'TOUS') filtres.set('statut', filtreStatut);
    if (filtrePriorite !== 'TOUTES') filtres.set('priorite', filtrePriorite);
    if (filtreLocal) filtres.set('localId', filtreLocal);
    if (dateDebut) filtres.set('dateDebut', dateDebut);
    if (dateFin) filtres.set('dateFin', dateFin);

    // Ignorer les anciennes réponses si les filtres changent rapidement.
    let actif = true;
    api.listerIncidents('?' + filtres.toString())
      .then((liste) => {
        if (actif) { setIncidents(liste); setErreur(''); }
      })
      .catch((e) => { if (actif) setErreur(e.message); });
    return () => { actif = false; };
  }, [filtreStatut, filtrePriorite, filtreLocal, dateDebut, dateFin]);

  function reinitialiserFiltres() {
    setFiltreStatut('TOUS');
    setFiltrePriorite('TOUTES');
    setFiltreLocal('');
    setDateDebut('');
    setDateFin('');
  }

  return (
    <section>
      <header className="entete-page">
        <div><p className="sur-titre">SUIVI DES DEMANDES</p><h1>Incidents</h1><p className="sous-titre">Consultez et suivez les incidents des laboratoires.</p></div>
        <div className="groupe-boutons">
          <a className="bouton" href="/api/incidents/export"><Icone nom="telecharger" /> Exporter CSV</a>
          <Link className="bouton bouton--principal" to="/incidents/nouveau"><Icone nom="plus" /> Signaler un incident</Link>
        </div>
      </header>

      <section className="carte carte-filtres">
        <div className="entete-carte"><h2><Icone nom="filtre" /> Filtres</h2><button className="bouton bouton--texte" onClick={reinitialiserFiltres}>Réinitialiser</button></div>
        {erreurLocaux && <MessageErreur message={erreurLocaux} />}
        <div className="barre-filtres">
          <label>Statut
            <select value={filtreStatut} onChange={(e) => setFiltreStatut(e.target.value)}>
              <option value="TOUS">Tous</option><option value="OUVERT">Ouvert</option><option value="ASSIGNE">Assigné</option><option value="EN_COURS">En cours</option><option value="RESOLU">Résolu</option><option value="FERME">Fermé</option>
            </select>
          </label>
          <label>Priorité
            <select value={filtrePriorite} onChange={(e) => setFiltrePriorite(e.target.value)}>
              <option value="TOUTES">Toutes</option><option value="HAUTE">Haute</option><option value="MOYENNE">Moyenne</option><option value="BASSE">Basse</option>
            </select>
          </label>
          <label>Local
            <select value={filtreLocal} onChange={(e) => setFiltreLocal(e.target.value)}>
              <option value="">Tous les locaux</option>
              {locaux.map((local) => <option key={local.id} value={local.id}>{local.nom}</option>)}
            </select>
          </label>
          <label>Date de début<input type="date" value={dateDebut} onChange={(e) => setDateDebut(e.target.value)} /></label>
          <label>Date de fin<input type="date" value={dateFin} onChange={(e) => setDateFin(e.target.value)} /></label>
        </div>
        {dateDebut && dateFin && dateDebut > dateFin && <p className="etat-erreur">La date de début doit précéder la date de fin.</p>}
      </section>

      {erreur ? <MessageErreur message={erreur} /> : !incidents ? <Chargement /> : (
        <section className="carte carte-tableau">
          <div className="entete-carte"><h2>Liste des incidents</h2><span className="compteur">{incidents.length} résultat(s)</span></div>
          {incidents.length === 0 ? <p className="etat-info">Aucun incident ne correspond aux filtres sélectionnés.</p> : (
            <div className="tableau-defilement">
              <table>
                <thead><tr><th>Incident</th><th>Priorité</th><th>Statut</th><th>Signalé le</th><th><span className="sr-only">Détails</span></th></tr></thead>
                <tbody>
                  {incidents.map((incident) => (
                    <tr key={incident.id}>
                      <td><Link className="titre-incident" to={`/incidents/${incident.id}`}><small>#{incident.id}</small>{incident.description}</Link></td>
                      <td><Badge valeur={incident.priorite} /></td>
                      <td><Badge valeur={incident.statut} /></td>
                      <td>{new Date(incident.dateSignalement).toLocaleDateString('fr-CA')}</td>
                      <td><Link className="bouton bouton--texte" to={`/incidents/${incident.id}`} aria-label={`Voir l’incident ${incident.id}`}><Icone nom="fleche" /></Link></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
    </section>
  );
}
