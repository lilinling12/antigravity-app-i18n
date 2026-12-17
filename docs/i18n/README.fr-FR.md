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
> Projet communautaire indépendant, non affilié à Google.

## Pourquoi ce projet ?

Antigravity 2.0 Desktop est une application Electron dont la mise à jour automatique écrase `resources/app.asar` à chaque version. Patcher les fichiers installés casse les traductions à chaque mise à jour et invalide la signature numérique.

**Antigravity App i18n** garde tous les dictionnaires hors du dossier d'installation et injecte un traducteur léger à l'exécution via le protocole Chrome DevTools local (`127.0.0.1`).

## Fonctionnalités

- **Résistant aux mises à jour, zéro modification de fichier** : Ne touche jamais à `app.asar` ni aux binaires signés.
- **Zéro dépendance externe** : Node.js pur (`>= 18`), fonctionne sans `npm install`.
- **Sélecteur de langue intégré (Palette de commandes)** : Appuyez sur `Alt + Shift + K` (macOS : `Option + Shift + K`) pour rechercher et changer parmi 8 langues au clavier (`↑↓` / `Entrée` / `Échap`), sans redémarrer et avec mémorisation automatique.
- **Bascule instantanée vers l'anglais** : Appuyez sur `Alt + Shift + L` (macOS : `Option + Shift + L`) à tout moment.
- **Isolation sûre du contenu** : Ignore automatiquement `<pre>`, `<code>`, `<textarea>`, les terminaux (`.xterm`), éditeurs, URL et longs paragraphes.
- **Rechargement à chaud** : Modifiez `locales/` et observez les changements en direct.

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

Envie d'ajouter une autre langue (`pt-BR`, `ru-RU`, `it-IT`, etc.) ? Voir [CONTRIBUTING.md](../../CONTRIBUTING.md).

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

**Windows (PowerShell) :**
```powershell
irm https://github.com/lilinling12/antigravity-app-i18n/archive/refs/heads/main.zip -OutFile "$env:TEMP\agy-i18n.zip"; Expand-Archive "$env:TEMP\agy-i18n.zip" "$env:USERPROFILE\antigravity-app-i18n" -Force; node "$env:USERPROFILE\antigravity-app-i18n\antigravity-app-i18n-main\scripts\install-shortcut.mjs" --locale fr-FR
```

**macOS / Linux :**
```bash
curl -fsSL https://github.com/lilinling12/antigravity-app-i18n/archive/refs/heads/main.zip -o /tmp/agy-i18n.zip && unzip -qo /tmp/agy-i18n.zip -d "$HOME/antigravity-app-i18n" && node "$HOME/antigravity-app-i18n/antigravity-app-i18n-main/scripts/install-shortcut.mjs" --locale fr-FR
```

### Option C : Installation manuelle et développement

1. Quittez complètement Antigravity 2.0 puis testez la connexion :
   ```bash
   npm run poc
   ```
2. Lancez en français :
   ```bash
   node launcher/index.mjs --locale fr-FR
   ```
3. Créez un raccourci natif sans fenêtre de terminal :
   ```bash
   npm run install:shortcut -- --locale fr-FR
   ```

| Option | Variable / Défaut | Description |
| :--- | :--- | :--- |
| `--app <path>` | `ANTIGRAVITY_APP_PATH` | Chemin vers l'exécutable (macOS accepte `.app` directement) |
| `--locale <code>` | `zh-CN` | Langue initiale dans `locales/` |
| `--port <number>` | Port libre aléatoire | Port CDP local (`127.0.0.1`) |
| `--poc` | `false` | Vérifie CDP sans injecter de traduction |
| `--dev-collect` | `false` | Enregistre les chaînes non traduites dans `missing-keys.json` |

## Foire aux questions (FAQ)

### La traduction est-elle perdue lors des mises à jour d'Antigravity 2.0 ?
Non. `resources/app.asar` et le dossier d'installation ne sont jamais modifiés.

### Est-ce sûr ? Mes messages ou mon code sont-ils envoyés en ligne ?
Non. Tout est 100 % hors ligne (fichiers JSON locaux) et limité à `127.0.0.1`.

### Comment désinstaller ou revenir à l'anglais ?
Lancez simplement Antigravity 2.0 depuis son raccourci d'origine et supprimez ce dossier.

## Sécurité et licence

Voir [SECURITY.md](../../SECURITY.md) et [CONTRIBUTING.md](../../CONTRIBUTING.md). Licence [MIT](../../LICENSE).
