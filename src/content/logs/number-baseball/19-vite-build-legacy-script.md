---
title: "빌드 없는 단일 HTML을 Vite로 옮기며 기존 화면과 공개 주소를 지킨 방법"
description: "숫자야구 화면을 docs/index.html 단일 파일에서 apps/web Vite 빌드로 옮겼다. 마크업·CSS·스크립트를 기계적으로 분리하고 legacy-main.js만 다음 Elm Architecture 전환까지 품질 검사에서 제외한 이유, GitHub Pages 배포 workflow 변경, 브라우저로 확인한 범위와 남은 한계."
publishedAt: 2026-12-19T02:11:00+09:00
project: "number-baseball"
kind: "build"
tags: ["게임개발", "배포", "품질검증"]
draft: false
---

[Turbo 모노레포와 strict TypeScript로 옮긴 변경](/blog/projects/number-baseball/logs/18-turbo-monorepo-typescript/)에 이어 화면을 Vite 빌드로 옮겼다. 그 전까지 화면은 `docs/index.html` 한 파일이었다. 한 문서에 스타일시트 1,158줄과 스크립트 2,718줄이 들어 있었고, HTML까지 모두 4,112줄이었다. GitHub Pages는 `docs/` 폴더를 그대로 올렸다. 공개 주소는 `/minimal-number-baseball/`이다.

## 빌드만 바꾸고 화면 구조는 그대로 두었다

Vite를 들이면 소스와 빌드 산출물이 나뉜다. JavaScript가 모듈로 바뀌면 최상위 선언이 전역에서 모듈 스코프로 옮겨간다. GitHub Pages는 `docs/` 대신 빌드 결과를 올려야 한다. 그래도 사용자에게 보이는 URL과 게임 화면은 그대로여야 했다.

Worker는 계속 Wrangler가 배포하므로 Cloudflare Vite 플러그인을 쓰지 않고 정적 앱만 일반 Vite 8로 빌드했다. `apps/web` workspace를 만들고 `docs/index.html`의 마크업과 CSS, 인라인 스크립트를 기계적으로 나눴다. Vite 설정은 공개 경로에 맞춘 `base`, 두 루프백 주소에서 접근할 `server.host`, Worker 허용 Origin과 이미 맞춰 둔 8123 포트와 `strictPort`를 지정했다.

```ts
import { defineConfig } from 'vite';

export default defineConfig({
  base: '/minimal-number-baseball/',
  server: {
    host: true,
    port: 8123,
    strictPort: true,
  },
  build: {
    outDir: 'dist',
  },
});
```

마크업에는 인라인 이벤트 속성이 없었다. 그래서 기존 `<script>` 내용을 `legacy-main.js` 모듈로 옮기고 `<script type="module" src="/src/legacy-main.js"></script>`로 불러도 초기화 시점이 같을 것이라고 보고 실제 브라우저에서 확인했다. CSS 선택자와 요소 ID, 문구는 바꾸지 않았다.

## 레거시 스크립트는 한 단계 동안 품질 검사 밖에 두었다

2,718줄짜리 명령형 스크립트에 strict TypeScript와 Oxlint, Oxfmt를 바로 적용하면 빌드 전환과 상관없는 타입·포맷 수정이 대량으로 생긴다. 이번 변경의 범위를 Vite 빌드 전환까지로 정하고, `apps/web/src/legacy-main.js`만 타입 검사·린트·포맷 대상에서 명시적으로 제외했다. 다음 Elm Architecture 전환에서 이 파일을 TypeScript 모듈로 대체하고 제외도 지우기로 했다. 파일 이름에 `legacy`를 붙인 것도 임시 코드라는 점을 드러내려는 것이다.

`apps/web`에는 `check-types`, `lint`, `format:check`, `test` 스크립트를 두었다. 아직 웹 테스트가 없으므로 `test` 스크립트는 통과할 테스트가 없어도 성공하는 Vitest 명령으로 시작했다. `og.png`와 `.nojekyll`은 `public/`으로 옮겨 빌드 결과 루트로 복사되게 했다.

