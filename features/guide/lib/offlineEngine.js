/**
 * Moteur de réponse HORS-LIGNE du guide (défi Frugal AI).
 * Même algorithme que le backend (rag.py) : mêmes mots, mêmes poids, mêmes seuils,
 * donc le guide répond pareil en mode "degraded" (serveur) et "offline" (téléphone).
 * Base de connaissances : les 30 fiches + les 115 questions-réponses (3 par fiche, 5 par salle) imprimées dans les 5 PDF de salle
 * (public/guide/documents/), avec pour chacune son fichier et sa page (documents.json).
 * 0 dépendance, 0 modèle, quelques Ko.
 */
export const TOP_K = 3;      // 3 passages max dans la réponse
export const MIN_SCORE = 2;  // au moins 1 mot-clé/titre, ou 2 mots de description

const STOPWORDS = new Set([
  // fr
  'le', 'la', 'les', 'de', 'des', 'du', 'un', 'une', 'et', 'en', 'au', 'aux',
  'est', 'sont', 'que', 'qui', 'quoi', 'quel', 'quelle', 'quels', 'quelles',
  'pour', 'avec', 'dans', 'sur', 'par', 'ce', 'ces', 'il', 'elle', 'on',
  'je', 'tu', 'nous', 'vous', 'parle', 'parlent', 'invention', 'inventions',
  // en
  'the', 'a', 'an', 'of', 'and', 'in', 'on', 'is', 'are', 'what', 'which',
  'who', 'for', 'with', 'to', 'about',
  // ar
  'في', 'من', 'على', 'ما', 'ماذا', 'هل', 'عن', 'التي', 'الذي',
]);
const AR_PREFIXES = ['وال', 'بال', 'كال', 'فال', 'لل', 'ال']; // بالماء / الماء → ماء

/** Pour reconnaître une phrase : minuscules, sans accents ni ponctuation (« Qui es-tu ? » → « qui es tu »). */
export const normalize = (text) => String(text).toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')
  .replace(/[^\p{L}\p{N}_]+/gu, ' ').trim().split(/\s+/).filter(Boolean).join(' ');

/** Minuscules, sans accents, sans 'ال' arabe, sans 's' final, sans mots vides. */
export function tokens(text) {
  const t = String(text).toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
  const out = new Set();
  for (let w of t.match(/[\p{L}\p{N}_]+/gu) || []) {
    for (const p of AR_PREFIXES) {
      if (w.startsWith(p) && w.length - p.length >= 2) { w = w.slice(p.length); break; }
    }
    if (w.endsWith('s') && w.length > 3) w = w.slice(0, -1);
    if (w.length > 1 && !STOPWORDS.has(w)) out.add(w);
  }
  return out;
}

export const isFaq = (item) => item.id.startsWith('faq-');

// Mots présents dans TOUTES les questions fréquentes : on ne les compte pas dans leur titre,
// sinon « la salle X » suffirait à faire gagner une question fréquente contre une vraie fiche.
const FAQ_GENERIQUES = tokens('salle room قاعة musée museum متحف 2046');
const without = (set, ...others) => new Set([...set].filter((w) => !others.some((o) => o.has(w))));

