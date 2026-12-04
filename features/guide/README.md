# Le Curateur : chatbot du Musée 2046 (widget de la page d'accueil)

Bouton flottant en bas de la page d'accueil qui ouvre le chatbot. Il répond en FR / EN / AR à partir des 30 fiches et des PDF des salles, en citant le PDF et la page.

## Où il est branché
`app/page.tsx` monte `<GuideWidget side="right" />`. Mettre `side="left"` pour l'afficher en bas à gauche.

## Fichiers
| Fichier | Rôle |
|---|---|
| `features/guide/components/GuideWidget.tsx` | bouton flottant + panneau (Échap pour fermer) ; charge le chat seulement à la première ouverture |
| `features/guide/components/GuideChat.tsx` | la discussion : messages, réponses rapides, sources, panneau ⓘ |
| `features/guide/lib/offlineEngine.js` | moteur de réponse (recherche + règles, sans LLM), exécuté dans le navigateur |
| `features/guide/lib/ask.ts` | envoie la question au serveur s'il est configuré, sinon répond sur l'appareil |
| `data/guide/{fr,en,ar}.json` | tous les textes de l'interface (règle n°3 du README du projet) |
| `public/guide/data/*.json`, `public/guide/documents/*.pdf` | fiches, questions fréquentes, PDF des salles |

## Réponses : sur l'appareil ou avec le LLM
Par défaut, le guide répond **dans le navigateur**, sans serveur et sans appel IA. Pour activer le LLM en ligne (backend FastAPI dans `features/guide/backend`), créer `.env.local` à la racine :
```
NEXT_PUBLIC_GUIDE_API_URL=http://localhost:8000
```
puis lancer le backend (voir `README_DATA.md` et `backend/.env.example`). Si le serveur est arrêté ou lent, le guide bascule tout seul sur l'appareil. Ne jamais pousser un fichier `.env` sur GitHub.

## Limite connue
Le site Next.js n'a pas de service worker : le guide fonctionne hors connexion tant que la page est ouverte (les données sont chargées à la première ouverture du chat), mais pas après un rechargement sans réseau.
