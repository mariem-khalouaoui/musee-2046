"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  createLoader,
  type DrinkName,
  type LithaLoader,
} from "@/packages/litha-loader/src/index";

const DRINKS: { value: DrinkName; label: string }[] = [
  { value: "espresso", label: "Espresso" },
  { value: "long", label: "Café long" },
  { value: "cappuccino", label: "Cappuccino" },
];

const CODE = `import { createLoader } from "litha-espresso-modal-loader";

const loader = createLoader({ drink: "cappuccino" });

loader.start();           // durée indéterminée
loader.setProgress(60);   // ou progression réelle (0 à 100)
loader.complete();        // le café est prêt, la fenêtre se ferme

await loader.track(fetch("/api/data")); // ou : suivre une promesse`;

const btn =
  "inline-flex items-center justify-center rounded-full px-5 py-2.5 text-sm font-bold transition focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#2a1810] motion-reduce:transition-none";

export default function CafeDemo() {
  const loaderRef = useRef<LithaLoader | null>(null);
  const [drink, setDrink] = useState<DrinkName>("espresso");
  const [humor, setHumor] = useState(true);
  const [sound, setSound] = useState(false);
  const [reduce, setReduce] = useState(false);
  const [lang, setLang] = useState<"fr" | "en">("fr");
  const [accent, setAccent] = useState("#c8742e");
  const [coffee, setCoffee] = useState("#3b1d0e");
  const [log, setLog] = useState("");

  useEffect(() => () => loaderRef.current?.destroy(), []);

  function build() {
    loaderRef.current?.destroy();
    const loader = createLoader({
      drink,
      humor,
      sound,
      lang,
      reduceMotion: reduce ? true : "auto",
      theme: { accent, coffee },
      onOpen: () => setLog("Loader ouvert"),
      onComplete: () => setLog("Chargement terminé : café prêt"),
      onClose: (info) => setLog(`Loader fermé (${info.reason})`),
    });
    loaderRef.current = loader;
    return loader;
  }

  function runIndeterminate() {
    void build().track(new Promise((resolve) => setTimeout(resolve, 3000)));
  }

  function runProgress() {
    const loader = build();
    let percent = 0;
    loader.start();
    const timer = window.setInterval(() => {
      percent = Math.min(100, percent + 4 + Math.random() * 9);
      loader.setProgress(percent);
      if (percent >= 100) window.clearInterval(timer);
    }, 280);
    loader.on("close", () => window.clearInterval(timer));
  }

  function runOpen() {
    // Sans fin : on le rend annulable, sinon la fenêtre bloquerait la page pour toujours.
    build().start({ dismissible: true });
  }

  return (
    <div className="min-h-screen bg-[#fbf3e6] text-[#2a1810]">
      <header className="bg-linear-to-b from-[#3a2217] to-[#5a3624] px-5 pb-8 pt-12 text-center text-[#fbf3e6]">
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#e9b27a]">
          Nuit de l&apos;Info 2026 · Défi Litha Espresso
        </p>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-5xl">
          ☕ Litha Espresso Loader
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-[#e9d3b8]">
          Un loader en fenêtre modale : la machine à café remplit un verre pendant que
          votre application charge. JavaScript pur, sans dépendance, accessible.
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-3 text-sm">
          <Link
            href="/explore"
            className="rounded-full border border-[#e9b27a]/60 px-4 py-2 text-[#fbf3e6] hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            Le voir en action dans le musée →
          </Link>
          <Link
            href="/"
            className="rounded-full border border-white/25 px-4 py-2 text-[#fbf3e6]/80 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            Accueil
          </Link>
        </div>
      </header>

      <main className="mx-auto grid max-w-3xl gap-5 px-4 py-8 pb-16">
        <section className="rounded-2xl border border-[#e6d2b6] bg-white p-5" aria-labelledby="h-drink">
          <h2 id="h-drink" className="mb-3 text-lg font-bold">
            1. Choisir la boisson
          </h2>
          <div role="radiogroup" aria-labelledby="h-drink" className="flex flex-wrap gap-5">
            {DRINKS.map((d) => (
              <label key={d.value} className="inline-flex items-center gap-2">
                <input
                  type="radio"
                  name="drink"
                  value={d.value}
                  checked={drink === d.value}
                  onChange={() => setDrink(d.value)}
                />
                {d.label}
              </label>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-[#e6d2b6] bg-white p-5" aria-labelledby="h-run">
          <h2 id="h-run" className="mb-3 text-lg font-bold">
            2. Lancer le loader
          </h2>
          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={runIndeterminate} className={`${btn} bg-[#c8742e] text-white hover:brightness-110`}>
              Durée indéterminée (3 s puis terminé)
            </button>
            <button type="button" onClick={runProgress} className={`${btn} bg-[#c8742e] text-white hover:brightness-110`}>
              Progression réelle 0 → 100 %
            </button>
            <button type="button" onClick={runOpen} className={`${btn} border-2 border-[#c8742e] hover:bg-[#c8742e]/10`}>
              Ouvrir sans fin (Échap pour fermer)
            </button>
          </div>
          <p role="status" aria-live="polite" className="mt-3 min-h-6 text-sm text-[#6b4a38]">
            {log}
          </p>
        </section>

        <section className="rounded-2xl border border-[#e6d2b6] bg-white p-5" aria-labelledby="h-opt">
          <h2 id="h-opt" className="mb-3 text-lg font-bold">
            3. Options
          </h2>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <label className="inline-flex items-center gap-2">
              <input type="checkbox" checked={humor} onChange={(e) => setHumor(e.target.checked)} />
              Messages humoristiques
            </label>
            <label className="inline-flex items-center gap-2">
              <input type="checkbox" checked={sound} onChange={(e) => setSound(e.target.checked)} />
              Ambiance sonore
            </label>
            <label className="inline-flex items-center gap-2">
              <input type="checkbox" checked={reduce} onChange={(e) => setReduce(e.target.checked)} />
              Forcer « animations réduites »
            </label>
            <label className="inline-flex items-center gap-2">
              Langue
              <select
                value={lang}
                onChange={(e) => setLang(e.target.value as "fr" | "en")}
                className="rounded-md border border-[#e6d2b6] bg-white px-2 py-1"
              >
                <option value="fr">Français</option>
                <option value="en">English</option>
              </select>
            </label>
            <label className="inline-flex items-center gap-2">
              Accent
              <input type="color" value={accent} onChange={(e) => setAccent(e.target.value)} />
            </label>
            <label className="inline-flex items-center gap-2">
              Café
              <input type="color" value={coffee} onChange={(e) => setCoffee(e.target.value)} />
            </label>
          </div>
          <p className="mt-3 text-sm text-[#6b4a38]">
            Le composant respecte aussi la préférence système « réduire les animations ».
          </p>
        </section>

        <section className="rounded-2xl border border-[#e6d2b6] bg-white p-5" aria-labelledby="h-code">
          <h2 id="h-code" className="mb-3 text-lg font-bold">
            4. Utilisation
          </h2>
          <pre className="overflow-x-auto rounded-xl bg-[#2a1810] p-4 text-[13px] leading-relaxed text-[#ffe9cc]">
            <code>{CODE}</code>
          </pre>
          <p className="mt-3 text-sm text-[#6b4a38]">
            Installation : <code className="rounded bg-[#fbf3e6] px-1.5 py-0.5">npm install litha-espresso-modal-loader</code>
          </p>
        </section>
      </main>
    </div>
  );
}