/** Index pré-calculé une seule fois au chargement (30 fiches + 115 questions → quelques ms). */
export function buildIndex(exhibits, faq = {}, pages = {}) {
  const questions = Array.isArray(faq) ? [] : faq.questions ?? []; // (ancien format en cache → ignoré)
  const sujets = Object.fromEntries(Object.entries(faq.sujets ?? {}).map(([k, v]) => [k, tokens(v.join(' '))]));
  const salles = Object.fromEntries(Object.entries(faq.salles ?? {}).map(([k, v]) => [k, tokens(v.join(' '))]));
  const titres = Object.fromEntries(exhibits.map((ex) => [ex.id, tokens(Object.values(ex.titre).join(' '))]));
  const index = [
    ...exhibits.map((ex) => ({
      ex,
      motsCles: tokens(ex.mots_cles.join(' ')),
      titre: tokens(Object.values(ex.titre).join(' ')),
      description: tokens(Object.values(ex.description).join(' ')),
      salleMots: null,
    })),
    // mots requis : la question du visiteur doit nommer la fiche (son titre) ou la salle de la question fréquente
    ...questions.map((f) => {
      const requis = f.fiche ? titres[f.fiche] : salles[f.salle] ?? new Set();
      const q = without(tokens(Object.values(f.question).join(' ')), FAQ_GENERIQUES);
      return {
        ex: f,
        motsCles: sujets[f.sujet] ?? new Set(),
        titre: f.fiche ? q : without(q, requis), // question de salle : nommer la salle ne suffit pas pour gagner
        description: new Set(),
        salleMots: requis,
      };
    }),
  ];
  index.pages = pages; // id → { fichier, page } (documents.json)
  index.salles = salles; // salle → ses mots (pour « en 2012 dans la salle Santé »)
  index.exhibits = exhibits;
  // guide de conversation (bonjour, merci, au revoir…) : expressions normalisées
  index.conversation = (Array.isArray(faq) ? [] : faq.conversation ?? []).map((c) => ({ c, phrases: c.declencheurs.map(normalize) }));
  return index;
}

/** [phrase de conversation reconnue, salutation reconnue] : l'expression la plus longue gagne,
 *  une salutation ne gagne que s'il n'y a rien d'autre (« Bonjour, qui es-tu ? » → présentation). */
export function smallTalk(index, question) {
  const text = ` ${normalize(question)} `;
  let best = null, bestLen = 0, greet = null, greetLen = 0;
  for (const { c, phrases } of index.conversation ?? []) {
    const n = Math.max(0, ...phrases.filter((p) => text.includes(` ${p} `)).map((p) => p.length));
    if (!n) continue;
    if (c.prefixe) { if (n > greetLen) { greet = c; greetLen = n; } } else if (n > bestLen) { best = c; bestLen = n; }
  }
  return [best ?? greet, greet];
}

/** Réponse SANS LLM, même logique que rag.respond() : année → frise des salles ; musée → extrait ;
 *  politesse → guide de conversation ; sinon « pas dans le musée ». */
export function respond(index, question, lang) {
  const [conv, greet] = smallTalk(index, question);
  const prefix = greet ? greet.prefixe[lang] : '';
  const annees = periode(index, question);
  if (annees) {
    const { hits, texte } = chronologie(index, question, annees, lang);
    return { hits, answer: prefix + texte, conv: null, methode: 'chronologie' };
  }
  const hits = search(index, question);
  if (hits.length) return { hits, answer: prefix + extractiveAnswer(hits, question, lang), conv: null, methode: 'rag-extractif' };
  if (conv) return { hits, answer: (conv === greet ? '' : prefix) + conv.reponse[lang], conv, methode: 'conversation' };
  return { hits, answer: W[lang].notFound, conv: null, methode: 'rag-extractif' };
}

const overlap = (a, b) => { let n = 0; for (const w of a) if (b.has(w)) n++; return n; };

/** Retrieval explicable : mots_cles x3, titre x2, description x1. */
export function search(index, question, k = TOP_K) {
  const q = tokens(question);
  const hits = [];
  for (const e of index) {
    // question fréquente : il faut la fiche (ou la salle) ET le sujet (quand, réel, voir…)
    if (e.salleMots && !(overlap(q, e.salleMots) && overlap(q, e.motsCles))) continue;
    let score = 3 * overlap(q, e.motsCles) + 2 * overlap(q, e.titre) + overlap(q, e.description);
    if (e.salleMots && !e.ex.fiche) score += 3; // question de salle : la salle est nommée (vérifié plus haut) → bonus, comme un mot-clé
    if (score >= MIN_SCORE) hits.push({ score, ex: e.ex });
  }
  hits.sort((a, b) => b.score - a.score); // tri stable : à égalité, ordre du fichier (comme Python)
  if (hits.length && isFaq(hits[0].ex)) { // une question fréquente a déjà la réponse complète : on garde seulement sa fiche avec elle
    const fiche = hits.slice(1).filter((h) => h.ex.id === hits[0].ex.fiche);
    return [hits[0], ...fiche.slice(0, 1)];
  }
  return hits.slice(0, k);
}

