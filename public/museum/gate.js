/*
 * Barrière « jeu » du musée.
 * Pour entrer dans une époque (2006, 2016, 2026, 2036, 2046), il faut réussir le casse-briques « Break the Future »
 * de cette époque (public/games/<année>/).
 *   - clic sur une époque (liste, porte ou bouton) -> fenêtre « relève le défi » -> le jeu s'ouvre dans la fenêtre ;
 *   - victoire (toutes les briques détruites) -> l'époque est débloquée, on peut explorer ses 5 salles ;
 *   - défaite (plus de vies) -> il faut recommencer la partie depuis le début.
 * Le jeu prévient le musée avec un message : { source: 'break-the-future', year, outcome: 'victory' | 'defeat' }.
 * Les époques débloquées sont mémorisées pour la session (sessionStorage), pas pour toujours.
 */

const KEY = 'museum2046-unlocked-eras';
const gameUrl = (year) => `../games/${year}/index.html`;

const GAMES = {
  2006: { name: 'ORIGINS', color: '#38bdf8', slogan: 'Casse les limites. Fais naître le futur.',
    theme: 'Premiers smartphones, fracture numérique, débris orbitaux naissants et urgence écologique.' },
  2016: { name: 'REVOLUTION', color: '#a855f7', slogan: 'Brise les barrières du numérique. Réinvente demain.',
    theme: 'Explosion des réseaux sociaux, cloud computing, lanceurs réutilisables et essor du deep learning.' },
  2026: { name: 'NOW', color: '#10b981', slogan: 'Le futur se joue maintenant. À toi de le libérer.',
    theme: 'IA générative, transition énergétique, médecine de précision et calcul quantique expérimental.' },
  2036: { name: 'NEXT', color: '#ec4899', slogan: 'Le progrès a un prix. Brise les limites de demain.',
    theme: 'Avant-postes lunaires, matière programmable, nanomédecine et gouvernance des intelligences autonomes.' },
  2046: { name: 'REBORN', color: '#fbbf24', slogan: "Le futur n'est pas une destination. C'est ce que nous construisons.",
    theme: 'Civilisation cosmique durable reliant biosphères régénérées, colonies spatiales et liberté humaine.' },
};

/* ---------- époques débloquées (mémoire + sessionStorage) ---------- */
const unlocked = new Set();
try {
  const saved = JSON.parse(sessionStorage.getItem(KEY) || '[]');
  if (Array.isArray(saved)) saved.forEach((y) => unlocked.add(Number(y)));
} catch { /* stockage indisponible : la mémoire suffit pour cette visite */ }
const persist = () => { try { sessionStorage.setItem(KEY, JSON.stringify([...unlocked])); } catch { /* ignoré */ } };

/** Une époque sans jeu associé n'est jamais bloquée. */
export const isUnlocked = (year) => !GAMES[year] || unlocked.has(Number(year));

const LOCK_SVG = '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
const CHECK_SVG = '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 13 4 4L19 7"/></svg>';

/** Petit repère dans la liste des années : cadenas (à débloquer) ou coche (débloquée). */
export function gateBadge(year) {
  if (!GAMES[year]) return '';
  return isUnlocked(year)
    ? `<i class="gate-state is-open" title="Époque débloquée">${CHECK_SVG}<span class="sr-only">débloquée</span></i>`
    : `<i class="gate-state is-locked" title="Réussis le jeu pour débloquer cette époque">${LOCK_SVG}<span class="sr-only">verrouillée</span></i>`;
}

/* ---------- fenêtre (créée une seule fois, au premier besoin) ---------- */
let ui = null;
let session = null; // { year, onUnlock, status: 'intro' | 'playing' | 'win' | 'lose' }

function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') node.className = v;
    else if (k === 'text') node.textContent = v;
    else node.setAttribute(k, v);
  }
  children.forEach((c) => node.append(c));
  return node;
}

