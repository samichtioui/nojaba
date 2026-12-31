# Guide d'utilisation

## Élève

1. Sur l'accueil, cliquer sur « Commencer à explorer ».
2. Saisir une réponse numérique. Le jeu accepte par exemple 2,75, 2.75 et ٢٫٧٥.
3. Après une réponse incorrecte, réessayer. Un indice est disponible.
4. Après deux réponses incorrectes, une correction peut être demandée.
5. Continuer jusqu'au bilan. Une bonne réponse au premier essai sans indice vaut 3 points ; les autres réussites valent 2 points et les corrections valent 0 point.
6. Recharger la page pour reprendre la progression.

## Enseignant

Dans « Atelier enseignant », éditer les textes FR/AR, la réponse numérique, l'indice et l'explication. Les brouillons sont sauvegardés automatiquement si le navigateur autorise le stockage local. Les boutons d'ajout et de suppression permettent de configurer le parcours.

Le bouton « Publier sur cet appareil » valide la leçon et la rend disponible aux nouvelles parties locales. Le bouton « Exporter le fichier JSON » permet de diffuser le contenu dans une nouvelle version statique du projet. Une importation non conforme est refusée. « Réactiver la leçon fournie » supprime la publication locale sans effacer le brouillon.

## Présentation

1. Publier localement la leçon voulue.
2. Dans « Pilotage de la projection », cliquer sur « Ouvrir l'écran de projection ».
3. Placer l'onglet sur le projecteur, éventuellement en plein écran.
4. Dans l'atelier enseignant, choisir une question et afficher ou masquer sa réponse. Les deux onglets se synchronisent. Ils doivent avoir la même origine et partager le même profil navigateur.

## Langue et audio

Le bouton dans l'en-tête sélectionne le français ou l'arabe. Le jeu propose un bouton de son facultatif. Si le navigateur empêche l'accès au stockage local ou au Web Audio, le parcours reste utilisable mais ces fonctionnalités peuvent être limitées.

## Tests navigateur facultatifs

Le test autonome `tests/browser-smoke.mjs` suppose que le serveur tourne sur 127.0.0.1:8787 et que Playwright est disponible. Pour l'installer temporairement : `npm install --no-save playwright`, puis `npx playwright install chromium`. Exécuter `node tests/browser-smoke.mjs`. Option `CHROMIUM_PATH` pour indiquer un exécutable Chromium existant.
