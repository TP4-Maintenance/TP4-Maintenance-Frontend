import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api/client';
import Chargement, { MessageErreur } from '../components/EtatsAffichage';
import Icone from '../components/Icone';
import Badge from '../components/Badge';

export default function ListePostes() {
  const { localId } = useParams();
  const [local, setLocal] = useState(null);
  const [postes, setPostes] = useState(null);
  const [erreur, setErreur] = useState(null);

  useEffect(() => {
    Promise.all([api.trouverLocal(localId), api.listerPostes(localId)])
      .then(([localCharge, postesCharges]) => {
        setLocal(localCharge);
        setPostes(postesCharges);
      })
      .catch((e) => setErreur(e.message));
  }, [localId]);

  if (erreur) return <MessageErreur message={erreur} />;
  if (!postes || !local) return <Chargement />;

  return (
    <section>
      <Link to="/" className="lien-retour"><Icone nom="retour" /> Retour aux locaux</Link>
      <div className="entete-page">
        <div><p className="sur-titre">PARC INFORMATIQUE</p><h1>{local.nom}</h1><p className="sous-titre">{local.batiment} · {postes.length} poste(s)</p></div>
        <Link to="/incidents/nouveau" className="bouton bouton--principal"><Icone nom="plus" /> Signaler un incident</Link>
      </div>
      {postes.length === 0 && <p className="etat-info">Aucun poste enregistré pour ce local.</p>}
      <ul className="liste-cartes">
        {postes.map((poste) => (
          <li key={poste.id} className="carte carte-poste">
            <span className="icone-carte"><Icone nom="ordinateur" /></span>
            <h3>{poste.numero}</h3>
            <Badge valeur={poste.etat} />
            <Link className="lien-carte" to={`/incidents/nouveau?posteId=${poste.id}`}>Signaler un problème <Icone nom="fleche" /></Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