function build() {
  const root = el('div', { class: 'gate', id: 'gate', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'gateTitle', hidden: '' });

  /* vue 1 : « relève le défi » */
  const kicker = el('div', { class: 'gate-kicker' });
  const title = el('h2', { id: 'gateTitle', class: 'gate-title' });
  const game = el('div', { class: 'gate-game' });
  const slogan = el('p', { class: 'gate-slogan' });
  const rules = el('p', { class: 'gate-text', text: "Détruis toutes les briques pour débloquer cette époque et ses cinq salles : environnement, santé et médecine, exploration spatiale, intelligence artificielle et innovations. Si tu perds toutes tes vies, il faudra recommencer la partie depuis le début." });
  const controls = el('p', { class: 'gate-controls', text: '← → ou souris : déplacer la raquette  ·  Espace ou clic : lancer la balle  ·  P : pause' });
  const playBtn = el('button', { class: 'gate-btn gate-btn-main', type: 'button', text: 'JOUER' });
  const laterBtn = el('button', { class: 'gate-btn gate-btn-ghost', type: 'button', text: 'PLUS TARD' });
  const intro = el('div', { class: 'gate-card', 'data-view': 'intro' }, [
    kicker, title, game, slogan, rules, controls, el('div', { class: 'gate-actions' }, [playBtn, laterBtn]),
  ]);

  /* vue 2 : le jeu */
  const barTitle = el('div', { class: 'gate-bar-title' });
  const closeBtn = el('button', { class: 'gate-close', type: 'button', 'aria-label': 'Fermer le jeu et revenir au hall', text: '×' });
  const frame = el('iframe', { class: 'gate-frame', title: 'Jeu Break the Future', allow: 'autoplay; fullscreen' });
  const status = el('div', { class: 'gate-status', role: 'status', 'aria-live': 'polite' });
  const retryBtn = el('button', { class: 'gate-btn gate-btn-main', type: 'button', text: 'RECOMMENCER LE DÉFI', hidden: '' });
  const exploreBtn = el('button', { class: 'gate-btn gate-btn-main', type: 'button', hidden: '' });
  const play = el('div', { class: 'gate-play', 'data-view': 'play' }, [
    el('div', { class: 'gate-bar' }, [barTitle, closeBtn]),
    frame,
    el('div', { class: 'gate-foot' }, [status, el('div', { class: 'gate-actions' }, [retryBtn, exploreBtn])]),
  ]);

  root.append(intro, play);
  document.body.append(root);
  ui = { root, kicker, title, game, slogan, intro, play, barTitle, closeBtn, frame, status, retryBtn, exploreBtn, playBtn, laterBtn };

  playBtn.addEventListener('click', startGame);
  laterBtn.addEventListener('click', close);
  closeBtn.addEventListener('click', close);
  retryBtn.addEventListener('click', startGame);
  exploreBtn.addEventListener('click', () => { const done = session?.onUnlock; close(); done?.(); });

  /* tant que la fenêtre est ouverte, le clavier ne déplace plus la caméra du musée */
  window.addEventListener('keydown', (e) => {
    if (ui.root.hidden) return;
    if (e.key === 'Escape' && session?.status === 'intro') close();
    e.stopPropagation();
  }, true);
  window.addEventListener('keyup', (e) => { if (!ui.root.hidden) e.stopPropagation(); }, true);

  /* résultat envoyé par le jeu */
  window.addEventListener('message', (e) => {
    const d = e.data;
    if (!session || e.origin !== window.location.origin || e.source !== ui.frame.contentWindow) return;
    if (!d || d.source !== 'break-the-future' || Number(d.year) !== session.year) return;
    if (d.outcome === 'victory') win();
    else if (d.outcome === 'defeat') lose();
  });
}

function setStatus(kind, text) {
  ui.status.className = `gate-status is-${kind}`;
  ui.status.textContent = text;
}

function showView(name) {
  ui.intro.hidden = name !== 'intro';
  ui.play.hidden = name !== 'play';
}

function startGame() {
  if (!session) return;
  const { year } = session;
  session.status = 'playing';
  showView('play');
  ui.retryBtn.hidden = true;
  ui.exploreBtn.hidden = true;
  setStatus('info', `Objectif : détruire toutes les briques pour débloquer ${year}.`);
  ui.frame.onload = () => { try { ui.frame.contentWindow.focus(); } catch { /* ignoré */ } }; // le clavier va au jeu
  ui.frame.src = `${gameUrl(year)}?run=${Date.now()}`; // nouvelle partie à chaque fois
}

function win() {
  const { year } = session;
  session.status = 'win';
  unlocked.add(year);
  persist();
  setStatus('win', `Défi réussi ! L'époque ${year} est débloquée.`);
  ui.retryBtn.hidden = true;
  ui.exploreBtn.hidden = false;
  ui.exploreBtn.textContent = `EXPLORER ${year}  →`;
  ui.exploreBtn.focus();
}

function lose() {
  const { year } = session;
  session.status = 'lose';
  setStatus('lose', `Défi raté. Pour entrer en ${year}, recommence la partie depuis le début.`);
  ui.exploreBtn.hidden = true;
  ui.retryBtn.hidden = false;
}

function close() {
  if (!ui || ui.root.hidden) return;
  ui.frame.onload = null;
  ui.frame.src = 'about:blank'; // arrête la musique et la boucle du jeu
  ui.root.hidden = true;
  session = null;
  refreshHubUI?.();
}

let refreshHubUI = null;

/**
 * Demande de réussir le jeu de l'époque `year` avant de continuer.
 * `onUnlock` est appelé quand le visiteur clique sur « EXPLORER » après sa victoire.
 * `onClose` (facultatif) rafraîchit la liste des années pour y afficher les cadenas / coches.
 */
export function requireGame(year, onUnlock, onClose) {
  const g = GAMES[year];
  if (!g) { onUnlock(); return; }
  if (!ui) build();
  refreshHubUI = onClose ?? null;
  session = { year: Number(year), onUnlock, status: 'intro' };
  ui.root.style.setProperty('--gate-accent', g.color);
  ui.kicker.textContent = `DÉFI D'ENTRÉE  ·  ÉPOQUE ${year}`;
  ui.title.textContent = `Pour entrer en ${year}, relève le défi`;
  ui.game.textContent = `BREAK THE FUTURE : ${g.name}`;
  ui.slogan.textContent = `« ${g.slogan} »  ${g.theme}`;
  ui.barTitle.textContent = `BREAK THE FUTURE : ${g.name}  ·  DÉFI ${year}`;
  showView('intro');
  ui.root.hidden = false;
  ui.playBtn.focus();
}
