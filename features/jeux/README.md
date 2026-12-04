# Jeux d'entrée du musée (Break the Future)

Pour entrer dans une époque de `/explore` (2006, 2016, 2026, 2036, 2046), le visiteur doit d'abord réussir le casse-briques « Break the Future » de cette époque.

## Parcours

1. Le visiteur choisit une année (liste, porte 3D ou bouton `JOUER POUR ENTRER EN <année>`).
2. Une fenêtre « Pour entrer en <année>, relève le défi » s'ouvre. Bouton `JOUER` (ou `PLUS TARD`).
3. Le jeu s'ouvre dans la fenêtre.
   - **Victoire** : l'époque est débloquée, bouton `EXPLORER <année>` → on découvre les 5 salles (environnement, santé et médecine, exploration spatiale, IA, innovations).
   - **Défaite** : message « Défi raté », bouton `RECOMMENCER LE DÉFI` → nouvelle partie depuis le début.
   - `×` : on abandonne et on revient au hall, l'époque reste verrouillée.
4. Dans le hall, un cadenas (verrouillée) ou une coche (débloquée) s'affiche à côté de chaque année.

Les époques débloquées sont gardées pour la session du navigateur (`sessionStorage`, clé `museum2046-unlocked-eras`). En fermant l'onglet, tout est à refaire.

## Où est le code

| Fichier | Rôle |
|---|---|
| `public/museum/gate.js` | La fenêtre, la logique victoire / défaite, les cadenas |
| `public/museum/gate.css` | Son style |
| `public/museum/main.js` | 3 petites modifications : `import` de `gate.js`, `enterEra` passe par la barrière, cadenas + texte du bouton dans `updateHubUI` |
| `public/museum/index.html` | Lien vers `gate.css` + une phrase dans l'aide (`?`) |
| `public/games/<année>/` | Les 5 jeux **déjà compilés** (HTML + JS + CSS statiques, environ 350 Ko chacun) |

Correspondance : `origins` = 2006, `revolution` = 2016, `now` = 2026, `next` = 2036, `reborn` = 2046.

## Comment le jeu prévient le musée

À la fin d'une partie, le jeu envoie un message à la page du musée :

```js
window.parent.postMessage({ source: 'break-the-future', year: 2016, outcome: 'victory' /* ou 'defeat' */ }, window.location.origin);
```

Le musée n'accepte le message que s'il vient bien de l'iframe du jeu ouvert, de la même origine, avec la bonne année. Un message envoyé depuis la console ou une autre page est ignoré.

## Modifier un jeu

Les sources des jeux ne sont **pas** dans ce dépôt (ce sont des projets Vite séparés, dans les zips `break-the-future-*.zip`). Pour changer un jeu :

1. Dans son dossier source, modifie `src/`.
2. Vérifie que `src/App.tsx` contient bien l'envoi du message ci-dessus (un `useEffect` sur `phase === 'victory' | 'defeat'`).
3. `npm install` puis `npx vite build --base ./ --outDir <chemin>/musee-2046/public/games/<année> --emptyOutDir`.

L'option `--base ./` est obligatoire : les chemins des fichiers doivent être relatifs, sinon le jeu ne se charge pas depuis `/games/<année>/`.

## Tester sans jouer

Dans la console du navigateur (F12), choisir le cadre `museum/index.html` puis :

```js
sessionStorage.setItem('museum2046-unlocked-eras', '[2006,2016,2026,2036,2046]'); location.reload();
```

Toutes les époques s'ouvrent directement. `sessionStorage.removeItem('museum2046-unlocked-eras')` remet les cadenas.

## Limites à connaître

- Le texte de la fenêtre est en français (le musée n'a pas de traduction).
- Les jeux chargent leurs polices depuis Google Fonts et le musée charge Three.js depuis jsDelivr : il faut une connexion internet.
- Ce n'est pas une sécurité : un visiteur qui connaît la clé `sessionStorage` peut débloquer une époque. C'est un défi ludique, pas un contrôle d'accès.
