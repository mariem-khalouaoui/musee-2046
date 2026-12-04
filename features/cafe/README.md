# Loader Litha Espresso (défi Nuit de l'Info 2026)

Une fenêtre modale où une machine à café Litha Espresso remplit un verre pendant le chargement. Le composant est un **paquet npm autonome** : `packages/litha-loader/` (nom publié : `litha-espresso-modal-loader`). Sa documentation complète est dans `packages/litha-loader/README.md`.

## Où il est utilisé dans le projet

| Endroit | Fichier | Rôle |
|---|---|---|
| `/explore` | `features/cafe/ExploreFrame.tsx` | Le loader (cappuccino) masque le chargement du musée 3D, puis disparaît quand l'iframe est chargée |
| `/cafe` | `features/cafe/CafeDemo.tsx` + `app/cafe/page.tsx` | Page de démonstration : choix de la boisson, durée indéterminée ou progression réelle, couleurs, langue, animations réduites |

Le projet importe le paquet directement depuis le dépôt (`@/packages/litha-loader/src/index`), donc il n'y a rien à installer pour que le site fonctionne.

## Commandes du paquet

```bash
cd packages/litha-loader
npm install        # installe jsdom et esbuild (uniquement pour les tests et la construction)
npm test           # 20 tests
npm run build      # régénère dist/
```

Si vous modifiez `src/index.js`, relancez `npm run build` : `dist/` est ce qui est publié sur npm.

## Publier sur npm

```bash
cd packages/litha-loader
npm login
npm publish --access public
```

## Livrables du défi

| Demandé | Où |
|---|---|
| Dépôt Git public | ce dépôt, dossier `packages/litha-loader/` |
| Paquet npm | `litha-espresso-modal-loader` (à publier avec les commandes ci-dessus) |
| Démo en ligne | la page `/cafe` du site déployé, ou `packages/litha-loader/demo/index.html` |
| README | `packages/litha-loader/README.md` |
| Vidéo de 60 s maximum | `packages/litha-loader/demo/demo-video.mp4` (38 s) |
