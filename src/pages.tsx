import { Fragment, useState } from 'react';
import { LEGUMES, MODES } from '../data/legumes';
import { RECETTES, THEMES, TYPES } from '../data/recettes';
import type { Ligne, Recette } from '../data/types';
import { feter } from './feter';
import { SiteButton, SiteCard, SiteCardGrid, SiteCopyButton, SiteFilters, SiteSearch, SiteShareDialog } from './iris';
import { aller, fermerOnglet, ouvrirOnglet, ouvrirQr, quitterQr, remplacerUrl, useNavigation } from './navigation';
import { adresseRecette, aTheme, duree, enParties, norm, quantites, recetteDe } from './outils';
import { qrSvg } from './qr';

const joindre = (infos: (string | number | false | undefined)[]) => infos.filter(Boolean).join(' · ');
const etiquettes = (r: Recette) => (r.themes ?? []).map((t) => THEMES[t]).filter((t) => t?.etiquette).map((t) => `${t.icone} ${t.nom}`);
const resume = (r: Recette) => [r.preparation && `prép. ${r.preparation} min`, r.cuisson && `cuisson ${r.cuisson} min`, ...etiquettes(r)];

export function Accueil() {
  const nb = (n: number, mot: string) => `${n} ${mot}${n > 1 ? 's' : ''}`;
  return (
    <>
      <h1>Que veux-tu faire ?</h1>
      <SiteCardGrid aria-label="Rubriques" columns={2}>
        <SiteCard layout="hero" href="#/cuissons" icon="⏱️" title="Temps de cuisson" subtitle={nb(LEGUMES.length, 'légume')} />
        <SiteCard layout="hero" href="#/recettes" icon="📖" title="Recettes" subtitle={nb(RECETTES.length, 'recette')} />
      </SiteCardGrid>
    </>
  );
}

export function Introuvable() {
  return <><a className="back" href="#/">← Accueil</a><p>Page introuvable.</p></>;
}

