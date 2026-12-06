import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import Chargement, { MessageErreur } from '../components/EtatsAffichage';
import Icone from '../components/Icone';
import ImageSupport from '../components/ImageSupport';

export default function ListeLocaux() {
  const [locaux, setLocaux] = useState(null);
  const [erreur, setErreur] = useState(null);

  // Charger les locaux
  useEffect(() => {
    api.listerLocaux()
      .then(setLocaux)
      .catch((e) => setErreur(e.message));
  }, []);

  if (erreur) return <MessageErreur message={erreur} />;
  if (!locaux) return <Chargement />;

  return (
    <section>

      {/* Bandeau d'accueil */}
      <div className="accueil accueil-photo">

        <div>
          <p className="sur-titre">SOUTIEN INFORMATIQUE</p>

          <h1>Bienvenue sur IT.lab</h1>

          <p>
            Consultez les postes des laboratoires
            et signalez les problèmes informatiques.
          </p>

          <Link
            className="bouton bouton--principal"
            to="/incidents/nouveau"
          >
            <Icone nom="plus" />
            Signaler un incident
          </Link>
        </div>

        <ImageSupport />

      </div>

      {/* En-tête des locaux */}
      <div className="entete-page">

        <div>
          <h2>Locaux informatiques</h2>

          <p className="sous-titre">
            Sélectionnez un local pour consulter ses postes.
          </p>
        </div>

        <span className="compteur">
          {locaux.length} local(aux)
        </span>

      </div>

      {locaux.length === 0 && (
        <p className="etat-info">
          Aucun local enregistré.
        </p>
      )}

      {/* Cartes des locaux */}
      <ul className="liste-cartes">

        {locaux.map((local) => (
          <li key={local.id} className="carte">

            <Link
              to={`/locaux/${local.id}/postes`}
              className="carte-lien"
            >

              <span className="icone-carte">
                <Icone nom="local" />
              </span>

              <h3>{local.nom}</h3>

              <p className="sous-titre">
                {local.batiment}
              </p>

              <span className="lien-carte">
                Voir les postes
                <Icone nom="fleche" />
              </span>

            </Link>

          </li>
        ))}

      </ul>

    </section>
  );
}