<div align="center">

# Antigravity App i18n

**Nicht-invasives, update-sicheres Community-Sprachpaket für Antigravity 2.0 Desktop**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](../../LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-%3E%3D18.0.0-brightgreen.svg)](https://nodejs.org/)
[![CI](https://github.com/lilinling12/antigravity-app-i18n/actions/workflows/ci.yml/badge.svg)](https://github.com/lilinling12/antigravity-app-i18n/actions/workflows/ci.yml)

[English](../../README.md) | [简体中文](./README.zh-CN.md) | [繁體中文](./README.zh-TW.md) | [日本語](./README.ja-JP.md) | [한국어](./README.ko-KR.md) | [Español](./README.es-ES.md) | [Français](./README.fr-FR.md) | **Deutsch**

</div>

---

> [!NOTE]
> Unabhängiges Community-Projekt ohne Verbindung zu oder Unterstützung durch Google.

## Warum dieses Projekt?

Antigravity 2.0 Desktop ist eine Electron-App, deren Auto-Updater bei jeder Version das Installationsverzeichnis (`resources/app.asar`) überschreibt. Direktes Patchen von Installationsdateien geht bei jedem Update verloren und bricht digitale Signaturen.

**Antigravity App i18n** speichert alle Wörterbücher und die Übersetzungslogik vollständig außerhalb des Installationsordners und injiziert zur Laufzeit einen schlanken DOM-Übersetzer über lokales Chrome DevTools Protocol (`127.0.0.1`).

## Funktionen

- **Update-sicher & ohne Dateiänderungen**: Berührt niemals `app.asar` oder signierte Binärdateien. Übersteht jedes Antigravity-Update.
- **Keine externen Abhängigkeiten**: Reines Node.js (`>= 18`), läuft sofort ohne `npm install`.
- **Sichere Inhaltsisolierung**: Überspringt automatisch `<pre>`, `<code>`, `<textarea>`, `[contenteditable]`, Terminals (`.xterm`), Editoren, URLs und lange Absätze, um Code und KI-Antworten zu schützen.
- **In-App-Sprachumschalter (Befehlspalette)**: Drücke `Alt + Shift + K` (Windows/Linux) oder `Option + Shift + K` (macOS), um per Suche und Tastatur (`↑↓` / `Enter` / `Esc`) ohne Neustart zwischen allen 8 Sprachen zu wechseln (automatisch gespeichert).
- **Sofort auf Englisch umschalten**: Drücke jederzeit `Alt + Shift + L` (Windows/Linux) oder `Option + Shift + L` (macOS).
- **Hot-Reload**: Bearbeite JSON-Dateien unter `locales/` und sieh Änderungen live ohne Neustart.
- **Beitragsfreundlich**: Modulare JSON-Wörterbücher, automatische Validierung, Sammler für fehlende Texte und 3-OS-CI-Matrix.

## Unterstützte Sprachen

| Code | Sprache | Umfang | Status |
| :--- | :--- | :--- | :--- |
| `zh-CN` | 简体中文 (Chinesisch vereinfacht) | 786 exakt + 70 Regex | Aktiv |
| `zh-TW` | 繁體中文 (Chinesisch traditionell) | 786 exakt + 70 Regex | Aktiv |
| `ja-JP` | 日本語 (Japanisch) | 786 exakt + 70 Regex | Aktiv |
| `ko-KR` | 한국어 (Koreanisch) | 786 exakt + 70 Regex | Aktiv |
| `es-ES` | Español (Spanisch) | 786 exakt + 70 Regex | Aktiv |
| `fr-FR` | Français (Französisch) | 786 exakt + 70 Regex | Aktiv |
| `de-DE` | Deutsch | 786 exakt + 70 Regex | Aktiv |

Möchtest du eine weitere Sprache (`pt-BR`, `ru-RU`, `it-IT` usw.) hinzufügen? Siehe [CONTRIBUTING.md](../../CONTRIBUTING.md).

## Schnellstart

### Option A: 1-Prompt-Setup mit jedem AI Agent / CLI (Empfohlen)

Kopiere diesen Prompt in **Antigravity, Codex, Claude Code, Gemini CLI oder Cursor**:

```text
Installiere https://github.com/lilinling12/antigravity-app-i18n gemäß der llms.txt-Anleitung:
1. Prüfe, ob Node.js >= 18 verfügbar ist (git ist optional).
2. Lade das Projekt in einen festen lokalen Ordner (`git clone` / `git pull` falls git vorhanden, sonst `https://github.com/lilinling12/antigravity-app-i18n/archive/refs/heads/main.zip` herunterladen und entpacken).
3. Führe `npm run lint`, `npm run validate` und `npm test` aus.
4. Führe `npm run install:shortcut -- --locale de-DE` aus, um eine deutsche Verknüpfung zu erstellen.
5. Ändere keine Antigravity-Installationsdateien und nenne mir den Speicherort der Verknüpfung.
```

> KI-Agenten-Spezifikation: [`llms.txt`](../../llms.txt)

### Option B: Einzeiler-Installation ohne Git (ZIP)

Kein `git` nötig — nur [Node.js](https://nodejs.org/) `>= 18.0.0`. Entpacke [main.zip](https://github.com/lilinling12/antigravity-app-i18n/archive/refs/heads/main.zip) und führe `node scripts/install-shortcut.mjs --locale de-DE` aus, oder nutze einen Einzeiler:

**Windows (PowerShell):**
```powershell
irm https://github.com/lilinling12/antigravity-app-i18n/archive/refs/heads/main.zip -OutFile "$env:TEMP\agy-i18n.zip"; Expand-Archive "$env:TEMP\agy-i18n.zip" "$env:USERPROFILE\antigravity-app-i18n" -Force; node "$env:USERPROFILE\antigravity-app-i18n\antigravity-app-i18n-main\scripts\install-shortcut.mjs" --locale de-DE
```

**macOS / Linux:**
```bash
curl -fsSL https://github.com/lilinling12/antigravity-app-i18n/archive/refs/heads/main.zip -o /tmp/agy-i18n.zip && unzip -qo /tmp/agy-i18n.zip -d "$HOME/antigravity-app-i18n" && node "$HOME/antigravity-app-i18n/antigravity-app-i18n-main/scripts/install-shortcut.mjs" --locale de-DE
```

### Option C: Manuelle Einrichtung & Entwicklung

#### Voraussetzungen

- [Node.js](https://nodejs.org/) `>= 18.0.0`
- Antigravity 2.0 Desktop installiert

#### 1. Verbindungstest (PoC)

Beende jede laufende Antigravity 2.0-Instanz vollständig und führe aus:

```bash
npm run poc
```

Falls die ausführbare Datei nicht automatisch gefunden wird, gib den Pfad direkt an (macOS akzeptiert `.app`-Bundles direkt):

```bash
# Windows
node launcher/index.mjs --poc --app "C:\Path\To\Antigravity.exe"

# macOS (löst die Binärdatei im .app-Bundle automatisch auf)
node launcher/index.mjs --poc --app "/Applications/Antigravity.app"

# Linux
node launcher/index.mjs --poc --app "/usr/bin/antigravity"
```

#### 2. Mit aktivierter Sprache starten

```bash
# Auf Deutsch starten
node launcher/index.mjs --locale de-DE

# Oder Standardsprache (zh-CN) starten
npm start
```

#### 3. Native Verknüpfung erstellen (ohne Terminal starten)

```bash
npm run install:shortcut -- --locale de-DE
```

- **Windows**: Erstellt `Antigravity (Deutsch).lnk` auf dem Desktop (lautlos ohne Konsolenfenster, nutzt das Original-Icon).
- **macOS**: Erstellt `~/Applications/Antigravity (Deutsch).app` (für Dock und Spotlight geeignet).
- **Linux**: Erstellt `~/.local/share/applications/antigravity-i18n-de-de.desktop`.

#### CLI-Optionen

| Option | Variable / Standard | Beschreibung |
| :--- | :--- | :--- |
| `--app <path>` | `ANTIGRAVITY_APP_PATH` | Pfad zur ausführbaren Antigravity 2.0-Datei (standardmäßig automatisch erkannt) |
| `--locale <code>` | `zh-CN` | Zielsprache unter `locales/` |
| `--port <number>` | Zufälliger freier Port | Lokaler CDP-Port (`127.0.0.1`) |
| `--poc` | `false` | Prüft CDP ohne Übersetzungsinjektion |
| `--dev-collect` | `false` | Schreibt unübersetzte UI-Texte in `missing-keys.json` |

Ein fester benutzerdefinierter Pfad kann auch in `config.local.json` (von git ignoriert) gespeichert werden:

```json
{
  "appPath": "C:\\Path\\To\\Antigravity.exe"
}
```

## Wörterbücher nach App-Updates aktualisieren

1. Im Sammelmodus starten:
   ```bash
   npm run dev:collect
   ```
2. Menüs, Seitenleiste, Einstellungen und Dialoge öffnen. Fehlende UI-Texte werden in `missing-keys.json` gespeichert.
3. Unübersetzte Schlüssel extrahieren:
   ```bash
   npm run merge-missing -- de-DE
   ```
4. Übersetzungen in `locales/<locale>/*.json` ergänzen und prüfen:
   ```bash
   npm run lint
   npm run validate
   npm test
   ```

## Projektstruktur

```text
antigravity-app-i18n/
├── docs/
│   └── i18n/                     # Übersetzte READMEs (zh-CN/zh-TW/ja-JP/ko-KR/es-ES/fr-FR/de-DE)
├── locales/                      # Modulare Wörterbücher (7 Sprachen, 100 % synchron)
│   ├── zh-CN/
│   ├── zh-TW/
│   ├── ja-JP/
│   ├── ko-KR/
│   ├── es-ES/
│   ├── fr-FR/
│   └── de-DE/
├── runtime/
│   ├── core.js                   # Geteilter reiner Kern (Browser + Node, Single Source of Truth)
│   ├── core.mjs                  # Node-ESM-Brücke für Unit-Tests
│   ├── picker-ui.js              # Command-Palette Shadow-DOM-Sprachumschalter & Toast
│   └── i18n-runtime.js           # DOM MutationObserver-Engine & Tastenkürzel
├── launcher/
│   ├── index.mjs                 # Plattformübergreifender Launcher & lokaler CDP-Injektor
│   ├── resolve-app.mjs           # Auflöser für Binärdateien & macOS-.app-Bundles
│   └── silent-win.vbs            # Lautloser Windows-Wrapper ohne Konsolenfenster
├── scripts/
│   ├── install-shortcut.mjs      # Plattformübergreifender Verknüpfungs-Installer
│   ├── validate-locales.mjs      # Prüfer für JSON, Duplikate, Regex & Capture-Gruppen
│   ├── lint.mjs                  # Abhängigkeitsfreier Syntax- & Formatprüfer
│   ├── test.mjs                  # Plattformübergreifender Test-Runner
│   └── merge-missing.mjs         # Helfer zum Extrahieren fehlender Schlüssel
├── test/                         # Abhängigkeitsfreie Unit-Tests (node:test)
├── llms.txt                      # Standard-Anleitung für KI-Agenten & CLIs
└── .github/                      # 3-OS-CI-Matrix, Auto-Release, Dependabot & Vorlagen
```

## Sicherheit & Datenschutz

- **Nur lokales Loopback**: Der CDP-Port ist strikt an `127.0.0.1` gebunden und niemals extern erreichbar.
- **100 % offline**: Alle Übersetzungen stammen aus lokalen JSON-Dateien unter `locales/`. Es werden keine Code- oder Chatdaten gesendet.
- **Vollständig reversibel**: Starte Antigravity 2.0 einfach wie gewohnt, um ohne Rückstände zum englischen Original zurückzukehren.

Siehe [SECURITY.md](../../SECURITY.md) für Details.

## Häufige Fragen (FAQ)

### Wie stelle ich Antigravity 2.0 Desktop auf Deutsch, Chinesisch, Japanisch oder Koreanisch um?
Führe `npm run install:shortcut -- --locale de-DE` aus (oder nutze den ZIP-Einzeiler / KI-Prompt), beende Antigravity 2.0 vollständig und starte über die neue Verknüpfung. Mit `Alt + Shift + K` (`Option + Shift + K` unter macOS) wechselst du jederzeit ohne Neustart zwischen allen 8 Sprachen.

### Bleibt die Übersetzung nach automatischen Antigravity-Updates erhalten?
Ja. Da weder `resources/app.asar` noch der Installationsordner verändert werden, überschreiben offizielle Updates das Sprachpaket nicht.

### Ist es sicher? Werden Code oder Chats hochgeladen?
Ja, es läuft zu 100 % offline über `127.0.0.1`. Codeblöcke, Terminals, Editoren und Chatnachrichten bleiben von der Übersetzung isoliert.

### Wie kann ich deinstallieren oder auf Englisch zurücksetzen?
Starte Antigravity 2.0 einfach über das Original-Icon und lösche diesen Ordner (sowie die erstellte Verknüpfung). Es bleiben keine Rückstände zurück.

## Mitwirken

Beiträge sind herzlich willkommen! Bitte lies [CONTRIBUTING.md](../../CONTRIBUTING.md) und den [Verhaltenskodex](../../CODE_OF_CONDUCT.md), bevor du einen Pull Request öffnest.

## Lizenz

Veröffentlicht unter der [MIT-Lizenz](../../LICENSE).