export function confidence(hits) {
  if (!hits.length) return 'faible';
  const top = hits[0].score;
  return top >= 5 ? 'haute' : top >= 3 ? 'moyenne' : 'faible';
}

// Noms des salles traduits pour les réponses en anglais et en arabe
export const SALLE_NOM = {
  'Environnement': { fr: 'Environnement', en: 'Environment', ar: 'البيئة' },
  'Santé et Médecine': { fr: 'Santé et Médecine', en: 'Health & Medicine', ar: 'الصحة والطب' },
  'Intelligence Artificielle': { fr: 'Intelligence Artificielle', en: 'Artificial Intelligence', ar: 'الذكاء الاصطناعي' },
  'Innovations': { fr: 'Innovations', en: 'Innovations', ar: 'الابتكارات' },
  'Exploration Spatiale': { fr: 'Exploration Spatiale', en: 'Space Exploration', ar: 'استكشاف الفضاء' },
};
const salle = (ex, lang) => SALLE_NOM[ex.salle]?.[lang] ?? ex.salle;

// ---------------------------------------------------------------- RAG sans LLM (génération extractive)
// Au lieu d'un LLM, on choisit la meilleure phrase de l'exposition trouvée, selon le type de question.
const TYPE_NOM = { réel: { fr: 'fait réel', en: 'real fact', ar: 'حقيقة' }, imaginé: { fr: 'imaginé', en: 'imagined', ar: 'متخيَّل' } };
const INTENTS = {
  vrai: ['vrai', 'vraie', 'vrais', 'vraies', 'existe', 'reel', 'reelle', 'reels', 'reelles', 'imagine', 'imaginee', 'faux', 'fiction', 'real', 'true', 'fake', 'imagined', 'حقيقي', 'حقيقية', 'حقيقة', 'متخيل', 'متخيلة', 'خيال'],
  quand: ['quand', 'annee', 'date', 'when', 'year', 'متى', 'سنة', 'عام'],
  ou: ['salle', 'where', 'room', 'اين', 'قاعة'],
  qui: ['qui', 'who', 'من'],
};
const W = {
  fr: { q: (t) => `« ${t} »`, sep: ', ', notFound: "Cette information n'est pas dans le Musée 2046.",
    quand: (e) => `${e.q} date de ${e.annee} (salle ${e.salle}, ${e.type}).`,
    ou: (e) => `${e.q} (${e.annee}) est exposé dans la salle ${e.salle}.`,
    reel: (e) => `${e.q} (${e.annee}) est un fait réel. Source : ${e.source}.`,
    imagine: (e) => `${e.q} (${e.annee}) est une invention imaginée : elle n'a pas (encore) eu lieu.`,
    phrase: (e, p) => `${e.q} (${e.annee}, ${e.type}) : ${p}`, voir: (l) => ` Voir aussi : ${l}.` },
  en: { q: (t) => `"${t}"`, sep: ', ', notFound: 'This information is not in the 2046 Museum.',
    quand: (e) => `${e.q} dates from ${e.annee} (${e.salle} room, ${e.type}).`,
    ou: (e) => `${e.q} (${e.annee}) is in the ${e.salle} room.`,
    reel: (e) => `${e.q} (${e.annee}) is a real fact. Source: ${e.source}.`,
    imagine: (e) => `${e.q} (${e.annee}) is an imagined invention: it has not happened (yet).`,
    phrase: (e, p) => `${e.q} (${e.annee}, ${e.type}): ${p}`, voir: (l) => ` See also: ${l}.` },
  ar: { q: (t) => `«${t}»`, sep: '، ', notFound: 'هذه المعلومة غير موجودة في متحف 2046.',
    quand: (e) => `${e.q} يعود إلى سنة ${e.annee} (قاعة ${e.salle}، ${e.type}).`,
    ou: (e) => `${e.q} (${e.annee}) معروض في قاعة ${e.salle}.`,
    reel: (e) => `${e.q} (${e.annee}) حقيقة. المصدر: ${e.source}.`,
    imagine: (e) => `${e.q} (${e.annee}) اختراع متخيَّل: لم يحدث بعد.`,
    phrase: (e, p) => `${e.q} (${e.annee}، ${e.type}): ${p}`, voir: (l) => ` انظر أيضاً: ${l}.` },
};

