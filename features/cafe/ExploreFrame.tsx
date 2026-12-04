"use client";

import { useEffect, useRef } from "react";
import { createLoader } from "@/packages/litha-loader/src/index";

/**
 * Affiche le musée (iframe) et masque son chargement derrière le loader Litha Espresso :
 * la machine à café remplit un verre pendant que la scène 3D se charge, puis la fenêtre disparaît.
 *
 * L'iframe est créée dans l'effet (et non dans le JSX) : son événement « load » ne peut pas
 * arriver avant que nous l'écoutions, même si la page était déjà affichée avant l'hydratation.
 */
export default function ExploreFrame() {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const loader = createLoader({
      drink: "cappuccino",
      lang: "fr",
      minDuration: 1600, // laisse le temps d'admirer la machine, même si le musée charge vite
      closeDelay: 900,
      messages: {
        loading: [
          "Mouture des grains en cours…",
          "Allumage des projecteurs du musée…",
          "Époussetage des vitrines de 2046…",
          "Chauffage du lait et des hologrammes…",
          "Dernière couche de mousse temporelle…",
        ],
        ready: "Le musée est prêt, bonne visite !",
      },
    });
    loader.start();

    const frame = document.createElement("iframe");
    frame.src = "/museum/index.html";
    frame.title = "MUSEUM 2046 - Immersive Experience";
    frame.className = "h-full w-full border-0";
    frame.allow = "fullscreen";
    frame.addEventListener("load", () => loader.complete(), { once: true });
    host.appendChild(frame);

    // Filet de sécurité : si « load » n'arrive jamais (réseau coupé), on libère l'écran.
    const safety = window.setTimeout(() => loader.complete(), 25000);

    return () => {
      window.clearTimeout(safety);
      frame.remove();
      loader.destroy();
    };
  }, []);

  return <div ref={hostRef} className="h-full w-full" />;
}
