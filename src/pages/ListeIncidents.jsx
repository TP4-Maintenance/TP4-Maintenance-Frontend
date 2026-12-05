import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import Chargement, { MessageErreur } from '../components/EtatsAffichage';

export default function ListeIncidents() {

  const [incidents, setIncidents] = useState(null);
  const [erreur, setErreur] = useState(null);

  // Filtres
  const [filtreStatut, setFiltreStatut] = useState('TOUS');
  const [filtrePriorite, setFiltrePriorite] = useState('TOUTES');
  const [filtreLocal, setFiltreLocal] = useState('');
  const [dateDebut, setDateDebut] = useState('');
  const [dateFin, setDateFin] = useState('');
  const [locaux, setLocaux] = useState([]);

  // Charger les locaux
  useEffect(() => {
    api.listerLocaux()
      .then(setLocaux)
      .catch((e) => setErreur(e.message));
  }, []);

  // Charger les incidents selon les filtres
  useEffect(() => {

    const filtres = new URLSearchParams();

    if (filtreStatut !== 'TOUS') {
      filtres.set('statut', filtreStatut);
    }

    if (filtrePriorite !== 'TOUTES') {
      filtres.set('priorite', filtrePriorite);
    }

    if (filtreLocal !== '') {
      filtres.set('localId', filtreLocal);
    }

    if (dateDebut !== '') {
      filtres.set('dateDebut', dateDebut);
    }

    if (dateFin !== '') {
      filtres.set('dateFin', dateFin);
    }

    api.listerIncidents('?' + filtres.toString())
      .then(setIncidents)
      .catch((e) => setErreur(e.message));

  }, [filtreStatut, filtrePriorite, filtreLocal, dateDebut, dateFin]);

  // Réinitialiser les filtres
  function reinitialiserFiltres() {
    setFiltreStatut('TOUS');
    setFiltrePriorite('TOUTES');
    setFiltreLocal('');
    setDateDebut('');
    setDateFin('');
  }

  if (erreur) return <MessageErreur message={erreur} />;
  if (!incidents) return <Chargement />;

  return (
    <section>

      <div className="entete-page">
        <h1>Incidents</h1>

        <div>
          <Link className="bouton bouton--principal"
            to="/incidents/nouveau">
            + Signaler un incident
          </Link>

          <a className="bouton" href="/api/incidents/export">
            Exporter CSV
          </a>
        </div>
      </div>

      <div className="barre-filtres">

        {/* Filtre par statut */}
        <label>
          Statut
          <select value={filtreStatut}
            onChange={(e) => setFiltreStatut(e.target.value)}>

            <option value="TOUS">Tous</option>
            <option value="OUVERT">Ouvert</option>
            <option value="ASSIGNE">Assigné</option>
            <option value="EN_COURS">En cours</option>
            <option value="RESOLU">Résolu</option>
            <option value="FERME">Fermé</option>

          </select>
        </label>

        {/* Filtre par priorité */}
        <label>
          Priorité
          <select value={filtrePriorite}
            onChange={(e) => setFiltrePriorite(e.target.value)}>

            <option value="TOUTES">Toutes</option>
            <option value="HAUTE">Haute</option>
            <option value="MOYENNE">Moyenne</option>
            <option value="BASSE">Basse</option>

          </select>
        </label>

        {/* Filtre par local */}
        <label>
          Local
          <select value={filtreLocal}
            onChange={(e) => setFiltreLocal(e.target.value)}>

            <option value="">Tous les locaux</option>

            {locaux.map((local) => (
              <option key={local.id} value={local.id}>
                {local.nom}
              </option>
            ))}

          </select>
        </label>

        {/* Filtre par dates */}
        <label>
          Date de début
          <input type="date"
            value={dateDebut}
            onChange={(e) => setDateDebut(e.target.value)} />
        </label>

        <label>
          Date de fin
          <input type="date"
            value={dateFin}
            onChange={(e) => setDateFin(e.target.value)} />
        </label>

        <button className="bouton"
          onClick={reinitialiserFiltres}>
          Réinitialiser
        </button>

      </div>

      {incidents.length === 0 && (
        <p className="etat-info">
          Aucun incident ne correspond aux filtres sélectionnés.
        </p>
      )}

      <ul className="liste-cartes">
        {incidents.map((incident) => (
          <li key={incident.id} className="carte">

            <Link to={`/incidents/${incident.id}`}>

              <h2>{incident.description}</h2>

              <p>
                <span className={`badge badge--priorite-${incident.priorite?.toLowerCase()}`}>
                  {incident.priorite}
                </span>{' '}

                <span className="badge">
                  {incident.statut}
                </span>
              </p>

            </Link>

          </li>
        ))}
      </ul>

    </section>
  );
}