/** Type de question, détecté sur les mots bruts (avant les mots vides). */
export function intent(question) {
  const raw = String(question).toLowerCase();
  const words = new Set(raw.normalize('NFD').replace(/\p{M}/gu, '').match(/[\p{L}\p{N}_]+/gu) || []);
  for (const [name, list] of Object.entries(INTENTS)) {
    if (name === 'ou' && raw.includes('où')) return 'ou';
    if (list.some((w) => words.has(w))) return name;
  }
  return 'general';
}

const capitals = (sentence) => sentence.split(' ').slice(1).filter((w) => /^[A-ZÀ-Ý]/.test(w)).length;

/** La phrase de la description qui répond le mieux (à égalité : la première). */
export function bestSentence(text, question, kind) {
  const q = tokens(question);
  let best = null, bestScore = -1;
  for (const s of text.trim().split(/(?<=[.!?؟])\s+/)) {
    const score = overlap(tokens(s), q) + (kind === 'qui' ? 0.5 * capitals(s) : 0);
    if (score > bestScore) { best = s; bestScore = score; }
  }
  return best;
}

const label = (item, L, lang) => (isFaq(item) ? L.q(item.question[lang]) : `${L.q(item.titre[lang])} (${item.annee})`);

/** Le PDF et la page où se trouve une fiche / une question (pour la citer et l'ouvrir). */
export function documentOf(index, id) {
  const p = index.pages?.[id];
  return p ? { id, fichier: p.fichier, page: p.page, url: `/guide/documents/${p.fichier}#page=${p.page}` } : null;
}

/** Réponse rédigée sans LLM, à partir des passages trouvés. */
export function extractiveAnswer(hits, question, lang) {
  const L = W[lang];
  if (!hits.length) return L.notFound;
  const ex = hits[0].ex;
  if (isFaq(ex)) return ex.reponse[lang]; // question fréquente : la réponse est déjà écrite (et imprimée dans le PDF)
  const e = { q: L.q(ex.titre[lang]), annee: ex.annee, salle: salle(ex, lang), type: TYPE_NOM[ex.type][lang], source: ex.source };
  const kind = intent(question);
  let out;
  if (kind === 'vrai') out = ex.type === 'réel' ? L.reel(e) : L.imagine(e);
  else if (kind === 'quand') out = L.quand(e);
  else if (kind === 'ou') out = L.ou(e);
  else out = L.phrase(e, bestSentence(ex.description[lang], question, kind));
  const others = hits.slice(1).filter((h) => h.score >= hits[0].score / 2 && !isFaq(h.ex)) // « voir aussi » : fiches proches seulement
    .map((h) => label(h.ex, L, lang));
  return others.length ? out + L.voir(others.join(L.sep)) : out;
}

