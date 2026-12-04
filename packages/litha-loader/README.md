# ☕ litha-espresso-modal-loader

Un **loader en fenêtre modale** : pendant que votre application charge, une machine à café **Litha Espresso** remplit un verre. Quand le chargement est fini, le café est prêt et la fenêtre disparaît.

Créé pour le défi Litha Espresso de la **Nuit de l'Info 2026** (équipe Musée 2046).

- JavaScript pur, **sans dépendance et sans framework** : fonctionne avec React, Vue, Angular, Svelte ou une simple page HTML
- **Environ 9 Ko** compressé (gzip), le dessin est en SVG intégré, aucune image à charger
- Chargement de **durée indéterminée** ou **progression réelle de 0 à 100 %**
- 3 boissons : espresso, café long, cappuccino
- Vapeur, bulles, grains de café, messages humoristiques, ambiance sonore facultative
- **Accessible** : fenêtre `role="dialog"`, focus géré, page de fond rendue inerte, barre `progressbar`, messages annoncés par les lecteurs d'écran, **`prefers-reduced-motion` respecté**
- Responsive (testé de 360 px de large à l'écran de bureau, et en paysage bas)
- Les styles vivent dans un **Shadow DOM** : ils ne dérangent pas votre CSS, et votre CSS ne les dérange pas
- Types TypeScript inclus, utilisable côté serveur (Next.js, Nuxt…) sans erreur

## Démo

- Démo en ligne : à compléter avec l'adresse du site déployé (page `/cafe` du projet Musée 2046)
- Démo locale : ouvrir `demo/index.html` avec un petit serveur (`npx serve .`)

## Installation

```bash
npm install litha-espresso-modal-loader
```

Sans npm, via un CDN :

```html
<script src="https://unpkg.com/litha-espresso-modal-loader"></script>
<script>
  const loader = LithaEspresso.createLoader({ drink: "cappuccino" });
</script>
```

## Utilisation en 30 secondes

```js
import { createLoader } from "litha-espresso-modal-loader";

const loader = createLoader();

loader.start();          // ouvre la fenêtre (durée indéterminée)
// … votre chargement …
loader.complete();       // le café est prêt, la fenêtre se ferme toute seule
```

### Suivre une promesse

```js
const data = await loader.track(fetch("/api/data").then((r) => r.json()));
```

`track()` ouvre le loader, attend la promesse, puis termine. Si la promesse échoue, la fenêtre se ferme et l'erreur est relancée.

### Progression réelle de 0 à 100 %

```js
const loader = createLoader({ drink: "espresso" });

xhr.onprogress = (e) => loader.setProgress((e.loaded / e.total) * 100);
// à 100, le loader se termine tout seul
```

`setProgress()` ouvre la fenêtre si elle ne l'est pas encore. Le verre ne se vide jamais : une valeur plus petite que la précédente est ignorée. Les messages suivent l'avancement.

### Durée indéterminée

Sans `setProgress()`, le verre se remplit lentement jusqu'à environ 92 %, puis attend votre `complete()`. Le point d'écran de la machine affiche trois points au lieu d'un pourcentage, et la barre est animée sans valeur (`aria-valuenow` absent), comme le veut l'accessibilité.

## API

| Méthode | Rôle |
|---|---|
| `createLoader(options)` ou `new LithaLoader(options)` | Crée un loader (rien n'est affiché tant qu'on n'appelle pas `start()`) |
| `loader.start(options?)` | Ouvre la fenêtre en durée indéterminée |
| `loader.setProgress(0..100)` | Progression réelle, ouvre la fenêtre si besoin, 100 termine |
| `loader.complete()` | Remplit le verre, affiche « café prêt », ferme (si `autoClose`) |
| `loader.stop()` / `loader.close()` | Ferme tout de suite (annulation) |
| `loader.track(promesse ou fonction)` | Ouvre, attend, termine ; ferme et relance l'erreur si échec |
| `loader.setMessage(texte)` | Fixe le message affiché ; `setMessage(null)` rétablit la rotation |
| `loader.setOptions({...})` | Change des options, même fenêtre ouverte |
| `loader.on(evt, fn)` / `loader.off(evt, fn)` | Écoute `open`, `progress`, `complete`, `close` (retourne une fonction de désabonnement) |
| `loader.isOpen`, `loader.progress` | État courant (progression de 0 à 100) |
| `loader.destroy()` | Libère tout (timers, DOM, écouteurs) |
| `LithaLoader.drinks` | `['espresso', 'long', 'cappuccino']` |

Chaque événement est aussi diffusé sur `document` : `litha:open`, `litha:progress`, `litha:complete`, `litha:close`.

```js
loader.on("close", ({ reason, completed }) => console.log(reason, completed));
// reason : "done" (fin normale), "stop", "dismiss" (Échap, ×, clic sur le fond), "error" (via track)
```

## Options

| Option | Défaut | Description |
|---|---|---|
| `drink` | `"espresso"` | `"espresso"`, `"long"` ou `"cappuccino"` (café, puis lait, puis mousse) |
| `title` | « Litha Espresso » | Titre de la fenêtre |
| `lang` | `lang` de la page, sinon `"fr"` | `"fr"` ou `"en"` |
| `messages` | messages intégrés | `["a", "b"]` ou `{ loading: [...], ready: "Servi !" }` |
| `humor` | `true` | Messages humoristiques ; `false` = messages neutres |
| `messageInterval` | `2600` | Délai entre deux messages (ms) |
| `theme` | palette café | Couleurs (voir ci-dessous) |
| `sound` | `false` | Ambiance sonore générée par le navigateur (souffle, gouttes, « ding ») |
| `volume` | `0.25` | Volume de 0 à 1 |
| `autoClose` | `true` | Ferme toute seule après `complete()` |
| `closeDelay` | `1600` | Pause avant fermeture (ms) |
| `minDuration` | `0` | Durée minimale d'affichage (ms), évite un clignotement si tout charge très vite |
| `dismissible` | `false` | Autorise Échap, le clic sur le fond et un bouton « × » |
| `lockBackground` | `true` | Rend le reste de la page `inert` et bloque son défilement |
| `showPercent` | `true` | Affiche le pourcentage en progression réelle |
| `reduceMotion` | `"auto"` | `"auto"` suit le système, `true` ou `false` force |
| `indeterminateDuration` | `7000` | Vitesse du remplissage simulé en durée indéterminée (ms) |
| `container` | `document.body` | Élément qui reçoit la fenêtre |
| `zIndex` | `2147483000` | Empilement |
| `onOpen`, `onProgress`, `onComplete`, `onClose` | | Fonctions de rappel |

## Personnalisation

### Couleurs

```js
createLoader({
  drink: "cappuccino",
  theme: {
    accent: "#e2231a",        // barre, bouton, voyant
    machine: "#1f1f1f",       // corps de la machine
    machineTrim: "#e2231a",   // liseré
    coffee: "#2b1408",
    panel: "#ffffff",         // fond de la fenêtre
    text: "#111111",
    backdrop: "rgba(0,0,0,.7)",
  },
});
```

Clés disponibles : `backdrop`, `panel`, `text`, `muted`, `accent`, `accentText`, `machine`, `machineLight`, `machineTrim`, `screen`, `screenText`, `glass`, `coffee`, `long`, `crema`, `milk`, `foam`, `tray`, `bar`. Vous pouvez aussi passer directement une variable CSS : `theme: { "--litha-accent": "#e2231a" }`.

La palette par défaut est une palette « torréfaction » (bruns chauds, crème, cuivre) : elle est volontairement simple à remplacer par la charte exacte de la marque via `theme`.

### Messages

```js
createLoader({
  messages: {
    loading: ["Connexion au musée…", "Chargement des œuvres…", "Allumage des projecteurs…"],
    ready: "Le musée est ouvert, bonne visite !",
  },
});
```

Avec une progression réelle, le message affiché correspond à l'avancement (premier tiers, deuxième tiers…). En durée indéterminée, les messages défilent en boucle.

### Ambiance sonore

```js
createLoader({ sound: true, volume: 0.3 });
```

Le son est **désactivé par défaut**. Il est généré avec l'API Web Audio (aucun fichier à charger). Les navigateurs n'autorisent l'audio qu'après un geste de l'utilisateur : appelez `start()` depuis un clic ou une touche.

## Accessibilité

| Besoin | Ce que fait le composant |
|---|---|
| Lecteur d'écran | `role="dialog"`, `aria-modal`, titre et message reliés par `aria-labelledby` / `aria-describedby`, message annoncé poliment (`aria-live="polite"`) |
| Progression | `role="progressbar"` avec `aria-valuenow` en progression réelle, sans valeur en durée indéterminée |
| Clavier | Le focus entre dans la fenêtre, y reste (piège à focus) et revient à l'élément d'origine à la fermeture. Échap annule si `dismissible` |
| Page de fond | Rendue `inert` (ni cliquable, ni atteignable au clavier) et défilement bloqué ; tout est rétabli à la fermeture |
| Animations | `prefers-reduced-motion: reduce` supprime vapeur, bulles, grains, jet animé, clignotements et fondus : le verre se remplit par paliers, sans mouvement continu |
| Contraste | Texte brun foncé sur fond crème (contraste élevé), mode `forced-colors` pris en charge |

## Frameworks

Le composant ne dépend de rien : il suffit de créer l'instance une fois et d'appeler `start()` / `complete()`.

### React / Next.js

```tsx
"use client";
import { useEffect, useRef } from "react";
import { createLoader, type LithaLoader } from "litha-espresso-modal-loader";

export function useLithaLoader() {
  const ref = useRef<LithaLoader | null>(null);
  useEffect(() => {
    ref.current = createLoader({ drink: "cappuccino" });
    return () => ref.current?.destroy();
  }, []);
  return ref;
}

// const loader = useLithaLoader();
// onClick={() => loader.current?.track(fetchData())}
```

### Vue 3

```js
import { onMounted, onBeforeUnmount } from "vue";
import { createLoader } from "litha-espresso-modal-loader";

export function useLithaLoader(options) {
  let loader;
  onMounted(() => (loader = createLoader(options)));
  onBeforeUnmount(() => loader?.destroy());
  return { track: (p) => loader.track(p), setProgress: (n) => loader.setProgress(n) };
}
```

### Angular

```ts
import { Injectable, OnDestroy } from "@angular/core";
import { createLoader, LithaLoader } from "litha-espresso-modal-loader";

@Injectable({ providedIn: "root" })
export class CoffeeLoader implements OnDestroy {
  private loader: LithaLoader = createLoader({ drink: "long" });
  show() { this.loader.start(); }
  done() { this.loader.complete(); }
  ngOnDestroy() { this.loader.destroy(); }
}
```

## Tests et construction

```bash
npm install
npm test        # 20 tests (jsdom) : API, accessibilité, boissons, reduced-motion, rendu serveur…
npm run build   # génère dist/ (ESM, CommonJS, fichier « script » avec la variable globale LithaEspresso)
```

## Publication sur npm

```bash
npm login
npm publish --access public
```

(`prepublishOnly` lance les tests et la construction avant l'envoi.)

## Licence

MIT. Le dessin est entièrement original (SVG) ; le nom « Litha Espresso » est utilisé dans le cadre du défi de la Nuit de l'Info, pas de logo officiel reproduit.
