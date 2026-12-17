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

Antigravity 2.0 Desktop es una aplicación Electron cuyo actualizador automático reemplaza `resources/app.asar` en cada versión. Parchear archivos instalados rompe la traducción en cada actualización e invalida las firmas digitales.

**Antigravity App i18n** mantiene todos los diccionarios fuera del directorio de instalación e inyecta un traductor ligero en tiempo de ejecución mediante Chrome DevTools Protocol local (`127.0.0.1`).

## Características

- **A prueba de actualizaciones y sin modificar archivos**: Nunca toca `app.asar` ni binarios firmados.
- **Cero dependencias externas**: Node.js puro (`>= 18`), funciona sin `npm install`.
- **Selector de idioma en la app (Command Palette)**: Pulsa `Alt + Shift + K` (macOS: `Option + Shift + K`) para buscar y cambiar en vivo entre 8 idiomas con teclado (`↑↓` / `Enter` / `Esc`), sin reiniciar y con guardado automático.
- **Cambio instantáneo a inglés**: Pulsa `Alt + Shift + L` (macOS: `Option + Shift + L`) en cualquier momento para alternar entre traducción e inglés original.
- **Aislamiento seguro de contenido**: Omite automáticamente `<pre>`, `<code>`, `<textarea>`, terminales (`.xterm`), editores, URLs y párrafos largos.
- **Recarga en caliente**: Edita archivos en `locales/` y los cambios se aplican al instante.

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

**Windows (PowerShell):**
```powershell
irm https://github.com/lilinling12/antigravity-app-i18n/archive/refs/heads/main.zip -OutFile "$env:TEMP\agy-i18n.zip"; Expand-Archive "$env:TEMP\agy-i18n.zip" "$env:USERPROFILE\antigravity-app-i18n" -Force; node "$env:USERPROFILE\antigravity-app-i18n\antigravity-app-i18n-main\scripts\install-shortcut.mjs" --locale es-ES
```

**macOS / Linux:**
```bash
curl -fsSL https://github.com/lilinling12/antigravity-app-i18n/archive/refs/heads/main.zip -o /tmp/agy-i18n.zip && unzip -qo /tmp/agy-i18n.zip -d "$HOME/antigravity-app-i18n" && node "$HOME/antigravity-app-i18n/antigravity-app-i18n-main/scripts/install-shortcut.mjs" --locale es-ES
```

### Opción C: Configuración manual y desarrollo

1. Cierra completamente Antigravity 2.0 y prueba la conectividad:
   ```bash
   npm run poc
   ```
2. Inicia en español:
   ```bash
   node launcher/index.mjs --locale es-ES
   ```
3. Crea un acceso directo nativo sin terminal:
   ```bash
   npm run install:shortcut -- --locale es-ES
   ```

| Opción | Variable / Predeterminado | Descripción |
| :--- | :--- | :--- |
| `--app <path>` | `ANTIGRAVITY_APP_PATH` | Ruta al ejecutable (macOS acepta `.app` directamente) |
| `--locale <code>` | `zh-CN` | Idioma inicial bajo `locales/` |
| `--port <number>` | Puerto libre aleatorio | Puerto CDP local (`127.0.0.1`) |
| `--poc` | `false` | Verifica CDP sin inyectar traducciones |
| `--dev-collect` | `false` | Guarda textos UI sin traducir en `missing-keys.json` |

## Preguntas frecuentes (FAQ)

### ¿Se rompe la traducción cuando Antigravity 2.0 se actualiza?
No. Nunca modifica `resources/app.asar` ni ningún archivo instalado.

### ¿Es seguro? ¿Envía mi código o chats a Internet?
No. Usa únicamente diccionarios JSON locales y puerto local `127.0.0.1`, 100% sin conexión.

### ¿Cómo desinstalo o vuelvo al inglés original?
Simplemente abre Antigravity 2.0 desde su acceso directo original y borra esta carpeta.

## Seguridad y licencia

Consulta [SECURITY.md](../../SECURITY.md) y [CONTRIBUTING.md](../../CONTRIBUTING.md). Publicado bajo [MIT License](../../LICENSE).
