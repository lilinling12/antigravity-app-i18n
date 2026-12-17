<div align="center">

# Antigravity App i18n

**Pack multilingue communautaire, non invasif et résistant aux mises à jour pour Antigravity 2.0 Desktop**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](../../LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-%3E%3D18.0.0-brightgreen.svg)](https://nodejs.org/)
[![CI](https://github.com/lilinling12/antigravity-app-i18n/actions/workflows/ci.yml/badge.svg)](https://github.com/lilinling12/antigravity-app-i18n/actions/workflows/ci.yml)

[English](../../README.md) | [简体中文](./README.zh-CN.md) | [繁體中文](./README.zh-TW.md) | [日本語](./README.ja-JP.md) | [한국어](./README.ko-KR.md) | [Español](./README.es-ES.md) | **Français** | [Deutsch](./README.de-DE.md)

</div>

---

> [!NOTE]
> Projet communautaire indépendant, non affilié ni approuvé par Google.

## Pourquoi ce projet ?

Antigravity 2.0 Desktop est une application Electron dont la mise à jour automatique écrase le dossier d'installation (`resources/app.asar`) à chaque version. Patcher les fichiers installés casse les traductions à chaque mise à jour et invalide les signatures numériques.

**Antigravity App i18n** garde tous les dictionnaires et la logique de traduction hors du dossier d'installation et injecte un traducteur léger à l'exécution via Chrome DevTools Protocol local (`127.0.0.1`).

## Fonctionnalités

- **Résistant aux mises à jour, zéro modification de fichier** : Ne touche jamais à `app.asar` ni aux binaires signés. Survit à chaque mise à jour d'Antigravity.
- **Zéro dépendance externe** : Node.js pur (`>= 18`), fonctionne immédiatement sans `npm install`.
- **Isolation sûre du contenu** : Ignore automatiquement `<pre>`, `<code>`, `<textarea>`, `[contenteditable]`, les terminaux (`.xterm`), éditeurs, URL et longs paragraphes pour protéger votre code et les réponses IA.
- **Sélecteur de langue intégré (Palette de commandes)** : Appuyez sur `Alt + Shift + K` (Windows/Linux) ou `Option + Shift + K` (macOS) pour rechercher et basculer entre 8 langues au clavier (`↑↓` / `Entrée` / `Échap`), sans redémarrer et avec mémorisation automatique.
- **Bascule instantanée vers l'anglais** : Appuyez sur `Alt + Shift + L` (Windows/Linux) ou `Option + Shift + L` (macOS) à tout moment.
- **Rechargement à chaud** : Modifiez `locales/` et observez les changements en direct sans redémarrer l'app.
- **Conçu pour la contribution** : Dictionnaires JSON modulaires, validation automatique, collecteur de chaînes manquantes et matrice CI sur 3 OS.

## Langues prises en charge

| Code | Langue | Couverture | Statut |
| :--- | :--- | :--- | :--- |
| `zh-CN` | 简体中文 (Chinois simplifié) | 786 exactes + 70 regex | Actif |
| `zh-TW` | 繁體中文 (Chinois traditionnel) | 786 exactes + 70 regex | Actif |
| `ja-JP` | 日本語 (Japonais) | 786 exactes + 70 regex | Actif |
| `ko-KR` | 한국어 (Coréen) | 786 exactes + 70 regex | Actif |
| `es-ES` | Español (Espagnol) | 786 exactes + 70 regex | Actif |
| `fr-FR` | Français | 786 exactes + 70 regex | Actif |
| `de-DE` | Deutsch (Allemand) | 786 exactes + 70 regex | Actif |

Envie d'ajouter une autre langue (`pt-BR`, `ru-RU`, `it-IT`, etc.) ? Consultez [CONTRIBUTING.md](../../CONTRIBUTING.md).

## Démarrage rapide

### Option A : Installation en 1 prompt via un AI Agent / CLI (Recommandé)

Copiez-collez ce prompt dans **Antigravity, Codex, Claude Code, Gemini CLI ou Cursor** :

```text
Installe https://github.com/lilinling12/antigravity-app-i18n en suivant son fichier llms.txt :
1. Vérifie que Node.js >= 18 est disponible (git est optionnel).
2. Télécharge le dépôt dans un dossier local stable (`git clone` / `git pull` si git est installé, sinon télécharge et décompresse `https://github.com/lilinling12/antigravity-app-i18n/archive/refs/heads/main.zip`).
3. Exécute `npm run lint`, `npm run validate` et `npm test`.
4. Exécute `npm run install:shortcut -- --locale fr-FR` pour créer le raccourci en français.
5. Ne modifie aucun fichier d'installation d'Antigravity et indique-moi où le raccourci a été créé.
```

> Manuel pour agents IA : [`llms.txt`](../../llms.txt)

### Option B : Installation en 1 ligne sans Git (ZIP)

Aucun `git` requis — uniquement [Node.js](https://nodejs.org/) `>= 18.0.0`. Décompressez [main.zip](https://github.com/lilinling12/antigravity-app-i18n/archive/refs/heads/main.zip) puis lancez `node scripts/install-shortcut.mjs --locale fr-FR`, ou exécutez une seule commande :

**Windows (PowerShell) :**
```powershell
irm https://github.com/lilinling12/antigravity-app-i18n/archive/refs/heads/main.zip -OutFile "$env:TEMP\agy-i18n.zip"; Expand-Archive "$env:TEMP\agy-i18n.zip" "$env:USERPROFILE\antigravity-app-i18n" -Force; node "$env:USERPROFILE\antigravity-app-i18n\antigravity-app-i18n-main\scripts\install-shortcut.mjs" --locale fr-FR
```

**macOS / Linux :**
```bash
curl -fsSL https://github.com/lilinling12/antigravity-app-i18n/archive/refs/heads/main.zip -o /tmp/agy-i18n.zip && unzip -qo /tmp/agy-i18n.zip -d "$HOME/antigravity-app-i18n" && node "$HOME/antigravity-app-i18n/antigravity-app-i18n-main/scripts/install-shortcut.mjs" --locale fr-FR
```

### Option C : Installation manuelle et développement

#### Prérequis

- [Node.js](https://nodejs.org/) `>= 18.0.0`
- Antigravity 2.0 Desktop installé

#### 1. Vérification de connexion (PoC)

Quittez complètement Antigravity 2.0 avant d'exécuter :

```bash
npm run poc
```

Si l'exécutable n'est pas détecté automatiquement, précisez son chemin (macOS accepte directement `.app`) :

```bash
# Windows
node launcher/index.mjs --poc --app "C:\Path\To\Antigravity.exe"

# macOS (résout automatiquement le binaire dans .app)
node launcher/index.mjs --poc --app "/Applications/Antigravity.app"

# Linux
node launcher/index.mjs --poc --app "/usr/bin/antigravity"
```

#### 2. Lancer avec la langue activée

```bash
# Lancer en français
node launcher/index.mjs --locale fr-FR

# Ou lancer avec la langue par défaut (zh-CN)
npm start
```

#### 3. Créer un raccourci natif (sans terminal)

```bash
npm run install:shortcut -- --locale fr-FR
```

- **Windows** : Crée `Antigravity (Français).lnk` sur le Bureau (lancement silencieux sans console, icône d'origine conservée).
- **macOS** : Crée `~/Applications/Antigravity (Français).app` (épinglable dans le Dock ou lançable via Spotlight).
- **Linux** : Crée `~/.local/share/applications/antigravity-i18n-fr-fr.desktop`.

#### Options CLI

| Option | Variable / Défaut | Description |
| :--- | :--- | :--- |
| `--app <path>` | `ANTIGRAVITY_APP_PATH` | Chemin vers l'exécutable Antigravity 2.0 (détecté automatiquement par défaut) |
| `--locale <code>` | `zh-CN` | Langue initiale dans `locales/` |
| `--port <number>` | Port libre aléatoire | Port CDP local (`127.0.0.1`) |
| `--poc` | `false` | Vérifie CDP sans injecter de traduction |
| `--dev-collect` | `false` | Enregistre les chaînes non traduites dans `missing-keys.json` |

Vous pouvez aussi enregistrer un chemin personnalisé permanent dans `config.local.json` (ignoré par git) :

```json
{
  "appPath": "/Applications/Antigravity.app"
}
```

## Mettre à jour les dictionnaires après une mise à jour de l'app

1. Lancez en mode collecte :
   ```bash
   npm run dev:collect
   ```
2. Parcourez les menus, la barre latérale, les paramètres et dialogues. Les chaînes manquantes sont enregistrées dans `missing-keys.json`.
3. Extrayez les clés manquantes :
   ```bash
   npm run merge-missing -- fr-FR
   ```
4. Ajoutez les traductions dans `locales/<locale>/*.json` puis validez :
   ```bash
   npm run lint
   npm run validate
   npm test
   ```

## Structure du projet

```text
antigravity-app-i18n/
├── docs/
│   └── i18n/                     # READMEs traduits (zh-CN/zh-TW/ja-JP/ko-KR/es-ES/fr-FR/de-DE)
├── locales/                      # Dictionnaires modulaires (7 langues, 100% alignées)
│   ├── zh-CN/
│   ├── zh-TW/
│   ├── ja-JP/
│   ├── ko-KR/
│   ├── es-ES/
│   ├── fr-FR/
│   └── de-DE/
├── runtime/
│   ├── core.js                   # Noyau pur partagé (navigateur + Node, source unique)
│   ├── core.mjs                  # Pont ESM Node pour les tests unitaires
│   ├── picker-ui.js              # Sélecteur Command-Palette Shadow DOM et Toast
│   └── i18n-runtime.js           # Moteur DOM MutationObserver et raccourcis clavier
├── launcher/
│   ├── index.mjs                 # Lanceur multiplateforme et injecteur CDP local
│   ├── resolve-app.mjs           # Résolveur d'exécutables et paquets .app macOS
│   └── silent-win.vbs            # Lanceur silencieux sans console pour Windows
├── scripts/
│   ├── install-shortcut.mjs      # Installateur natif de raccourcis multiplateforme
│   ├── validate-locales.mjs      # Validateur JSON, doublons, regex et groupes de capture
│   ├── lint.mjs                  # Vérificateur de syntaxe et formatage sans dépendance
│   ├── test.mjs                  # Exécuteur de tests multiplateforme
│   └── merge-missing.mjs         # Extracteur de nouvelles clés non traduites
├── test/                         # Suite de tests sans dépendance (node:test)
├── llms.txt                      # Guide standard pour agents IA et CLI
└── .github/                      # Matrice CI 3 OS, auto-release, Dependabot et modèles
```

## Sécurité et confidentialité

- **Boucle locale uniquement** : Le port CDP est strictement lié à `127.0.0.1` et jamais exposé à l'extérieur.
- **100 % hors ligne** : Toutes les traductions proviennent des fichiers JSON locaux dans `locales/`. Aucune donnée n'est envoyée sur Internet.
- **Totalement réversible** : Lancez Antigravity 2.0 normalement pour retrouver l'interface anglaise d'origine sans aucun résidu.

Voir [SECURITY.md](../../SECURITY.md) pour plus de détails.

## Foire aux questions (FAQ)

### Comment passer Antigravity 2.0 Desktop en français, chinois, japonais ou coréen ?
Exécutez `npm run install:shortcut -- --locale fr-FR` (ou la commande ZIP en 1 ligne / le prompt IA), quittez complètement Antigravity 2.0 puis lancez-le via le nouveau raccourci. Appuyez sur `Alt + Shift + K` (`Option + Shift + K` sur macOS) pour changer parmi les 8 langues sans redémarrer.

### La traduction est-elle perdue lors des mises à jour automatiques d'Antigravity 2.0 ?
Non. Comme le projet ne modifie jamais `resources/app.asar` ni le dossier d'installation, les mises à jour officielles n'écrasent pas votre pack de langue.

### Est-ce sûr ? Mes messages ou mon code sont-ils envoyés en ligne ?
Oui, c'est 100 % hors ligne et limité à `127.0.0.1`. Les blocs de code, terminaux, éditeurs et contenus de conversation sont isolés de la traduction.

### Comment désinstaller ou revenir à l'anglais d'origine ?
Lancez simplement Antigravity 2.0 depuis son raccourci d'origine et supprimez ce dossier (ainsi que le raccourci créé). Aucun résidu ne subsiste.

## Contribuer

Les contributions sont les bienvenues ! Lisez [CONTRIBUTING.md](../../CONTRIBUTING.md) et notre [Code de conduite](../../CODE_OF_CONDUCT.md) avant d'ouvrir une Pull Request.

## Licence

Publié sous [Licence MIT](../../LICENSE).
