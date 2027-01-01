import { Fragment, useState } from 'react';
import { LEGUMES, MODES } from '../data/legumes';
import { RECETTES, THEMES, TYPES } from '../data/recettes';
import type { Ligne, Recette } from '../data/types';
import { feter } from './iris';
import { aller, fermerOnglet, ouvrirOnglet, ouvrirQr, remplacerUrl, useNavigation } from './navigation';
import { adresseRecette, aTheme, duree, enParties, norm, quantites, recetteDe } from './outils';
import { BoutonCopier, lienRecette, Partage } from './Partage';

const joindre = (infos: (string | number | false | undefined)[]) => infos.filter(Boolean).join(' · ');
const temps = (r: Recette) => [r.preparation && `prép. ${r.preparation} min`, r.cuisson && `cuisson ${r.cuisson} min`];

export function Accueil() {
  const nb = (n: number, mot: string) => `${n} ${mot}${n > 1 ? 's' : ''}`;
  return (
    <>
      <h1>Que veux-tu faire ?</h1>
      <nav className="choix" aria-label="Rubriques">
        <a className="card" href="#/cuissons"><span className="icone">⏱️</span><strong>Temps de cuisson</strong><span className="muted">{nb(LEGUMES.length, 'légume')}</span></a>
        <a className="card" href="#/recettes"><span className="icone">📖</span><strong>Recettes</strong><span className="muted">{nb(RECETTES.length, 'recette')}</span></a>
      </nav>
    </>
  );
}

export function Introuvable() {
  return <><a className="back" href="#/">← Accueil</a><p>Page introuvable.</p></>;
}

function Recherche({ texte, valeur, changer }: { texte: string; valeur: string; changer: (v: string) => void }) {
  return (
    <input
      className="search" type="search" placeholder={`${texte}…`} aria-label={texte} autoComplete="off"
      value={valeur} onChange={(e) => changer(e.target.value)}
    />
  );
}

export function PageCuissons({ params }: { params: URLSearchParams }) {
  const [q, setQ] = useState(params.get('q') ?? '');
  const trouves = LEGUMES.filter((l) => norm(l.nom).includes(norm(q.trim())));
  return (
    <>
      <a className="back" href="#/">← Accueil</a>
      <h1>Temps de cuisson</h1>
      <Recherche
        texte="Chercher un légume" valeur={q}
        changer={(v) => {
          setQ(v);
          remplacerUrl(v.trim() ? `#/cuissons?q=${encodeURIComponent(v.trim())}` : '#/cuissons');
        }}
      />
      <div className="grid">
        {trouves.map((l) => (
          <a key={l.id} className="card" href={`#/legume/${l.id}`}><span className="icone">{l.icone ?? '🥬'}</span><strong>{l.nom}</strong></a>
        ))}
        {!trouves.length && <p className="muted">Aucun légume trouvé.</p>}
      </div>
    </>
  );
}

function Filtre({ classe, actif, nb, onClick, children }: { classe: string; actif: boolean; nb: number; onClick: () => void; children: React.ReactNode }) {
  return <button className={classe} type="button" aria-pressed={actif} onClick={onClick}>{children} <span className="nb">{nb}</span></button>;
}

