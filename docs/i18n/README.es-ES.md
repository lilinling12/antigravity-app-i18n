<div align="center">

# Antigravity App i18n

**Paquete de idiomas comunitario, no invasivo y a prueba de actualizaciones para Antigravity 2.0 Desktop**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](../../LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-%3E%3D18.0.0-brightgreen.svg)](https://nodejs.org/)
[![CI](https://github.com/lilinling12/antigravity-app-i18n/actions/workflows/ci.yml/badge.svg)](https://github.com/lilinling12/antigravity-app-i18n/actions/workflows/ci.yml)

[English](../../README.md) | [简体中文](./README.zh-CN.md) | [繁體中文](./README.zh-TW.md) | [日本語](./README.ja-JP.md) | [한국어](./README.ko-KR.md) | **Español** | [Français](./README.fr-FR.md) | [Deutsch](./README.de-DE.md)

</div>

---

> [!NOTE]
> Este es un proyecto comunitario independiente y no está afiliado ni respaldado por Google.

## ¿Por qué este proyecto?

Antigravity 2.0 Desktop es una aplicación Electron cuyo actualizador automático reemplaza el directorio de instalación (`resources/app.asar`) en cada versión. Parchear archivos instalados rompe la traducción en cada actualización e invalida las firmas digitales.

**Antigravity App i18n** mantiene todos los diccionarios y la lógica de traducción completamente fuera del directorio de instalación, inyectando un traductor ligero en tiempo de ejecución mediante Chrome DevTools Protocol local (`127.0.0.1`).

## Características

- **A prueba de actualizaciones y sin modificar archivos**: Nunca toca `app.asar` ni binarios firmados. Sobrevive a cada actualización de Antigravity.
- **Cero dependencias externas**: Node.js puro (`>= 18`), funciona inmediatamente sin `npm install`.
- **Aislamiento seguro de contenido**: Omite automáticamente `<pre>`, `<code>`, `<textarea>`, `[contenteditable]`, terminales (`.xterm`), editores, URLs y párrafos largos para proteger tu código y las respuestas de la IA.
- **Selector de idioma en la app (Command Palette)**: Pulsa `Alt + Shift + K` (Windows/Linux) u `Option + Shift + K` (macOS) para buscar y cambiar en vivo entre los 8 idiomas con teclado (`↑↓` / `Enter` / `Esc`), sin reiniciar y con guardado automático.
- **Cambio instantáneo a inglés**: Pulsa `Alt + Shift + L` (Windows/Linux) u `Option + Shift + L` (macOS) en cualquier momento para alternar entre traducción e inglés original.
- **Recarga en caliente**: Edita archivos en `locales/` y los cambios se aplican en vivo sin reiniciar la app.
- **Fácil de mantener y contribuir**: Diccionarios JSON modulares, validación automática, recolector de claves faltantes y matriz CI en 3 sistemas operativos.

## Idiomas compatibles

| Código | Idioma | Cobertura | Estado |
| :--- | :--- | :--- | :--- |
| `zh-CN` | 简体中文 (Chino simplificado) | 786 exactas + 70 regex | Activo |
| `zh-TW` | 繁體中文 (Chino tradicional) | 786 exactas + 70 regex | Activo |
| `ja-JP` | 日本語 (Japonés) | 786 exactas + 70 regex | Activo |
| `ko-KR` | 한국어 (Coreano) | 786 exactas + 70 regex | Activo |
| `es-ES` | Español | 786 exactas + 70 regex | Activo |
| `fr-FR` | Français (Francés) | 786 exactas + 70 regex | Activo |
| `de-DE` | Deutsch (Alemán) | 786 exactas + 70 regex | Activo |

¿Quieres añadir otro idioma (`pt-BR`, `ru-RU`, `it-IT`, etc.)? Consulta [CONTRIBUTING.md](../../CONTRIBUTING.md).

## Inicio rápido

### Opción A: Instalación en 1 prompt con cualquier AI Agent / CLI (Recomendado)

Copia y pega este prompt en **Antigravity, Codex, Claude Code, Gemini CLI o Cursor**:

```text
Instala https://github.com/lilinling12/antigravity-app-i18n siguiendo su guía llms.txt:
1. Comprueba que Node.js >= 18 esté disponible (git es opcional).
2. Descarga el proyecto en una carpeta local estable (usa git clone / git pull si git está instalado, o descarga y descomprime `https://github.com/lilinling12/antigravity-app-i18n/archive/refs/heads/main.zip`).
3. Ejecuta `npm run lint`, `npm run validate` y `npm test`.
4. Ejecuta `npm run install:shortcut -- --locale es-ES` para crear el acceso directo en español.
5. No modifiques ningún archivo de instalación de Antigravity e indícame dónde se creó el acceso directo.
```

> Guía para agentes de IA: [`llms.txt`](../../llms.txt)

### Opción B: Instalación en 1 línea sin Git (ZIP)

No se requiere `git` — solo [Node.js](https://nodejs.org/) `>= 18.0.0`. Puedes descargar y descomprimir [main.zip](https://github.com/lilinling12/antigravity-app-i18n/archive/refs/heads/main.zip) y ejecutar `node scripts/install-shortcut.mjs --locale es-ES`, o usar un solo comando:

**Windows (PowerShell):**
```powershell
irm https://github.com/lilinling12/antigravity-app-i18n/archive/refs/heads/main.zip -OutFile "$env:TEMP\agy-i18n.zip"; Expand-Archive "$env:TEMP\agy-i18n.zip" "$env:USERPROFILE\antigravity-app-i18n" -Force; node "$env:USERPROFILE\antigravity-app-i18n\antigravity-app-i18n-main\scripts\install-shortcut.mjs" --locale es-ES
```

**macOS / Linux:**
```bash
curl -fsSL https://github.com/lilinling12/antigravity-app-i18n/archive/refs/heads/main.zip -o /tmp/agy-i18n.zip && unzip -qo /tmp/agy-i18n.zip -d "$HOME/antigravity-app-i18n" && node "$HOME/antigravity-app-i18n/antigravity-app-i18n-main/scripts/install-shortcut.mjs" --locale es-ES
```

### Opción C: Configuración manual y desarrollo

#### Requisitos previos

- [Node.js](https://nodejs.org/) `>= 18.0.0`
- Antigravity 2.0 Desktop instalado

#### 1. Comprobación de conectividad (PoC)

Cierra completamente cualquier instancia de Antigravity 2.0 antes de ejecutar:

```bash
npm run poc
```

Si el ejecutable no se detecta automáticamente, indica su ruta explícitamente (macOS acepta `.app` directamente):

```bash
# Windows
node launcher/index.mjs --poc --app "C:\Path\To\Antigravity.exe"

# macOS (resuelve el binario dentro de .app automáticamente)
node launcher/index.mjs --poc --app "/Applications/Antigravity.app"

# Linux
node launcher/index.mjs --poc --app "/usr/bin/antigravity"
```

#### 2. Iniciar con el idioma activado

```bash
# Iniciar en español
node launcher/index.mjs --locale es-ES

# O iniciar con el idioma predeterminado (zh-CN)
npm start
```

#### 3. Crear acceso directo nativo (sin terminal)

```bash
npm run install:shortcut -- --locale es-ES
```

- **Windows**: Crea `Antigravity (Español).lnk` en el Escritorio (se ejecuta en silencio sin ventana de consola y reutiliza el icono original).
- **macOS**: Crea `~/Applications/Antigravity (Español).app` (fijable en el Dock o lanzable desde Spotlight).
- **Linux**: Crea `~/.local/share/applications/antigravity-i18n-es-es.desktop`.

#### Opciones de CLI

| Opción | Variable / Predeterminado | Descripción |
| :--- | :--- | :--- |
| `--app <path>` | `ANTIGRAVITY_APP_PATH` | Ruta al ejecutable de Antigravity 2.0 (detección automática por defecto) |
| `--locale <code>` | `zh-CN` | Idioma inicial bajo `locales/` |
| `--port <number>` | Puerto libre aleatorio | Puerto CDP local (`127.0.0.1`) |
| `--poc` | `false` | Verifica la conectividad CDP sin inyectar traducciones |
| `--dev-collect` | `false` | Registra cadenas de interfaz sin traducir en `missing-keys.json` |

También puedes guardar una ruta personalizada permanente en `config.local.json` (ignorado por git):

```json
{
  "appPath": "C:\\Path\\To\\Antigravity.exe"
}
```

## Actualizar diccionarios tras actualizar la app

1. Inicia en modo recolector:
   ```bash
   npm run dev:collect
   ```
2. Recorre menús, barra lateral, configuración y diálogos. Las cadenas sin traducir se guardan en `missing-keys.json`.
3. Extrae las claves faltantes para un idioma:
   ```bash
   npm run merge-missing -- es-ES
   ```
4. Añade las traducciones en `locales/<locale>/*.json` y valida:
   ```bash
   npm run lint
   npm run validate
   npm test
   ```

## Estructura del proyecto

```text
antigravity-app-i18n/
├── docs/
│   └── i18n/                     # READMEs traducidos (zh-CN/zh-TW/ja-JP/ko-KR/es-ES/fr-FR/de-DE)
├── locales/                      # Diccionarios modulares (7 idiomas, 100% alineados)
│   ├── zh-CN/
│   ├── zh-TW/
│   ├── ja-JP/
│   ├── ko-KR/
│   ├── es-ES/
│   ├── fr-FR/
│   └── de-DE/
├── runtime/
│   ├── core.js                   # Núcleo puro compartido (browser + Node, single source of truth)
│   ├── core.mjs                  # Puente ESM de Node para pruebas unitarias
│   ├── picker-ui.js              # Selector Command-Palette Shadow DOM y notificaciones Toast
│   └── i18n-runtime.js           # Motor DOM MutationObserver y atajos de teclado
├── launcher/
│   ├── index.mjs                 # Lanzador multiplataforma e inyector CDP local
│   ├── resolve-app.mjs           # Resolutor de ejecutables y paquetes .app de macOS
│   └── silent-win.vbs            # Envoltorio silencioso sin consola para Windows
├── scripts/
│   ├── install-shortcut.mjs      # Instalador nativo de accesos directos multiplataforma
│   ├── validate-locales.mjs      # Validador de JSON, duplicados, regex y grupos de captura
│   ├── lint.mjs                  # Comprobador de sintaxis y formato sin dependencias
│   ├── test.mjs                  # Ejecutor de pruebas multiplataforma
│   └── merge-missing.mjs         # Extractor de nuevas claves sin traducir
├── test/                         # Pruebas unitarias sin dependencias (node:test)
├── llms.txt                      # Guía estándar para agentes de IA y CLIs
└── .github/                      # Matriz CI de 3 OS, auto-release, Dependabot y plantillas
```

## Seguridad y privacidad

- **Solo loopback local**: El puerto CDP se enlaza estrictamente a `127.0.0.1` y nunca se expone a redes externas.
- **100% sin conexión**: Todas las traducciones provienen de archivos JSON locales en `locales/`. Nunca se envía texto, código ni chats por la red.
- **Totalmente reversible**: Abre Antigravity 2.0 normalmente en cualquier momento para restaurar la interfaz original en inglés sin dejar rastro.

Consulta [SECURITY.md](../../SECURITY.md) para más detalles.

## Preguntas frecuentes (FAQ)

### ¿Cómo cambio Antigravity 2.0 Desktop a español, chino, japonés o coreano?
Ejecuta `npm run install:shortcut -- --locale es-ES` (o usa el comando ZIP en 1 línea / prompt de IA), cierra completamente Antigravity 2.0 y ábrelo con el nuevo acceso directo. Pulsa `Alt + Shift + K` (`Option + Shift + K` en macOS) en cualquier momento para cambiar entre los 8 idiomas sin reiniciar.

### ¿Se rompe la traducción después de las actualizaciones automáticas de Antigravity 2.0?
No. Como el proyecto nunca modifica `resources/app.asar` ni ningún archivo instalado, las actualizaciones oficiales no sobrescriben tu paquete de idioma.

### ¿Es seguro? ¿Envía mi código o chats a Internet?
Sí, es 100% seguro y sin conexión (`127.0.0.1`). Todas las traducciones se cargan desde archivos JSON locales y los bloques de código, terminales, editores y mensajes quedan aislados.

### ¿Cómo desinstalo o vuelvo al inglés original?
Abre Antigravity 2.0 desde su acceso directo original y borra esta carpeta (y el acceso directo creado). No queda ningún residuo en la instalación de Antigravity.

## Contribuir

¡Las contribuciones son bienvenidas! Lee [CONTRIBUTING.md](../../CONTRIBUTING.md) y el [Código de Conducta](../../CODE_OF_CONDUCT.md) antes de abrir un Pull Request.

## Licencia

Publicado bajo la [Licencia MIT](../../LICENSE).
