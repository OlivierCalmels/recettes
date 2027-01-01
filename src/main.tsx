import { createRoot } from 'react-dom/client';
import { Minuteur, useMinuteur } from './minuteur';
import { analyser, demarrer, useNavigation } from './navigation';
import { Onglets } from './Onglets';
import { Accueil, PageCuissons, PageLegume, PageRecette, PageRecettes } from './pages';
import './style.css';

function App() {
  const { courant, visite } = useNavigation();
  const { compte, lancer, arreter } = useMinuteur();
  const { type, id, extra, params } = analyser(courant);
  return (
    <>
      <header className="top"><a href="#/" className="brand">🍲 Mes recettes</a></header>
      <Onglets />
      <main aria-live="polite">
        {type === 'legume' ? <PageLegume key={id} id={id} modeChoisi={extra} lancer={lancer} />
          : type === 'recette' ? <PageRecette key={id} id={id} extra={extra} params={params} />
          : type === 'cuissons' ? <PageCuissons key={visite} params={params} />
          : type === 'recettes' ? <PageRecettes key={visite} params={params} />
          : <Accueil />}
      </main>
      {compte && <Minuteur key={compte.fin} compte={compte} arreter={arreter} />}
    </>
  );
}

demarrer(() => createRoot(document.getElementById('root')!).render(<App />));
