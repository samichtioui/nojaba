# Math Atlas | أطلس الحساب

Projet web éducatif original, bilingue français/arabe, pour s'entraîner au calcul mental et aux nombres décimaux. Le projet est conçu pour fonctionner sans framework, sans base de données distante et sans serveur applicatif.

## Démarrage express

Prérequis : Node.js 20 ou plus récent. Aucun paquet npm n'est requis pour le développement local ou les tests de logique.

```bash
npm run dev
```

Ouvrir http://127.0.0.1:8787 dans Chrome, Firefox ou Edge. Ne pas ouvrir les fichiers HTML par double-clic dans l'explorateur : le chargement des modules et du fichier JSON requiert un serveur HTTP.

```bash
npm test
npm run check
```

Pour changer le port : `PORT=9000 npm run dev` (macOS/Linux) ou `$env:PORT=9000; npm run dev` (PowerShell).

## Fonctionnalités

- Accueil présentant le parcours pédagogique.
- Jeu : 4 stations et 12 questions originales, indices, correction, points, bilan, reprise locale.
- Bilingue FR/AR, sens RTL automatique ; réponses acceptant les chiffres arabes et persans ainsi que virgule ou point décimal.
- Éditeur enseignant : création, modification, réorganisation et suppression des stations ; ajout, édition et suppression des questions.
- Brouillon local, validation, publication dans le navigateur, import et export JSON.
- Écran de projection séparé avec navigation et affichage/masquage des réponses.
- Synchronisation de la projection et de l'éditeur dans un même navigateur et une même origine par localStorage + BroadcastChannel.
- Effets audio non musicaux optionnels, synthétisés avec Web Audio, désactivés par défaut.
- Responsive, prise en charge du clavier, aucun service tiers ni dépendance réseau externe.

## Publier une leçon

1. Ouvrir `teacher.html`.
2. Créer ou modifier une leçon. Chaque texte est éditable en français et arabe.
3. « Publier sur cet appareil » active la leçon localement. Les nouveaux onglets de jeu utilisent cette version.
4. « Exporter le fichier JSON » télécharge `lesson.json`.
5. Remplacer `public/assets/data/lesson.json` par ce fichier et redéployer pour distribuer la leçon à d'autres utilisateurs.

Les modifications de brouillon sont enregistrées au fil de la saisie dans ce navigateur. Les parties ouvertes gardent leur leçon jusqu'au rechargement. Une modification effective de la leçon invalide les anciennes sauvegardes de progression. Le stockage local peut être effacé par le navigateur.

## Cloudflare Workers — déploiement

Le fichier `wrangler.jsonc` configure le dossier `public` en tant que ressources statiques. Aucun code serveur n'est nécessaire.

```bash
# première utilisation : installer/utiliser Wrangler via npx et se connecter au compte Cloudflare
npx wrangler login
# choisir un nom de Worker unique dans wrangler.jsonc si nécessaire
npm run deploy
```

Wrangler affichera l'URL de déploiement. Un compte Cloudflare est requis ; aucun identifiant ni token n'est fourni. Le déploiement n'a pas été effectué sur un compte distant. Le serveur local n'ouvre qu'une interface de boucle locale. Les en-têtes HTTP proposés se trouvent dans `public/_headers` et dans le serveur de développement.

## Limites

Ce prototype est une application statique pour entraînement individuel ou projection locale. L'espace enseignant n'est pas protégé par une authentification. Les réponses aux défis sont nécessairement disponibles dans les données téléchargées : ce produit n'est pas destiné aux examens surveillés. Les élèves sur des appareils différents ne sont pas synchronisés et il n'y a pas de tableau de bord centralisé. Pour une plateforme multi-école, prévoir authentification, autorisation, API et base de données conformes aux exigences relatives aux données des mineurs.

## Arborescence

Voir [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md), [docs/USAGE.md](docs/USAGE.md) et [docs/VALIDATION.md](docs/VALIDATION.md).

Tout le code, l'identité visuelle, le contenu pédagogique et les effets audio sont originaux ; ce projet ne contient pas les ressources graphiques, personnages, leçons ni le code d'ABTAL 2027.
