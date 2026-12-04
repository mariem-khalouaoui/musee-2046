"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { buildIndex } from "./offlineEngine";
import type { DocumentsData, Exhibit, FaqData, GuideIndex, Lang } from "./types";

/* ---------- Langue du guide (FR / EN / AR), mémorisée sur l'appareil ---------- */

const LANG_KEY = "musee-lang";
const isLang = (v: unknown): v is Lang => v === "fr" || v === "en" || v === "ar";
const listeners = new Set<() => void>();
let chosen: Lang | null = null;

function readLang(): Lang {
  if (chosen) return chosen;
  try {
    const saved = localStorage.getItem(LANG_KEY);
    if (isLang(saved)) return saved;
  } catch {
    // stockage indisponible : on retombe sur la langue du navigateur
  }
  const nav = navigator.language?.slice(0, 2);
  return nav === "en" || nav === "ar" ? nav : "fr";
}

/** Langue du guide + fonction pour la changer. Rendu serveur : toujours « fr » (puis corrigé côté navigateur). */
export function useLang(): [Lang, (lang: Lang) => void] {
  const lang = useSyncExternalStore(
    (notify) => {
      listeners.add(notify);
      return () => listeners.delete(notify);
    },
    readLang,
    () => "fr" as Lang,
  );
  const setLang = (next: Lang) => {
    chosen = next;
    try {
      localStorage.setItem(LANG_KEY, next);
    } catch {
      // stockage indisponible : la langue reste valable jusqu'au rechargement
    }
    listeners.forEach((notify) => notify());
  };
  return [lang, setLang];
}

/* ---------- En ligne / hors-ligne, en direct ---------- */

export function useOnline(): boolean {
  return useSyncExternalStore(
    (notify) => {
      window.addEventListener("online", notify);
      window.addEventListener("offline", notify);
      return () => {
        window.removeEventListener("online", notify);
        window.removeEventListener("offline", notify);
      };
    },
    () => navigator.onLine,
    () => true,
  );
}

/* ---------- Base de connaissances (fiches + questions fréquentes + PDF) ---------- */

const DATA = "/guide/data";
const getJson = <T,>(url: string, fallback: T): Promise<T> =>
  fetch(url)
    .then((r) => (r.ok ? (r.json() as Promise<T>) : fallback))
    .catch(() => fallback);

interface GuideData {
  exhibits: Exhibit[];
  faq: FaqData;
  documents: DocumentsData;
}

/** Charge exhibits.json (30 fiches), faq.json (115 questions) et documents.json, puis construit l'index de recherche. */
export function useGuideData() {
  const [data, setData] = useState<GuideData | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let alive = true;
    Promise.all([
      fetch(`${DATA}/exhibits.json`).then((r) => r.json() as Promise<Exhibit[]>),
      getJson<FaqData>(`${DATA}/faq.json`, { questions: [] }),
      getJson<DocumentsData>(`${DATA}/documents.json`, { pages: {} }),
    ])
      .then(([exhibits, faq, documents]) => alive && setData({ exhibits, faq, documents }))
      .catch(() => alive && setError(true));
    return () => {
      alive = false;
    };
  }, []);

  const index = useMemo<GuideIndex>(
    () => (data ? (buildIndex(data.exhibits, data.faq, data.documents.pages) as unknown as GuideIndex) : []),
    [data],
  );

  return {
    exhibits: data?.exhibits ?? [],
    faq: data?.faq ?? { questions: [] },
    index,
    ready: index.length > 0,
    error,
  };
}
