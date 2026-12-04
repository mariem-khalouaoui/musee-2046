"use client";

/**
 * Bouton flottant « Le Curateur » en bas de l'écran, à droite ou à gauche (prop `side`),
 * qui ouvre le chatbot du musée. Le moteur du guide n'est chargé qu'à la première ouverture.
 *
 *   <GuideWidget />               → en bas à droite
 *   <GuideWidget side="left" />   → en bas à gauche
 */
import dynamic from "next/dynamic";
import { useEffect, useId, useRef, useState } from "react";
import { useLang } from "../lib/hooks";
import { STRINGS } from "../lib/strings";
import MuseumIcon from "./MuseumIcon";

const GuideChat = dynamic(() => import("./GuideChat"), {
  ssr: false,
  loading: () => (
    <div aria-hidden="true" className="grid flex-1 place-items-center text-2xl text-night/50">
      …
    </div>
  ),
});

export default function GuideWidget({ side = "right" }: { side?: "left" | "right" }) {
  const [lang, setLang] = useLang();
  const t = STRINGS[lang];
  const [open, setOpen] = useState(false);
  const [everOpened, setEverOpened] = useState(false); // une fois ouvert, on garde la conversation en mémoire
  const panelId = useId();
  const buttonRef = useRef<HTMLButtonElement>(null);

  // « Échap » ferme le panneau et rend le focus au bouton
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const place = side === "left" ? "left-5" : "right-5";

  return (
    <div dir={lang === "ar" ? "rtl" : "ltr"}>
      {everOpened && (
        <section
          id={panelId}
          hidden={!open}
          aria-label={t.guideName}
          className={`fixed bottom-[5.5rem] ${place} z-[70] flex h-[min(34rem,calc(100dvh-7.5rem))] w-[calc(100vw-2.5rem)] max-w-sm flex-col overflow-hidden rounded-2xl border border-white/15 bg-paper text-night shadow-2xl`}
        >
          <GuideChat
            t={t}
            lang={lang}
            setLang={setLang}
            onClose={() => {
              setOpen(false);
              buttonRef.current?.focus();
            }}
          />
        </section>
      )}

      <button
        ref={buttonRef}
        type="button"
        onClick={() => {
          setOpen((v) => !v);
          setEverOpened(true);
        }}
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={open ? t.close : t.askGuide}
        title={t.askGuide}
        className={`fixed bottom-5 ${place} z-[70] inline-flex h-14 items-center justify-center gap-2 rounded-full bg-moon px-4 text-sm font-semibold text-night shadow-lg shadow-moon/30 transition duration-300 hover:-translate-y-0.5 hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-moon motion-reduce:transition-none motion-reduce:hover:translate-y-0`}
      >
        {open ? (
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        ) : (
          <>
            <MuseumIcon className="h-6 w-6" />
            <span className="hidden sm:inline">{t.guideName}</span>
          </>
        )}
      </button>
    </div>
  );
}
