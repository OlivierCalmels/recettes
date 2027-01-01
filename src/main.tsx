import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { feter } from './feter';
import { SitePage, SiteTabStrip, SiteTimer } from './iris';
import { analyser, demarrer, fermerOnglet, useNavigation } from './navigation';
import { ecrire, lire, recetteDe } from './outils';
import { Accueil, PageCuissons, PageLegume, PageRecette, PageRecettes } from './pages';
import './iris/site.css';
import './style.css';

interface Compte { fin: number; label: string }

function App() {
  const { courant, listeRecettes, onglets, visite } = useNavigation();
  const { type, id, extra, params } = analyser(courant);
  // Minuteur lancé avant de fermer la page : il reprend, ou signale qu'il a sonné depuis moins de 30 min.
  const [compte, setCompte] = useState(() => {
    const garde = lire<Compte>('minuteur');
    return garde && garde.fin > Date.now() - 30 * 60000 ? garde : null;
  });
  const minuter = (c: Compte | null) => { ecrire('minuteur', c); setCompte(c); };

  return (
    <>
      <SitePage
        header={<a href="#/">🍲 Mes recettes</a>}
        bar={onglets.length ? (
          <SiteTabStrip
            aria-label="Recettes ouvertes"
            tabs={onglets.map((o) => ({ id: o.id, href: o.h, label: recetteDe(o.id)!.titre, active: type === 'recette' && o.id === id }))}
            addHref={listeRecettes}
            addLabel="Ouvrir une autre recette"
            onClose={fermerOnglet}
          />
        ) : undefined}
      >
        {type === 'legume' ? <PageLegume key={id} id={id} modeChoisi={extra} lancer={(min, label) => minuter({ fin: Date.now() + min * 60000, label })} />
          : type === 'recette' ? <PageRecette key={id} id={id} extra={extra} params={params} />
          : type === 'cuissons' ? <PageCuissons key={visite} params={params} />
          : type === 'recettes' ? <PageRecettes key={visite} params={params} />
          : <Accueil />}
      </SitePage>
      {compte && <SiteTimer key={compte.fin} endsAt={compte.fin} label={compte.label} onFinish={() => feter('C’est cuit !')} onStop={() => minuter(null)} />}
    </>
  );
}

demarrer(() => createRoot(document.getElementById('root')!).render(<App />));
