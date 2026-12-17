<div align="center">

# Antigravity App i18n

**Antigravity 2.0 데스크톱용 비침투형·업데이트 안전 커뮤니티 다국어 언어 팩**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](../../LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-%3E%3D18.0.0-brightgreen.svg)](https://nodejs.org/)
[![CI](https://github.com/lilinling12/antigravity-app-i18n/actions/workflows/ci.yml/badge.svg)](https://github.com/lilinling12/antigravity-app-i18n/actions/workflows/ci.yml)

[English](../../README.md) | [简体中文](./README.zh-CN.md) | [繁體中文](./README.zh-TW.md) | [日本語](./README.ja-JP.md) | **한국어** | [Español](./README.es-ES.md) | [Français](./README.fr-FR.md) | [Deutsch](./README.de-DE.md)

</div>

---

> [!NOTE]
> 이 프로젝트는 커뮤니티에서 독립적으로 유지 관리하는 비공식 도구이며 Google과 무관합니다.

## 왜 이 프로젝트를 만들었나요?

Antigravity 2.0 데스크톱은 Electron 애플리케이션으로, 자동 업데이트가 실행될 때마다 설치 폴더(`resources/app.asar`)를 덮어씁니다. 설치 파일을 직접 패치하면 업데이트 시 번역이 사라지고 코드 서명도 손상됩니다.

**Antigravity App i18n**은 모든 번역 사전과 로직을 설치 폴더 외부에 완전히 분리해 두고, 로컬 루프백(`127.0.0.1`) Chrome DevTools Protocol을 통해 경량 런타임 번역 엔진을 주입하여 **설치 파일 무변경·업데이트 안전성**을 보장합니다.

## 주요 기능

- **업데이트 후에도 유지·설치 파일 무변경**: `app.asar`나 서명된 바이너리를 수정하지 않아 앱이 업데이트되어도 그대로 유지됩니다.
- **외부 의존성 제로**: 순수 Node.js(`>= 18`)만 사용하므로 `npm install` 없이 바로 실행할 수 있습니다.
- **오역 방지 격리**: `<pre>`, `<code>`, `<textarea>`, `[contenteditable]`, 터미널(`.xterm`), 코드 편집기, URL 및 긴 문단을 자동으로 제외해 코드와 AI 응답을 보호합니다.
- **앱 내 실시간 언어 전환 (명령 팔레트)**: `Alt + Shift + K`(macOS: `Option + Shift + K`)로 검색 및 키보드 탐색(`↑↓` / `Enter` / `Esc`)을 지원하는 언어 선택 창을 열어 재시작 없이 8개 언어를 즉시 전환하고 자동 저장합니다.
- **원문 즉시 전환**: `Alt + Shift + L`(macOS: `Option + Shift + L`)로 언제든 영어 원문과 번역본을 전환할 수 있습니다.
- **사전 핫 리로드**: `locales/` 아래 JSON 파일을 수정하면 앱을 재시작하지 않고도 즉시 반영됩니다.
- **기여 친화적 구조**: UI 영역별 모듈화 사전, 자동 검증기, 미번역 키 수집기 및 다중 OS CI를 제공합니다.

## 지원 언어

| 로케일 | 언어 | 번역 규모 | 상태 |
| :--- | :--- | :--- | :--- |
| `zh-CN` | 简体中文 (중국어 간체) | 786개 항목 + 70개 정규식 | 활성 |
| `zh-TW` | 繁體中文 (중국어 번체) | 786개 항목 + 70개 정규식 | 활성 |
| `ja-JP` | 日本語 (일본어) | 786개 항목 + 70개 정규식 | 활성 |
| `ko-KR` | 한국어 | 786개 항목 + 70개 정규식 | 활성 |
| `es-ES` | Español (스페인어) | 786개 항목 + 70개 정규식 | 활성 |
| `fr-FR` | Français (프랑스어) | 786개 항목 + 70개 정규식 | 활성 |
| `de-DE` | Deutsch (독일어) | 786개 항목 + 70개 정규식 | 활성 |

다른 언어(`pt-BR`, `ru-RU`, `it-IT` 등) 추가 PR도 환영합니다. 자세한 내용은 [CONTRIBUTING.md](../../CONTRIBUTING.md)를 참고하세요.

## 빠른 시작

### 방법 1: AI 에이전트 / CLI 원프롬프트 자동 설치 (권장)

아래 프롬프트를 **Antigravity / Codex / Claude Code / Gemini CLI / Cursor**에 붙여넣으면 자동으로 설치해 줍니다:

```text
https://github.com/lilinling12/antigravity-app-i18n 의 llms.txt 를 참고해 Antigravity 2.0 한국어 언어 팩을 설치해 주세요:
1. Node.js >= 18 사용 가능 여부를 확인합니다(git은 선택 사항).
2. 안정적인 로컬 폴더에 내려받습니다(git이 있으면 git clone / git pull, 없으면 `https://github.com/lilinling12/antigravity-app-i18n/archive/refs/heads/main.zip` 다운로드 후 압축 해제).
3. `npm run lint`, `npm run validate`, `npm test` 로 정상 동작을 확인합니다.
4. `npm run install:shortcut -- --locale ko-KR` 로 한국어 바로가기를 생성합니다.
5. Antigravity 설치 파일은 절대 수정하지 말고, 생성된 바로가기 위치와 실행 방법을 알려주세요.
```

> AI 에이전트 표준 매뉴얼: [`llms.txt`](../../llms.txt)

### 방법 2: Git 없이 ZIP 한 줄 설치

`git` 없이 [Node.js](https://nodejs.org/) `>= 18.0.0`만 있으면 됩니다. [main.zip](https://github.com/lilinling12/antigravity-app-i18n/archive/refs/heads/main.zip)을 수동 압축 해제한 뒤 `node scripts/install-shortcut.mjs --locale ko-KR`를 실행하거나, 아래 한 줄 명령을 복사해 실행하세요:

**Windows (PowerShell):**
```powershell
irm https://github.com/lilinling12/antigravity-app-i18n/archive/refs/heads/main.zip -OutFile "$env:TEMP\agy-i18n.zip"; Expand-Archive "$env:TEMP\agy-i18n.zip" "$env:USERPROFILE\antigravity-app-i18n" -Force; node "$env:USERPROFILE\antigravity-app-i18n\antigravity-app-i18n-main\scripts\install-shortcut.mjs" --locale ko-KR
```

**macOS / Linux:**
```bash
curl -fsSL https://github.com/lilinling12/antigravity-app-i18n/archive/refs/heads/main.zip -o /tmp/agy-i18n.zip && unzip -qo /tmp/agy-i18n.zip -d "$HOME/antigravity-app-i18n" && node "$HOME/antigravity-app-i18n/antigravity-app-i18n-main/scripts/install-shortcut.mjs" --locale ko-KR
```

### 방법 3: 수동 설치 및 개발 디버깅

#### 사전 요구 사항

- [Node.js](https://nodejs.org/) `>= 18.0.0`
- Antigravity 2.0 데스크톱 설치됨

#### 1. 연결 테스트 (PoC)

실행 중인 Antigravity 2.0을 완전히 종료한 후 실행하세요:

```bash
npm run poc
```

실행 파일이 자동 감지되지 않으면 경로를 직접 지정하세요(macOS는 `.app` 번들을 직접 전달할 수 있습니다):

```bash
# Windows
node launcher/index.mjs --poc --app "C:\Path\To\Antigravity.exe"

# macOS (.app 내부 실행 파일 자동 탐색)
node launcher/index.mjs --poc --app "/Applications/Antigravity.app"

# Linux
node launcher/index.mjs --poc --app "/usr/bin/antigravity"
```

#### 2. 언어 팩을 적용해 실행

```bash
# 한국어로 실행
node launcher/index.mjs --locale ko-KR

# 기본 언어(zh-CN)로 실행
npm start
```

#### 3. 바탕 화면 바로가기 생성 (터미널 없이 아이콘 클릭으로 실행)

```bash
npm run install:shortcut -- --locale ko-KR
```

- **Windows**: 바탕 화면에 `Antigravity (한국어).lnk` 생성 (원본 아이콘 재사용, 검은 콘솔 창 없이 백그라운드 실행).
- **macOS**: `~/Applications/Antigravity (한국어).app` 생성 (Dock 고정 및 Spotlight 실행 가능).
- **Linux**: `~/.local/share/applications/antigravity-i18n-ko-kr.desktop` 생성.

#### CLI 옵션

| 옵션 | 환경 변수 / 기본값 | 설명 |
| :--- | :--- | :--- |
| `--app <path>` | `ANTIGRAVITY_APP_PATH` | Antigravity 2.0 실행 파일 경로(미지정 시 자동 탐색) |
| `--locale <code>` | `zh-CN` | `locales/` 아래 대상 언어 코드 |
| `--port <number>` | 빈 포트 자동 할당 | 로컬 `127.0.0.1` CDP 포트 |
| `--poc` | `false` | 번역을 주입하지 않고 CDP 연결만 확인 |
| `--dev-collect` | `false` | 미번역 UI 텍스트를 `missing-keys.json`에 자동 기록 |

사용자 지정 경로를 저장하려면 프로젝트 루트에 `config.local.json`(git 무시 대상)을 생성하세요:

```json
{
  "appPath": "C:\\Path\\To\\Antigravity.exe"
}
```

## 앱 업데이트 후 번역 사전 갱신

1. 수집 모드로 실행:
   ```bash
   npm run dev:collect
   ```
2. 사이드바, 설정, 대화 상자 등을 탐색하면 미번역 UI 문자열이 `missing-keys.json`에 저장됩니다.
3. 미번역 키 추출:
   ```bash
   npm run merge-missing -- ko-KR
   ```
4. 번역된 항목을 `locales/<locale>/*.json`에 반영한 뒤 검증 및 테스트 실행:
   ```bash
   npm run lint
   npm run validate
   npm test
   ```

## 프로젝트 구조

```text
antigravity-app-i18n/
├── docs/
│   └── i18n/                     # 다국어 README (zh-CN/zh-TW/ja-JP/ko-KR/es-ES/fr-FR/de-DE)
├── locales/                      # 모듈별 번역 사전 (7개 언어 100% 동기화)
│   ├── zh-CN/
│   ├── zh-TW/
│   ├── ja-JP/
│   ├── ko-KR/
│   ├── es-ES/
│   ├── fr-FR/
│   └── de-DE/
├── runtime/
│   ├── core.js                   # 브라우저·Node 공유 순수 함수 코어 (단일 진실 공급원)
│   ├── core.mjs                  # 단위 테스트용 Node ESM 브리지
│   ├── picker-ui.js              # Command-Palette Shadow DOM 언어 선택기 및 Toast
│   └── i18n-runtime.js           # DOM 감시 및 단축키 런타임
├── launcher/
│   ├── index.mjs                 # 크로스 플랫폼 런처 및 로컬 CDP 주입기
│   ├── resolve-app.mjs           # 실행 파일 및 macOS .app 자동 해석기
│   └── silent-win.vbs            # Windows 무창 백그라운드 실행 래퍼
├── scripts/
│   ├── install-shortcut.mjs      # OS별 바로가기 원클릭 설치 스크립트
│   ├── validate-locales.mjs      # JSON, 중복 키, 정규식 및 캡처 그룹 검증
│   ├── lint.mjs                  # 무의존성 구문 및 포맷 검사
│   ├── test.mjs                  # 크로스 플랫폼 단위 테스트 러너
│   └── merge-missing.mjs         # 미번역 키 필터링 추출 도구
├── test/                         # 무의존성 단위 테스트 (node:test)
├── llms.txt                      # AI 에이전트 / CLI용 표준 매뉴얼
└── .github/                      # 3OS CI 매트릭스, 자동 릴리스, Dependabot 및 템플릿
```

## 보안 및 개인정보 보호

- **로컬 루프백 전용**: CDP 포트는 `127.0.0.1`에만 바인딩되며 외부 네트워크에 절대 노출되지 않습니다.
- **100% 오프라인**: 모든 번역은 로컬 `locales/` JSON 파일만 사용하며 어떠한 데이터도 외부 API로 전송하지 않습니다.
- **완전한 원상 복구**: 평소처럼 Antigravity 2.0을 실행하기만 하면 흔적 없이 원래 영어 UI로 돌아갑니다.

자세한 내용은 [SECURITY.md](../../SECURITY.md)를 확인하세요.

## 자주 묻는 질문 (FAQ)

### Antigravity 2.0 데스크톱을 한국어로 변경하려면 어떻게 하나요?
`npm run install:shortcut -- --locale ko-KR`(또는 위 Git 없는 한 줄 명령 / AI 원프롬프트)로 바로가기를 만든 뒤, 실행 중인 Antigravity 2.0을 완전히 종료하고 새 아이콘으로 실행하세요. 실행 중 `Alt + Shift + K`(macOS: `Option + Shift + K`)로 재시작 없이 언어를 즉시 전환할 수 있습니다.

### Antigravity 2.0이 자동 업데이트되면 번역이 사라지나요?
아니요. `resources/app.asar`나 설치 폴더의 파일을 수정하지 않으므로 공식 업데이트 후에도 그대로 유지됩니다.

### 코드나 채팅 내용이 잘못 번역되거나 외부로 전송되나요?
아니요. 코드 블록, 터미널, 편집기, 입력창, URL은 자동으로 번역에서 제외되며 100% 로컬 JSON 사전과 `127.0.0.1`만 사용하므로 어떤 데이터도 외부로 전송되지 않습니다.

### 제거하거나 원래 영어 UI로 되돌리려면 어떻게 하나요?
기존 Antigravity 2.0 아이콘으로 실행하면 즉시 원래 영어 UI로 돌아오며, 이 폴더와 생성된 바로가기를 삭제하면 흔적 없이 제거됩니다.

## 기여하기

번역 개선이나 새 언어 추가 PR을 환영합니다! 제출 전 [CONTRIBUTING.md](../../CONTRIBUTING.md)와 [행동 강령](../../CODE_OF_CONDUCT.md)을 읽어주세요.

## 라이선스

[MIT License](../../LICENSE)
