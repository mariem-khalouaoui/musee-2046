/** Textes de l'interface du guide, en FR / EN / AR (fichiers data/guide/*.json, règle n°3 du README). */
import ar from "@/data/guide/ar.json";
import en from "@/data/guide/en.json";
import fr from "@/data/guide/fr.json";
import type { Lang } from "./types";

export type Strings = typeof fr;

export const STRINGS: Record<Lang, Strings> = { fr, en, ar };