// ---------------------------------------------------------------- Questions par année
// « Que s'est-il passé en 2007 ? » → les inventions de chaque salle, sans LLM (mêmes règles que rag.py).
const NOM_MUSEE = /\b(?:musee|museum) 2046\b|\b2046 museum\b|متحف 2046/g;
const ANNEE_RE = /(?<![0-9])(1[89][0-9]{2}|2[01][0-9]{2})(?![0-9])/g;
const TIRET_RE = /[0-9]{4}\s*[-–—]\s*[0-9]{4}/;
const DECENNIE_RE = /(?<![0-9])([12][0-9]{2}0)s\b/;
// Mots qu'une question « par année » peut contenir. S'il reste un autre mot (« coupe du monde 2042 »),
// ce n'est pas une question sur la frise du musée → recherche normale.
const CHRONO_REEL = tokens('réel réels réelle réelles vrai vrais vraie vraies real true حقيقي حقيقية');
const CHRONO_IMAGINE = tokens('imaginé imaginés imaginée imaginées imagined imaginary fiction futur future متخيل متخيلة خيال');
const CHRONO_MOTS = new Set([...tokens(
  "passé passée passés passera arrivera sera seront aura s'est-il qu'est-ce qu'y a-t-il eu lieu arrivé arrivée produit "
  + 'sorti sortie inventé inventée inventés inventées découvert découverte découvertes nouveau nouveaux nouveauté '
  + 'nouveautés créé créée fait faits faites exposé exposés exposée exposées présente présenté présentés présentées '
  + 'montre montrez montré voir peut peux trouve trouver musée salle salles chaque toutes tous tout année années an ans '
  + 'date dates décennie décennies époque période événement événements histoire chronologie frise liste donne donnez '
  + "moi dis dites raconte racontez entre avant après depuis jusqu jusqu'à au aux ou où ont été était étaient y "
  + 'dans pendant durant lors cette cet '
  + 'bonjour bonsoir salut merci svp stp plaît '
  + 'what happened happen happens will invented invention inventions was were there year years during between before '
  + 'after since until till from show shows shown museum room rooms each every all list discovered discovery created '
  + 'made new event events timeline exhibit exhibits exhibition display displayed did do does have has can see tell '
  + 'inside within throughout '
  + 'me give please hello hi thanks '
  + 'ماذا حدث حصل يحدث سيحدث سنة عام أعوام سنوات اختراع اختراعات اخترع تم المتحف متحف قاعة القاعات قاعات كل جميع '
  + 'بين قبل بعد منذ حتى إلى هي هو يوجد توجد معروض معروضة المعروضات معروضات عرض يعرض اكتشاف اكتشف جديد أحداث '
  + 'مرحبا السلام عليكم شكرا '
  + 'chnowa chnoua chnouwa chnou chniya chsar sar sarit fi 3am el mta3 kol famma fama aslema ahla',
), ...CHRONO_REEL, ...CHRONO_IMAGINE]);
const CHRONO = {
  fr: { un: (a) => `en ${a}`, plage: (a, b) => `de ${a} à ${b}`, et: ' et ', titre: (p, n, inv) => `${p}, le musée présente ${n} ${inv} :`,
    inv: ['invention', 'inventions'], adj: { réel: ['réelle', 'réelles'], imaginé: ['imaginée', 'imaginées'] },
    ligne: (s, l) => `• Salle ${s} : ${l}`, sep: ' ; ', vides: (adj, p, l) => `Salles sans invention${adj} ${p} : ${l}.`,
    adjVides: { réel: ' réelle', imaginé: ' imaginée' },
    aucune: (adj, p, dans) => `Le musée ne présente aucune invention${adj} ${p}${dans}.`, dans: (s) => ` dans la salle ${s}`,
    proches: (l) => ` Les plus proches : ${l}.`, hors: (a, b) => ` Il couvre les années ${a} à ${b}.` },
  en: { un: (a) => `in ${a}`, plage: (a, b) => `from ${a} to ${b}`, et: ' and ', titre: (p, n, inv) => `${p}, the museum shows ${n} ${inv}:`,
    inv: ['invention', 'inventions'], adj: { réel: ['real', 'real'], imaginé: ['imagined', 'imagined'] },
    ligne: (s, l) => `• ${s} room: ${l}`, sep: '; ', vides: (adj, p, l) => `Rooms with no${adj} invention ${p}: ${l}.`,
    adjVides: { réel: ' real', imaginé: ' imagined' },
    aucune: (adj, p, dans) => `The museum shows no${adj} invention ${p}${dans}.`, dans: (s) => ` in the ${s} room`,
    proches: (l) => ` Closest: ${l}.`, hors: (a, b) => ` It covers the years ${a} to ${b}.` },
  ar: { un: (a) => `في سنة ${a}`, plage: (a, b) => `من ${a} إلى ${b}`, et: ' و', titre: (p, n) => `${p}، يعرض المتحف ما يلي (${n}):`,
    inv: ['', ''], adj: { réel: ['حقيقي', 'حقيقي'], imaginé: ['متخيَّل', 'متخيَّل'] },
    ligne: (s, l) => `• قاعة ${s}: ${l}`, sep: '؛ ', vides: (adj, p, l) => `قاعات بلا اختراعات${adj} ${p}: ${l}.`,
    adjVides: { réel: ' حقيقية', imaginé: ' متخيَّلة' },
    aucune: (adj, p, dans) => `لا يعرض المتحف أي اختراع${adj} ${p}${dans}.`, dans: (s) => ` في قاعة ${s}`,
    proches: (l) => ` الأقرب: ${l}.`, hors: (a, b) => ` يغطي المتحف السنوات من ${a} إلى ${b}.` },
};
const ORDRE_SALLES = Object.keys(SALLE_NOM);
const range = (a, b) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i);
const hasAny = (set, list) => list.some((w) => set.has(w));

