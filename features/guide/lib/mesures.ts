/**
 * Mesures ANONYMES pour le panneau ⓘ du guide : mode, temps de réponse, octets échangés.
 * Aucune question ni aucune réponse n'est enregistrée : seulement des nombres, sur l'appareil.
 */
const KEY = "musee-mesures";
const MAX = 200;

interface Mesure {
  mode: string;
  temps_ms: number;
  octets_reseau: number;
}

function read(): Mesure[] {
  try {
    const list: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(list) ? (list as Mesure[]) : [];
  } catch {
    return [];
  }
}

/** Ajoute une mesure : seulement des nombres, jamais le texte de la question. */
export function addMesure({ mode, temps_ms = 0, octets_reseau = 0 }: Partial<Mesure> & { mode: string }) {
  try {
    localStorage.setItem(KEY, JSON.stringify([{ mode, temps_ms, octets_reseau }, ...read()].slice(0, MAX)));
  } catch {
    // stockage indisponible (navigation privée) : on ignore, le guide marche quand même
  }
}

/** Temps de réponse moyen (ms) sur toutes les réponses mesurées, ou null s'il n'y en a pas encore. */
export function averageMs(): number | null {
  const list = read();
  if (!list.length) return null;
  return Math.round(list.reduce((sum, m) => sum + m.temps_ms, 0) / list.length);
}
