---
title: "Turbo·Effect·Elm 구조로 옮기기 전에 확인한 제약"
description: "숫자야구를 유지보수하기 좋은 구조로 옮기려고 Turbo 모노레포와 Effect 서버, Elm Architecture 화면 전환을 검토했다. Git 저장소 경계와 Durable Object Hibernation 의존성, 빌드 없는 단일 HTML 계약, 아직 정하지 않은 선택과 단계별 제안."
publishedAt: 2026-12-18T03:35:00+09:00
project: "number-baseball"
kind: "decision"
tags: ["게임개발", "의사결정"]
draft: false
---

12월 17일 [OpenSpec 도입 상태](/blog/projects/number-baseball/logs/16-openspec-baseline-specs/)를 정리하고, 다음 날 새벽 현재 코드 베이스를 유지보수하기 좋은 방향으로 진행하고 싶다는 요청이 왔다. 모노레포를 Turbo 기반으로 구성하고, oxlint·oxfmt·ts-go·vite 같은 환경 도구를 최신으로 들이고, 서버는 Effect TS, 화면은 Elm Architecture를 따르자는 세 가지 방향이 함께 제시됐다. 이 방향 조사에서는 코드를 바꾸지 않았다.

## 저장소와 패키지 경계를 먼저 봤다

숫자야구 작업 폴더에서 Git 저장소와 GitHub Pages 배포 이력이 있는 곳은 게임 코드가 든 폴더뿐이다. 부모 폴더는 Git 저장소가 아니고, 소개 영상 작업 폴더도 그 바깥에 따로 있다. 부모 폴더를 모노레포 루트로 삼으면 Git 저장소 바깥의 영상 작업 폴더까지 workspace 범위에 들어가므로, 게임 코드 폴더를 Turborepo 루트로 유지하고 영상 작업 폴더는 제외하는 안이 나왔다. 이미 저장소 루트에 `package-lock.json`이 생겼으니 npm workspaces와 Turborepo를 조합하는 편이 기존 잠금 파일을 그대로 쓸 수 있다.

## 서버는 Hibernation 소켓 계층을 남기고 시작해야 한다

Worker의 방 객체는 Durable Object Hibernation API에 기대고 있다. 클라이언트 소켓을 `acceptWebSocket`으로 받고, 소켓마다 attachment를 붙여 플레이어 정보를 복원하며, 턴 마감과 재접속 유예를 alarm으로 깨운다. [Hibernation 전환 기록](/blog/projects/number-baseball/logs/04-free-tier-duration/)에서 무료 한도 때문에 이 구조로 바꾼 뒤다.

Effect로 서버를 다시 쓰면 방 내부 로직은 옮길 수 있다. 그러나 소켓 수명과 저장, 알람을 맡은 Hibernation 계층까지 한 번에 바꾸면 기존에 테스트로 확인한 재접속과 알람 동작이 흔들릴 수 있다. 조사에서는 소켓 계층을 그대로 두고 `Room` 내부 로직부터 Effect로 바꾸면서 기존 Worker 테스트로 호환성을 확인하는 순서를 제안했다.

## Vite는 별도 변경으로 분리해야 한다

`docs/index.html`은 빌드 없이 한 파일을 그대로 GitHub Pages에 올리는 구조다. Vite를 들이면 소스와 빌드 산출물이 나뉘고, Pages 배포 워크플로의 `docs/**` 경로와 `docs/` 폴더를 그대로 올리는 동작도 함께 바꿔야 한다. 프로젝트의 OpenSpec 기준 명세도 `docs/index.html` 단일 파일, 빌드 없음을 현재 동작으로 적고 있다.

그래서 조사에서는 Vite 전환을 다른 구조 변경과 섞지 않고 별도 OpenSpec 변경으로 다루자고 제안했다. Pages의 `base` 경로, 빌드 결과가 놓일 위치, 링크 미리보기 이미지 `og.png`를 어떻게 옮길지도 그 변경에서 정해야 한다.

## 화면은 실제 Elm인지 TypeScript TEA인지 정해야 한다

화면은 `docs/index.html` 한 파일에 4,100줄이 넘는다. 전역 상태, 카드를 끌어다 놓는 포인터 처리, 연출, WebAudio 소리, 서버 없이 돌아가는 데모용 가짜 WebSocket 구현이 함께 있다. 빌드 도구만 바꾸면 끝나는 구조가 아니라 상태 갱신을 조금씩 떼어내야 한다.

Elm Architecture도 선택이 남아 있다. 실제 Elm 언어로 새로 쓸지, 지금 쓰는 TypeScript에서 Model·Message·update와 Effect 기반 Cmd·Sub를 닮은 경량 구조로 갈지 정하지 않았다. 조사에서는 현재 스택과 점진 이전을 고려해 TypeScript TEA를 먼저 권했다. 어느 쪽이든 화면 전체를 한 번에 다시 쓰기보다 기능별로 옮기는 편이 기존 동작과 비교하기 쉽다.

## 아직 결정하지 않은 것

조사에서 제안한 순서는 다섯 단계다. 현재 OpenSpec 도입 변경을 기준선으로 남기고, Turbo와 workspace로 패키지 경로를 옮기고, TypeScript·oxlint·oxfmt·Vite와 Pages 배포 방식을 바꾸고, Hibernation 계층을 유지한 채 Effect 서버를 옮기고, 마지막으로 화면을 TEA로 옮긴다. 각 단계는 별도 OpenSpec 변경으로 만들자는 안이다.

아직 확정된 결정은 없다. 실제 Elm 언어로 갈지 TypeScript TEA로 갈지, 새 도구와 Vite 전환을 어느 변경에서 함께 처리할지, Effect 전환을 방 내부 어디까지 넓힐지 정해야 한다. 구조를 바꿔서 유지보수가 얼마나 쉬워지는지와 화면 성능이 달라지는지는 옮긴 뒤에 확인할 수 있다.