export function PageRecettes({ params }: { params: URLSearchParams }) {
  const [filtres, setFiltres] = useState(() => ({
    type: TYPES[params.get('type') ?? ''] ? params.get('type')! : '',
    theme: THEMES[params.get('theme') ?? ''] ? params.get('theme')! : '',
    q: params.get('q') ?? '',
  }));
  const { type, theme, q } = filtres;

  function filtrer(suite: Partial<typeof filtres>) {
    const f = { ...filtres, ...suite };
    setFiltres(f);
    const p = new URLSearchParams();
    if (f.type) p.set('type', f.type);
    if (f.theme) p.set('theme', f.theme);
    if (f.q.trim()) p.set('q', f.q.trim());
    remplacerUrl(`#/recettes${p.size ? `?${p}` : ''}`);
  }
  // Un thème absent du nouveau type est retiré, pour ne pas ouvrir une liste vide.
  const choisirType = (t: string) => filtrer({
    type: t,
    theme: theme && RECETTES.some((r) => (!t || r.type === t) && aTheme(r, theme)) ? theme : '',
  });

  const cherche = norm(q.trim());
  const trouvees = RECETTES.filter((r) => norm(r.titre).includes(cherche));
  const duType = trouvees.filter((r) => !type || r.type === type);
  const liste = duType.filter((r) => !theme || aTheme(r, theme));
  const themes = Object.entries(THEMES)
    .map(([k, t]) => ({ k, t, nb: duType.filter((r) => aTheme(r, k)).length }))
    .filter(({ k, nb }) => nb || k === theme);
  // Sans type choisi, une partie par type ; une recette sans type connu va dans « Autres ».
  const groupes: [string, Recette[]][] = type ? [['', liste]] : [
    ...Object.entries(TYPES).map(([k, t]): [string, Recette[]] => [t.nom, liste.filter((r) => r.type === k)]),
    ['Autres', liste.filter((r) => !TYPES[r.type])],
  ];

  return (
    <>
      <a className="back" href="#/">← Accueil</a>
      <h1>Recettes</h1>
      <Recherche texte="Chercher une recette" valeur={q} changer={(v) => filtrer({ q: v })} />
      <div className="tabs" role="group" aria-label="Type de plat">
        <Filtre classe="tab" actif={!type} nb={trouvees.length} onClick={() => choisirType('')}>Toutes</Filtre>
        {Object.entries(TYPES).map(([k, t]) => (
          <Filtre key={k} classe="tab" actif={type === k} nb={trouvees.filter((r) => r.type === k).length} onClick={() => choisirType(k)}>{t.icone} {t.nom}</Filtre>
        ))}
      </div>
      <div className="themes" role="group" aria-label="Thèmes">
        {themes.map(({ k, t, nb }) => (
          <Filtre key={k} classe="theme" actif={theme === k} nb={nb} onClick={() => filtrer({ theme: theme === k ? '' : k })}>{t.icone} {t.nom}</Filtre>
        ))}
      </div>
      <div className="list">
        {groupes.filter(([, rs]) => rs.length).map(([nom, rs]) => (
          <Fragment key={nom}>
            {nom && <h2>{nom}</h2>}
            {rs.map((r) => <CarteRecette key={r.id} recette={r} />)}
          </Fragment>
        ))}
        {!liste.length && <p className="muted">{type && !cherche && !theme ? TYPES[type].vide : 'Aucune recette trouvée.'}</p>}
      </div>
    </>
  );
}

function CarteRecette({ recette: r }: { recette: Recette }) {
  const ouvert = useNavigation().onglets.some((o) => o.id === r.id);
  return (
    <div className="ligne">
      <a className={`card${r.photo ? ' avec-photo' : ''}`} href={adresseRecette(r.id)}>
        {r.photo && <img className="vignette" src={r.photo} alt="" loading="lazy" />}
        <span><strong>{r.titre}</strong><span className="muted">{joindre(temps(r))}</span></span>
      </a>
      <button
        className="en-onglet" type="button" aria-pressed={ouvert}
        aria-label={`Ouvrir ${r.titre} dans un onglet`} title="Ouvrir dans un onglet"
        onClick={() => (ouvert ? fermerOnglet(r.id) : ouvrirOnglet(r.id))}
      >
        {ouvert ? '✓' : '＋'}
      </button>
    </div>
  );
}

export function PageLegume({ id, modeChoisi, lancer }: { id: string; modeChoisi: string; lancer: (minutes: number, label: string) => void }) {
  const l = LEGUMES.find((x) => x.id === id);
  if (!l) return <Introuvable />;
  const modes = Object.keys(l.cuissons).filter((m) => MODES[m]);
  const mode = modes.includes(modeChoisi) ? modeChoisi : modes[0];
  const liees = RECETTES.filter((r) => r.legumes?.includes(l.id));
  return (
    <>
      <a className="back" href="#/cuissons">← Temps de cuisson</a>
      <h1>{l.icone} {l.nom}</h1>
      {l.saison && <p className="muted">Saison : {l.saison}</p>}
      {l.preparation && <p>{l.preparation}</p>}
      <div className="tabs" role="tablist">
        {modes.map((m) => (
          <button key={m} type="button" className="tab" role="tab" aria-selected={m === mode} onClick={() => aller(`#/legume/${l.id}/${m}`, true)}>{MODES[m].icone} {MODES[m].nom}</button>
        ))}
      </div>
      <p className="depart">{l.departs?.[mode] ?? MODES[mode].depart}</p>
      <ul className="times">
        {l.cuissons[mode].map((t) => (
          <li key={t.decoupe}>
            <span>{t.decoupe}<br /><span className="duree">{duree(t)}</span></span>
            <button type="button" className="go" onClick={() => lancer(t.max, `${l.nom} · ${t.decoupe}`)}>⏱ {t.max} min</button>
          </li>
        ))}
      </ul>
      {l.test && <p className="muted">✔︎ {l.test}</p>}
      {!!l.conseils?.length && <><h2>Conseils</h2><ul className="plain">{l.conseils.map((c) => <li key={c}>{c}</li>)}</ul></>}
      <h2>Recettes avec {l.nom.toLowerCase()}</h2>
      <div className="list">
        {liees.map((r) => <CarteRecette key={r.id} recette={r} />)}
        {!liees.length && <p className="muted">Pas encore de recette.</p>}
      </div>
    </>
  );
}