/** Les années demandées, si la question ne parle QUE d'une année ou d'une période (sinon null). */
export function periode(index, question) {
  const raw = String(question).replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
  const norm = normalize(raw).replace(NOM_MUSEE, ' '); // « Musée 2046 » est un nom, pas une année
  const annees = [...new Set([...norm.matchAll(ANNEE_RE)].map((m) => Number(m[1])))].sort((a, b) => a - b);
  if (!annees.length) return null;
  const salles = new Set(Object.values(index.salles ?? {}).flatMap((s) => [...s]));
  // on enlève les années avant de regarder les autres mots (« و2039 », « 2030s » → « و », « s »)
  const reste = [...tokens(norm.replace(ANNEE_RE, ' '))].filter((w) => !/^[0-9]+$/.test(w) && !CHRONO_MOTS.has(w) && !salles.has(w));
  if (reste.length) return null;
  const toutes = index.exhibits.map((ex) => ex.annee);
  const debut = Math.min(...toutes), fin = Math.max(...toutes);
  const mots = new Set(norm.split(/\s+/));
  const a = annees[0], b = annees[annees.length - 1];
  if (annees.length >= 2 && (hasAny(mots, ['entre', 'between', 'بين', 'a', 'au', 'to', 'until', 'till', 'jusqu', 'الى', 'حتى']) || TIRET_RE.test(raw))) {
    return range(a, b);
  }
  if (annees.length === 1) {
    if (DECENNIE_RE.test(norm) || (a % 10 === 0 && hasAny(mots, ['annees', 'decennie', 'decennies', 'decade', 'decades']))) return range(a, a + 9);
    if (hasAny(mots, ['avant', 'before', 'قبل'])) return range(debut, a - 1);
    if (hasAny(mots, ['apres', 'after', 'بعد'])) return range(a + 1, fin);
    if (hasAny(mots, ['depuis', 'since', 'منذ'])) return range(a, fin);
    if (hasAny(mots, ['jusqu', 'until', 'till', 'حتى'])) return range(debut, a);
  }
  return annees;
}

function periodeTexte(annees, lang) {
  const C = CHRONO[lang];
  if (annees.length === 1) return C.un(annees[0]);
  if (annees[annees.length - 1] - annees[0] + 1 === annees.length) return C.plage(annees[0], annees[annees.length - 1]);
  const t = annees.map(String);
  return C.un(t.slice(0, -1).join(W[lang].sep) + C.et + t[t.length - 1]);
}

