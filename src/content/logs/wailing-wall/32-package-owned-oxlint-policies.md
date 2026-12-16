---
title: "Oxlint 규칙 구현은 공유하고 활성 정책은 패키지가 소유하게 했다"
description: "목적별 프리셋을 중앙에서 조합하는 방식 대신, 공유 Oxlint 플러그인과 패키지별 활성 설정으로 나눴다. 단일 파일 규칙과 그래프·계약·텍스트 검사의 경계, 경고 실패와 도구 오류 계약, 남은 한계를 정리했다."
publishedAt: 2026-12-17T01:55:00+09:00
project: "wailing-wall"
kind: "decision"
tags: ["품질검증", "의사결정", "AI에이전트"]
draft: false
---

12월 16일, 통곡의 벽 저장소의 Oxlint 구성을 다시 설계했다. 출발점은 설정 파일이 두 개뿐이라는 사실이었다. 루트 `.oxlintrc.json`과 Aru 앱의 `.oxlintrc.json`이 서로 상속하지 않고 따로 돌았고, 루트는 `correctness`·`suspicious` 카테고리와 세 개의 명시 규칙을 쓰는 반면 앱은 React·TypeScript·금지 import 규칙을 자체적으로 켰다. 두 설정의 규칙 강도와 범위는 달랐다.

더 큰 문제는 검사받지 않는 영역이었다. `packages/ui`, `packages/ui-block`, Storybook 포털, API 계약 패키지와 포털·앱 테스트, 루트 하네스 테스트가 Oxlint 대상 밖에 있었다. `--deny-warnings`가 없어 경고도 게이트를 실패시키지 않았다. 프레젠테이션 제한과 공개 Props, 일부 아키텍처 경계는 전용 스크립트가 파일을 직접 읽어 판정하고 있었다. [패키지를 나눈 뒤 프레젠테이션 경계를 린트로 막은 기록](/blog/projects/wailing-wall/logs/27-presentation-boundary-lint/)에서 만든 검사기도 여기에 속했다. AI가 코드를 작성하는 비중이 커질수록 패키지마다 보호 수준이 다른 상태를 방치하기 어려웠다.

## 먼저 목적별 프리셋 조합을 제안했다

첫 요청은 패키지마다 필요한 설정이 다르지만 각자 설정하게 두면 일관성이 떨어지니, 목적마다 필요한 Oxlint 설정을 정해 조합하자는 것이었다. 그래서 중앙에 목적별 프리셋과 대상 목록을 두고 단일 루트 설정을 생성해 모든 패키지를 한 번에 검사하는 안을 먼저 제안했다.

첫 안은 구현하지 않았다. 사용자가 새 개념 문서를 주면서 방향을 바꿨다. 검사 구현은 공통 플러그인 패키지가 소유하고, 활성 정책은 각 패키지가 `.oxlintrc.json`에 직접 명시하며, 적용 범위와 예외는 그 설정의 `overrides`가 소유해야 한다는 것이었다. 공통 preset을 `extends`하거나 설정을 자동 생성·동기화하지 말라는 조건도 붙었다.

이유는 변경의 전파 경로가 다르기 때문이다. 플러그인 구현을 고치면 소비 패키지의 다음 실행에 그대로 반영된다. 반면 규칙을 켜거나 강도를 바꾸거나 예외를 넣는 일은 적용할 패키지 설정에서 직접 바뀌어야 리뷰에 드러난다. 공통 기반 프리셋 하나로 묶으면 패키지 간 차이가 숨는다. Oxlint의 중첩 설정은 부모 설정을 병합하지 않고 대체하며, `categories`는 경로별로 다르게 켤 수 없고, 한 패키지 안에서도 제공자 런타임과 Story, 테스트, 앱의 `app`·`api` 영역이 다른 정책을 써야 했다. 이 조건들도 중앙 조합이나 패키지당 설정 하나를 밀어냈다.

## 검사 구현·활성 정책·적용 범위를 나눴다

공유 구현은 두 workspace 패키지에 두었다. `@wall-of-tears/oxlint-plugin-ui`는 raw 요소·`className`·inline style·상대 CSS import를 막는 규칙 네 개와 공개 Props 금지 규칙 다섯 개를 소유한다. `@wall-of-tears/oxlint-plugin-boundaries`는 정적 import specifier의 경계와 공개 진입점 allowlist를 판정하는 규칙 두 개를 둔다. 외부 UI·상태 라이브러리 차단처럼 내장 `no-restricted-imports`로 정확히 표현되는 정책은 플러그인으로 복제하지 않았다.

활성 정책은 루트와 여덟 workspace가 각자 `.oxlintrc.json`과 `lint:code`를 갖는다. 대상은 루트 `scripts`, 서버, Storybook 포털, Aru 앱, `ui`, `ui-block`, `api-contract`, 두 플러그인 패키지다. 모든 `lint:code`는 `--config .oxlintrc.json`과 `--deny-warnings`를 쓰고, 패키지 명령은 Oxlint·npm 종료 코드를 그대로 전달한다. 루트 `lint`는 `npm run lint:code && npm run lint:code --workspaces`로 설정을 합성하지 않고 각 소유 설정을 정확히 한 번씩 실행한다. `--if-present`를 쓰지 않아 `lint:code`가 없는 패키지를 조용히 건너뛰지 않는다. `lint:fe`는 중앙 lint 뒤 전용 FE 검사만 수행하고, `check:fast`는 같은 전용 검사 단계를 공유해 Oxlint를 두 번 실행하지 않는다.

