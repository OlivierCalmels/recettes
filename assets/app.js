(function () {
  const app = document.getElementById("app");
  const LEGUMES = window.LEGUMES || [];
  const RECETTES = window.RECETTES || [];
  const MODES = window.MODES || {};
  const TYPES = window.TYPES || {};
  const THEMES = window.THEMES || {};

  const esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const norm = (s) => String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const duree = (t) => (t.min === t.max ? `${t.min} min` : `${t.min}–${t.max} min`);

  // Enregistre sur l'appareil. Clés préfixées : tous les sites de la même adresse partagent ce stockage.
  const lire = (k) => { try { return JSON.parse(localStorage.getItem(`recettes-${k}`)); } catch (e) { return null; } };
  const ecrire = (k, v) => { try { localStorage.setItem(`recettes-${k}`, JSON.stringify(v)); } catch (e) {} };

  // ---------- Onglets ----------
  // Recettes ouvertes côte à côte : { id, h: adresse (nombre de personnes compris), y: position de lecture }.
  // Dès qu'il y en a une, la barre d'onglets remplace l'en-tête et toute recette ouverte y prend place.
  const barre = document.getElementById("onglets");
  const recetteDe = (id) => RECETTES.find((r) => r.id === id);
  const ongletDe = (id) => onglets.find((o) => o.id === id);
  let onglets = lire("onglets");
  onglets = Array.isArray(onglets) ? onglets.filter((o) => o && recetteDe(o.id) && /^#\/recette\//.test(o.h)) : [];

  function idCourant() {
    const [, type, id] = chemin(courant).split("/");
    return type === "recette" ? decodeURIComponent(id || "") : "";
  }
  function ouvrirOnglet(id, h, y) {
    const o = ongletDe(id);
    if (o) o.h = h;
    else onglets.push({ id, h, y: y || 0 });
    dessinerOnglets();
  }
  function fermerOnglet(id) {
    const i = onglets.findIndex((o) => o.id === id);
    if (i < 0) return;
    onglets.splice(i, 1);
    dessinerOnglets();
    if (id === idCourant()) aller((onglets[i] || onglets[i - 1] || { h: listeRecettes }).h, true);
  }
  // Retient où en est la lecture, pour y revenir en changeant d'onglet.
  function noterPosition() {
    const o = ongletDe(idCourant());
    if (!o) return;
    o.y = Math.round(scrollY);
    ecrire("onglets", onglets);
  }
  function dessinerOnglets() {
    ecrire("onglets", onglets);
    const actif = idCourant();
    const defile = barre.querySelector(".onglets-liste")?.scrollLeft || 0;
    const focus = barre.contains(document.activeElement);
    document.body.classList.toggle("multi", onglets.length > 0);
    barre.hidden = !onglets.length;
    barre.innerHTML = `
      <div class="onglets-liste">${onglets.map((o) => {
        const titre = esc(recetteDe(o.id).titre);
        return `<div class="onglet${o.id === actif ? " actif" : ""}">
          <a href="${esc(o.h)}" title="${titre}"${o.id === actif ? ' aria-current="page"' : ""}><span>${titre}</span></a>
          <button type="button" data-fermer="${esc(o.id)}" aria-label="Fermer ${titre}">×</button>
        </div>`;
      }).join("")}</div>
      <a class="onglet-plus" href="${esc(listeRecettes)}" aria-label="Ouvrir une autre recette" title="Ouvrir une autre recette">＋</a>`;
    const liste = barre.querySelector(".onglets-liste");
    liste.scrollLeft = defile;
    const el = liste.querySelector(".actif");
    if (el) {
      const l = liste.getBoundingClientRect(), e = el.getBoundingClientRect();
      if (e.left < l.left) liste.scrollLeft += e.left - l.left;
      else if (e.right > l.right) liste.scrollLeft += e.right - l.right;
      if (focus) el.querySelector("a").focus({ preventScroll: true });
    }
  }
  barre.addEventListener("click", (ev) => {
    const b = ev.target.closest("[data-fermer]");
    if (b) fermerOnglet(b.dataset.fermer);
    if (b) majBoutonsOnglet();
  });
  // Dans la liste des recettes : bouton ＋ (ouvrir en onglet sans quitter la liste) ou ✓ (déjà ouverte).
  function majBoutonsOnglet() {
    app.querySelectorAll("[data-onglet]").forEach((b) => {
      const ouvert = !!ongletDe(b.dataset.onglet);
      b.textContent = ouvert ? "✓" : "＋";
      b.setAttribute("aria-pressed", ouvert);
    });
  }
  app.addEventListener("click", (ev) => {
    const b = ev.target.closest("[data-onglet]");
    if (!b) return;
    const id = b.dataset.onglet;
    if (ongletDe(id)) fermerOnglet(id);
    else ouvrirOnglet(id, `#/recette/${encodeURIComponent(id)}`);
    majBoutonsOnglet();
  });

  // ---------- Pages ----------
  function accueil() {
    const nb = (n, mot) => `${n} ${mot}${n > 1 ? "s" : ""}`;
    app.innerHTML = `
      <h1>Que veux-tu faire ?</h1>
      <nav class="choix" aria-label="Rubriques">
        <a class="card" href="#/cuissons"><span class="icone">⏱️</span><strong>Temps de cuisson</strong><span class="muted">${nb(LEGUMES.length, "légume")}</span></a>
        <a class="card" href="#/recettes"><span class="icone">📖</span><strong>Recettes</strong><span class="muted">${nb(RECETTES.length, "recette")}</span></a>
      </nav>`;
  }

  function pageCuissons(params) {
    app.innerHTML = `
      <a class="back" href="#/">← Accueil</a>
      <h1>Temps de cuisson</h1>
      <input class="search" id="q" type="search" placeholder="Chercher un légume…" aria-label="Chercher un légume" autocomplete="off">
      <div class="grid" id="legumes"></div>`;
    const q = document.getElementById("q");
    q.value = params.get("q") || "";
    const draw = () => {
      const f = norm(q.value.trim());
      document.getElementById("legumes").innerHTML =
        LEGUMES.filter((l) => norm(l.nom).includes(f)).map((l) => `<a class="card" href="#/legume/${l.id}"><span class="icone">${l.icone || "🥬"}</span><strong>${esc(l.nom)}</strong></a>`).join("") ||
        `<p class="muted">Aucun légume trouvé.</p>`;
    };
    q.addEventListener("input", () => {
      draw();
      const v = q.value.trim();
      remplacerUrl(v ? `#/cuissons?q=${encodeURIComponent(v)}` : "#/cuissons");
    });
    draw();
  }

  // Thèmes marqués « etiquette » : affichés sur la carte et la page de la recette.
  const etiquettes = (r) => (r.themes || []).map((t) => THEMES[t]).filter((t) => t?.etiquette).map((t) => `${t.icone} ${t.nom}`);

  const aTheme = (r, t) => {
    if (t !== "rapide") return (r.themes || []).includes(t);
    const total = (r.preparation || 0) + (r.cuisson || 0);
    return total > 0 && total <= 30;
  };

  function pageRecettes(params) {
    let type = TYPES[params.get("type")] ? params.get("type") : "";
    let theme = THEMES[params.get("theme")] ? params.get("theme") : "";
    app.innerHTML = `
      <a class="back" href="#/">← Accueil</a>
      <h1>Recettes</h1>
      <input class="search" id="q" type="search" placeholder="Chercher une recette…" aria-label="Chercher une recette" autocomplete="off">
      <div class="tabs" id="types" role="group" aria-label="Type de plat"></div>
      <div class="themes" id="themes" role="group" aria-label="Thèmes"></div>
      <div class="list" id="recettes"></div>`;
    const q = document.getElementById("q");
    q.value = params.get("q") || "";
    const bouton = (classe, attr, cle, actif, texte, n) =>
      `<button class="${classe}" type="button" ${attr}="${cle}" aria-pressed="${actif}">${texte} <span class="nb">${n}</span></button>`;

    const draw = () => {
      const f = norm(q.value.trim());
      const trouvees = RECETTES.filter((r) => norm(r.titre).includes(f));
      const duType = trouvees.filter((r) => !type || r.type === type);
      const liste = duType.filter((r) => !theme || aTheme(r, theme));
      document.getElementById("types").innerHTML =
        bouton("tab", "data-type", "", !type, "Toutes", trouvees.length) +
        Object.entries(TYPES).map(([k, t]) => bouton("tab", "data-type", k, type === k, `${t.icone} ${esc(t.nom)}`, trouvees.filter((r) => r.type === k).length)).join("");
      document.getElementById("themes").innerHTML = Object.entries(THEMES)
        .map(([k, t]) => [k, t, duType.filter((r) => aTheme(r, k)).length])
        .filter(([k, , n]) => n || k === theme)
        .map(([k, t, n]) => bouton("theme", "data-theme", k, theme === k, `${t.icone} ${esc(t.nom)}`, n)).join("");
      // Sans type choisi, une partie par type ; une recette sans type connu va dans « Autres ».
      const groupes = type ? [[null, liste]] : [
        ...Object.entries(TYPES).map(([k, t]) => [t.nom, liste.filter((r) => r.type === k)]),
        ["Autres", liste.filter((r) => !TYPES[r.type])],
      ];
      document.getElementById("recettes").innerHTML =
        groupes.filter(([, rs]) => rs.length).map(([nom, rs]) => (nom ? `<h2>${esc(nom)}</h2>` : "") + rs.map(carteRecette).join("")).join("") ||
        `<p class="muted">${type && !f && !theme ? esc(TYPES[type].vide) : "Aucune recette trouvée."}</p>`;
      majBoutonsOnglet();
    };
    const maj = () => {
      const p = new URLSearchParams();
      if (type) p.set("type", type);
      if (theme) p.set("theme", theme);
      if (q.value.trim()) p.set("q", q.value.trim());
      draw();
      remplacerUrl("#/recettes" + (String(p) ? `?${p}` : ""));
      listeRecettes = courant;
    };
    q.addEventListener("input", maj);
    app.querySelector("#types").addEventListener("click", (ev) => {
      const b = ev.target.closest("button");
      if (!b) return;
      type = b.dataset.type;
      // Un thème absent du nouveau type est retiré, pour ne pas ouvrir une liste vide.
      if (theme && !RECETTES.some((r) => (!type || r.type === type) && aTheme(r, theme))) theme = "";
      maj();
      app.querySelector(`[data-type="${type}"]`).focus({ preventScroll: true });
    });
    app.querySelector("#themes").addEventListener("click", (ev) => {
      const b = ev.target.closest("button");
      if (!b) return;
      const choisi = b.dataset.theme;
      theme = theme === choisi ? "" : choisi;
      maj();
      app.querySelector(`[data-theme="${choisi}"]`)?.focus({ preventScroll: true });
    });
    draw();
    listeRecettes = courant;
  }

  function carteRecette(r) {
    const t = [r.preparation && `prép. ${r.preparation} min`, r.cuisson && `cuisson ${r.cuisson} min`, ...etiquettes(r)].filter(Boolean).join(" · ");
    const img = r.photo ? `<img class="vignette" src="${esc(r.photo)}" alt="" loading="lazy">` : "";
    return `<div class="ligne"><a class="card${r.photo ? " avec-photo" : ""}" href="#/recette/${r.id}">${img}<span><strong>${esc(r.titre)}</strong><span class="muted">${esc(t)}</span></span></a>
      <button class="en-onglet" type="button" data-onglet="${esc(r.id)}" aria-label="Ouvrir ${esc(r.titre)} dans un onglet" title="Ouvrir dans un onglet">＋</button></div>`;
  }

  function pageLegume(id, modeChoisi) {
    const l = LEGUMES.find((x) => x.id === id);
    if (!l) return introuvable();
    const modes = Object.keys(l.cuissons || {}).filter((m) => MODES[m]);
    const mode = modes.includes(modeChoisi) ? modeChoisi : modes[0];
    const liees = RECETTES.filter((r) => (r.legumes || []).includes(l.id));

    app.innerHTML = `
      <a class="back" href="#/cuissons">← Temps de cuisson</a>
      <h1>${l.icone || ""} ${esc(l.nom)}</h1>
      ${l.saison ? `<p class="muted">Saison : ${esc(l.saison)}</p>` : ""}
      ${l.preparation ? `<p>${esc(l.preparation)}</p>` : ""}

      <div class="tabs" role="tablist">
        ${modes.map((m) => `<button class="tab" role="tab" aria-selected="${m === mode}" data-mode="${m}">${MODES[m].icone} ${esc(MODES[m].nom)}</button>`).join("")}
      </div>
      <p class="depart">${esc((l.departs && l.departs[mode]) || MODES[mode].depart)}</p>
      <ul class="times">
        ${l.cuissons[mode].map((t) => `
          <li>
            <span>${esc(t.decoupe)}<br><span class="duree">${duree(t)}</span></span>
            <button class="go" data-min="${t.max}" data-label="${esc(l.nom)} · ${esc(t.decoupe)}">⏱ ${t.max} min</button>
          </li>`).join("")}
      </ul>
      ${l.test ? `<p class="muted">✔︎ ${esc(l.test)}</p>` : ""}

      ${l.conseils?.length ? `<h2>Conseils</h2><ul class="plain">${l.conseils.map((c) => `<li>${esc(c)}</li>`).join("")}</ul>` : ""}
      <h2>Recettes avec ${esc(l.nom.toLowerCase())}</h2>
      <div class="list">${liees.map(carteRecette).join("") || `<p class="muted">Pas encore de recette.</p>`}</div>`;

    app.querySelectorAll(".tab").forEach((b) =>
      b.addEventListener("click", () => aller(`#/legume/${l.id}/${b.dataset.mode}`, true))
    );
    app.querySelectorAll(".go").forEach((b) =>
      b.addEventListener("click", () => lancerMinuteur(+b.dataset.min, b.dataset.label))
    );
  }

  // Dans une recette à `portions`, une quantité entre accolades suit le nombre de personnes.
  // {2|gousse|gousses} accorde aussi le mot : « 1 gousse », « 2 gousses ».
  const quantites = (texte, facteur) =>
    String(texte).replace(/\{(\d+(?:[.,]\d+)?)(?:\|([^|}]*)\|([^|}]*))?\}/g, (_, n, un, plusieurs) => {
      const q = Math.round(parseFloat(n.replace(",", ".")) * facteur * 100) / 100;
      return q.toLocaleString("fr-FR") + (un ? ` ${q < 2 ? un : plusieurs}` : "");
    });

  // Liste d'ingrédients ou d'étapes. Une entrée { partie: "Sauce" } ouvre une nouvelle partie, avec son titre.
  const listeEnParties = (entrees, balise, texte) => {
    const parties = [{ lignes: [] }];
    (entrees || []).forEach((e) => (e.partie ? parties.push({ titre: e.partie, lignes: [] }) : parties.at(-1).lignes.push(e)));
    return parties.filter((p) => p.lignes.length).map((p) =>
      `${p.titre ? `<h3>${esc(p.titre)}</h3>` : ""}<${balise}${balise === "ul" ? ' class="plain"' : ""}>${p.lignes.map((l) => `<li>${esc(texte(l))}</li>`).join("")}</${balise}>`).join("");
  };

  function pageRecette(id, extra, params) {
    const r = RECETTES.find((x) => x.id === id);
    if (!r) return introuvable();
    const choix = r.portions || [];
    const demande = Number(params.get("pers"));
    const pers = choix.includes(demande) ? demande : r.personnes;
    const facteur = r.personnes ? pers / r.personnes : 1;
    const suite = pers === r.personnes ? "" : `?pers=${pers}`;
    const infos = [pers && `${pers} pers.`, r.preparation && `prép. ${r.preparation} min`, r.cuisson && `cuisson ${r.cuisson} min`, ...etiquettes(r)].filter(Boolean).join(" · ");
    const adresse = `#/recette/${encodeURIComponent(r.id)}${suite}`;
    if (onglets.length) ouvrirOnglet(r.id, adresse);
    app.innerHTML = `
      <a class="back" href="${esc(listeRecettes)}">← Recettes</a>
      <h1>${esc(r.titre)}</h1>
      <p class="muted">${esc(infos)}</p>
      ${r.photo ? `<img class="photo" src="${esc(r.photo)}" alt="${esc(r.titre)}">` : ""}
      <div class="boutons-recette">
        <button class="partager autre-recette" type="button" id="autre-recette">＋ Ouvrir une autre recette</button>
        <button class="partager" type="button" id="partager">▦ QR code / partager</button>
        <button class="partager" type="button" id="copier-lien">🔗 Copier le lien</button>
      </div>
      <h2>Ingrédients</h2>
      ${choix.length ? `<div class="tabs pas-imprimer" role="tablist" aria-label="Nombre de personnes">
        ${choix.map((n) => `<button class="tab" type="button" role="tab" aria-selected="${n === pers}" data-pers="${n}">${n} personnes</button>`).join("")}
      </div>` : ""}
      ${listeEnParties(r.ingredients, "ul", (i) => quantites(i, facteur))}
      <h2>Étapes</h2>
      ${listeEnParties(r.etapes, "ol", (e) => quantites(e, facteur))}
      ${r.notes ? `<h2>Notes</h2><p>${esc(r.notes)}</p>` : ""}
      ${(r.photos || []).length ? `<h2>Photos</h2>${r.photos.map((p) => `<figure class="galerie"><img class="photo" src="${esc(p.src)}" alt="${esc(p.legende || r.titre)}" loading="lazy">${p.legende ? `<figcaption class="muted">${esc(p.legende)}</figcaption>` : ""}</figure>`).join("")}` : ""}`;
    app.querySelectorAll("[data-pers]").forEach((b) =>
      b.addEventListener("click", () => {
        const n = +b.dataset.pers;
        aller(`#/recette/${encodeURIComponent(r.id)}${n === r.personnes ? "" : `?pers=${n}`}`, true);
        app.querySelector(`[data-pers="${n}"]`).focus({ preventScroll: true });
      })
    );
    document.getElementById("autre-recette").addEventListener("click", () => {
      ouvrirOnglet(r.id, adresse, Math.round(scrollY));
      aller(listeRecettes);
    });
    document.getElementById("partager").addEventListener("click", () => {
      qrOuvertIci = true;
      aller(`#/recette/${encodeURIComponent(r.id)}/qr${suite}`);
    });
    document.getElementById("copier-lien").addEventListener("click", async (ev) => {
      const b = ev.currentTarget;
      try { await navigator.clipboard.writeText(lienRecette(r, suite)); b.textContent = "✓ Lien copié"; }
      catch (e) { b.textContent = "Copie impossible"; }
      setTimeout(() => { b.textContent = "🔗 Copier le lien"; }, 2000);
    });
    if (extra === "qr") ouvrirPartage(r, suite);
  }

  // ---------- Partage (QR code) ----------
  function lienRecette(r, suite) {
    let base = "";
    try { base = location.href.split("#")[0]; } catch (e) {}
    return `${base}#/recette/${encodeURIComponent(r.id)}${suite}`;
  }

  function qrSvg(texte) {
    const q = window.qrcode(0, "M");
    q.addData(texte);
    q.make();
    return q.createSvgTag({ cellSize: 4, margin: 16, scalable: true });
  }

  function ouvrirPartage(r, suite) {
    const url = lienRecette(r, suite);
    const local = /^file:/i.test(url);
    const dlg = document.getElementById("partage");
    dlg.innerHTML = `
      <h2>${esc(r.titre)}</h2>
      <p class="muted">Scanne ce QR code avec l'appareil photo d'un téléphone pour ouvrir la recette.</p>
      <div class="qr">${window.qrcode ? qrSvg(url) : ""}</div>
      ${local ? `<p class="avert">Ce site est ouvert depuis un fichier local : le QR code ne fonctionnera que sur la version en ligne.</p>` : ""}
      <p class="lien">${esc(url)}</p>
      <div class="actions">
        <button type="button" data-act="copier">Copier le lien</button>
        ${navigator.share ? `<button type="button" data-act="partager">Partager…</button>` : ""}
        <button type="button" data-act="fermer" class="principal">Fermer</button>
      </div>`;
    dlg.querySelector('[data-act="fermer"]').addEventListener("click", () => dlg.close());
    dlg.onclose = () => {
      // Fermeture par le bouton ou Échap : on revient à la recette dans l'historique.
      if (!/\/qr$/.test(chemin(courant))) return;
      if (qrOuvertIci) { qrOuvertIci = false; history.back(); }
      else aller(`#/recette/${encodeURIComponent(r.id)}${suite}`, true);
    };
    dlg.querySelector('[data-act="copier"]').addEventListener("click", async (ev) => {
      const b = ev.currentTarget;
      try { await navigator.clipboard.writeText(url); b.textContent = "Lien copié ✓"; }
      catch (e) { b.textContent = "Copie impossible"; }
      setTimeout(() => { b.textContent = "Copier le lien"; }, 2000);
    });
    const p = dlg.querySelector('[data-act="partager"]');
    if (p) p.addEventListener("click", () => navigator.share({ title: r.titre, url }).catch(() => {}));
    if (!dlg.open) dlg.showModal();
  }

  function introuvable() {
    app.innerHTML = `<a class="back" href="#/">← Accueil</a><p>Page introuvable.</p>`;
  }

  // ---------- Routage ----------
  // La page courante est gardée en mémoire : la navigation marche même là où
  // l'adresse ne peut pas changer (aperçu intégré, cadre protégé).
  // Tout l'état de la vue est dans l'adresse :
  //   #/cuissons?q=chou            temps de cuisson, avec recherche
  //   #/recettes?type=plat&theme=four&q=tarte   recettes filtrées
  //   #/legume/carotte/vapeur      légume + mode de cuisson
  //   #/recette/houmous-maison/qr  recette avec la fenêtre QR code ouverte
  //   #/recette/<id>?pers=4        recette à portions, nombre de personnes choisi
  let courant = "#/";
  let listeRecettes = "#/recettes"; // dernière liste vue, filtres compris : le lien « ← Recettes » y ramène
  let qrOuvertIci = false; // QR ouvert par le bouton (et non par un lien partagé)
  // Sans vue dans l'adresse (icône de l'écran d'accueil), on rouvre la dernière, là où elle en était.
  const derniere = lire("vue");
  try {
    if (location.hash) courant = location.hash;
    else {
      if (/^#\//.test(derniere?.h)) courant = derniere.h.replace(/\/qr(?=$|\?)/, "");
      history.replaceState(null, "", courant);
    }
  } catch (e) {}

  const chemin = (h) => h.split("?")[0];
  const page = (h) => chemin(h).split("/").slice(0, 3).join("/");

  function afficher(h) {
    courant = h || "#/";
    // Ancienne adresse de recherche sur l'accueil : elle ouvre la même recherche dans les recettes.
    if (/^#\/\?q=/.test(courant)) {
      courant = courant.replace("#/", "#/recettes");
      try { history.replaceState(null, "", courant); } catch (e) {}
    }
    const dlg = document.getElementById("partage");
    if (dlg && dlg.open && !/\/qr$/.test(chemin(courant))) dlg.close();
    const [, type, id, extra] = chemin(courant).split("/");
    const params = new URLSearchParams(courant.split("?")[1] || "");
    if (type === "legume") pageLegume(decodeURIComponent(id || ""), extra);
    else if (type === "recette") pageRecette(decodeURIComponent(id || ""), extra, params);
    else if (type === "cuissons") pageCuissons(params);
    else if (type === "recettes") pageRecettes(params);
    else accueil();
    majBoutonsOnglet();
    dessinerOnglets();
    retenirVue();
  }

  // Titre de l'onglet, à poser après le changement d'adresse pour que l'historique garde les bons noms.
  function titrer() {
    const [, type, id] = chemin(courant).split("/");
    const cle = decodeURIComponent(id || "");
    const nom = {
      recette: () => (RECETTES.find((r) => r.id === cle) || {}).titre || "Page introuvable",
      legume: () => (LEGUMES.find((l) => l.id === cle) || {}).nom || "Page introuvable",
      cuissons: () => "Temps de cuisson",
    }[type];
    document.title = nom ? `${nom()} · Mes recettes` : "Mes recettes";
  }

  function retenirVue() { ecrire("vue", { h: courant, y: Math.round(scrollY) }); }
  const quitter = () => { retenirVue(); noterPosition(); };
  window.addEventListener("pagehide", quitter);
  document.addEventListener("visibilitychange", () => { if (document.hidden) quitter(); });

  // Met à jour l'adresse sans redessiner (ex. frappe dans la recherche).
  function remplacerUrl(h) {
    courant = h;
    try { history.replaceState(null, "", h); } catch (e) {}
    retenirVue();
  }

  function aller(h, remplacer) {
    const memePage = page(h) === page(courant);
    noterPosition();
    // Recette déjà en onglet : on la retrouve comme on l'avait laissée (personnes, position).
    const o = !memePage && /^#\/recette\/[^/?]+$/.test(h) && ongletDe(decodeURIComponent(h.split("/")[2]));
    if (o) h = o.h;
    afficher(h);
    try {
      if (remplacer) history.replaceState(null, "", h);
      else history.pushState(null, "", h);
    } catch (e) {}
    titrer();
    if (!memePage) window.scrollTo(0, ongletDe(idCourant())?.y || 0);
  }

  // Intercepte tous les liens internes (#/…) au lieu de laisser le navigateur naviguer.
  document.addEventListener("click", (ev) => {
    const a = ev.target.closest && ev.target.closest('a[href^="#/"]');
    if (!a) return;
    ev.preventDefault();
    // D'un onglet à l'autre, on remplace l'adresse : le bouton retour ramène à la liste, pas à chaque aller-retour.
    aller(a.getAttribute("href"), !!a.closest(".onglet") && !!idCourant());
  });
  window.addEventListener("popstate", () => {
    qrOuvertIci = false;
    noterPosition();
    try { afficher(location.hash || "#/"); titrer(); } catch (e) {}
  });
  afficher(courant);
  titrer();
  if (derniere?.h === courant && derniere.y) scrollTo(0, derniere.y);

  // ---------- Minuteur ----------
  const box = document.getElementById("minuteur");
  const lbl = document.getElementById("minuteur-label");
  const aff = document.getElementById("minuteur-temps");
  let fin = 0, tick = null;

  function lancerMinuteur(minutes, label) {
    demarrer(Date.now() + minutes * 60000, label);
    ecrire("minuteur", { fin, label });
  }
  function demarrer(heureFin, label) {
    clearInterval(tick);
    fin = heureFin;
    lbl.textContent = label;
    box.classList.remove("fini");
    box.hidden = false;
    maj();
    tick = setInterval(maj, 250);
  }
  function maj() {
    const reste = Math.max(0, Math.round((fin - Date.now()) / 1000));
    aff.textContent = `${String(Math.floor(reste / 60)).padStart(2, "0")}:${String(reste % 60).padStart(2, "0")}`;
    if (reste === 0) { clearInterval(tick); box.classList.add("fini"); sonner(); }
  }
  function sonner() {
    try { navigator.vibrate?.([300, 150, 300, 150, 300]); } catch (e) {}
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      [0, 0.5, 1].forEach((t) => {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.frequency.value = 880; o.connect(g); g.connect(ctx.destination);
        g.gain.setValueAtTime(0.25, ctx.currentTime + t);
        o.start(ctx.currentTime + t); o.stop(ctx.currentTime + t + 0.3);
      });
    } catch (e) {}
  }
  document.getElementById("minuteur-stop").addEventListener("click", () => {
    clearInterval(tick); box.hidden = true; ecrire("minuteur", null);
  });
  // Minuteur lancé avant de fermer la page : il reprend, ou signale qu'il a sonné depuis moins de 30 min.
  const garde = lire("minuteur");
  if (garde && garde.fin > Date.now() - 30 * 60000) demarrer(garde.fin, garde.label);
})();