/** Réponse « par année » → { hits (les fiches citées, avec leur PDF et leur page), texte }. */
export function chronologie(index, question, annees, lang) {
  const C = CHRONO[lang], L = W[lang];
  const q = tokens(question);
  const salles = ORDRE_SALLES.filter((s) => hasAny(q, [...(index.salles?.[s] ?? [])]));
  const reel = hasAny(q, [...CHRONO_REEL]), imag = hasAny(q, [...CHRONO_IMAGINE]);
  const typ = reel && !imag ? 'réel' : imag && !reel ? 'imaginé' : null;
  const pool = index.exhibits.filter((ex) => (!salles.length || salles.includes(ex.salle)) && (!typ || ex.type === typ));
  const toutes = index.exhibits.map((ex) => ex.annee);
  const debut = Math.min(...toutes), fin = Math.max(...toutes);
  if (annees.every((a) => a < debut || a > fin)) return { hits: [], texte: L.notFound + C.hors(debut, fin) };
  const rang = (s) => (ORDRE_SALLES.includes(s) ? ORDRE_SALLES.indexOf(s) : 9);
  const cle = (x, y) => x.annee - y.annee || rang(x.salle) - rang(y.salle) || (x.id < y.id ? -1 : x.id > y.id ? 1 : 0);
  const trouves = pool.filter((ex) => annees.includes(ex.annee)).sort(cle);
  const p = periodeTexte(annees, lang);
  const plusieurs = annees.length > 1;
  const nom = (ex, avecAnnee) => `${L.q(ex.titre[lang])} (${avecAnnee ? `${ex.annee}${L.sep.trim()} ` : ''}${TYPE_NOM[ex.type][lang]})`;

  if (!trouves.length) {
    const dans = salles.length ? C.dans(salles.map((s) => salle({ salle: s }, lang)).join(L.sep)) : '';
    const adj = typ ? ` ${C.adj[typ][0]}` : '';
    let texte = C.aucune(adj, p, dans);
    const avant = pool.filter((ex) => ex.annee < annees[0]);
    const apres = pool.filter((ex) => ex.annee > annees[annees.length - 1]);
    const voisins = [];
    if (avant.length) { const y = Math.max(...avant.map((ex) => ex.annee)); voisins.push(avant.filter((ex) => ex.annee === y).sort(cle)); }
    if (apres.length) { const y = Math.min(...apres.map((ex) => ex.annee)); voisins.push(apres.filter((ex) => ex.annee === y).sort(cle)); }
    if (voisins.length) {
      texte += C.proches(voisins.map((g) => `${g[0].annee} (${g.map((ex) => L.q(ex.titre[lang])).join(L.sep)})`).join(C.et));
    }
    return { hits: voisins.flat().map((ex) => ({ score: 3, ex })), texte };
  }

  const n = trouves.length;
  let inv = C.inv[n === 1 ? 0 : 1];
  if (typ && lang !== 'ar') {
    const adj = C.adj[typ][n === 1 ? 0 : 1];
    inv = lang === 'fr' ? `${inv} ${adj}` : `${adj} ${inv}`;
  }
  const titre = C.titre(p[0].toUpperCase() + p.slice(1), n, inv).replaceAll('  ', ' ');
  const lignes = [];
  for (const s of ORDRE_SALLES) {
    const items = trouves.filter((ex) => ex.salle === s);
    if (items.length) lignes.push(C.ligne(salle(items[0], lang), items.map((ex) => nom(ex, plusieurs)).join(C.sep)));
  }
  const vides = salles.length ? [] : ORDRE_SALLES.filter((s) => !trouves.some((ex) => ex.salle === s)).map((s) => salle({ salle: s }, lang));
  let texte = `${titre}\n${lignes.join('\n')}`;
  if (vides.length) texte += `\n${C.vides(typ ? C.adjVides[typ] : '', p, vides.join(L.sep))}`;
  return { hits: trouves.map((ex) => ({ score: 5, ex })), texte };
}

/** Réponse complète, au même format que POST /ask du backend. */
export function answerOffline(index, question, lang = 'fr') {
  const t0 = performance.now();
  const L = W[lang] ? lang : 'fr';
  const { hits, answer, conv, methode } = respond(index, question, L);
  const sources = hits.length ? hits.map((h) => h.ex.id) : conv ? [conv.id] : [];
  // « le musée couvre 2006 à 2046 » : réponse sûre, pas une incertitude
  const confiance = conv || (methode === 'chronologie' && !hits.length) ? 'haute' : confidence(hits);
  const documents = sources.map((id) => documentOf(index, id)).filter(Boolean); // PDF + page où lire la réponse
  return {
    answer,
    methode,
    sources,
    documents,
    mode: 'offline',
    confiance,
    incertain: confiance === 'faible',
    llm_calls: 0,
    temps_ms: Math.round(performance.now() - t0),
  };
}
