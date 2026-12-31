# Architecture de Math Atlas

## Contexte

Application statique multipage, distribuée via Cloudflare Workers Static Assets. Le moteur s'exécute dans le navigateur. Les données pédagogiques sont indépendantes de l'interface et l'état est sauvegardé localement.

```mermaid
flowchart TD
    Student[Élève] --> P[play.html]
    Teacher[Enseignant] --> T[teacher.html]
    Screen[Projection] --> C[classroom.html]
    H[index.html] --> P
    P --> Model[model.js : règles du domaine]
    T --> Model
    C --> Model
    P --> S[store.js]
    T --> S
    C --> S
    S --> L[(localStorage)]
    S <-->|BroadcastChannel / storage events| C
    S --> J[lesson.json]
    Teacher -. Export JSON / redéploiement .-> J
```

## Structure des fichiers

```
math-atlas/
├── package.json
├── wrangler.jsonc
├── README.md
├── .gitignore
├── docs/
│   ├── ARCHITECTURE.md
│   ├── USAGE.md
│   └── VALIDATION.md
├── scripts/
│   ├── check.mjs
│   └── serve.mjs
├── tests/
│   ├── model.test.mjs
│   ├── server.test.mjs
│   └── browser-smoke.mjs
└── public/
    ├── _headers
    ├── index.html
    ├── play.html
    ├── teacher.html
    ├── classroom.html
    └── assets/
        ├── css/
        │   └── app.css
        ├── data/
        │   └── lesson.json
        └── js/
            ├── model.js
            ├── store.js
            ├── ui.js
            ├── sound.js
            ├── home.js
            ├── play.js
            ├── teacher.js
            └── classroom.js
```

## Responsabilités

| Composant | Responsabilité |
|---|---|
| model.js | Validation de leçon, analyse des nombres, notation, empreinte du contenu, progression |
| store.js | Chargement JSON, gestion des brouillons et des données publiées, sauvegarde et notifications |
| ui.js | Langues, navigation, composants DOM accessibles |
| sound.js | Sons d'interface originaux et optionnels |
| home.js | Présentation du parcours |
| play.js | Jeu individuel : réponses, feedback, indices, bilan |
| teacher.js | Éditeur, import/export, publication locale, contrôleur de projection |
| classroom.js | Affichage grand écran et état de projection |
| app.css | Design system, layouts, media queries, RTL |
| lesson.json | Leçon originale et indépendante du moteur |

## Modèle de données

```mermaid
erDiagram
  LESSON ||--|{ STATION : contains
  STATION ||--|{ QUESTION : contains
  QUESTION {
      string id
      object prompt
      string answer
      object hint
      object explanation
  }
  STATION {
      string id
      object title
      object description
  }
  LESSON {
      int schemaVersion
      string id
      object title
      object description
  }
```

Les paires localisées sont des objets `{fr: string, ar: string}`. Les réponses sont des chaînes numériques décimales normalisées. La validation refuse versions inconnues, doublons d'identifiants, absence de questions et réponses non numériques. Chaque station comporte 1 à 40 questions, la leçon 1 à 20 stations et les fichiers importés sont limités à 2 Mo.

## Flux

1. Au lancement, le store lit une éventuelle leçon publiée localement, sinon charge le JSON statique.
2. Le jeu valide une réponse via le modèle, décide du résultat, sauvegarde puis actualise l'interface.
3. La progression inclut une empreinte de la leçon et l'index courant. Une donnée de forme incohérente déclenche un nouveau parcours.
4. Le contrôleur enseignant enregistre l'index projeté et la visibilité de la réponse dans localStorage.
5. Les événements storage et BroadcastChannel avertissent les onglets ouverts. Chaque onglet relit l'état persistant.

## Clés de stockage

Elles sont préfixées `math-atlas.1.` : language, sound, draft, published, progress et classroom. Le canal `math-atlas-sync-v1` est local à l'origine.

## Sécurité et confidentialité

Aucun compte, aucune télémétrie, aucune donnée personnelle demandée. Les chaînes de leçon sont rendues par textContent. Aucun HTML importé n'est exécuté. Les en-têtes proposent une CSP restrictive, une protection contre le framing et une restriction des permissions. Ces mesures ne constituent pas une certification de sécurité. Les exercices et leurs réponses sont publics côté client. Les modifications de publication ne s'appliquent qu'au navigateur local sans redéploiement.

## Évolutions envisagées

Pour un produit multi-utilisateurs : service d'authentification, rôles, API TypeScript, stockage D1, sessions, collecte minimale et consentements adaptés, contrôle côté serveur et tests de sécurité. Ces fonctions ne sont pas incluses dans ce prototype.
