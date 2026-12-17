<div align="center">

# Antigravity App i18n

**Antigravity 2.0 데스크톱용 비침투형·업데이트 안전 커뮤니티 다국어 언어 팩**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-%3E%3D18.0.0-brightgreen.svg)](https://nodejs.org/)
[![CI](https://github.com/lilinling12/antigravity-app-i18n/actions/workflows/ci.yml/badge.svg)](https://github.com/lilinling12/antigravity-app-i18n/actions/workflows/ci.yml)

[English](./README.md) | [简体中文](./README.zh-CN.md) | [繁體中文](./README.zh-TW.md) | [日本語](./README.ja-JP.md) | **한국어**

</div>

---

> [!NOTE]
> 이 프로젝트는 커뮤니티에서 독립적으로 유지 관리하는 비공식 도구이며 Google과 무관합니다.

## 주요 기능

- **업데이트 후에도 유지·설치 파일 무변경**: `app.asar`나 서명된 바이너리를 수정하지 않아 앱이 업데이트되어도 그대로 유지됩니다.
- **외부 의존성 제로**: 순수 Node.js(`>= 18`)만 사용하므로 `npm install` 없이 바로 실행할 수 있습니다.
- **앱 내 실시간 언어 전환**: `Alt + Shift + K`(macOS: `Option + Shift + K`)로 언어 선택 창을 열어 재시작 없이 `English / 简体中文 / 繁體中文 / 日本語 / 한국어`를 즉시 전환하고 자동 저장합니다.
- **원문 즉시 전환**: `Alt + Shift + L`(macOS: `Option + Shift + L`)로 언제든 영어 원문과 번역본을 전환할 수 있습니다.
- **오역 방지 격리**: 코드 블록(`<pre>` / `<code>`), 터미널, 입력창, URL 및 긴 문단을 자동으로 제외합니다.

## 빠른 시작

### 방법 1: AI 에이전트 / CLI 원프롬프트 자동 설치 (권장)

아래 프롬프트를 **Antigravity / Codex / Claude Code / Gemini CLI / Cursor**에 붙여넣으면 자동으로 설치해 줍니다:

```text
https://github.com/lilinling12/antigravity-app-i18n 의 llms.txt 를 참고해 Antigravity 2.0 한국어 언어 팩을 설치해 주세요:
1. Node.js >= 18 사용 가능 여부를 확인합니다(git은 선택 사항).
2. 안정적인 로컬 폴더에 내려받습니다(git이 있으면 git clone / git pull, 없으면 main.zip 다운로드 후 압축 해제).
3. `npm run lint`, `npm run validate`, `npm test` 로 정상 동작을 확인합니다.
4. `npm run install:shortcut -- --locale ko-KR` 로 한국어 바로가기를 생성합니다.
5. Antigravity 설치 파일은 절대 수정하지 말고, 생성된 바로가기 위치와 실행 방법을 알려주세요.
```

> AI 에이전트 표준 매뉴얼: [`llms.txt`](./llms.txt)

### 방법 2: Git 없이 ZIP 한 줄 설치

**Windows (PowerShell):**
```powershell
irm https://github.com/lilinling12/antigravity-app-i18n/archive/refs/heads/main.zip -OutFile "$env:TEMP\agy-i18n.zip"; Expand-Archive "$env:TEMP\agy-i18n.zip" "$env:USERPROFILE\antigravity-app-i18n" -Force; node "$env:USERPROFILE\antigravity-app-i18n\antigravity-app-i18n-main\scripts\install-shortcut.mjs" --locale ko-KR
```

**macOS / Linux:**
```bash
curl -fsSL https://github.com/lilinling12/antigravity-app-i18n/archive/refs/heads/main.zip -o /tmp/agy-i18n.zip && unzip -qo /tmp/agy-i18n.zip -d "$HOME/antigravity-app-i18n" && node "$HOME/antigravity-app-i18n/antigravity-app-i18n-main/scripts/install-shortcut.mjs" --locale ko-KR
```

## 보안 및 개인정보 보호

- **로컬 루프백 전용**: CDP 포트는 `127.0.0.1`에만 바인딩되며 외부 네트워크에 노출되지 않습니다.
- **100% 오프라인**: 모든 번역은 로컬 `locales/` JSON 파일만 사용하며 어떠한 데이터도 외부 API로 전송하지 않습니다.

## 라이선스

[MIT License](./LICENSE)
