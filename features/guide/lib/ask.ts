/**
 * Point d'entrée unique du guide : essaie le serveur (RAG + LLM) s'il est configuré,
 * sinon répond directement sur l'appareil (RAG sans LLM, 0 appel IA).
 */
import { answerOffline } from "./offlineEngine";
import type { GuideAnswer, GuideIndex, Lang } from "./types";

/**
 * Adresse du backend FastAPI (features/guide/backend), vide par défaut : le guide répond alors sur l'appareil.
 * Pour activer le LLM en local : créer `.env.local` à la racine avec  NEXT_PUBLIC_GUIDE_API_URL=http://localhost:8000
 */
export const API_URL: string = process.env.NEXT_PUBLIC_GUIDE_API_URL ?? "";

const bytes = (s: string) => new TextEncoder().encode(s).length;

export async function ask(
  index: GuideIndex,
  question: string,
  lang: Lang,
  { timeoutMs = 16000 }: { timeoutMs?: number } = {},
): Promise<GuideAnswer> {
  const t0 = performance.now();
  if (API_URL && navigator.onLine) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeoutMs); // un peu plus que LLM_TIMEOUT_S du serveur (15 s)
    const body = JSON.stringify({ question, lang });
    try {
      const r = await fetch(`${API_URL}/ask`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body,
        signal: ctrl.signal,
      });
      if (r.ok) {
        const text = await r.text();
        return {
          ...(JSON.parse(text) as GuideAnswer),
          temps_ms: Math.round(performance.now() - t0),
          octets_reseau: bytes(body) + bytes(text),
        };
      }
    } catch {
      // réseau coupé, serveur arrêté ou trop lent → on bascule sur l'appareil
    } finally {
      clearTimeout(timer);
    }
  }
  return { ...(answerOffline(index, question, lang) as unknown as GuideAnswer), octets_reseau: 0 };
}
