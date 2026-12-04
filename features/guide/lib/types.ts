/** Types partagés du guide (Le Curateur). Les données viennent de public/guide/data/*.json. */

export type Lang = "fr" | "en" | "ar";
export type Localized = Record<Lang, string>;

export interface Exhibit {
  id: string;
  annee: number;
  salle: string;
  type: string;
  titre: Localized;
  description: Localized;
}

export interface FaqItem {
  id: string;
  salle: string;
  fiche?: string;
  sujet: string;
  question: Localized;
  reponse: Localized;
}

export interface FaqData {
  questions: FaqItem[];
  conversation?: { id?: string; sujet: string }[];
}

export interface DocumentsData {
  pages: Record<string, { fichier: string; page: number }>;
}

/** Réponse du guide : même format que POST /ask du backend et que le moteur hors-ligne. */
export interface GuideAnswer {
  answer: string;
  methode?: string;
  sources?: string[];
  documents?: { id: string; fichier: string; page: number; url: string }[];
  mode: string;
  confiance: string;
  incertain?: boolean;
  llm_calls: number;
  temps_ms: number;
  octets_reseau?: number;
}

/** Index de recherche construit une fois par buildIndex() (offlineEngine.js). */
export type GuideIndex = unknown[];
