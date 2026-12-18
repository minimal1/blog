---
title: "Effect TS를 미루고 숫자야구를 Turbo 모노레포와 strict TypeScript로 옮긴 기록"
description: "숫자야구를 npm workspaces·Turbo 모노레포로 재배치하고 순수 규칙을 game-core로 분리해 Worker를 strict TypeScript로 전환했다. Effect TS와 스키마 라이브러리 없이 Hibernation API를 유지하고, 프로토콜 경계 테스트 31개를 먼저 고정해 공개 동작을 지킨 범위와 아직 남은 한계."
publishedAt: 2026-12-19T02:10:00+09:00
project: "number-baseball"
kind: "build"
tags: ["게임개발", "품질검증", "의사결정"]
draft: false
---

12월 17일 [Turbo·Effect·Elm 구조로 옮기기 전에 확인한 제약](/blog/projects/number-baseball/logs/17-turbo-effect-elm-direction/)을 정리한 뒤, 다음 날 방향을 정했다. Effect TS는 꼭 지금 써야 하는 것이 아니니 일반 TypeScript로 시작하고, 정말 필요해질 때 도입하기로 했다. OpenSpec 변경 제안을 단계별로 나누고, 그 가운데 세 변경을 먼저 진행하기로 했다. Turbo 모노레포, TypeScript 도구, Vite 웹 빌드다. 이 글에서는 저장소 구조와 서버 코드를 옮긴 두 변경을 다루고, Vite 전환은 [다음 기록](/blog/projects/number-baseball/logs/19-vite-build-legacy-script/)에 적는다.

## 기존 저장소를 그대로 Turborepo 루트로 두었다

숫자야구의 Git 저장소는 게임 코드가 든 `baseball/` 폴더다. 게임 규칙과 Worker는 `worker/` 아래 JavaScript로, 화면은 `docs/index.html` 한 파일로 있었다. 저장소 루트에는 OpenSpec CLI용 `package.json`과 `package-lock.json`이, `worker/`에는 Wrangler용 lockfile이 따로 있었다. 소개 영상과 캡처 스크립트가 있는 `teaser/` 폴더는 이 Git 저장소 바깥에 있다.

저장소를 옮기지 않고 `baseball/`을 그대로 Turborepo 루트로 삼았다. 상위 폴더를 새 Git 저장소 루트로 만들면 Git 바깥의 영상 파일까지 workspace에 끌어들이거나 이력을 다시 만들어야 한다. 루트 `package.json`에 npm workspaces `apps/*`와 `packages/*`를 선언하고 lockfile을 하나로 합쳤다. 기존 환경이 npm이고 별도 패키지 매니저로 바꿀 이유가 없어서 pnpm이나 yarn로 옮기지 않았다. Turborepo는 스크립트를 대신하지 않고 패키지마다 정의한 `test`, `check-types`, `lint`, `format:check` 작업을 한 그래프에서 실행한다.

[이전 조사](/blog/projects/number-baseball/logs/17-turbo-effect-elm-direction/)에서 제안한 대로 첫 단계에서는 `worker/`와 순수 게임 규칙만 workspace로 옮겼다. `docs/`는 Vite 변경까지 손대지 않았다. 같은 `docs/index.html` 경로와 빌드 없음 계약을 두 변경에서 연달아 고치지 않으려는 선택이었다.

## 순수 규칙을 먼저 떼어내고 Worker 경계를 나눴다

`worker/src/game.js`와 단위 테스트를 먼저 `packages/game-core/`로 옮기고 남은 `worker/`를 `apps/worker/`로 옮겼다. Worker가 게임 규칙만 담은 패키지를 import하게 하고 Git이 파일 이동을 추적하게 하려는 순서였다. `game-core`는 DOM·Node·Cloudflare 전역 타입을 쓰지 않는다. Worker는 `@cloudflare/workers-types`와 Node 22 계열 `@types/node`를 쓰고, Node 타입은 test용 tsconfig에서만 허용한다.

Worker는 네 파일로 나눴다. `index.ts`는 HTTP 라우팅과 export, `protocol.ts`는 메시지 타입과 파싱, `persistence.ts`는 방 스냅샷과 WebSocket attachment, `room.ts`는 게임 진행과 소켓·알람을 맡는다. Cloudflare Hibernation API인 `acceptWebSocket`, `getWebSockets`, attachment, `storage`, alarm은 추상화 뒤에 숨기지 않고 직접 호출한다. 현재 프로토콜이 작고 수동 검증이 명확하므로 Effect TS나 Zod·Valibot도 넣지 않았다. Effect는 서버 로직이 복잡해져 필요해질 때 별도 변경으로 검토하기로 했다.

공개 동작을 지키기 위해 리팩터링 전에 경계 테스트를 먼저 추가했다. 문자열이 아닌 요청, 300자를 넘는 메시지, 깨진 JSON, 배열과 `null`, 알 수 없는 타입, `join`·`pid` 오류, `ping`·`pong`, HTTP 404·403·400·426 응답을 표 기반으로 고정했다. 31개다. 기존 `node:test` 테스트 60개와 함께 이 테스트들을 Vitest로 옮겨 총 91개가 됐다. 게임 규칙 37개, Worker 54개다.

## 검증한 결과

TypeScript 7.1.2의 네이티브 `tsc`, Oxlint 1.98.0, Oxfmt 0.83.0, Vitest 5.1.2, Turbo 2.11.17, Wrangler 4.176.0을 루트 lockfile에 고정했다. `npm run check-types`, `lint`, `format:check`, `npm test`, `npm run spec:validate`와 Wrangler 번들 dry-run이 통과했다. [이전 기록](/blog/projects/number-baseball/logs/16-openspec-baseline-specs/)에서 기준 명세를 만들 때 고친 두 동작도 테스트에 남아 있다.

Hibernation 소켓·attachment·스토리지·알람의 호출, `/ws` 프로토콜, 저장 키, Durable Object migration tag는 그대로 두었다. 이어지는 Vite 변경까지 반영한 세 OpenSpec 변경은 아카이브했고, 화면의 상태 구조 전환을 다루는 change만 구현하지 않은 활성 제안으로 남겼다.

## 아직 확인하지 않은 것

Worker 테스트는 가짜 state와 socket을 주입해 실행한다. 실제 `workerd`나 Cloudflare Durable Object 런타임에서 Hibernation 복원과 알람을 검증한 것은 아니다. Effect를 미룬 것이 옳았는지, TypeScript 모듈 경계가 유지보수를 얼마나 줄였는지도 측정하지 않았다. 다음 단계인 Elm Architecture 전환은 실제 Elm 언어가 아니라 TypeScript 구현(Model–View–Update with Cmd/Sub)으로 제안서만 만들어 두었고 작업은 시작하지 않았다. 화면의 `legacy-main.js`도 그 전환까지 TypeScript·린트·포맷 대상에서 빠져 있다.