적용 범위와 예외는 패키지 설정의 정확한 `overrides`로 나눴다. `ui-block` 런타임은 raw JSX와 `className`을 허용하지만 소비자 Story에는 금지 규칙을 켠다. Aru 앱은 `app`과 `api` 세그먼트에서만 host import를 허용한다. 테스트에는 `node:test` 호출만 `no-floating-promises`의 안전 목록에 둔다. 승인된 예외는 `openapi-typescript`가 생성하는 API 계약 타입 파일 하나뿐이다. 소유자와 만료일(2027년 3월 31일), 제거 조건을 원장에 적었고, `floor-guard`가 원장의 정확한 행과 해당 패키지 `ignorePatterns`가 함께 바뀌지 않도록 막는다. suppression이나 무관한 소스 ignore는 추가하지 않았다.

## 단일 파일 규칙만 플러그인으로 옮겼다

Oxlint의 JS 플러그인은 공식 문서상 alpha이고, 타입 정보와 다른 파일, 파일 시스템을 읽는 API를 제공하지 않는다. 그래서 플러그인 규칙은 한 파일의 AST와 설정 옵션만 읽도록 제한했다. 파일 경로에 따른 적용 범위는 플러그인이 아니라 소비 패키지의 `overrides`가 정한다.

이 기준으로 책임을 나눴다. 프레젠테이션 규칙을 판정하던 `check-presentation`, 공개 Props를 판정하던 `check-ui-block-contract`의 단일 파일 검사, 정적 import 경계를 판정하던 `check-architecture`와 Aru 앱 계약 검사의 분기는 플러그인이나 내장 규칙으로 옮기고 동등성 fixture를 확인한 뒤 지웠다. `check-presentation` 스크립트와 테스트는 삭제했다.

남긴 검사는 역할을 좁혔다. `check-ui-block-contract`는 package exports, 공개 export 목록, `AGENTS.md` 표와 접근성 지침, Story 참조와 역할 분류·ID·중복 ID처럼 여러 파일을 함께 읽어야 하는 계약만 맡는다. `check-architecture`는 `process.env`, SQL, soft delete 필드, `rowid`, `AUTOINCREMENT` 같은 저장소 텍스트 정책만 남겼다. Aru 앱 계약 검사는 FSD 분류 결과에 결합된 hook·상태·네트워크 규칙과 barrel·stub·orphan·layer 검사를 유지한다. 해석된 순환과 패키지 경계, 공개 진입점 그래프는 dependency-cruiser가 맡고 규칙을 일곱 개로 늘렸다. 이 판정들이 단일 파일 AST와 옵션만으로 기존 의미를 똑같이 보존할 수 있다는 증거가 없으면 옮기지 않았다.

## type-aware와 실행 계약을 실제 실행으로 확인했다

`ui`, `ui-block`, `api-contract`에는 자체 `tsconfig.json`이 없어 type-aware lint가 타입 정보를 보장할 수 없었다. 세 패키지에 `noEmit` 프로젝트를 추가하고, 모든 프로젝트를 루트에 고정한 TypeScript 7.0.2로 검사하도록 맞췄다. API 계약 패키지에 함께 설치된 TypeScript 5.9.3 대신 루트 버전을 쓰게 한 변경이다. 타입 검사 범위와 type-aware lint 범위는 같지 않아서 생성 타입은 `tsc`에 포함되고 lint에서는 제외하며, 테스트 `.mjs`는 반대로 `tsc` 밖이고 lint 안이다.

경고는 `--deny-warnings`로 실패한다. 도구 자체가 없거나 실행할 수 없거나 버전이 고정값과 다르면 `check:fast` 시작의 `check-toolchain`이 exit 2로 끝낸다. `check-toolchain`은 Node 26과 패키지에 고정된 oxlint 1.95.0, oxlint-tsgolint 7.0.2009, TypeScript 7.0.2 등의 버전이 맞는지 확인한다. Oxlint와 tsgolint 바이너리는 실제로 실행해 보고, Oxlint CLI 버전이 고정값과 다르면 실패한다. 실제 Oxlint 바이너리와 임시 fixture로 경고 실패, type-aware 규칙 실패, 패키지 설정 격리, 플러그인 구현 전파를 검증하는 테스트를 추가했다. 승인 예외 원장과 `ignorePatterns`가 함께 넓어지지 않는지는 `floor-guard` 테스트가 확인한다.

Aru 앱은 런타임 폴더와 도구 전용 `package.json`을 나눴다. lint 스크립트와 플러그인 개발 의존성은 바깥 manifest가 소유하고 런타임은 기존 중첩 폴더에 둔다. `.aruignore`가 도구 manifest와 lint 설정, 검사 스크립트를 Aru 패키지 ZIP에서 제외한다.

12월 16일 확인 결과 루트와 여덟 workspace의 `lint`는 경고 0건, 오류 0건으로 통과했다. 플러그인 테스트 28건과 스펙 검증 24건이 통과했고, `check:fast`는 이 환경에서 약 6.9초로 15초 예산 안에 들었다. 사용자는 결과를 수용했고 변경을 보관 처리했다.

## 자동 검사가 판단하지 않는 것

Oxlint 플러그인은 alpha라 semver를 보장하지 않는다. 한 파일의 AST와 정적 옵션만 읽으므로 파일 집합·해석된 그래프·저장소 전체 계약·텍스트 정책은 계속 전용 검사가 맡는다. 검사가 확인하는 것은 기계적으로 정해진 규칙과 경로다. 공용 UI를 다시 쓸 가치가 있는지, 도메인 의미와 소유권이 맞는지, 공개 API가 최소인지, 접근성 사례가 충분한지는 사람이 리뷰해야 한다.

이 글을 쓰는 시점에 이 전환 결과는 대상 저장소 작업 트리에만 있고 커밋되지 않았다.
