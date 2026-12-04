export type DrinkName = "espresso" | "long" | "cappuccino";

export interface LithaTheme {
  /** Fond derrière la fenêtre. */
  backdrop?: string;
  /** Fond de la fenêtre. */
  panel?: string;
  text?: string;
  muted?: string;
  /** Couleur d'accent : barre de progression, bouton, voyant. */
  accent?: string;
  accentText?: string;
  /** Corps de la machine, partie claire, liseré. */
  machine?: string;
  machineLight?: string;
  machineTrim?: string;
  screen?: string;
  screenText?: string;
  glass?: string;
  coffee?: string;
  /** Couleur du café long. */
  long?: string;
  crema?: string;
  milk?: string;
  foam?: string;
  tray?: string;
  bar?: string;
  /** Variables CSS directes, par exemple `"--litha-accent"`. */
  [cssVariable: `--${string}`]: string;
}

export interface LithaMessages {
  /** Messages affichés pendant le chargement (en boucle, ou suivant la progression réelle). */
  loading?: string[];
  /** Message affiché quand le café est prêt. */
  ready?: string;
}

export interface LithaLoaderOptions {
  /** Boisson préparée. Défaut : `"espresso"`. */
  drink?: DrinkName;
  /** Titre de la fenêtre. Défaut : « Litha Espresso ». */
  title?: string | null;
  /** `"fr"` ou `"en"`. Défaut : attribut `lang` de la page, sinon `"fr"`. */
  lang?: "fr" | "en" | string | null;
  /** Messages personnalisés : liste simple, ou `{ loading, ready }`. */
  messages?: string[] | LithaMessages | null;
  /** Messages humoristiques (`true`, défaut) ou neutres (`false`). */
  humor?: boolean;
  /** Délai entre deux messages, en ms. Défaut : 2600. */
  messageInterval?: number;
  theme?: LithaTheme;
  /** Ambiance sonore générée par le navigateur. Désactivée par défaut. */
  sound?: boolean;
  /** Volume du son, de 0 à 1. Défaut : 0.25. */
  volume?: number;
  /** Ferme la fenêtre toute seule après `complete()`. Défaut : `true`. */
  autoClose?: boolean;
  /** Pause avant fermeture automatique, en ms. Défaut : 1600. */
  closeDelay?: number;
  /** Durée minimale d'affichage, en ms (évite un clignotement si le chargement est instantané). Défaut : 0. */
  minDuration?: number;
  /** Autorise Échap, le clic sur le fond et un bouton « × » pour annuler. Défaut : `false`. */
  dismissible?: boolean;
  /** Rend le reste de la page inerte (`inert`) et bloque son défilement. Défaut : `true`. */
  lockBackground?: boolean;
  /** Affiche le pourcentage en progression réelle. Défaut : `true`. */
  showPercent?: boolean;
  /** `"auto"` suit la préférence du système (prefers-reduced-motion), `true`/`false` force le mode. */
  reduceMotion?: "auto" | boolean;
  /** Durée caractéristique du remplissage simulé (durée indéterminée), en ms. Défaut : 7000. */
  indeterminateDuration?: number;
  /** Élément dans lequel insérer la fenêtre. Défaut : `document.body`. */
  container?: HTMLElement | null;
  zIndex?: number;
  onOpen?: (payload: undefined, loader: LithaLoader) => void;
  onProgress?: (percent: number, loader: LithaLoader) => void;
  onComplete?: (payload: undefined, loader: LithaLoader) => void;
  onClose?: (info: { reason: string; completed: boolean }, loader: LithaLoader) => void;
}

export type LithaEvent = "open" | "progress" | "complete" | "close";

export class LithaLoader {
  constructor(options?: LithaLoaderOptions);
  static readonly drinks: DrinkName[];
  static readonly version: string;
  readonly isOpen: boolean;
  /** Progression affichée, de 0 à 100. */
  readonly progress: number;
  /** Ouvre la fenêtre en mode « durée indéterminée ». */
  start(options?: LithaLoaderOptions): this;
  /** Progression réelle de 0 à 100 (ouvre la fenêtre si besoin ; 100 = `complete()`). */
  setProgress(percent: number): this;
  /** Fixe le message affiché ; `null` rétablit la rotation automatique. */
  setMessage(text: string | null): this;
  /** Chargement terminé : verre plein, « café prêt », fermeture. */
  complete(): this;
  /** Ferme immédiatement. */
  stop(): this;
  close(reason?: string): this;
  setOptions(options: LithaLoaderOptions): this;
  on(event: LithaEvent, fn: (payload: any, loader: LithaLoader) => void): () => void;
  off(event: LithaEvent, fn: (payload: any, loader: LithaLoader) => void): this;
  /** Ouvre, attend la promesse puis termine ; ferme et relance l'erreur en cas d'échec. */
  track<T>(promiseOrFn: Promise<T> | (() => Promise<T>)): Promise<T>;
  destroy(): void;
}

export function createLoader(options?: LithaLoaderOptions): LithaLoader;
export const DRINKS: Record<DrinkName, { max: number; crema: boolean; layers: { key: string; from: number; to: number }[] }>;
export const DEFAULT_THEME: Required<Omit<LithaTheme, `--${string}`>>;
export const VERSION: string;
export default LithaLoader;