function ListeEnParties({ entrees, balise: Balise, facteur }: { entrees: Ligne[]; balise: 'ol' | 'ul'; facteur: number }) {
  return enParties(entrees).map((p, i) => (
    <Fragment key={i}>
      {p.titre && <h3>{p.titre}</h3>}
      <Balise className={Balise === 'ul' ? 'plain' : undefined}>
        {p.lignes.map((ligne, j) => <li key={j}>{quantites(ligne, facteur)}</li>)}
      </Balise>
    </Fragment>
  ));
}

export function PageRecette({ id, extra, params }: { id: string; extra: string; params: URLSearchParams }) {
  const { listeRecettes } = useNavigation();
  const r = recetteDe(id);
  if (!r) return <Introuvable />;
  const choix = r.portions ?? [];
  const demande = Number(params.get('pers'));
  const pers = choix.includes(demande) ? demande : r.personnes;
  const facteur = r.personnes && pers ? pers / r.personnes : 1;
  const suiteDe = (n?: number) => (n === r.personnes ? '' : `?pers=${n}`);
  const suite = suiteDe(pers);
  return (
    <>
      <a className="back" href={listeRecettes}>← Recettes</a>
      <h1>{r.titre}</h1>
      <p className="muted">{joindre([pers && `${pers} pers.`, ...temps(r)])}</p>
      {r.photo && <img className="photo" src={r.photo} alt={r.titre} />}
      <div className="boutons-recette">
        <button
          className="partager autre-recette" type="button"
          onClick={() => { ouvrirOnglet(r.id, adresseRecette(r.id) + suite, Math.round(scrollY)); aller(listeRecettes); }}
        >
          ＋ Ouvrir une autre recette
        </button>
        <button className="partager" type="button" onClick={() => ouvrirQr(r.id, suite)}>▦ QR code / partager</button>
        <BoutonCopier className="partager" texte="🔗 Copier le lien" copie="✓ Lien copié" url={lienRecette(r, suite)} />
      </div>
      <h2>Ingrédients</h2>
      {!!choix.length && (
        <div className="tabs pas-imprimer" role="tablist" aria-label="Nombre de personnes">
          {choix.map((n) => (
            <button key={n} className="tab" type="button" role="tab" aria-selected={n === pers} onClick={() => aller(adresseRecette(r.id) + suiteDe(n), true)}>{n} personnes</button>
          ))}
        </div>
      )}
      <ListeEnParties entrees={r.ingredients} balise="ul" facteur={facteur} />
      <h2>Étapes</h2>
      <ListeEnParties entrees={r.etapes} balise="ol" facteur={facteur} />
      <button className="partager" type="button" onClick={() => feter('À table !')}>🎉 C'est prêt !</button>
      {r.notes && <><h2>Notes</h2><p>{r.notes}</p></>}
      {!!r.photos?.length && (
        <>
          <h2>Photos</h2>
          {r.photos.map((p) => (
            <figure key={p.src} className="galerie">
              <img className="photo" src={p.src} alt={p.legende ?? r.titre} loading="lazy" />
              {p.legende && <figcaption className="muted">{p.legende}</figcaption>}
            </figure>
          ))}
        </>
      )}
      {extra === 'qr' && <Partage recette={r} suite={suite} />}
    </>
  );
}
