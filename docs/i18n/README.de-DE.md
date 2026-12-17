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
> Unabhängiges Community-Projekt ohne Verbindung zu Google.

## Warum dieses Projekt?

Antigravity 2.0 Desktop ist eine Electron-App, deren Auto-Updater bei jeder Version `resources/app.asar` überschreibt. Direktes Patchen von Installationsdateien geht bei jedem Update verloren und bricht digitale Signaturen.

**Antigravity App i18n** speichert alle Wörterbücher außerhalb des Installationsordners und injiziert zur Laufzeit einen schlanken DOM-Übersetzer über lokales Chrome DevTools Protocol (`127.0.0.1`).

## Funktionen

- **Update-sicher & ohne Dateiänderungen**: Berührt niemals `app.asar` oder signierte Binärdateien.
- **Keine externen Abhängigkeiten**: Reines Node.js (`>= 18`), läuft sofort ohne `npm install`.
- **In-App-Sprachumschalter (Befehlspalette)**: Drücke `Alt + Shift + K` (macOS: `Option + Shift + K`), um per Suche und Tastatur (`↑↓` / `Enter` / `Esc`) ohne Neustart zwischen 8 Sprachen zu wechseln (automatisch gespeichert).
- **Sofort auf Englisch umschalten**: Drücke jederzeit `Alt + Shift + L` (macOS: `Option + Shift + L`).
- **Sichere Inhaltsisolierung**: Überspringt automatisch `<pre>`, `<code>`, `<textarea>`, Terminals (`.xterm`), Editoren, URLs und lange Absätze.
- **Hot-Reload**: Bearbeite JSON-Dateien unter `locales/` und sieh Änderungen live ohne Neustart.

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

**Windows (PowerShell):**
```powershell
irm https://github.com/lilinling12/antigravity-app-i18n/archive/refs/heads/main.zip -OutFile "$env:TEMP\agy-i18n.zip"; Expand-Archive "$env:TEMP\agy-i18n.zip" "$env:USERPROFILE\antigravity-app-i18n" -Force; node "$env:USERPROFILE\antigravity-app-i18n\antigravity-app-i18n-main\scripts\install-shortcut.mjs" --locale de-DE
```

**macOS / Linux:**
```bash
curl -fsSL https://github.com/lilinling12/antigravity-app-i18n/archive/refs/heads/main.zip -o /tmp/agy-i18n.zip && unzip -qo /tmp/agy-i18n.zip -d "$HOME/antigravity-app-i18n" && node "$HOME/antigravity-app-i18n/antigravity-app-i18n-main/scripts/install-shortcut.mjs" --locale de-DE
```

### Option C: Manuelle Einrichtung & Entwicklung

1. Beende Antigravity 2.0 vollständig und prüfe die Verbindung:
   ```bash
   npm run poc
   ```
2. Auf Deutsch starten:
   ```bash
   node launcher/index.mjs --locale de-DE
   ```
3. Native Verknüpfung ohne Terminalfenster erstellen:
   ```bash
   npm run install:shortcut -- --locale de-DE
   ```

| Option | Variable / Standard | Beschreibung |
| :--- | :--- | :--- |
| `--app <path>` | `ANTIGRAVITY_APP_PATH` | Pfad zur ausführbaren Datei (macOS akzeptiert `.app` direkt) |
| `--locale <code>` | `zh-CN` | Standardsprache unter `locales/` |
| `--port <number>` | Zufälliger freier Port | Lokaler CDP-Port (`127.0.0.1`) |
| `--poc` | `false` | Prüft CDP ohne Übersetzungsinjektion |
| `--dev-collect` | `false` | Schreibt unübersetzte UI-Texte in `missing-keys.json` |

## Häufige Fragen (FAQ)

### Bleibt die Übersetzung nach Updates von Antigravity 2.0 erhalten?
Ja. `resources/app.asar` und der Installationsordner werden niemals verändert.

### Ist es sicher? Werden Code oder Chats hochgeladen?
Nein. Alle Übersetzungen stammen zu 100 % aus lokalen JSON-Dateien über `127.0.0.1`.

### Wie kann ich deinstallieren oder auf Englisch zurücksetzen?
Starte Antigravity 2.0 einfach über das Original-Icon und lösche diesen Ordner.

## Sicherheit & Lizenz

Siehe [SECURITY.md](../../SECURITY.md) und [CONTRIBUTING.md](../../CONTRIBUTING.md). Veröffentlicht unter der [MIT-Lizenz](../../LICENSE).