export function PageCuissons({ params }: { params: URLSearchParams }) {
  const [q, setQ] = useState(params.get('q') ?? '');
  const trouves = LEGUMES.filter((l) => norm(l.nom).includes(norm(q.trim())));
  return (
    <>
      <a className="back" href="#/">← Accueil</a>
      <h1>Temps de cuisson</h1>
      <SiteSearch
        label="Chercher un légume" value={q}
        onValueChange={(v) => {
          setQ(v);
          remplacerUrl(v.trim() ? `#/cuissons?q=${encodeURIComponent(v.trim())}` : '#/cuissons');
        }}
      />
      <SiteCardGrid>
        {trouves.map((l) => <SiteCard key={l.id} layout="tile" href={`#/legume/${l.id}`} icon={l.icone ?? '🥬'} title={l.nom} />)}
        {!trouves.length && <p className="muted">Aucun légume trouvé.</p>}
      </SiteCardGrid>
    </>
  );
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
    .map(([k, t]) => ({ value: k, label: `${t.icone} ${t.nom}`, count: duType.filter((r) => aTheme(r, k)).length }))
    .filter(({ value, count }) => count || value === theme);
  // Sans type choisi, une partie par type ; une recette sans type connu va dans « Autres ».
  const groupes: [string, Recette[]][] = type ? [['', liste]] : [
    ...Object.entries(TYPES).map(([k, t]): [string, Recette[]] => [t.nom, liste.filter((r) => r.type === k)]),
    ['Autres', liste.filter((r) => !TYPES[r.type])],
  ];

  return (
    <>
      <a className="back" href="#/">← Accueil</a>
      <h1>Recettes</h1>
      <SiteSearch label="Chercher une recette" value={q} onValueChange={(v) => filtrer({ q: v })} />
      <SiteFilters
        aria-label="Type de plat" value={type} onValueChange={choisirType}
        options={[
          { value: '', label: 'Toutes', count: trouvees.length },
          ...Object.entries(TYPES).map(([k, t]) => ({ value: k, label: `${t.icone} ${t.nom}`, count: trouvees.filter((r) => r.type === k).length })),
        ]}
      />
      <SiteFilters aria-label="Thèmes" variant="pills" clearable value={theme} onValueChange={(t) => filtrer({ theme: t })} options={themes} />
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
    <SiteCard
      href={adresseRecette(r.id)} image={r.photo} title={r.titre} subtitle={joindre(resume(r))}
      action={(
        <button
          className="en-onglet" type="button" aria-pressed={ouvert}
          aria-label={`Ouvrir ${r.titre} dans un onglet`} title="Ouvrir dans un onglet"
          onClick={() => (ouvert ? fermerOnglet(r.id) : ouvrirOnglet(r.id))}
        >
          {ouvert ? '✓' : '＋'}
        </button>
      )}
    />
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
      <SiteFilters
        aria-label="Mode de cuisson" value={mode} onValueChange={(m) => aller(`#/legume/${l.id}/${m}`, true)}
        options={modes.map((m) => ({ value: m, label: `${MODES[m].icone} ${MODES[m].nom}` }))}
      />
      <p className="depart">{l.departs?.[mode] ?? MODES[mode].depart}</p>
      <ul className="times">
        {l.cuissons[mode].map((t) => (
          <li key={t.decoupe}>
            <span>{t.decoupe}<br /><span className="duree">{duree(t)}</span></span>
            <SiteButton variant="soft" onClick={() => lancer(t.max, `${l.nom} · ${t.decoupe}`)}>⏱ {t.max} min</SiteButton>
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
  const { listeRecettes, onglets } = useNavigation();
  const r = recetteDe(id);
  if (!r) return <Introuvable />;
  const choix = r.portions ?? [];
  const demande = Number(params.get('pers'));
  const pers = choix.includes(demande) ? demande : r.personnes;
  const facteur = r.personnes && pers ? pers / r.personnes : 1;
  const suiteDe = (n?: number) => (n === r.personnes ? '' : `?pers=${n}`);
  const suite = suiteDe(pers);
  const lien = `${location.href.split('#')[0]}${adresseRecette(r.id)}${suite}`;
  return (
    <>
      <a className="back" href={listeRecettes}>← Recettes</a>
      <h1>{r.titre}</h1>
      <p className="muted">{joindre([pers && `${pers} pers.`, ...resume(r)])}</p>
      {r.photo && <img className="photo" src={r.photo} alt={r.titre} />}
      <div className="boutons-recette">
        {!onglets.length && (
          <SiteButton onClick={() => { ouvrirOnglet(r.id, adresseRecette(r.id) + suite, Math.round(scrollY)); aller(listeRecettes); }}>＋ Ouvrir une autre recette</SiteButton>
        )}
        <SiteButton onClick={() => ouvrirQr(r.id, suite)}>▦ QR code / partager</SiteButton>
        <SiteCopyButton value={lien} copiedLabel="✓ Lien copié">🔗 Copier le lien</SiteCopyButton>
      </div>
      <h2>Ingrédients</h2>
      {!!choix.length && (
        <div className="pas-imprimer">
          <SiteFilters
            aria-label="Nombre de personnes" value={String(pers)} onValueChange={(n) => aller(adresseRecette(r.id) + suiteDe(Number(n)), true)}
            options={choix.map((n) => ({ value: String(n), label: `${n} personnes` }))}
          />
        </div>
      )}
      <ListeEnParties entrees={r.ingredients} balise="ul" facteur={facteur} />
      <h2>Étapes</h2>
      <ListeEnParties entrees={r.etapes} balise="ol" facteur={facteur} />
      <SiteButton onClick={() => feter('À table !')}>🎉 C'est prêt !</SiteButton>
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
      {extra === 'qr' && (
        <SiteShareDialog
          title={r.titre} url={lien} qrSvg={qrSvg(lien)} onClose={quitterQr}
          description="Scanne ce QR code avec l'appareil photo d'un téléphone pour ouvrir la recette."
        />
      )}
    </>
  );
}