## 배포와 기준 명세의 진입점 계약을 바꿨다

GitHub Pages 배포 workflow는 Node 22.20.0과 루트 `package-lock.json` npm 캐시를 쓰고, 루트에서 설치한 뒤 `apps/web/dist`를 Pages 아티팩트로 올린다. 경로 필터는 `apps/web/**`와 루트 manifest·lockfile·Turbo 설정, 배포 workflow를 감시한다. 웹이 아직 `packages/game-core`를 import하지 않으므로 `packages/game-core/**`는 다음 Elm Architecture 변경에서 추가하도록 주석으로 남겼다. CI에도 웹 빌드 검증을 넣었다.

빌드와 로컬 서버를 확인한 뒤 `docs/`는 삭제했다. OpenSpec 기준 명세에서는 `client-session-ui`의 "단일 파일 진입점과 연결 대상 선택" 요구사항을 "빌드 기반 웹 진입점과 연결 대상 선택"으로 바꿨다. 공개 URL, 로컬과 운영의 Worker 연결 주소, 초대 링크, 데모 모드 계약은 그대로다. 이 변경은 아카이브하면서 기준 명세와 Purpose에 반영했고, `npm run spec:validate`로 다시 검증했다.

## 브라우저에서 확인한 것

Vite 개발 서버와 `dist` 빌드 결과를 각각 headless Chrome(CDP, 1440×900)에서 열었다. 개발 서버 31개, 빌드 미리보기 33개 확인 항목이 모두 통과했다. 닉네임 공백 거부와 앞뒤 공백 제거·12자 제한, 방 생성, 잘못된 코드 거부와 코드 정규화, 초대 링크, 실제 Worker와의 1대1 대전, 1·3·4인 데모, 새로고침 복원, 재대결, 나가기를 확인했다. 데모는 난수를 고정해 지목·탈락·우승·재대결을 결정적으로 재현했다.

Worker WebSocket 핸드셰이크 4건은 모두 101로 끝났다. 개발 서버 Origin인 `http://localhost:8123`과 `http://127.0.0.1:8123`에서도 연결에 성공했고, 빌드 미리보기는 `127.0.0.1:8123`에서 성공했다. 실제 Worker와의 1대1에서는 `join`→`start`→`secret`→`locks`→`guess`→`rematch`→`leave`와 `state` 수신을 확인했다. 콘솔 오류, 로그 오류, HTTP 4xx·5xx, 네트워크 로딩 실패는 모두 0이었다. 빌드 결과의 해시된 JavaScript·CSS와 `og.png`는 `/minimal-number-baseball/` 아래에서 200으로 내려왔다.

390×844 모바일 크기에서 로비·대기·비밀 선택 화면을 캡처해 문서 스크롤 크기가 뷰포트를 넘지 않는 것을 확인했다. Vite 전환 직전 `docs/index.html`과 비교하면 CSS와 스크립트 본문은 끝 개행만 다르고, 마크업은 스타일·스크립트 참조만 바뀌었다. 요소 ID 87개는 순서가 같고 인라인 이벤트 속성은 0개다. `og.png`와 `.nojekyll`은 바이트가 같다. 전체 테스트 91개와 OpenSpec strict 검증도 통과했다.

## 남은 한계

개발 서버는 `server.host: true`로 모든 네트워크 인터페이스에 열린다. 신뢰할 수 있는 로컬 네트워크에서만 실행해야 한다. `legacy-main.js`는 아직 품질 검사 밖에 있고, 프론트엔드에는 자동화 테스트가 없다. 이번 화면 확인은 headless Chrome과 모바일 크기 캡처에 한정했고 다른 브라우저나 실제 기기, 소리·진동 동작은 따로 확인하지 않았다. 이 글을 쓰는 시점에 변경은 저장소 커밋과 로컬 검증까지이며, 운영 GitHub Pages에 반영됐는지는 확인하지 않았다.
