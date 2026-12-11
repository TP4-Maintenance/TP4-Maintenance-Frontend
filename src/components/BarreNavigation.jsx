import { NavLink, useLocation } from 'react-router-dom';
import Icone from './Icone';
import Logo from './Logo';

export default function BarreNavigation() {
  const { pathname } = useLocation();
  const dansLocaux = pathname === '/' || pathname.startsWith('/locaux/');
  const dansIncidents = pathname.startsWith('/incidents') && pathname !== '/incidents/nouveau';

  return (
    <aside className="barre-navigation">
      <NavLink to="/" className="marque" aria-label="IT.lab, accueil">
        <Logo />
        <div><strong>IT<span>.lab</span></strong><small>Soutien informatique</small></div>
      </NavLink>
      <p className="titre-navigation">ESPACE DE TRAVAIL</p>
      <nav aria-label="Navigation principale">
        <NavLink to="/" end className={dansLocaux ? 'active' : ''}><Icone nom="local" /> Locaux</NavLink>
        <NavLink to="/incidents" end className={dansIncidents ? 'active' : ''}><Icone nom="ticket" /> Incidents</NavLink>
        <NavLink to="/incidents/nouveau"><Icone nom="plus" /> Signaler un incident</NavLink>
      </nav>
      <div className="pied-navigation">
        <Icone nom="ordinateur" />
        <span>Département d’informatique<br /><small>Gestion des laboratoires</small></span>
      </div>
    </aside>
  );
}
